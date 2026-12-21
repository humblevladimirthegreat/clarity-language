# Tips from the run of decisions-fork-point-and-merge

**Status:** IDEA, 2026-12-21.

The run took one phase, $7.87, 2.60M weighted tokens and 66 min. Its critical path was 66 min: the owner's 31 min plus the slowest leaf's 34 min (C2). Most of the phase went on waiting for memory. Another run's full verify (`.claude/worktrees/cloud-optimize-after-landing`, 6.7 GB, per the memory guard's log at 14:20) held the machine under `HEAVY_MIN_FREE_MB`. Both leaves' scoped checks and the owner's phase-end full verify each waited the full 10 min and gave up with exit 69.

## Problem

1. **Scoped checks waited on the heavy-run memory floor, and one was rerun after it gave up** (tokens and time). This cost about 320k weighted and about 20 critical-path min. It should have cost about 30k and about 5 min.
   - **C1 (`a5cf86cf`).** Call 50 ran `verify -- --changed` in the foreground and sat about 11 min until the call moved to the background. The prompt cache expired, so call 51 cost 155k to rebuild context. Calls 52-56 and 58 searched `verify-last.log` for why no PASS line came. Call 57 then ran the same tests with `npm test -- FILE`, which takes a test slot but does not wait for memory, and they passed.
   - **C2 (`a5432f9d`).** Call 42 did the same: 11 min, then a 102k rebuild at call 43. After the `gave up` line, call 46 reran the check ("one rerun"), and calls 47-50 polled it for about 13 more min until it gave up again. That is about 66k weighted, and it made C2 the leaf the owner waited on. Its last 13 min were past C1's end, so they were critical-path minutes.
   - **Why.** The gave-up line in `scripts/lib/heavy-lock.mjs` (`waitForMemory`, line 780, and the heavy wait at 728) ends with "Free memory (a stray test shard, probe or language server), then run it again". It does not name what holds the memory. Here the holder was another run's guarded job, which a worker can neither free nor outwait in one rerun. `conducting.md` says "find what holds the memory rather than retry", but neither `worker.md` nor `phase-owner.md` says it, and the message says the opposite. The scoped check's test step also waits for the heavy run's floor (50% of memory), while the same files run under `npm test -- FILE` with no memory wait at all.
2. **The owner started a full verify into memory it already knew was short** (time). This cost 10 critical-path min. It should have cost about 1 min. At call 68 (14:24) the owner ran the phase-end `npm run verify | tail -15` in the foreground. Both leaves had just reported that their checks gave up on memory, and the other run's verify still held 6.7 GB. The verify waited 10 min and exited 69. Only then did call 69 check `free -m` and `ps`. Calls 70-73 then ran `verify --since main` and the full verify again once memory came back. The `| tail` hid the "waiting for memory" line, which prints at once, until the 10 min were up.

## Sketch

1. **Name the holder in the memory wait and gave-up lines, and stop asking for a blind rerun** (`scripts/lib/heavy-lock.mjs` and `scripts/lib/heavy-lock.test.ts`). The waiting line and the gave-up line both name the largest guarded job from the guards' readings in `tmp/state/mem-guard-jobs/` (`peerReadings` in `scripts/lib/mem-guard.mjs`): its checkout, its command and its GB.
   - When that job belongs to another checkout, the gave-up line replaces "then run it again" with "it is another run's job: wait for it to end (`npm run machine-load -- --status`) and run once more; for a scoped check, run its test files with `npm test -- FILE`".
   - The line keeps its `gave up after` prefix, which the wait loops grep for.
   - This would have saved C2's rerun (about 66k, about 8 critical-path min) and pointed C1 at call 57 four calls sooner. Confidence medium.

   **Tier:** unattended
   **Probe:** `report /waiting for memory|exit 69/i` or `bash /until grep -qE? "verify.*gave up/`
2. **Check memory before the phase-end heavy run** (`.claude/agents/phase-owner.md`, one sentence). "When a leaf reports that a check gave up waiting for memory, read `npm run machine-load -- --status` before your full verify, and start it only once the holding job has ended." This would have saved the owner's 10 min at call 68. Confidence medium.

   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm run verify/` or `report /gave up .*memory/i`
3. **Size the scoped check's memory floor to the scoped job** (`scripts/lib/heavy-lock.mjs` `waitForMemory`, `scripts/verify.ts`). The test step waits for a floor sized to its own test files (the memory guard notes each scoped check's size and peak in `tmp/state/mem-guard.jsonl`), not for the 50% a full verify needs. With that floor, both leaves' checks would have run at once, as their `npm test -- FILE` did. This would have saved the 257k of cache rebuilds and about 10 critical-path min. Confidence low: it loosens a guard that was set after the machine ran out of memory.

   **Tier:** needs-user: it changes how the shared memory guard admits work beside other runs, a spending and safety call
   **Probe:** `report /waiting for memory/i`

## Open questions

- **Sketch 1 or sketch 3 first?** Sketch 1 stops the rerun and points to the test-file run, but each scoped check still sits 10 min first. Sketch 3 removes the wait but needs the user to accept a looser floor. **Recommendation:** apply 1 now and keep 3 for the user, whose data in `tmp/state/mem-guard.jsonl` (scoped peaks) would settle it. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout on an empty file variable. The probe matched loops and heredocs that set their variables in the same command.
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, no `grammar rows` job failed. C1's reads of `verify-last.log` (calls 52-55, 58) looked for the memory gave-up line, not a no-verdict sentence.
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, no unbaselined-key note came up. C1 searched `verify-last.log` for the memory gave-up line.
OPT-051: helped, diagnose-background fired twice (C2 at 14:01, C1 at 14:04, each on a scoped verify moved to the background). Both workers then waited on the moved task (C2 call 43, C1 calls 51 and 53) rather than rerunning it blind. The owner's three heredoc calls ran to no timeout, and deny-stdin-read had 0 fires.
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: no effect, lookup-chain fired once on the owner, at 13:43 just after it started its leaves (call 21). Two one-lookup chains of three turns still came after it: calls 28-30 (27k) and 36-38 (30k).
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: promote, after the owner's lookup-chain fire at call 21, its one-lookup chains cost 57k (calls 28-30 at 27k, calls 36-38 at 30k), over the 50k trigger.
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, the owner started two workers (C1, C2) in one wave, under the leaf cap. The memory shortfall came from another run's verify, not a third leaf.
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, the owner merged no leaf after a rebase. The match was `remove D3SCRATCH --force` on a scratch probe unit (call 73).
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: helped, C1 and C2 made 11 test-file edits. Their scoped checks' 24 lint jobs passed, with no cite-backlog or `epic-folders.test.ts` failure, and no `sed -i` rename touched `scripts/lib/*.json`.
OPT-119: not exercised, probe matched nothing
OPT-120: no effect, the owner's first runner test run (call 45: `run-queue.test.ts` and two gate test files) had no `--test-timeout`, though it did not hang. C2's call 40 carried the flag.
OPT-121: not exercised, probe matched nothing
OPT-122: no effect, lookup-chain fired after the opening (at call 21, not call 3), but two chains of three turns (57k) followed.
OPT-123: not exercised, the owner's context peaked at about 147k, never past 150k.
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: helped, the owner ran no `verify --since main` or full verify before the phase's end. The full verify (call 68) and the `--since main` (call 70) came only at the end, and the clusters were checked by the leaves' scoped checks.
