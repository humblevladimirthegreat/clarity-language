/** Stand-ins and probes for a project's tests of a script that takes one of the runner's locks. No CLI. */

/** Whether the machine has `flock`, without which no lock is taken; one process, so ask it in the test that needs it. */
export { hasFlock } from "../lib/heavy-lock.mjs";
/** A fake `flock` that finds the lock held once and then free. */
export { busyFlock } from "../lib/heavy-lock-fake.ts";
/** The flags and the lock of a run of the fake. */
export { flockFlags } from "../lib/heavy-lock-fake.ts";
/** Marks a worktree as a unit of a checkout, as `npm run unit-worktree -- add` does. */
export { recordUnitOwner } from "../lib/heavy-lock.mjs";
/** The line a `--wait` prints for a run's file. */
export { harnessRunLine } from "../lib/heavy-lock.mjs";
/** The environment in which a hook finds the shell parser's package missing, as between a merge that adds it and the next install. */
export { WITHOUT_PARSER } from "../hooks/without-parser.ts";
