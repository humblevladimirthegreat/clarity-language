// Types for heavy-lock.mjs, which plain `node` scripts import too.
export interface UnitOwnerRecord {
  owner: string;
  lock: string;
}
export const UNIT_OWNER_FILE: string;
export function unitOwner(root: string): UnitOwnerRecord | null;
export function recordUnitOwner(unit: string, from: string): void;
export function heavyLockPath(root: string, env?: NodeJS.ProcessEnv): string | null;
export function holdHeavyLock(root: string, options?: { shared?: boolean }): Promise<void>;
export function recallLockPath(root: string, env?: NodeJS.ProcessEnv): string | null;
export function holdRecallLock(root: string, options?: { shared?: boolean }): Promise<void>;
