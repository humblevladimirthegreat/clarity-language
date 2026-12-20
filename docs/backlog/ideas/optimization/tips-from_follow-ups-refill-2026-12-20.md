# Tips from the run of follow-ups-refill-2026-12-20

**Status:** IDEA, 2026-12-20.

The run took one phase, $17.32, 6.2M weighted tokens and 37 minutes. Four checker leaves ran together from 12:02 to about 12:18, then one synthesizer leaf (C5) ran from 12:21 to 12:31. There was no wait on the heavy lock and the memory guard stopped no job. The `high` effort fitted, since each item needed a judgment call (grouping, kind, tier, dropping). No root-cause idea was written and the story did not run over its size.

## Problem

### Token findings

1. **One lookup per turn in the checker leaves** (cause `worker-lookup-chains`). The pack flags 24 chains of 3 to 6 turns, each turn a single grep, `sed -n` or `ls`, in the four checkers:
   - C1 (`a40dd508`): calls 12-14, 56-58, 64-68 and 70-73, 133k.
   - C2 (`a1640ef9`): calls 6-8, 28-32, 38-41, 53-55, 67-70 and 71-76, 216k.
   - C3 (`a22675fc`): calls 4-6, 26-31, 62-65, 69-71, 82-87 and 100-102, 202k.
   - C4 (`a8389c3c`): calls 9-11, 33-35, 57-59, 61-63, 66-70, 86-88 and 93-96, 241k.

   Together that is about 790k weighted tokens of chain turns, and each turn re-reads a context of 60k to 160k. Some lookups depend on the one before (a grep, then a `sed -n` at the line it found). Batching the independent ones would still have saved about 2 of every 3.5 turns, roughly 300k weighted tokens. These leaves exist to search and judge, so the search itself was needed. The waste is that each search took its own turn.

### Time findings

1. **A scoped check of a backlog-only change runs all 23 lint jobs one at a time.** Every leaf and owner check changed only files under `docs/backlog/` and `docs/plans/`. The memory guard's notes show 0 pages, 0 test files and 23 lint jobs for each. `scopedJobs` (`scripts/lib/changed-scope.ts:94`) runs every job of `LINT_JOBS`, whatever paths changed. While unit worktrees exist, `lintJobsAtOnce` (`scripts/verify.ts:274`) runs them one at a time (`LINT_JOBS_IN_A_WAVE = 1`). Run times from `shared-holds.jsonl`:
   - C1: 206 s.
   - C2: 192 s.
   - C3: 183 s.
   - C4: 170 s.
   - The owner's check after merging the leaves: 143 s (its 2.5 min gap at 12:18).
   - C5: 268 s, including a 1 min wait for memory while other stories' runs were loading the machine.

   On the critical path this is about 2.8 min (C4's check, the last checker to finish), 2.4 min (the owner) and 4.5 min (C5), about 9.7 min in all. `scripts/lib/verify-reuse.ts` already records that only `READER_JOBS` (`lint anchors`, `lint meta docs`) read the backlog and plans folders, and the recorded doc-reading tests are skipped during a wave anyway. Running only those two jobs would have taken well under a minute per check, so about 8.5 min of the run's 37 were avoidable. Every refill and every leaf that writes only run-state files or ideas pays this cost.

## Sketch

1. **Batch a checker's independent lookups.** No new carrier this time: the cause is already in the ledger's opportunities as `worker-lookup-chains`, and this run adds to its evidence. Confidence medium.
   **Tier:** opportunity: worker-lookup-chains, about 300k weighted tokens per run with four judging leaves

2. **A scoped check limited to the reuse roots runs only the reader jobs.** In `changedScope` and `scopedJobs` (`scripts/lib/changed-scope.ts`), check whether every changed path is under `REUSABLE_ROOTS` (`outsideReusable` in `scripts/lib/verify-reuse.ts` is false for each one). If so, keep only the `LINT_JOBS` whose label is in `READER_JOBS`, plus the recorded doc-reading tests outside a wave, as `rerunReaders` already does for a reuse. Add a test in `scripts/lib/changed-scope.test.ts` that a change of only `docs/backlog/...` and `docs/plans/...` paths gives exactly those jobs. Confidence medium: `READER_JOBS` was written for the reuse, so first confirm that no other lint reads those folders, for example `lint prose style` on idea files.
   **Tier:** needs-user: it skips lint jobs a scoped check runs today
   **Probe:** `worker: bash /verify -- --changed/` or `phase-owner: bash /verify -- --changed/`

## Open questions

1. Should a backlog-only check use the reader jobs only, or should all its lints run 4 at a time during a wave when only one leaf is running (C5 ran alone and still ran them one by one)? **Recommendation:** the reader jobs only. It fixes the cause, it is a path rule the reuse already trusts, and running 4 at a time would still spend about a minute on 21 jobs that read nothing that changed. Confidence medium.

## Ledger watch

OPT-011: not exercised, no phase-owner Bash call ran to its timeout (0 timeout flags); the probe matched only commands that use shell variables
OPT-025: not exercised, C3 read `verify -- --last` once after a passing check, with no hunt for a `no verdict` line
OPT-051: helped, diagnose-background fired 3 times for this story's workers (C1, C2, C5), each after a scoped verify moved to the background; each next call was a wait loop that returned on the verify line; no heredoc call ran to its timeout and deny-stdin-read never fired
OPT-060: helped, the P1 owner ran `follow-ups-prune --stale` and `--clusters` in one call (call 9, 8k) before reading the items, and no checker chain in the flags was spent proving an item stale
OPT-065: helped, lookup-chain fired once for the P1 owner (12:01, around call 14), and no owner chain of 3 or more turns came after it (0k)
OPT-068: helped, 3 worker wait loops (C1 call 83, C2 call 93, C5 call 34) each ended within a poll of the verify line, none ran to its 170 s cap
OPT-071: no effect, trigger not met: 0 tokens of owner one-lookup chains after P1's fire
OPT-085: not exercised, the owner's 4 parallel checker leaves ran scoped checks with 0 test files, so no leaf ran tests; the memory guard stopped no job
OPT-088: helped, all 5 workers ended with `verify -- --changed` (all PASS), and the owner's `--changed` and `--since main` found no lint error in leaf files; no heavy-lock wait (the 170 to 268 s these checks took is time finding 1)
OPT-093: not exercised, the matched grep (C4) searched `full-runs.jsonl` for another story's worktree, and no session corrected a run line
OPT-094: helped, guard-long-read denied C5 twice (whole reads of `W2.md` and `W4.md`); its next call grepped their headings (8k) and then read slices, with no whole reread using `limit`
OPT-106: not exercised, no worker wrapped verify, engine-diff or sweep in a shell `timeout` (C3 wrapped `lint:anchors` in `timeout 120`, and the `timeout 170` loops were waits, not checks), and no engine-diff ran
OPT-120: not exercised, no phase owner ran runner test files; the diagnose-background fires were on workers' verify calls
OPT-122: helped, the P1 owner's one lookup-chain fire came at 12:01, after its opening reads (calls 1-13), not at call 3, and no owner chain came after it (0k)
OPT-123: not exercised, the P1 owner made no run of 10 one-search turns
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
