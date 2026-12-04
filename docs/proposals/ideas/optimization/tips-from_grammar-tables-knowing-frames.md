# Tips from the grammar-tables-knowing-frames run

**Status:** IDEA, 2026-12-04. Written by the run reviewer after the audited full run of `grammar-tables-knowing-frames.md` (phases P1 to P5, 2026-12-04 18:37 to 20:13).
**Related:** [count-calls.mjs](../../../../scripts/hooks/count-calls.mjs), [count-calls.test.ts](../../../../scripts/hooks/count-calls.test.ts), [proposal-worker.md](../../../../.claude/agents/proposal-worker.md), [brief.ts](../../../../scripts/brief.ts), [proposals.md](../../../meta/procedures/proposals.md#running-with-subagents)

## Problem

The run cost about 13.2M weighted tokens: runner 0.5M, the five executors 4.7M, and 20 workers 8.0M. The phases took 96 minutes (P1 12, P2 29, P3 14.5, P4 16, P5 24). One cause passed the bar, on tokens. No time cause did. The largest avoidable one, the double test run below, came to about 5 minutes and is a deliberate trade-off.

### Tokens

1. **A worker read for every item before writing any: about 350k weighted tokens (and about 3 min of P2's critical path).**
   - P2, KN1 first worker (agent `a2e4bbd4`, 41 calls, 457k). It read its brief and `m1.md` (calls 3 to 5). Then, in calls 9 to 40, it read engine code for all 13 ids at once: `types.ts`, `scope-profiles.ts`, `scope-rows.ts`, `translate-pairs.ts`, `enforce-rows.ts`, `enforce-structure.ts`, `sets.generated.ts` and the `wordRules` hooks. It reached 106k context at call 40, so the cap hook told it to stop, and it stopped with no row written and a clean tree (call 41).
   - Its report was a full plan: each row's slot, set, class key, reach, cite and witness. The executor pasted that into a continuation note (P2 executor, call 60). The continuation worker (agent `a8f633f2`, 50 calls, 614k) then read most of the same files again before writing.
   - Should have cost: one worker that wrote each row once it knew that row's fields, with about the continuation's cost plus some reading, so 650k to 750k against the 1.07M spent. The wave ended at 19:07:46, when the continuation finished. RS1, the slowest of the other three units, ended at 19:03:57.
   - Why: `proposal-worker.md` says *Build and check one item before you read for the next*, but nothing checks it before the 40-call reminder. That reminder looks only at context size, and KN1 was still under 100k at call 37. The brief also lacked what *Running with subagents* step 1 asks for when all of a unit's items write one file: probe output for each engine site its rows must match. The P2 notes gave the parser sets (`DIRECTIVE_ACTS`, the channel and time-hinge lists), but not the per-row class keys or partner shapes. So the worker went looking for both at once.

### Time (below the bar, for the record)

- **`npm test` and then a full `verify` that runs the tests again.** The test suite ran twice in P2 to P5: `npm test` took 1.3 to 2 min, and then `verify --allow-generate` runs `npm test` again as a build job. In the three phases where `npm test` passed (P3, P4, P5), it added about 4.8 min in total. In P2 it caught the `scope-rows.test.ts` failure before a full verify, which is the reason `proposals.md` *Commits* step 6 runs it. Not proposed as a fix.

## Sketch

1. **Hook: warn early when nothing has landed.** In `scripts/hooks/count-calls.mjs`, keep a second counter per agent: the calls since the worker last wrote a file. A write is an `Edit` or `Write` call, or a `Bash` command with `sed -i`, `> path`, `>> path`, `cat > … <<`, or a `python3 -` heredoc that calls `open(…, "w")`. When it reaches 20 calls with no write, return one `additionalContext`: *You have made 20 tool calls and written nothing. Write and check your first item now from what you have read. If no item can be written yet, stop and report **left:** and **read:**.* Fire it once per agent, so it cannot become noise. Cover both outcomes in `count-calls.test.ts`: a run of 20 reads fires it, and a write at call 15 resets the counter.
   - On this run the hook would have fired for KN1 at call 20. By then it had read the `stance` and MAY material (calls 5 to 8) and `types.ts`, enough for the `overlay.may.th` set row.
   - The M1 to M4 survey units, which wrote their run-state file only at the end (calls 41 to 54), would also get it. That is wanted: a survey that writes item 1's section first leaves something behind if it stops.
2. **Agent file: name the failure.** In `.claude/agents/proposal-worker.md`, after *Build and check one item before you read for the next*, add: *Do not survey the engine code for every item first. Read what the first item needs, write it, check it, then read for the next.*
3. **Brief: flag a rows unit with no engine-site probe.** In `scripts/brief.ts` `unitWarnings`, add a `probe` warning. It fires when the unit's **May edit** names a file under `src/grammar/`, the paragraph counts more than about 8 ids, and the `--notes` file for the unit is missing or names no `src/` file. The executor sees it on the summary line and either adds probe output to the notes or knowingly launches without it.

## Open questions

1. **What should count as a write for the hook?** The options are `Edit`/`Write` only; those plus the `Bash` shapes above; or a `git status --porcelain` check in the worker's worktree, run when the reminder is due.
   **Recommendation:** `Edit`/`Write` plus the `Bash` shapes. Workers here wrote with heredocs and `python3` as often as with `Edit`. The hook input's `cwd` is the session's, not the worktree's, so `git status` would need the worktree path from the brief. Confidence **medium**.
2. **At how many calls should it fire?** 15, 20 or 25.
   **Recommendation:** 20. KN1's first row was writable by about call 12. The survey units' first section was writable by about call 20, and 15 would fire on surveys that are going fine. Confidence **low**: this rests on one run.
3. **Is the `probe` warning worth adding beside the hook?** The hook stops the waste after it starts. The warning stops it before launch, but its trigger is a guess about the notes' text.
   **Recommendation:** do sketch 1 and 2 first, and add 3 only if a later review finds another rows unit that spent its cap reading engine code. Confidence **medium**.
