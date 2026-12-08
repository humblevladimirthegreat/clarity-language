# Tips from the realizer-tidy-order run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `realizer-tidy-order.md` (planning 21:13 to 21:21 UTC, P1 21:21 to 21:46, P2 23:12 to 23:23, P3 23:22 to 23:30, 2026-12-08).
**Related:** [round-trip.ts](../../../../scripts/round-trip.ts), [run-queue-procs.ts](../../../../scripts/lib/run-queue-procs.ts)

## Problem

The run cost $14.84 and about 4.8M weighted tokens: planning $4.68 (1.42M, 8 minutes, seven research units), P1 $6.30 (2.10M, 25 minutes), P2 $2.34 (0.77M, 11 minutes), P3 $1.52 (0.48M, 8 minutes). The 85.5 minutes between P1 and P2 were the hold for the user's decision on `lexReading:standInNamed`, which V1 found and the plan could not settle, so they are not counted. The heavy lock cost no wait (0.0 minutes over 5 runs). Every gap over 2 minutes inside a session was a conductor waiting on running workers. No cause qualified on time.

**Tokens**

1. **V1 compared variant round-trip runs across commits with hand-written scratch scripts (about 210k weighted tokens over calls 8 to 28, about 170k avoidable; under 1 critical-path minute).** P1, worker V1 (`a821f077`, 41 calls, 411k, the run's costliest worker). To sort each risen variant key into *new text* or *regression*, the plan had V1 build a worktree at `2db29cf8e` (call 8), then run `--detail`, `--lower`, `--texts …` and `--texts ok` there (calls 9 to 19). V1 then wrote four scratch comparers in `tmp/scratch/v1/`: `zero.mjs`, `compare.mjs`, `ok2.mjs` and `bykey.mjs`, plus `detail-cmp.mjs` (calls 13, 17, 20, 21, 25, 27). It found that the old ok list leaves out 112 old `ok` trips, so it had to run `--texts ok` too (call 19). A single command that runs the round trip at an earlier commit and sorts each risen key's failing trips into *new text*, *failing then* and *ok then* would have taken about 3 calls (about 40k). Time: V1 was P1's slowest unit at 15 minutes, but N1's continuation ended within about a minute of it, so a faster V1 would barely have shortened the phase.

## Sketch

1. **A `--since <commit>` mode for `round-trip --check`** (`scripts/round-trip.ts`, reusing the worktree-and-`node_modules`-symlink setup of `makeWorktree` in `scripts/lib/run-queue-procs.ts`). With `--check`, it runs the same corpus (`--variants` included) at the commit in a temporary worktree. For each key that rose or is new, it prints the counts of trips whose text was absent then, failing then, and `ok` then, and lists the `ok then` texts, which are the real regressions. It saves the full table to `tmp/logs/`. Confidence: medium that the flag fits, low that the need comes back often enough: this is the first retro that saw it, and here the plan prescribed the method. The plan's own step (2) shows that a planner sorting ratchet rises reaches for an old-commit worktree.
   **Tier:** deferred: a later retro finds another unit or planner that builds a worktree at an earlier commit and writes scratch scripts to compare round-trip runs with the current tree's
   **Probe:** `worker: bash /git worktree add --detach/` or `planner: bash /git worktree add --detach/`

## Open questions

- **Flag or procedure?** The fix could be the `--since` flag above, or one sentence in `docs/meta/procedures/planning.md` telling a planner to sort ratchet rises itself (with `--texts` at both commits) before it plans the unit. **Recommendation:** the flag, if the trigger is met. A planner doing the sort would only move the scratch scripts from the worker into the planner, where the context is larger (medium).

## Measurement note

The retro pack listed P2's and P3's conductor sessions (`6dbd8dfd`, `579fff03`) as *unknown, not in a spent step* with `exit ?`. As a result, *Phases* gave no critical path or heavy-lock line for P2 or P3, and this retro measured them from their gaps alone. P1's session was attributed. This may come from the P1 step being run again as *rebase before phase P1, the user's decisions* after the hold. It is not a cost finding, but the next retro of a run with a user hold will measure its later phases in the same blind way.
