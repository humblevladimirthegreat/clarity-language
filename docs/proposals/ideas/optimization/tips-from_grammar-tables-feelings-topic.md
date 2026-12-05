# Tips from the grammar-tables-feelings-topic run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-feelings-topic.md`. Two planners ran side by side (tag `a` and `trial`), then three plan checks, then phases P1, P2, a second P1 that did nothing, and P3.
**Related:** [run-queue.ts](../../../../scripts/run-queue.ts), [run-queue-state.ts](../../../../scripts/lib/run-queue-state.ts), [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#consolidate), [cli-report.ts](../../../../src/parse/cli-report.ts)

## Problem

The run cost about 8.5M weighted tokens over 49 minutes, from 14:53 to 15:42. Planning cost 3.2M: planner `a` 1.0M, planner `trial` 1.2M, and the checks 0.5M, 0.3M and 0.2M. The phases took 12.8, 9.9, 0.6 and 11.5 minutes. The workers were even within each phase: the slowest unit finished 0.6 to 1.1 minutes after the fastest. P1's 2.8-minute wait on the first full baseline, and the single full verify per phase (2.0 to 2.4 minutes), were needed. No time cause reached 5 critical-path minutes.

**Tokens**

1. **The runner relaunched P1 after P2** (about **70k weighted**, 0.6 min). P2's consolidation (`83892153`) folded both finished phases into one bullet: `- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05.` `planPhases` in `scripts/lib/run-queue-state.ts` read that bullet as phase P1 with 0 units. `runPhases` in `scripts/run-queue.ts` then could not find P2 in the list, so it took the first phase left (`next[0]`), which was P1. Conductor `55507a6a` spent 7 calls (about 70k) finding out that P1 was already done. It also overwrote `tmp/state/full-runs/grammar-tables-feelings-topic-phase-P1.md`, so P1's real report and its *Inefficient* line are lost to this retro. This should have cost nothing. The same bug can come back whenever a finished phase keeps a bullet: P1's consolidation (`9dcf3bd0`) left `- **P1 Surveys.** Done …`. If P2 had then deleted its own bullet, the runner would again have taken P1.
2. **No parse tool prints a failed parse's rejection id** (about **110k weighted**). This is the third retro to see it, after `tips-from_grammar-tables-sakes-restrictors.md` (about 75k) and `tips-from_grammar-tables-comparatives-relations.md` (under 50k). The fix proposed there is still waiting for the user.
   - P1 conductor `d263e860`, calls 10, 13 and 14 (about 50k): it looked for an old `rej.ts` in other worktrees, grepped `parse-core.ts` and `enforce.ts` for the API, then wrote and tested `tmp/scratch/rej.ts`. It also wrote a paragraph into each brief on how to write the probe.
   - S1 to S4: each wrote `rej.ts` again in its own worktree, because `tmp/` is not shared. That is one call each, at 10k to 15k (S2 call 55: 15k), or about 50k in all.
   - P2 conductor `50fbb6c4`: a `sed` pass to rewrite the probe path in each R brief (about 10k).

   With a parse flag, the probe would cost nothing to write. Units would run `node scripts/parse.mjs` the way they run it for accepted spellings.

## Sketch

1. **Let the runner skip finished phases.** The conductor-side half of this fix, deleting finished phases' bullets at consolidation, landed as OPT-013.
   In `runPhases` in `scripts/run-queue.ts`, when the phase just run is missing from the new list, take the first phase that has units (`units > 0`) and that this ticket has not already finished. That means keeping the phases reported DONE on the ticket, beside `ticket.costs`. If no such phase is left, stop with a clear line. Add a test using the P2 plan text from `83892153`. Confidence **high**.
   **Tier:** needs-user: it changes the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`)
2. **Print the rejection id.** This is the same fix as `tips-from_grammar-tables-sakes-restrictors.md` sketch 1. In `describeError` in `src/parse/cli-report.ts`, when the error is a `ConstructionError`, put its id on the error line (`ERROR [blNoHost] …`). In `src/parse/cli.ts`, add `rejection` to the `--json` error object. Then remove the *rejection probe* paragraph that conductors now write into survey and rows briefs. Confidence **high**.
   **Tier:** needs-user: it changes files under `src/`; third retro to measure it, about 0.25M weighted tokens in total so far

## Open questions

1. Should sketch 1 trust the plan or the ticket? Skipping 0-unit phases fixes this case. A finished-phase list on the ticket also covers a finished phase whose bullet still lists its units. **Recommendation:** do both, since a ticket list is cheap and the runner already stores costs per phase. Confidence **medium**.

