# Tips from forms-tree-trade-trial-3

**Status:** IDEA, 2026-12-26 (retro of `forms-tree-trade-trial-3.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, one owner (`02488ffa`), no subagents: 1.49M weighted tokens, $4.40, 36 minutes. The effort (`high`) fitted: the trade was fixed, and the owner chose only how to trace and sort its failures.

## Problem

3. **The run started without a package that its lockfile names** (P1 calls 16, 28 to 32, 71 and 72): **about 11 critical-path minutes and 90k weighted avoidable** (high confidence on the cause, medium on the saving). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. It still had none when this retro ran.
   - **The first build, about 6 minutes.** It got the heavy slot at 18:05:13 UTC and stopped at `tsc` after 27 s. During the repair, a build of `plan-resume` took the slot, so the second build waited 5.0 minutes and ended at 18:16:28. The first would have ended at about 18:10:20. The owner had nothing else to do for most of that time (the gap of 8.9 minutes).
   - **The end of the phase, about 5 minutes.** At call 32 the owner installed the packages in the scratch tree only, though call 28 had shown that the run worktree lacked `xstate` too. So the first `verify -- --changed` (call 71) failed, and the `npm ci` after it waited 2.8 minutes behind a baseline of `plan-resume`, to run for 7 s. At call 32 the slot was free.

Below the threshold:

- Apart from the waits in finding 3, the owner stood still for the heavy slot for only about 1.4 minutes (call 23): the first oracle's wait of 3.3 minutes passed beside the retie.
- The two *Procedure misses* (`conducting.md#a-plan-that-lands` and `#phase-end`, call 70) are about 0.8k tokens together. The owner had cut one of them off itself with `head -60`.

## Sketch

3. **For finding 3, the cause:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` (`scripts/lib/node-modules-sync.ts`) look for each package's folder. This is the third run to pay for it, and the dearest. Until it lands, `node scripts/npm-ci.mjs` in the main checkout stops the cost for new worktrees (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
4. **For finding 3, the second install:** a warning in `scripts/hooks/procedure-at-edit.mjs`, once per context, on a call that runs `npm-ci.mjs` in a tree under `tmp/scratch/` while the run worktree's own `node_modules` is a link: the run worktree lacks the same package, so install there in the same call. Sketch 3 removes most of the need for it.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that installed packages in a scratch tree and then failed a check in its run worktree for want of the same package`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/[^\n]*npm-ci\.mjs/`
