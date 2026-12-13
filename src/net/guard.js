// Hang protection for network requests. Everything here is independent of Spicetify so that it can be tested in Node.
//
// A request over the Wisp proxy can go silent (a dead WebSocket, a half-open connection) without ever failing, and a
// promise that never settles would hold a track in "loading" forever. Two deadlines prevent that:
//   - headers: how long the response headers may take;
//   - stall:   how long a read of the body may wait for the next bytes. Only the time a reader is actually waiting
//              counts, so a slow consumer (a decoder that is busy) never causes a timeout.
// Both abort the request itself (not only the wait for it), which closes its stream and frees the connection.

export class TimeoutError extends Error {
	constructor(label, ms) {
		super(`${label} timed out after ${Math.round(ms / 1000)} s`);
		this.name = "TimeoutError"; // not "AbortError": callers treat that one as a silent cancel by the user
	}
}

// A signal that is aborted when `parent` is aborted or when an armed deadline passes.
// `parent` may be undefined. Call release() when the request is over.
export function createWatchdog(parent, label = "request") {
	const controller = new AbortController();
	let timer = null;
	let expired = null;

	const disarm = () => {
		clearTimeout(timer);
		timer = null;
	};
	const onParentAbort = () => {
		disarm();
		controller.abort();
	};
	parent?.addEventListener("abort", onParentAbort, { once: true });
	if (parent?.aborted) controller.abort();

	return {
		signal: controller.signal,
		// (Re)starts the deadline. A value of 0 or less means no deadline.
		arm(ms) {
			disarm();
			if (!(ms > 0) || controller.signal.aborted) return;
			timer = setTimeout(() => {
				timer = null;
				expired = new TimeoutError(label, ms);
				controller.abort();
			}, ms);
		},
		disarm,
		release() {
			disarm();
			parent?.removeEventListener("abort", onParentAbort);
		},
		// The error to report for a request that was aborted: the timeout when the deadline did it, and the
		// original error when the caller aborted on purpose (callers check their own signal for that).
		fail(error) {
			return expired && !parent?.aborted ? expired : error;
		},
		get expired() {
			return expired;
		},
	};
}

const BUFFERED_METHODS = ["text", "json", "arrayBuffer", "blob"];

// Puts the stall deadline on the body of `res`: `res.body` and the text() / json() / arrayBuffer() / blob() methods
// read through a stream that arms the watchdog only while a read is waiting. Returns `res` itself (not a copy), because
// libcurl.js adds fields such as raw_headers that callers use.
export function guardResponse(res, dog, stallMs) {
	const source = res.body;
	if (!source) {
		dog.release(); // 204 and the like: nothing to read
		return res;
	}
	let reader = null;
	const guarded = new ReadableStream(
		{
			async pull(controller) {
				reader ??= source.getReader();
				dog.arm(stallMs);
				try {
					const { done, value } = await reader.read();
					dog.disarm();
					if (done) {
						dog.release();
						controller.close();
					} else {
						controller.enqueue(value);
					}
				} catch (error) {
					dog.release();
					controller.error(dog.fail(error));
				}
			},
			async cancel(reason) {
				dog.release();
				try {
					await (reader ?? source).cancel(reason);
				} catch {
					// already closed or errored
				}
			},
		},
		{ highWaterMark: 0 } // read from the network only when a consumer asks, so waiting time is the consumer's
	);

	const properties = { body: { value: guarded, configurable: true } };
	for (const method of BUFFERED_METHODS) {
		properties[method] = {
			// Rebuilt on the guarded stream; the headers keep the content type of blob().
			value: () => new Response(guarded, { headers: res.headers })[method](),
			configurable: true,
		};
	}
	Object.defineProperties(res, properties);
	return res;
}
