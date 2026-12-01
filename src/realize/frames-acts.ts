/**
 * The act frames' entries (acts.ts): the opening `/y/` words, an act word (`force`), a call (`call`), and a tone mark,
 * reaction or stance word on an ordinary root (`attitude`).
 */
import { attitudeFrame, callFrame, forceFrame } from "./acts.js";
import { frameEntry } from "./entries.js";

/** An act word, among the opening `/y/` words in the reading's order. */
export const FORCE_FRAMES = frameEntry(["force"], forceFrame);

/** A call, an opening `/y/` word before the act words. */
export const CALL_FRAMES = frameEntry(["call"], callFrame);

/** A tone mark, a reaction, or a stance word on an ordinary root. */
export const ATTITUDE_FRAMES = frameEntry(["attitude"], attitudeFrame);
