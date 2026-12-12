// Types for heavy-lock.mjs, which plain `node` scripts import too.
import type { GitRun } from "./git-run.ts";

export interface UnitOwnerRecord {
  owner: string;
  lock: string;
}
export const UNIT_OWNER_FILE: string;
/** The exit code of a heavy run stopped at HEAVY_RUN_TIMEOUT_MS. */
export const TIMED_OUT: number;
export function unitOwner(root: string, run?: GitRun): UnitOwnerRecord | null;
export function recordUnitOwner(unit: string, from: string, run?: GitRun): void;
export function heavyLockPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function mainCheckoutRoot(root: string, run?: GitRun): string | null;
export function heavySlotCount(env?: NodeJS.ProcessEnv): number;
export function heavySlotsDir(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function heldHeavySlots(root: string, env?: NodeJS.ProcessEnv): number | null;
export function heavyRunLogPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function holdHeavyLock(root: string, options?: { shared?: boolean }): Promise<void>;
export function recallLockPath(root: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function holdRecallLock(root: string, options?: { shared?: boolean }): Promise<void>;
export function harnessLockPath(root: string, name: string, env?: NodeJS.ProcessEnv, run?: GitRun): string | null;
export function holdHarnessLock(root: string, name: string, options?: { shared?: boolean }): Promise<void>;
export function recordHarnessRun(file: string, args?: string[]): void;
export function harnessRunLine(name: string, file: string): string;
export function waitHarnessRun(root: string, name: string, file: string): Promise<void>;
