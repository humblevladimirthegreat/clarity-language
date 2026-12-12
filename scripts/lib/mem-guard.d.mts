// Types for mem-guard.mjs, which plain `node` scripts import too.

/** The environment variable that marks a guarded job's processes. */
export const JOB_ENV: string;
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
export function verdict(now: { procs: number; heldMb: number; availableMb: number }, limits: GuardLimits): string | null;
export function commonCommands(job: GuardedJob, proc: ProcReader, most?: number): string[];
export function stopJob(job: GuardedJob, proc: ProcReader, sys: StopSys): Stopped;
export function report(name: string, root: number, reason: string, stopped: Stopped): string;
export function peakNote(name: string, most: { procs: number; heldMb: number }, limits: GuardLimits, always?: boolean): string | null;
export const realProc: ProcReader;
export function guardJob(name: string, log: string, options?: { env?: NodeJS.ProcessEnv; sys?: Partial<GuardSys> }): string | null;
