# Tips from the run of rulings-close-tables-refactor

**Status:** IDEA, 2026-12-16.

The run used six phases and one phase-3 fix, each a lone phase owner with no subagents, launched by the driver session: $42.42, 7.5M weighted tokens, about 95 min. Every owner but P6 ended at 186k to 218k of context. File closure held (3 reads, 2k). The mean cluster ratio was 4.87 over 9 spans in 6 phases (`CLUSTER_FACTOR` 2.5). That mean is pulled up by three small spans (P6 C6 14.9, P5 C4 6.3, P1 C1 5.7), where fixed costs dominate. Weighted by tokens, it is 779k of growth over 280k read, or 2.8.

## Problem

**Tokens**

1. **The gate failed on tests that fail on `main` as well, which cost a fix session (436k weighted, about 8 critical-path minutes, plus a second gate run).**
   - What happened: after P3's handoff, `phaseGate` (`scripts/lib/run-queue-phases.ts`) ran `verify --since main --reuse`, which passed. It then ran the full `npm test`, which failed in `backlog-store-backup.test.ts` and 21 other files that replay git recordings (`tmp/state/full-runs/rulings-close-tables-refactor-phase-3-gate.txt`).
   - Why they failed: `main` had taken the store to version 10 (ab48f2e6a) but re-recorded only five git modules, so twenty modules still held version 9. The story touches none of them.
   - The fix session (ad805e45, 31 calls) spent #2-#19 working out that the failures came from `main`: test log slices, `git-replay.ts`, a blob-hash probe and `git log` chains (#17-19, 28k). It then re-recorded the twenty modules (#21-24) and handed off.
   - Should have cost: nothing for this story. A gate that counted only failures new against `main` would have passed, as `verify --since main` did.
   - `main`'s later bd133d70d (`verify --changed` runs a test whose recorded reads hold a changed file) may stop such a commit from landing in the first place.
2. **Every owner's first Read-tool call on a worktree file loaded the worktree's `AGENTS.md` a second time (about 250k weighted).**
   - Same cause as sketch 1 of `tips-from_rulings-compounds-pronouns.md`, and still not fixed. The owners are subagents of the driver session, whose cwd is the main checkout, so their first Read or Edit under `.claude/worktrees/rulings-close-tables-refactor/` adds that worktree's `AGENTS.md` as nested memory.
   - Each load added about 13k tokens of context that no result explains: P1 at #41-43 (157k to 171k), P2 at #9-11 (55k to 73k), P3 at #33 (122k to 142k), P4 at #21 (85k to 98k) and the P3 fix at #28.
   - Cost: about 85k in cache writes, plus about 163k in cache reads over the roughly 120 API calls that carried it.
   - The P1 and P2 reports say the extra context ended each phase about half a cluster early, which adds phase starts on top of the token cost.
   - Should have cost: 0. The main checkout's copy, which is the same text, is already in each owner's system prompt.

**Time**

3. **Waits for the heavy slot behind stories running beside this one in the queue (about 6.3 critical-path minutes).**
   - From `tmp/state/heavy-runs.jsonl`: P3's `engine-diff --diff` waited 206 s (asked at 03:18, call #66, the 4.4-minute gap) behind `banner-title`'s build and `rulings-knowing-frames`' baseline. The pack counts 5.4 minutes of waiting in P3 and 0.9 in P2 (`engine-diff`, 57 s).
   - P1's 164 s wait was on its background baseline while the owner mapped its work, so it does not count.
   - Should have cost: close to 0. The queue running several stories at once is the cause the `heavy-slot-wait` opportunity names, seen again.

## Sketch

1. **Gate only on test failures that are new against `main`.**
   - Change: in `phaseGate` (`scripts/lib/run-queue-phases.ts`), when the full `npm test` fails, rerun the failing files that `testFailureLines` (`scripts/lib/phase-gate.ts`) names on a detached checkout of `main`. Drop the files that fail there too, and log each one as a baseline failure.
   - Also: `testIssue` names the baseline files, so the fix session starts from that list rather than from the test log.
   - Confidence: medium. The cause recurs only when `main` lands broken, and bd133d70d may make that rare.
   - **Tier:** deferred: a later retro finds a gate or fix session spent on test failures that `main` has too. **Probe:** `report /gate.{0,60}(from|on) .main/i`
