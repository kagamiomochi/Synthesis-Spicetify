// The rules of what counts as a listen, kept free of any player state so that they can be tested on their own.

export const MAX_TICK_SEC = 5; // a tick that comes later than this (timers are throttled) only counts this much
export const MIN_TRACK_SEC = 30; // shorter tracks are never reported (the rule of Last.fm; ListenBrainz does not forbid them)
export const MAX_NEEDED_SEC = 240; // 4 minutes
const REPEAT_JUMP_SEC = 10;

// How many seconds a tick counts for, given the milliseconds since the previous one.
export const tickSeconds = (sinceLastMs) => Math.max(0, Math.min(sinceLastMs / 1000, MAX_TICK_SEC));

// A track with a known length that is shorter than MIN_TRACK_SEC. An unknown length (0) is not "too short".
export const isTooShort = (durationSec) => durationSec > 0 && durationSec < MIN_TRACK_SEC;

// How long a track has to be heard before it counts: half its length, at most 4 minutes (also when its length is not known).
export const neededSeconds = (durationSec) => (durationSec > 0 ? Math.min(durationSec / 2, MAX_NEEDED_SEC) : MAX_NEEDED_SEC);

// Spotify's repeat starts the same track again without a new key: the position jumps back to the start.
export const isRepeatJump = (previousProgressSec, progressSec) => previousProgressSec - progressSec > REPEAT_JUMP_SEC && progressSec < REPEAT_JUMP_SEC;
