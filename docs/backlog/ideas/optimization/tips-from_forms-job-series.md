# Tips from the forms-job-series run

**Status:** IDEA, 2026-12-21

**Related:** `scripts/unit-worktree.ts`, `scripts/hooks/context-threshold.mjs`, `.claude/agents/phase-owner.md`

The run took 3 phases, 11.5M weighted tokens and $31.10. No time finding reaches 5 critical-path minutes. The 78-minute wait before phase 3 was the queue holding at the 7-day ceiling (runner log, 14:40 to 15:58 ET). The 23-minute wait before the phase-2 rebase was a manual reload from the UI. The P1 leaves' 460 s scoped verifies were C3 and C4, and both ran beside the longer C2. C2 (32 min) was work the task needed.

## Problem

1. **Workers made lookup chains, one lookup a turn** (open opportunity `worker-lookup-chains`). The pack flags these chains:
   - P1 C2 `a9b42ac5`: calls 132-134, 142-144 and 155-157, 110k weighted, at 100k to 150k of context.
   - P1 C4 `abd73882`: calls 44-46 and 66-69, 54k.
   - P1 C3 `ad5c62b3`: calls 8-10 and 15-17, 34k.
   - P2 C7 `af6a1e49`: calls 48-51, 95-97, 104-106, 127-129 and 139-141, 165k.

   That is about 363k weighted in total. Batched into one turn each, they would have cost about 130k, so about 230k was avoidable. The `lookup-chain` nudge still fires only for main sessions and phase owners, so no worker got it.
2. **P3's scratch probe printed its whole output** (owner `a19e6c51`, calls 24, 25 and 30). Calls 24 and 25 ran `tmp/scratch/fjs-p3/probe.ts` on texts untraded and under the trade and printed both result sets whole. Call 30 printed the act-word probe in full. Together that was about 9k tokens of results, carried to the phase's end: about 97k weighted. The owner wanted only the texts whose value changed under the trade. Printed as a diff, the same calls would have cost about 25k, so about 70k was avoidable. The phase report also names a grep that printed `reach.ts` reader lines whole.
3. **`grammar-exceptions --write` is still missing from `POST_MERGE_GENERATORS`** (owner `a91b09d4`, calls 148-151). This is the second retro to find it; `tips-from_rulings-time-on-stance-words.md` found it first, and that fix is still waiting for the user. The series flip changed the rows' exception fields. `unit-worktree merge --generate` did not rewrite `docs/meta/grammar-exceptions.md`, so the phase's first full verify failed on that page alone (2.5 min). The owner then ran `--check` and `--write`, committed, and ran the full verify again. That cost about 81k weighted at 246k of context, plus about 2.5 critical-path minutes. With the generator on the merge list, it would have cost nothing.

## Sketch

1. Fire the `lookup-chain` nudge once per worker transcript, keyed by agent id. The place is `chainDue` in `scripts/hooks/context-threshold.mjs`, and story `worker-lookup-chain-nudge` already holds this fix. Confidence: high on the cause, medium on how much the nudge saves, since OPT-065 shows owners that still chain after it.
   **Tier:** opportunity: worker-lookup-chains, about 230k weighted tokens per run
2. Add one sentence to `.claude/agents/phase-owner.md`: a scratch probe that compares two runs, or lists many values, prints only the lines that differ or a count. Both runs go to files under `tmp/scratch/` first. Confidence: low that this recurs at this size; it happened in one phase.
   **Tier:** deferred: a later retro finds a phase owner or worker whose scratch probe prints 3k tokens or more in two or more calls
   **Probe:** `phase-owner: bash /tsx\s+\S*probe/` or `worker: bash /tsx\s+\S*probe/`
3. In `scripts/unit-worktree.ts`, add `{ script: "grammar-exceptions", args: ["--write"] }` to `POST_MERGE_GENERATORS`, after `grammar-rows`, with a case in its test. This is the same sketch as `tips-from_rulings-time-on-stance-words.md` #2. Confidence: high.
   **Tier:** needs-user: it changes what a merge writes and commits, which is not one of the unattended kinds
   **Probe:** `phase-owner: bash /grammar-exceptions -- --(write|check)/` or `worker: bash /grammar-exceptions -- --(write|check)/`

## Open questions

- Should sketch 2 go in the agent file, or in a hook that warns on a large Bash result from a `tmp/scratch` script? **Recommendation:** the agent file, and only once the deferred trigger is met. A hook would also fire on probes whose whole output is the point. Confidence: low.

## Ledger watch

OPT-011: not exercised, no phase owner's Bash call ran to its timeout (no `timeout` flag); the matches are loops over set file names
OPT-025: not exercised, C7's reads of `verify-last.log` (calls 123-125) chased real `grammar rows | findings` lines its flip caused, not a `no verdict` sentence
OPT-046: not exercised, C7 read `verify-last.log` for findings its own change caused (84 new), not to learn whether unbaselined keys were its own
OPT-051: helped, `diagnose-background` fired 2 times (C3 17:52:59, C4 17:56:58), and each leaf then waited with two bounded `until grep` polls (C3 calls 33-34, C4 calls 74-75) with no rerun; no `deny-stdin-read` fire
OPT-065: no effect, `lookup-chain` fired in each owner, and one-lookup chains after the first fire still cost P1 60k (calls 14-18), P2 211k (calls 21-23, 26-28, 61-63, 68-70, 141-144) and P3 68k (calls 26-28, 59-61)
OPT-071: no effect, after the re-armed second fire P1 made no flagged chain, but P2 still made chains of 187k (calls 26-28, 61-63, 68-70, 141-144) and P3 one of 37k (calls 59-61)
OPT-085: not exercised, P1 started 3 test-running leaves under the cap of 8; the memory guard stopped no job
OPT-097: not exercised, P1 started its three leaves (C2, C3, C4) in one wave, no more than may run at once
OPT-120: not exercised, no phase owner ran runner test files; the 2 `diagnose-background` fires were workers' scoped verifies
OPT-123: not exercised, trigger not met: P2 past 150k made one 4-turn chain (calls 141-144, 81k) and P3 one 3-turn chain (calls 59-61, 37k), not 10 turns or 200k
OPT-125: not exercised, no session deleted a test file; P2 (calls 146-147) and C8 named the changed tests to `test-doc-reads -- --write`
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
