// Types for heavy-lock.mjs, which plain `node` scripts import too.
import type { GitRun } from "./git-run.ts";
import type { Machine } from "./live-process.mjs";

export interface UnitOwnerRecord {
  owner: string;
  lock: string;
}
/** What a hold function reaches outside its own logic; a test swaps any of them. */
export interface HeavyLockSys {
  /** The clock, in epoch milliseconds, for the times a ticket, a holder file or a log line gives. */
  now: () => number;
  /** The machine: which waiters and holders are alive, and the steady clock each wait and run is measured on. */
  machine: Machine;
  /** The wait between slot rounds. */
  sleep: (ms: number) => Promise<void>;
  spawn: typeof import("node:child_process").spawn;
  spawnSync: typeof import("node:child_process").spawnSync;
  kill: (pid: number, signal: NodeJS.Signals | number) => void;
  /** The exit with the run's code; the real one never returns. */
  exit: (code: number) => void;
  /** The text of `/proc/meminfo`, or null where there is none. */
  meminfo: () => string | null;
}
/** The options of a hold function: shared, the environment read and passed on, and the parts of `sys` to swap. */
export interface HoldOptions {
  shared?: boolean;
  env?: NodeJS.ProcessEnv;
  sys?: Partial<HeavyLockSys>;
}
/** The process recordHarnessRun records: its stdout's `write`, which it wraps, and its `exit` event. */
export interface HarnessRunProcess {
  stdout: { write: (chunk: string | Uint8Array, ...rest: unknown[]) => boolean };
  on(event: "exit", listener: (code: number) => void): unknown;
}
export const UNIT_OWNER_FILE: string;
/** The exit code of a heavy run stopped at HEAVY_RUN_TIMEOUT_MS, or a run of named test files stopped at TEST_RUN_TIMEOUT_MS. */
export const TIMED_OUT: number;
/** The exit code of a heavy run that gave up waiting for memory: it never started. */
export const LOW_MEMORY: number;
/** Set for the script under a lock that it had to wait for: when it asked for the lock, in epoch ms. */
export const LOCK_WAITED_FROM: string;
/** The available memory and the floor a heavy run needs, in MB, by the limits in the machine's folder `machine` if any, or null when there is no check (HEAVY_MIN_FREE_MB=0, no /proc). */
export function memoryCheck(env?: NodeJS.ProcessEnv, sys?: Pick<HeavyLockSys, "meminfo">, machine?: string | null): { availableMb: number; floorMb: number } | null;
/**
 * Waits for the free-memory floor of memoryCheck, with no slot, reporting the wait as a heavy run reports its wait for a
 * slot: true once the memory is there, false after HEAVY_MEMORY_WAIT_MS, having said it gave up. `root` is the checkout,
 * whose machine's limits hold.
 */
export function waitForMemory(step: string, options?: { root?: string; env?: NodeJS.ProcessEnv; sys?: Partial<Pick<HeavyLockSys, "machine" | "sleep" | "meminfo">>; run?: GitRun }): Promise<boolean>;
export function unitOwner(root: string, run?: GitRun): UnitOwnerRecord | null;
export function recordUnitOwner(unit: string, from: string, run?: GitRun): void;
export function heavyLockPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function mainCheckoutRoot(root: string, run?: GitRun): string | null;
/** Whether the system has `flock`; runs one `flock --version`. */
export function hasFlock(sys?: Pick<HeavyLockSys, "spawnSync">): boolean;
/** How many heavy runs may be under way at once: the limit in the machine's folder `machine`, which HEAVY_SLOTS only lowers; with no such folder HEAVY_SLOTS, else 1. */
export function heavySlotCount(env?: NodeJS.ProcessEnv, machine?: string | null): number;
export function heavySlotsDir(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
/** How many runs of named test files may be under way at once, as heavySlotCount: by TEST_SLOTS, else 2. */
export function testSlotCount(env?: NodeJS.ProcessEnv, machine?: string | null): number;
/** The folder of test-slot files: TEST_SLOTS_DIR, else `test-slots/` in the machine's folder; null outside git. */
export function testSlotsDir(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function heldHeavySlots(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): number | null;
export function heavyRunLogPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
/** The shared-hold log, one line per ended shared hold (a scoped check): `shared-holds.jsonl` beside the heavy-run log; null outside git. */
export function sharedHoldLogPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
/** The parent-wait log, one line per wait of a unit worktree on its parent's lock: `parent-waits.jsonl` beside the heavy-run log; null outside git. */
export function parentWaitLogPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
/** Logs a wait on the parent checkout's lock, asked at `asked` and ended at `started` (epoch ms), as a `kind: "parent"` row of the parent-wait log. */
export function logParentWait(root: string, wait: { asked: number; started: number }, env?: NodeJS.ProcessEnv, git?: GitRun): void;
/** The shared-hold log for the heavy-run log `runs`, found already: `shared-holds.jsonl` beside it. */
export function sharedLogBeside(runs: string): string;
/** The memory guard's log: MEM_GUARD_LOG, else `mem-guard.jsonl` beside the heavy-run log; null outside git. */
export function memGuardLogPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
/** The memory guard's log for the heavy-run log `runs`, found already: MEM_GUARD_LOG, else `mem-guard.jsonl` beside it. */
export function guardLogBeside(runs: string, env?: NodeJS.ProcessEnv): string;
/** `run` runs git, for the lock and slot paths. */
export function holdHeavyLock(root: string, options?: HoldOptions & { run?: GitRun }): Promise<void>;
/**
 * Takes a test slot for the calling script, a run of named test files: returns when TEST_SLOT_HELD=1 or there is no
 * slot to take, else re-runs the script under the first test slot that frees and exits with its code.
 */
export function holdTestSlot(root: string, options?: Omit<HoldOptions, "shared"> & { run?: GitRun }): Promise<void>;
export function readLockPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function holdReadLock(root: string, options?: HoldOptions): Promise<void>;
export function harnessLockPath(root: string, name: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function holdHarnessLock(root: string, name: string, options?: { shared?: boolean }): Promise<void>;
export function recordHarnessRun(file: string, args?: string[], proc?: HarnessRunProcess): void;
export function harnessRunLine(name: string, file: string): string;
export function waitHarnessRun(root: string, name: string, file: string): Promise<void>;
