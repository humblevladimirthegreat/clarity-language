# Tips from runner-follow-ups-2026-12-23

**Status:** IDEA, 2026-12-23 (retro of `runner-follow-ups-2026-12-23.md`).
**Related:** [procedure-at-edit.mjs](../../../../.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs), `scripts/verify.ts`, `scripts/lib/changed-scope.ts`

One phase, one phase owner (`83942af5`) and two workers (C2, C3): 2.0M weighted, $6.35, 34 min. The heavy lock was waited on for 4.0 min, behind other stories' runs.

## Problem

1. **A changed git call left seven scene recordings stale, and the full `verify` was the first check to say so: about 6 critical-path minutes and 70k weighted tokens.**
   - C1 made every merge ask git once more whether the branch changes the boundary. The owner recorded the six modules the story listed (call 30), and seven more replay a merge: `run-queue-fable`, `-leftover`, `-parallel`, `-park`, `-resume`, `-stop-slots` and `-standing`.
   - C1's `verify -- --changed` passed (call 34, 340 s, 9 test files). It selects only the tests that import a changed file directly, or through their own scene file, and these reach `run-queue-phases.ts` through `run-queue.ts`.
   - The full `verify` failed with 27 new keys (call 59, 5.9 min, 1.5 of them waiting for the heavy lock). The owner recorded, checked and retested at about 250k of context (calls 60 to 63, 98k weighted), then ran the full `verify` again (call 64).
   - It should have cost one `record-git -- --all --check` before C1's commit: 115 s when this retro timed it, which could have run beside C1's scoped verify, and about 25k weighted at C1's context.
   - No warning covers this. The `store` and `settings-key` warnings name the command only for a store raise and a settings key.

## Sketch

1. **Warn on a runner module's edit** (confidence: high). Add a warning `runner-git` to `WARNINGS` in `runner/src/hooks/procedure-at-edit.mjs`, with its test. It applies to `runner/src/run-queue.ts` and `runner/src/lib/run-queue-*.ts`, leaving out test files, `run-queue-settings.ts` (which has its own warning) and `run-queue-world.ts`. Text, roughly:

   > runner-git: a change that adds, drops or reorders a git call changes the recording of every scene that runs through it, more than a story's list or `verify -- --changed` names: before the cluster's commit, run `npm run record-git -- --all --check` (about 2 min, beside the scoped verify) and record each module whose difference your change explains.

   The last clause matters while `run-queue-cloud` differs on every run (an urgent item in `follow-ups.md`): recording that module again fixes nothing.
   - **Tier:** `unattended`
   - **Probe:** `edit runner/src/lib/run-queue-*.ts` or `bash /record-git -- (?:--all|run-queue)/`
2. **Have the scoped check select indirect tests** (confidence: low). This is the open opportunity's cause again, in the runner instead of the solver. The fix is in `scripts/verify.ts` and `scripts/lib/changed-scope.ts`; see the open question.
   - **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 70k weighted tokens and 6 critical-path minutes`

## Open questions

1. **How wide should the scoped check's indirect selection be?** (a) Every test that reaches a changed file through other modules, which may be most of the suite for a solver file. (b) Only the tests that replay a git scene, whose scene file reaches the changed file: a small, bounded set that covers this run's case but not the solver's. **Recommendation:** (b) first, once its time is measured (confidence: medium); sketch 1 covers the runner until then.

## Ledger watch

OPT-051: helped, 2 `diagnose-background` fires, one in each worker on its scoped verify; each worker's next call was one bounded wait on the output file, with no rerun; 0 `deny-stdin-read` fires and no heredoc call hung
OPT-065: helped, 1 `lookup-chain` fire in the owner (14:25:30, about call 44); its later lookups were chained in single commands (calls 49, 51, 56), with no one-lookup chain of three turns
OPT-071: helped, 1 `lookup-chain` fire in the owner, then 0 tokens in one-lookup chains of three or more turns
OPT-085: not exercised, the owner started two workers and never a third
OPT-110: not exercised, no store version raised; the owner ran `record-git -- --all --check` (call 60) after a full verify failed on recordings a changed git call made stale
OPT-123: not exercised, the owner made no run of 10 one-search lookup turns past 150k context
OPT-127: helped, C1 took `verify -- --changed` and its `npm test -- FILE` before its commit (calls 31 to 34), C4 and C5 took `--changed --lints` and their own tests with the full `verify` next, and the one `--since main --reuse` came after that full `verify` (3 s)
OPT-148: not exercised, calls 31 and 61 carried `timeout` (300 and 400) and `--test-timeout`, and no test run hung
OPT-149: not exercised, the owner ran no `engine-diff` or drill; the probe matched the drill's name in doc text it wrote
OPT-152: not exercised, no *Machine stops* section, and both heavy-lock waits (1.5 and 2.5 min) match other stories' runs in `heavy-runs.jsonl`
OPT-154: helped, `--changed --lints` on C4 and C5 (call 52, 184 s) failed on one `lint meta docs` hit, fixed with that lint alone (call 53); no scoped check with tests was spent on it, and the full `verify` failed on neither cluster
OPT-155: helped, the owner typechecked its scripted edits before C1's scoped verify (call 30), which passed with no `tsc` error
OPT-156: helped, 1 `guard-wait-loop` fire (call 45); the next wait was one foreground `until` loop on the task's output (call 46, 132 s), with no `sleep` turn after it
OPT-157: not exercised, no drill baseline saved; the probe matched doc text the owner wrote
OPT-161: not exercised, trigger not met: the full `verify` failed on stale git recordings, and no recording step had named a failing test
OPT-162: not exercised, no drill baseline saved; the probe matched doc text the owner wrote
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
