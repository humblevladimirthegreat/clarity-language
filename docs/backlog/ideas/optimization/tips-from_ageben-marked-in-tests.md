# Tips from the run of `ageben-marked-in-tests.md`

**Status:** IDEA, 2026-12-31 (retro of `ageben-marked-in-tests.md`).

Two phases, no subagents: 5.0M weighted tokens, $15.19, 188 minutes of phases. P1 had three sessions: P1a (`a040078b`, parked on a decision), P1b (`a1ece18c`) and P1c (`abc126f2`, the gate fix). P2 is `ad0db4a4`. Savings are estimates.

## Problem

Token findings:

1. **The gate charged the branch with a failure of its base** (high confidence on the cause).
   - `scripts/backlog-data.test.ts` failed in P1's start baseline, and P1b's full `verify` named it *baseline only*. `main` fixed it in `1f08037a2` at 19:21:57, seconds after P1b's launch.
   - The gate runs a failing test again on `main` and drops it when it fails there too. `main` passed by then, so the failure counted as the branch's, and a fix session started. It took over `main`'s patch, which the rebase before P2 would have brought.
   - The whole of P1c: 211k and about 19 minutes. It should have cost nothing.

Time findings:

4. **A scoped check of 488 test files ran in one shard** (high confidence on the cause).
   - P1c, call 8 (347 s), ran out of the 2 GB heap. Call 13 passed with `TEST_HEAP_MB=6144` (528 s). The fix prompt asks for this check.
   - 14.6 minutes, where P1b's full `npm test` ran for 4.4 in the default shards: about 10 avoidable. They lie inside finding 1's 19, and come back in any branch that changes many tests.
   - This is the third run with the crash, after `tips-from_event-roots-walking-walks.md` and `tips-from_every-day-and-per-day.md`.
7. **`npm test` with an empty list of files ran the whole suite** (high confidence).
   - P2, call 41, took its files from a log into the array `F`, which came out empty (it printed 0), and ran `npm test -- $F`. The suite waited 7.2 minutes for the slot behind P2's own traded build, ran for 1.1, and was stopped by its `timeout 500`. Call 42 ran the right files.
   - About 8 minutes avoidable.

Not findings:

- **P1a's 12 minutes before it parked:** its measurement showed that a Done item could not hold as written, which the user then settled.
- **P2 reading five files P1 had closed** (8k): it fixed faults in most of them.

## Sketch

1. **For finding 1:** in the runner's `src/lib/gate-test-reruns.ts`, a test that fails on the branch and passes on `main` runs once more on the commit the branch forked from. When it fails there too, the gate drops it with a log line (*the base's, fixed on `main` since*). The rebase before the next phase brings the fix, and the merge still runs the `full` check. Confidence: medium.
   - **Tier:** needs-user: it changes what the runner's gate lets through, in an installed package
   - **Probe:** `phase-owner: report /gate.*(?:base|main)/i`
4. **For finding 4:** `testJob` in `scripts/lib/changed-scope.ts` sets `TEST_SHARDS` to 1 for any number of files. Above about 100 files, leave it at the default of 4. The optimization epic left this out for rank on 2026-12-26 as `scoped-check-more-shards`; this run raises its cost. Confidence: high on the cause, medium on the number.
   - **Tier:** needs-user: it changes how a check runs, which is on no unattended list
   - **Probe:** `phase-owner: bash /verify -- --(?:changed|since)/`
7. **For finding 7:** a deny rule in the project's `hooks.bash` for an `npm test --` whose only file operand is an unquoted variable, which zsh drops when it is empty. Its reason: test the list first, as in `(( $#F )) && npm test -- $F`; a command that holds such a test passes. `deny-stdin-read.mjs` has the same check for `grep` and the other filters. An advisory warning would come too late, with the result. Confidence: medium.
   - **Tier:** needs-user: a new deny hook
   - **Probe:** `bash /npm test -- \$\{?\w+/`

## Open questions

1. **What should the gate do with a base's failure that `main` has fixed?**
   - (a) Drop it, as sketch 1 says.
   - (b) Rebase onto `main` and run the gate again, before any fix session.
   - **Recommendation:** (a) (medium confidence). It costs one more run of the failing files, where (b) can bring conflicts and a new full check into the gate.
