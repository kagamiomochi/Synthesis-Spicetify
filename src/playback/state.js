// The audio element, the playback state object and the mutable values shared between playback modules.

export const audio = new Audio();
audio.preload = "auto";

export const state = {
	current: null, // active non-Spotify track
	status: "idle", // idle | loading | playing | paused
	progress: 0, // download progress while loading (0..1)
	loadStartedAt: 0, // performance.now() when the current loading began (the percentage is shown only after a delay)
	placeholderUri: null, // spotify:local: URI of the placeholder Spotify is paused on while our track plays
	suppressUntil: 0, // ignore Spotify events until this timestamp
	advancingUntil: 0, // Spotify is being moved to another item: what it does meanwhile is not a new start
	holding: false, // we stopped Spotify's clock ourselves (loading, or the audio has not been downloaded that far yet)
	autoChain: false, // the active track was started on its own (Local Files context) or came from a recommendation
};
// Values that several modules read and write. An imported binding cannot be assigned, so they live here.
export const runtime = {
	// One-shot trial: the key (see trackKey) of the track the user explicitly asked to try over a public Wisp while
	// playback is off. Never saved, and it only unlocks that one track; it is cleared as soon as the download starts or fails.
	trialKey: null,
	// What the playback logic talks to: the audio element, or the Web Audio engine while a decoded stream is played
	// (see createPcmEngine). Both offer currentTime, paused, ended, duration, buffered, volume, muted, play() and pause().
	player: audio,
	playToken: 0,
	savedTitleIndex: null, // placeholder title tag -> saved track, built on first use (see savedByTitle)
	prefetchKey: null, // key of the next placeholder track that is being downloaded ahead of time
	activeStream: null, // { job, sink, cancel } of the track that is currently being streamed
	startupUntil: 0, // until when Spotify follows the audio
	followAudioUntil: 0, // like startupUntil, but only for small drifts: a queue change or a prefetch makes Spotify re-report its position
	pendingAuto: null, // placeholder URI of a recommendation that sits in Spotify's queue
	localStartUri: null, // placeholder that was just started in the Local Files context
	startingUri: null, // placeholder that playPlaceholder asked Spotify for: a choice, not a skip
	artistFillToken: 0, // every play (a track or an artist) takes a new one, which stops an older fill
	restoreHold: null, // { uri, title, seconds } the restored placeholder that startFromPlaceholder is to park
	outgoing: null, // { el, key, gain, fresh, timer, safety } the old track's tail while it fades out (see crossfade.js)
	fadeIn: 1, // 0..1, multiplies the volume of the main player while the new track fades in
	userSkipAt: 0, // when we last sent a next / previous to Spotify ourselves (see tailLeft)
	pendingResume: null, // { uri } the placeholder Spotify is parked on: its next start continues at Spotify's position
};
