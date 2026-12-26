# Tips from build-jobs-seed-by-field

**Status:** IDEA, 2026-12-26 (retro of `build-jobs-seed-by-field.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync)

One phase, one owner (`44604e9d`), no subagents: 1.14M weighted tokens, $3.51, 64 minutes. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Timing set the length of the run: the last batch ran from 20:32 to 21:02, and from 20:39 the owner had little to do but wait for it.

## Problem

Token finding:

1. **The linked packages lacked `xstate`** (P1 calls 27 to 29, 33 and 34): **about 95k weighted, and about 2 critical-path minutes** (high confidence on the cause, medium on the amount, since some of those calls did other work too). It should have cost nothing.
   - `typecheck` failed on `src/plan/xstate.ts`, which the story does not touch. The owner traced the error, the baseline and the install rules, then removed the link and ran `npm ci` in its worktree (1.7 minutes).
   - This is finding 1 of `tips-from_hygiene-dead-exports-2.md` again. The main checkout still has no `node_modules/xstate` at the time of this retro.

Below the threshold:

- Call 9 read three slices whose output was too large to print, and calls 10 and 11 asked for most of it again.
- Call 35 timed four jobs in the foreground for 5.2 minutes while C1's docs and records were still to do. The batch of call 36 had to follow it either way, so the wait did not lengthen the run.
- The final full `verify` (301 s) was needed.

## Sketch

1. **For finding 1:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` in `scripts/lib/node-modules-sync.ts` look for each package's folder. Until it lands, `node scripts/npm-ci.mjs` in the main checkout, with no slot busy, stops the cost (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file
