# Tips from the runner-hardening-core run

**Status:** IDEA, 2026-12-08. Written by the retro after a queue run of `runner-hardening-core.md` (planned 04:17 to 04:25 UTC on 2026-12-08, then P1 to 04:37, P2 to 04:46, P3 to 05:17 and P4 to 05:37).
**Related:** [brief.ts](../../../../scripts/brief.ts), [planning.md](../../../meta/procedures/planning.md), [planner.md](../../../../.claude/agents/planner.md), [worker.md](../../../../.claude/agents/worker.md), [conductor.md](../../../../.claude/agents/conductor.md)

## Problem

The run cost about 10.0M weighted tokens and 80.6 minutes: planning 8.1 minutes (the planner and its 8 research units, started in one round), P1 12.3, P2 9.2, P3 30.6 and P4 20.1. Planning, P1 and P2 spent about what their tasks needed: no revision, no trim, no wait on the heavy slot, each full verify about 62 s. Two units of P3 and P4 hold the findings.

1. **F3 and M4 were each planned as one worker and took ten workers between them (about 700k weighted tokens of 4.0M, and about 5 to 8 minutes of P3's critical path).**
   - **The plan.** F3's **May edit** line named 22 files and M4's 24; the largest unit that one worker finished (K2) named 11. The planner knew: F3's item 5 began *This unit is large* and planned for continuations. `npm run brief` printed `[split]` on 8 of the plan's 10 units (planner calls 32 and 43), so the tag marked nothing about these two, and the planner split none.
   - **F3 (P3).** Six workers ran one after another, 04:48:13 to 05:15:39 (27.4 of P3's 30.6 minutes), for 2.35M tokens: 414k, 235k, 487k, 560k, 525k and 130k. Items 1, 2 and 4 could not be green until all three were done, so three handovers passed on a red worktree with nothing committed.
     - The first worker read for all four items (20 calls, 80k of context before its first edit) and landed only item 3: about 150k of its 414k.
     - Two of the six were extra cold starts: the first continuation stopped at 59k of context after the life transitions, and the fifth ran 2.0 minutes on fixtures. With the edits they made taken out, about 200k.
     - Each continuation read the life module again (first continuation call 3, second calls 4 and 5, third call 5), and the fourth read `run-queue-planning.ts` whole (call 6, 9k tokens, 44k carried) after the third had worked in it: about 120k.
     - The conductor wrote five continuation notes (calls 23, 26, 29, 32 and 35, 18k to 24k each): about 105k.
     - Should have cost about 1.75M: four workers, each ending green.
   - **F3's time.** The five handovers took the conductor 2.3 minutes, and the continuations spent 6.7 minutes before their first edits. A sequence planned around a compatibility layer (the life transitions first, then `run-queue.ts`, the phases module and the planning module as three units at once, then the world and the tests) comes to about 19 to 22 minutes against 27.4.
   - **M4 (P4).** Four workers, 05:18:31 to 05:35:31 (17.0 of P4's 20.1 minutes), for 1.68M. The first ran to 130k of context, 30k past its bound, began item 2 at 115k and stopped with only item 1 done: about 100k (low confidence). The conductor then ran items 2 and 3 at once and item 4 after them, which the plan could have named from the start. The order itself was needed, so M4 lost about a minute.
   - **A side effect.** The plan's *Commits* section and F3's item 5 told units to commit in their worktrees, against the conductor's notes. The first continuation stopped to ask, and M4's first worker committed.

2. **M4's first worker read `scripts/run-queue.ts` whole (about 120k weighted tokens; should be about 40k).** Calls 7 to 10 read the file's 1,400 lines in four consecutive ranges (15k tokens, about 42k in call cost and 81k carried over its 39 later calls), though the unit's item gave the line ranges item 1 needed (`Deps` 138-177). The P4 conductor then wrote *Do not read `scripts/run-queue.ts` in full* into M4-D's notes by hand. The worker's agent file already says to list headings and read ranges.

## Sketch

1. **A `large` warning in `scripts/brief.ts`.** In `unitWarnings`, add `large` when a unit's **May edit** line names more than 15 files outside the editor notes, and name it in the header comment's list of warnings. In this plan it fires on F3 (22) and M4 (24) and on none of the other eight (11 at most). Confidence: medium. The planner had already seen that F3 was large, so the tag alone may not change a plan; with the rule below it would.
   **Tier:** unattended

2. **A rule for a unit that cannot be split by file.** In `docs/meta/procedures/planning.md`, beside the `split` rule: a unit whose items cannot each end green on their own (a rewrite of a module's core types, say) is planned as a sequence of units over phases, never as one unit with continuations. The first unit adds the new types beside the old ones, the next units convert the callers and share no file, so they run at once, and the last removes the old types. The same sentence says that a plan never tells a unit to commit. Confidence: medium (the P3 conductor's *Inefficient* line asks for the same).
   **Tier:** needs-user: a rule on what a plan holds, in `planning.md`

3. **Whole reads of a long code file.** A sentence in `.claude/agents/conductor.md`: when a unit's list holds a code file of over 1,000 lines, the notes say to list it with `npm run -s outline -- FILE` and read ranges, never the whole file. Confidence: low (one worker in 18; the rule is already in the worker's file).
   **Tier:** deferred: a later retro finds another worker that read a code file of over 1,000 lines whole, in one Read or in consecutive ranges

## Open questions

1. **Should `split` fire less often?** It fired on 8 of 10 units here, each with more than two items over more than one file, and the planner acted on none. The options: leave it and add `large` (sketch 1); or raise its bound, so that it fires only where a plan should change. **Recommendation:** leave it and add `large`, since changing `split` changes a rule the user set in `planning.md`. Confidence: medium.
2. **Where does `large` start?** 15 files separates this plan's units cleanly, on one run's numbers. A bound on the number of items, or on the lines of the files named, would track a worker's context more closely but costs more to compute. **Recommendation:** 15 files, moved when a later retro shows a miss. Confidence: low.

## Ledger watch

- OPT-003: not exercised, no rows unit in the plan
- OPT-011: not exercised, no Bash call of the 4 conductors ran to its timeout (the longest, the full verify, took 75 s), and each process exited within 1 s of its last entry
- OPT-016: not exercised, no unit of the plan runs `engine-diff`
- OPT-017: not exercised, no unit spent 5 calls correcting a line number or an anchor the plan gave
- OPT-018: not exercised, the planner applied no change in the worktree
- OPT-020: not exercised, no unit touched a judged page
- OPT-021: helped, between starting its 8 research units (04:19:07) and their answers (04:20:09) the planner made 3 calls (`unit-cap`, a `git show`, a grep of the follow-ups, about 1k tokens), none on a file a unit's prompt named, then waited
- OPT-022: helped, all 47 `npm test -- FILE` calls of the 15 workers that ran tests ran under `timeout` (90 to 290 s); no exit 124, so no hung run and no passing file cut off
- OPT-023: not exercised, the planner's 2 rounds of `brief --phase` (4 phases each) printed a brief line for every unit, never *no units to brief*
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` failure
- OPT-026: not exercised, `npm run run-queue` ran the plan, with no runner session
- OPT-027: not exercised, the 4 conductors exited 0
- OPT-028: promote, 4 Edits refused with *has not been read yet* in 3 workers of P3, each on `scripts/lib/run-queue-life.ts` after a `cat` of it: F3 (call 28), its first continuation (calls 12 and 13) and its second (call 14)
