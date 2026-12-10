# Tips from the calculated-points run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `calculated-points.md`: one planner (opus, five research units, no revision or trim), then phases 1 to 3. The retro pack and the ledger triage both refused ("the backlog store is at version 3 and this code is at version 4"), so the measures come from `token-report --session` over the four sessions, and every open ledger entry was judged by hand.
**Related:** [brief.ts](../../../../scripts/brief.ts), [backlog.md](../../../meta/procedures/backlog.md), [queues.md](../../../meta/procedures/queues.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $21.98 and 7.0M weighted tokens: planning 13 minutes ($5.74), P1 14 minutes ($4.59), P2 16 ($7.26), P3 10 ($4.39). Every gap over 2 minutes had workers running behind it. No time cause reaches 5 critical-path minutes. The broken baseline `tsc` that all three *Inefficient* lines name is already a follow-up (2026-12-10, `calculated-points.md` P1). The four trims of the planner definition in P3 (conductor calls 40-45, about 66k, about 45k avoidable) fall under the threshold.

### Tokens

1. **The plan missed the store-version raise that E1's schema change needed, so the conductor worked it out and wrote it by hand.** E1 added fields to `stepCostSchema` and `phaseCostSchema` in `scripts/lib/backlog-schemas.ts`. `backlog.md`'s *The store* (its **Versions** bullet) says a schema change raises `scripts/lib/backlog-store-version.json` and adds an upgrade step. Neither file was on E1's **May edit** line, and the section never reached E1's brief: its tag is `edits=scripts/lib/backlog-store*.ts`, which `backlog-schemas.ts` does not match. In P1 the conductor (272836da, calls 25-41, 17 calls at 58-75k of context) checked E1's diff, found the rule, read `conducting settle-decision`, read the upgrade steps and the store tests, then added the raise, an upgrade step and a test to E1's worktree. That cost about 179k weighted tokens, plus about 2 minutes on the critical path (E1 handed back at 17:31:30; the merge started at 17:33:31). Done inside E1 from its brief, it would have cost about 45k, so about 130k was avoidable. The raise also left the run worktree at a store version that the retro tools refuse (follow-up of 2026-12-10, retro of `backlog-store-cloud.md`).
2. **The planner ran its own lookups one turn at a time, around and after its research round.** The planner (4d312cd4) started its five research units at once (calls 4-8). Then it read `run-queue-phases.ts` and `run-queue-state.ts` while the units covering them were still running (calls 15-16). After the answers came back it made 11 more lookups (calls 17-27), one per turn, at 103-145k of context. Those calls are `jq` over `full-runs.jsonl`, greps for `.points` and `phasePrice`, procedure slices and an outline. Each turn re-read the context, about 12k weighted, so the 13 turns cost about 160k in re-reads alone (the turns total about 480k, mostly the plan's thinking). Gathered into 2 or 3 calls, the re-reads would have cost about 35k, so about 125k was avoidable, plus about 2 of the planning step's 13 minutes. `queues.md`'s *Research* already says the planner does not survey the code in turn and reads no file a unit's prompt names while the units run. It does not say to gather the reads left after the answers into one call.

## Sketch

1. **A `store` brief warning, and the store section matched on the schema file.** In `scripts/brief.ts`, `unitWarnings()` adds a `store` warning to a unit whose **May edit** line names `scripts/lib/backlog-schemas.ts` but not `scripts/lib/backlog-store-version.json`: *a schema change raises the store version and adds an upgrade step (backlog.md, The store): list `backlog-store-version.json` and `backlog-store.ts`, or say why the schema change needs no raise*. The planner sees it at its `brief --phase` run, before the commit. In `docs/meta/procedures/backlog.md`, the tag of *The store* becomes `edits=scripts/lib/backlog-store*.ts, scripts/lib/backlog-schemas.ts; runs=run-queue`, so the unit's brief carries the rule too. About 25 lines and a test. Confidence: medium.
   **Tier:** unattended **Probe:** `edit scripts/lib/backlog-schemas.ts`
2. **The planner gathers its own reads into one call.** In `docs/meta/procedures/queues.md`, *The planner*, *Research*, the sentence *It writes the plan from the answers and reads source itself only where…* goes on: *and it gathers those reads into one call, the commands chained, rather than one lookup per turn.* This tightens a sentence already there. Confidence: medium.
   **Tier:** unattended **Probe:** `agent planner`

## Open questions

1. **Sketch 1: the warning, the tag, or both?** The warning reaches the planner, who can put the version files on the unit's list; the tag reaches the worker, who still cannot edit files off its list. **Recommendation:** both: the warning is what prevents the hand fix, and the tag costs about 1k tokens only in briefs that touch the store. Confidence: medium.
2. **Sketch 2: a sentence or a nudge?** A once-per-agent nudge after about 6 lookups in a row with no write would carry this better, but `count-calls.mjs` counts only workers and checkpoint writers, and the planner runs as a main session, which it skips. **Recommendation:** the sentence now; make the nudge a `deferred` change if a later retro finds the same chain in a planner. Confidence: medium.

## Ledger watch

- OPT-026: not exercised, a run-queue run has no runner session transcript
- OPT-040: not exercised, no worker ran `sweep`
- OPT-041: helped, the P2 conductor read P1's *Inefficient* line (call 7) and the P3 conductor read P2's; the baseline-`tsc` lesson reached all 5 P2 units and 4 P3 units, and P2's lesson about other units' tests reached all 4 P3 units; no P3 report names either cost again
- OPT-043: not exercised, the planner's `brief --phase` printed no `checks` warning; no `round-trip` ran
- OPT-044: not exercised, no conductor settled a decision whose answer was a measurable value
- OPT-045: not exercised, no `lint:cheat-sheet-print` ran
- OPT-046: helped, the baseline stopped at `tsc` and 2 workers (F2, R1) got the unbaselined note; neither searched `verify-last.log` or set edits aside; F2 spent 1 `verify --last` call (12k)
- OPT-048: helped, the planner ran `brief --phase` twice (calls 29-30) and spent 0 calls trimming cites or merging items
- OPT-050: not exercised, every `npm test` piped through `tail` (2 conductors, G1) passed
- OPT-051: no effect, 3 `diagnose-background` fires, one on each conductor's background baseline verify; each conductor went on writing briefs and read the saved output once; 0 `deny-stdin-read` fires, 0 timeouts
- OPT-053: not exercised, no unit spent 5 calls tracing a claim its brief stated and the code contradicted
- OPT-054: helped, E1 added fields to `StepCost` and `PhaseCost`, and its edit list named the 8 test files that compare them whole; no conductor fitted tests by hand after a merge, and P1's first full `npm test` passed
