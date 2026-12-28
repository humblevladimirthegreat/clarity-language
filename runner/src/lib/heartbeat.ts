/**
 * What a heartbeat file holds and how old it is, for each lease one process renews and others read: the driver
 * session's (launch-requests.ts) and the grant launcher's (run-queue-grant.ts). Plain node imports this module (the
 * grant hook), so it keeps to imports that need no tsx.
 */
import { statSync } from "node:fs";

import { type Holder, holderOf, holderState, type Machine, realMachine, sinceStamp, type SteadyStamp, steadyStamp } from "./live-process.mjs";

/** A heartbeat: the process that beat, when by the date (`at`, ISO), and when by the steady clock; a beat an older version left has no `stamp`. */
export type Beat = Holder & { at: string; stamp?: SteadyStamp | undefined };

/** A heartbeat of process `pid` at `now`. */
export function newBeat(now: Date, pid = process.pid, machine: Machine = realMachine): Beat {
  return { ...holderOf(pid, machine), at: now.toISOString(), stamp: steadyStamp(machine) };
}

/** Milliseconds from the last write of `file` to `now`, both by the date. */
export function sinceWritten(file: string, now: number): number {
  return now - statSync(file).mtimeMs;
}

/**
 * How old `beat`, read from `file`, is, in ms, or `restarted` when this machine has restarted since it: no process of
 * the boot before is left to beat again. On one machine the age is read from the steady clock, which no change of the
 * date moves. A beat from another host shares no steady clock with this one: there, and only there, the file's mtime
 * against the wall clock (`now`) decides, since every machine that shares the checkout sees the same mtime. `unstamped`
 * gives the age of a beat an older version left, as that version read it.
 */
export function beatAge(file: string, beat: Beat, now: number, unstamped: () => number, machine: Machine = realMachine): number | "restarted" {
  if (beat.stamp === undefined) return unstamped();
  if (holderState(beat, machine) === "elsewhere") return sinceWritten(file, now);
  return sinceStamp(beat.stamp, machine) ?? "restarted";
}
