# Tips from the grammar-tables-close-refactor run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-close-refactor.md`: one planner with no revision or trim, then phases P1 to P11.
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents), [grammar-tables.md](../../../meta/grammar-tables.md#batch-checks), [engine-diff.ts](../../../../scripts/engine-diff.ts)

## Problem

The run cost 33.7M weighted tokens over 226 minutes, from 20:57 to 00:43. Planning took 24 minutes and 3.3M, and its eight research units ran at once. The phases took 18, 12, 15, 26, 17, 22, 16, 19, 18, 20 and 17 minutes. In P1 to P8, the phase's field unit (F1 to F8) was its slowest worker. F4 and F6 each needed a continuation. The work that adds fields to `types.ts` cannot run as parallel units, so no finding comes from that.

**Token findings**

1. **Row units with nothing to restate.** Three row units ran only to report that none of their rows could be stated. In each case, the previous phase's field unit had already said so under **Fields**: R9 (P6, 19 calls, 148k) and R10 (P6, 14 calls, 109k), from F5's Fields, and R12 (P7, 14 calls, 101k), from F6's. Together they cost about **358k** weighted tokens and none of them restated a row. They should have cost about 0: a note line in the phase's *Settled* section from the conductor, who had already read the Fields report when it wrote the notes. The plan was written before F5 and F6 ran, so the planner could not have seen this. The conductor could.
2. **Site units whose switch needed another unit's file.** In P3, E2's site is called only from `enforce-word.ts`, which belonged to E1. E2 wrote a tested patch in its worktree (22 calls, 167k), and the conductor applied it again after the merge (`c061e5a2`). In P8, E10 could not switch its site without `enforce.ts`, which belonged to E11. It stopped after 8 calls (78k). Together these cost about **245k** weighted tokens, plus the P3 conductor's reapply. They should have cost about 0: the two units' files belonged in one unit, or in different phases. `conducting.md` step 2 tells the conductor to check each code unit's list with `npm run -s deps -- --importers FILE` and `grep -rl` on the changed symbols. Neither the P3 nor the P8 conductor ran `deps -- --importers` once. `.claude/agents/conductor.md` line 10 says to *skip step 2's list of brief contents*, and that list is where the check lives. `npm run brief` does not run the check either.

**Time findings**

3. **The start-of-phase `engine-diff` save never reused its record.** Each phase's conductor ran `npm run engine-diff -- --save --reuse` in the foreground before `unit-worktree add`, as `conducting.md` says for a phase whose engine units run `engine-diff`. In P2 to P11, every one of those runs re-recorded: about 40 s of engine time, 0.7 to 0.8 minutes per call, **about 7.3 critical-path minutes** in all. The previous phase's `--diff --save` had already recorded the same engines. The only commits in between were the consolidation, the phase report and the next phase's opening commit, all under `docs/plans/`. `--reuse` keeps a record only when it ran on HEAD, so any commit at all defeats it. P1's full save (1.5 minutes, on a stale record) was needed. This should have cost about 0.1 minutes per phase.

## Sketch

1. **Drop a row unit that the Fields report already settled.** Add a rule to `docs/meta/grammar-tables.md` (the batch template) and one sentence to `.claude/agents/conductor.md`. When the previous phase's field-unit report lists every row of a row unit as unstatable under **Fields**, the conductor does not launch that unit. It records the rows and the report it relied on in the phase's *Settled* section, and names the dropped unit in its phase report. Confidence: medium.
   **Tier:** needs-user: the conductor drops a unit the plan lists, which removes a step and changes what the conductor may decide without the plan.
2. **Restate the callers check in the conductor file.** Add one sentence to `.claude/agents/conductor.md` beside line 10: *Step 2's check of each code unit's file list is yours, since `npm run brief` does not run it: run `npm run -s deps -- --importers FILE` on each file the unit edits, and `grep -rl` on each symbol it changes. A site whose only caller sits in another unit's file moves to that unit, or to another phase. In this run two site units (P3 E2, P8 E10) could not switch their site without another unit's file.* That is about 3 lines in 1 file. Confidence: medium.
   **Tier:** unattended
3. **Let `--reuse` keep a record across plan-only commits.** In `scripts/engine-diff.ts`, `reusable()` would also keep the record when `git diff --name-only <record head> HEAD` and the working tree touch only paths the engines never read: `docs/plans/`, `docs/proposals/`, `tmp/`. Its test would cover a commit under `docs/plans/` (reused) and a commit under `src/grammar/` (re-recorded). The header comment's `--save --reuse` sentence would change to match. That is about 25 lines plus a test. Confidence: medium.
   **Tier:** needs-user: it skips a re-record that the phase's engine diff is measured against, so it weakens a check if the path list is ever wrong.

## Open questions

- **Where the callers check lives (Sketch 2).** The options are (a) the conductor sentence above; (b) an advisory `caller` warning in `scripts/brief.ts`, given when a file that imports a code unit's **May edit** file is on another unit's list; (c) both. Option (b) would also fire on importers the site switch never needs, and `enforce.ts` imports most of the engine. **Recommendation:** (a) now, and (b) only if a later retro finds a conductor that skipped the check after (a). Confidence: medium.
- **The plan-only path list for `--reuse` (Sketch 3).** The options are (a) a fixed list in `engine-diff.ts`; (b) the opposite approach, re-recording only when the diff touches `src/`, `data/` or `docs/grammar/`. Option (b) is shorter but fails open on a new input directory. **Recommendation:** (a). Confidence: medium.
- `docs/meta/grammar-tables.md` *Checks and commits* still asks for *one `npm test` and one full `npm run verify`* at each phase end. That is why the P10 conductor ran the suite twice (1.0 minute, below the bar for a finding). The `tests-run-twice-at-phase-end` opportunity is marked done, but the batch template was not changed with it.

## Ledger watch

OPT-003: not exercised, no rows unit spent its cap on engine code: the 17 rows transcripts made their first grammar edit by calls 11 to 26, with 1 to 19 engine reads each. R15 reached its cap at 68 calls with 10 engine reads, after its first edit at call 20.
OPT-011: not exercised, no Bash call in the 11 conductors ran to its timeout, and each process exited within 0.3 s of its transcript's last entry.
OPT-013: helped, after each of the 10 consolidations (`5085e15f` to `f8bd7467`) the Phases list held only the phases still to run, and the runner launched each of P1 to P11 once.
