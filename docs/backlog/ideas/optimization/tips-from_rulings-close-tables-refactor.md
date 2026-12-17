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
2. **Stop the worktree's `AGENTS.md` loading a second time in owners the driver launches.** Two possible fixes; see *Open questions*.
   - (a) Add a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` to `.claude/settings.json`, after checking that a `claude -p` owner started inside a worktree still loads its own copy.
   - (b) Launch the driver's phase owners with the run worktree as their cwd (`scripts/lib/launch-requests.ts`).
   - Confidence: high on the cause, low on which fix works.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 250k weighted tokens per run
3. **The heavy slot when the queue runs stories at once.** The fix is the existing opportunity's: give the queue more slots, or let a phase owner keep working while its `engine-diff` or baseline waits, so a foreground wait does not hold its turn.
   - **Tier:** opportunity: heavy-slot-wait, about 6.3 critical-path minutes per run

## Open questions

- **Sketch 2: settings exclude or launch change?** The exclude is one line, but it might also drop `AGENTS.md` for a `claude -p` owner that starts inside the worktree. The launch change avoids that risk but touches the runner's machinery. **Recommendation:** try the exclude first with one `claude -p` session in a worktree, and confirm its instructions still hold `AGENTS.md`. Confidence: low.

## Ledger watch

OPT-011: not exercised, no Bash call of the 7 owners ran to its timeout; the probe matched `$f` and loop variables set in the same command, and heredoc edit scripts
OPT-051: helped, diagnose-background fired 6 times, once per owner (P1-P6) on its backgrounded start baseline; no owner polled, killed or reran it, there were 0 deny-stdin-read fires, and no heredoc call ran to its timeout
OPT-065: no effect, lookup-chain fired once on each of the 7 owners within its first 2 minutes; 3 of them still chained one lookup a turn after it: P2 #55-57 (46k), P3 #23-25 (53k), P3 fix #17-19 (28k), about 127k
OPT-071: promote, P3's one-lookup chain at #23-25 (3 turns, 53k weighted) came after its lookup-chain fire at 03:09, which meets the 50k trigger
OPT-092: not exercised, every `verify --changed` (P1, P2 #41, P3 #65, P4, P6, P3 fix #29) ran with uncommitted changes, none on a clean tree
OPT-098: not exercised, no owner started a leaf; the probe matched a report line about the context threshold
OPT-102: no effect, P5 #41 still ran `reading.mjs --help` (for `--program`) before its first probe file; P4 #26 probed with no help call
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
