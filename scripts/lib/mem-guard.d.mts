// Types for mem-guard.mjs, which plain `node` scripts import too.
import type { Machine } from "./live-process.mjs";

/** The environment variable that marks a guarded job's processes. */
export const JOB_ENV: string;
/** The environment variable that names a guarded job's note file. */
export const NOTE_ENV: string;
/** What a job adds to its line in the guard's log (noteGuardedJob). */
export type GuardNote = Record<string, string | number | boolean>;
export interface GuardLimits {
  maxProcs: number;
  maxMb: number;
  floorMb: number;
}
/** /proc as the guard reads it: the pids listed, and one file of one pid, null when it is gone or not readable. */
export interface ProcReader {
  pids: () => number[];
  read: (pid: number, file: string) => string | null;
}
export interface GuardedJob {
  root: number;
  mark: string;
  self: number;
  rootSeen: boolean;
  /** Each member's pid and start time. */
  members: Map<number, string>;
  foreign: Map<number, string>;
}
export interface StopSys {
  kill: (pid: number, signal: "SIGSTOP" | "SIGKILL") => void;
  pause: (ms: number) => void;
}
export interface Stopped {
  count: number;
  commands: string[];
}
/** What guardJob reaches outside its own logic; a test swaps any of them. */
export interface GuardSys {
  start: (command: string, args: string[], options: { detached: true; stdio: ["ignore", "ignore", "inherit"]; env: NodeJS.ProcessEnv }) => { unref: () => void };
  hasProc: () => boolean;
  prefer: () => void;
}
export function limitsFrom(env: NodeJS.ProcessEnv, totalMb: number): GuardLimits;
export function parseStat(text: string): { state: string; ppid: number; start: string };
export function parseMeminfo(text: string): { totalMb: number; availableMb: number };
export function newJob(root: number, mark: string, self: number): GuardedJob;
export function scan(job: GuardedJob, proc: ProcReader): Map<number, string>;
export function jobMb(job: GuardedJob, proc: ProcReader): number;
export function waitingOnLock(job: GuardedJob, proc: ProcReader): boolean;
/** What stopped a job: too many processes, too much memory, or the machine under its floor. */
export type GuardReason = "processes" | "memory" | "floor";
/** Another guarded job's reading (peerReadings): its mark and the memory (MB) it holds. */
export interface PeerReading {
  mark: string;
  heldMb: number;
}
export function verdict(now: { procs: number; heldMb: number; availableMb: number; mark?: string; peers?: readonly PeerReading[]; waiting?: boolean }, limits: GuardLimits): { reason: GuardReason; text: string } | null;
export const READING_STALE_MS: number;
export function readingsDir(log: string): string;
export function writeReading(dir: string, mark: string, reading: { pid: number; heldMb: number; at: number }, machine?: Machine): void;
export function dropReading(dir: string, mark: string): void;
export function peerReadings(dir: string, mark: string, now: number, machine?: Machine): PeerReading[];
export function commonCommands(job: GuardedJob, proc: ProcReader, most?: number): string[];
export function stopJob(job: GuardedJob, proc: ProcReader, sys: StopSys): Stopped;
export function report(name: string, root: number, reason: string, stopped: Stopped): string;
export function logsEnd(most: { procs: number; heldMb: number }, limits: GuardLimits, always?: boolean): boolean;
/** One line of the guard's log (`mem-guard.jsonl`). */
export interface GuardRecord {
  at: string;
  event: "stopped" | "ended";
  checkout: string;
  command: string;
  reason?: GuardReason;
  why?: string;
  stopped?: number;
  commands?: string[];
  /** The most processes and memory (MB) the job had, and the least memory (MB) the machine had left while it ran. */
  procs: number;
  heldMb: number;
  availableMb: number;
  limits: GuardLimits;
  /** What the job noted of itself (a scoped check: its test files and lint jobs). */
  note?: GuardNote;
}
export function guardRecord(o: {
  at: string;
  checkout: string;
  command: string;
  most: { procs: number; heldMb: number };
  leastAvailableMb: number;
  limits: GuardLimits;
  stop: ({ reason: GuardReason; text: string } & Stopped) | null;
  note?: GuardNote | null;
}): GuardRecord;
export function notePath(log: string, job: string): string;
export function noteGuardedJob(fields: GuardNote, env?: NodeJS.ProcessEnv): void;
export const realProc: ProcReader;
/** `log` defaults to memGuardLogPath(checkout), `checkout` to the working directory; `peaks` logs the job's end whatever its peak; with a log, MEM_GUARD_NOTE names the note file. */
export function guardJob(name: string, options?: { env?: NodeJS.ProcessEnv; sys?: Partial<GuardSys>; checkout?: string; log?: string | null; peaks?: boolean }): string | null;
