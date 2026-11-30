// Types for heavy-lock.mjs, which plain `node` scripts import too.
export function heavyLockPath(root: string, env?: NodeJS.ProcessEnv): string | null;
export function holdHeavyLock(root: string, options?: { shared?: boolean }): Promise<void>;
