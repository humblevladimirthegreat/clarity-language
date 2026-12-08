# Tips from the vowel-series-principle run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `vowel-series-principle.md` (planning twice, 21:32 to 21:39 and 21:50 to 21:53 UTC on 2026-12-07, then phase 1, 00:22 to 00:55 UTC on 2026-12-08).
**Related:** [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [run-queue.ts](../../../../scripts/run-queue.ts), [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs)

## Problem

The run cost about 3.3M weighted tokens: the first planner 0.6M and its four research units 0.46M, the second planner 0.4M and its five research units 0.43M, the conductor 0.4M, and the six workers 1.0M. Between planning and the phase, the story waited off its slot for `ending-grades-principle` to merge, as the footprint rule asks. The phase took 33.7 minutes: 9.6 before the workers started, 6.3 for the wave (V1 was the slowest), 1.8 for the merge and R1, 9.4 for the style tail, and 6.6 for `npm test`, the full verify and the report.

1. **The runner planned the story twice (about 0.83M weighted tokens, nearly all avoidable; 2.9 minutes, off the critical path).** The first planner (session `27d5e504`) committed the plan at 21:39, after it had run `plan-check` and `brief` on it with no issue. A stop in another slot was ending the run, so the runner logged *the runner is stopping; vowel-series-principle goes on at the plan check, with no stop recorded*. `checkStop(story, "the plan check")` in `queueRunChecked` halts with the story's status still `todo`, and the next launch (21:50) calls `plan()` for a `todo` story, which starts a fresh planner in `plan` mode. Nothing in its prompt said a plan was there. The second planner (session `cec97942`) read the planning pages again, started five research units (430k), and found the committed plan only at calls 16 to 20. It then checked the plan against its units and changed 6 lines of it. The plan check, which is a script, passed on the next step and would have passed on the first plan.

2. **Two workers reworded a sentence that a grammar row quotes, and each learned it from a failed scoped verify (about 58k weighted tokens, about 45k avoidable; 1.9 critical-path minutes).** The row `hook.ual` in `src/grammar/hooks/core.ts` cites a sentence of `extra-noun-hooks.md`. H1 reworded it, and its scoped verify (2.0 minutes) failed the `grammar rows` job with *the section no longer holds "…"*; it read the log, updated the row's quote and ran the verify again (calls 14 to 19, about 23k, 2.0 minutes beside V1, so not on the critical path). The style tail S9 then reworded the same list items, failed the same job after a 2.6-minute verify, restored them and ran its checks again (calls 19 to 22, about 35k, 1.9 minutes on the critical path). The phase report's *Inefficient* line names S9's rerun. `npm run -s grammar-rows -- --check` prints the same finding in 6 seconds, and `grammar-rows -- --prose`, which H1 ran first, does not look at cites. The cost is at the edge of what counts as a finding, so the fix is deferred.

3. **The phase waited 8.3 minutes for the one heavy slot (critical path).** The start baseline's build asked for the slot at 00:22:46 and waited 5.9 minutes behind builds of `mind-map-view` and `scope-traits-glossary`, then ran 2.8 minutes; `unit-worktree add` waited for it, so the five workers started at 00:31:43. After the tail, `npm test` waited 1.2 minutes and the full verify's build 1.2 more. This is the open opportunity `heavy-slot-wait`. With a second slot the phase would have taken about 25 minutes. The `npm test` itself (3.0 minutes with its wait) ran because the plan's *Checks* said *one `npm test`, then one full verify*; `follow-ups.md` already lists that stale wording.

## Sketch

1. **A story halted at the plan check goes on there, with no new planner.** In `plan()` of `scripts/lib/run-queue-planning.ts`: when the run worktree already holds the story's committed plan (`planText(cwd, id)` is not null), the planner's result file reads `planned`, and the story has a planner session on record, skip the planner launch and call `queueRunChecked` with the saved result and that session. A revision, if the check asks for one, then resumes the session that wrote the plan. Alternatively `halt` could save a status of its own for *planned, not yet checked*. About 15 lines and one test. Confidence: **high** on the cause, **medium** on the shape.
   **Tier:** needs-user: the fix is in the runner's machinery (`scripts/lib/run-queue-planning.ts`)

2. **Check the rows before the scoped verify.** In `.claude/agents/worker.md`, extend the bullet on `grammar-rows -- --prose`: in the same Bash call, also run `npm run -s grammar-rows -- --check | tail -5` (6 s). A `[cite] … the section no longer holds "…"` finding names a row that quotes a sentence you reworded: put the quoted words back, or update the row's quote when the row file is in your **May edit** list. In `.claude/agents/style-editor.md` step 10, add the same check before the verify, with *put the quoted words back* as the only answer. Confidence: **medium**.
   **Tier:** deferred: a later retro finds another worker or style tail that reran a scoped verify after breaking a row's cite quote

3. **A second heavy slot**, as the ledger's opportunity describes.
   **Tier:** opportunity: heavy-slot-wait, 8.3 critical-path minutes

## Open questions

- **Should the planner also guard against a plan that is already there?** The options are: (a) the runner fix alone, as in sketch 1; (b) also a sentence in `.claude/agents/planner.md`: when the plan file exists on the branch at the start, an earlier session wrote it, so run `plan-check` and `brief` on it, fix only what they flag, and start no research units. (b) covers any other path that relaunches a planner, but it also makes a planner trust a plan whose story the user has since rewritten. **Recommendation:** (a) alone, confidence **medium**: the queue log shows one such halt in two days, and the runner knows for certain whether its own planner wrote the plan.

## Ledger watch

- OPT-003: not exercised, no rows unit; three `brief --phase 1` runs printed no `probe` warning
- OPT-011: not exercised, no Bash call ran to its timeout, and the conductor exited 1 s after its report
- OPT-016: not exercised, no continuation and no `engine-diff` in this run
- OPT-017: not exercised, no unit moved a declaration, and none spent 5 calls on an anchor (H1 spent 4 calls after a verify that failed on a cite and two link lints)
- OPT-018: not exercised, both planners edited only the plan file, and no count from a trial went wrong
- OPT-020: helped, P1, L1, J1 and H1 ran `--prose` on their pages before the scoped verify; J1's run found 1 sentence with no verdict, J1 reworded it and saw 0 on the rerun 14 s later, and no verify failed on a verdict (H1's and S9's `grammar rows` failures were a row cite, finding 2)
- OPT-021: helped, about 25k weighted tokens against the 120k of its cause, over 2 planners: while its units ran, the first planner read one 17-line slice of `cheat-sheets.md`, and the second read 220 lines of `cheat-sheets/vowels.md` (4k tokens) in the message that started them; each file was named in a unit's prompt
- OPT-022: not exercised, no worker ran `npm test -- FILE`
- OPT-023: not exercised, no `brief --phase` run printed *no units to brief*
