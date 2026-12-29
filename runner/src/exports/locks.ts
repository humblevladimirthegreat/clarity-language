/**
 * The machine's locks, slots and memory guard, for a check of a project that shares them with the runner's. The scripts
 * that plain `node` runs before `npm ci` load this file, so it reaches no package. No CLI.
 */

/** Waits for one of the machine's heavy slots, for the free memory a heavy run needs and for the checkout's own lock, then runs the script again under them, and returns only in that run, or where there is nothing to lock. */
export { holdHeavyLock } from "../lib/heavy-lock.mjs";
/** Waits for one of the machine's test slots, as {@link holdHeavyLock} does for a heavy one; a run inside a heavy run takes none. */
export { holdTestSlot } from "../lib/heavy-lock.mjs";
/** Waits for the free memory a heavy run needs and takes no slot; false when it gave up, and the caller then runs nothing. */
export { waitForMemory } from "../lib/heavy-lock.mjs";
/** The exit code of a heavy run that gave up waiting for memory, so never started. */
export { LOW_MEMORY } from "../lib/heavy-lock.mjs";
/** The variable that tells a script under a lock since when it waited for it (epoch ms); unset when the lock was free. */
export { LOCK_WAITED_FROM } from "../lib/heavy-lock.mjs";
/** The path of the lock of the checkout at a folder, or null outside git; a unit worktree has its parent's. */
export { heavyLockPath } from "../lib/heavy-lock.mjs";
/** Adds to the machine's wait log a wait for the parent checkout's lock that the caller made itself. */
export { logParentWait } from "../lib/heavy-lock.mjs";
/** Runs the calling script under the named lock of its checkout, so that two runs of one long tool never overlap. */
export { holdHarnessLock } from "../lib/heavy-lock.mjs";
/** Keeps a file that says when the calling script started, and at its end how it ended. */
export { recordHarnessRun } from "../lib/heavy-lock.mjs";
/** Blocks until no run holds the named lock, then prints the line of the last run's file. */
export { waitHarnessRun } from "../lib/heavy-lock.mjs";
/** Runs the calling script under the checkout's lock for a long paid batch, alone or, with `shared`, beside others that only read. */
export { holdReadLock } from "../lib/heavy-lock.mjs";
/** The folder of the clone's main checkout, from any of its checkouts; null outside git. */
export { mainCheckoutRoot } from "../lib/heavy-lock.mjs";
/** Which checkout a unit worktree belongs to, and that checkout's lock; null for a checkout that is no unit worktree. */
export { unitOwner } from "../lib/heavy-lock.mjs";
/** Watches the calling process and all it starts, and stops them when they take the machine's last memory; one guard covers a whole tree of processes. */
export { guardJob } from "../lib/mem-guard.mjs";
/** Adds fields to the line that the guard logs for the job the caller belongs to. */
export { noteGuardedJob } from "../lib/mem-guard.mjs";
