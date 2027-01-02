# Handoff: solver-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 2 done.

**Landable cut:** C18 (D1, D2, D4, D5, D6, D7, D8, D10 hold through it). The whole truth check still fails (C19).

## Work map

- D1 (every item of Part 1): C1, C2, C3, C4, C17; holds.
- D2 (a test and the claims for each of Part 1): as D1; holds.
- D3 (`npm run full-check -- --check truth-check`): C19; open, 106 differences.
- D4 (`npm test -- src/argument/ending.test.ts`): C1; holds.
- D5 (every item of Part 2): C5, C6, C7, C13, C14, C15; holds.
- D6 (a test and the claims for each of Part 2): as D5; holds.
- D7 (every item of Part 3): C8, C9, C10, C11, C14, C16; holds.
- D8 (a test and the claims for each of Part 3): as D7; holds.
- D9 (`sweep -- --diff`): C12; held before C19, to run again after it.
- D10 (`engine-diff -- --diff`): C12; holds, to run again when C19 changes the solver.
- D11 (`claims -- --solver`, `truth-check`, `word-test`): C12; the first and the last passed, `truth-check` is C19's.
- D12 (`round-trip -- --check`, `npm test`): C12; passed, to run again after C19.
- D13 (`verify -- --changed`): C12; met by the last full verify.

- C1 (D1, D2, D4): landable. Done.
- C2 (D1, D2): landable. Done.
- C3 (D1, D2): landable. Done.
- C4 (D1, D2): landable. Done.
- C5 (D5, D6): landable. Done.
- C6 (D5, D6): landable. Done.
- C7 (D5, D6): landable. Done.
- C8 (D7, D8): landable. Done.
- C9 (D7, D8): landable. Done.
- C10 (D7, D8): landable. Done.
- C11 (D7, D8): landable. Done.
- C13 (D5, D6): landable. Done.
- C14 (D5, D6, D7, D8): landable. Done.
- C15 (D5, D6): landable. Done.
- C16 (D7, D8): landable. Done.
- C17 (D1, D2): landable. Done.
- C18 (D3, D11): landable. Done: a question with *instead* (`el`).
- C19 (D3, D11): landable. The 106 differences of the whole truth check.
- C12 (D9, D10, D11, D12, D13): landable. The branch's checks once more after C19, and the landing.

**Files:** `src/interpret/`, `src/grammar/`, `src/argument/`, `src/forms/word-reads.ts`, `src/truth-check/`, `docs/meta/solver.md`, `docs/meta/solver-encoding.md`, `docs/meta/interpreter.md`, `docs/backlog/agent-decisions.tsv`, `docs/backlog/follow-ups.md`.

## Done items that hold

- D1, D2, D5, D6, D7, D8: the tests beside each leaf's code and the claims of its sections (phases 1 and 2); `npm run claims -- --solver` tried 1880 claims with 0 failures.
- D4: `src/argument/ending.test.ts` passes with its expectations as they were (C1).
- D10: 27 changed answers, each one of a fixed item (fill answers, bids, `/w/` restrictors, two sake words).

## Closed files

- `src/argument/ending.ts`
- `src/interpret/translate-answers.ts`
- `src/interpret/translate-bid.ts`
- `src/interpret/translate-facts.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-although.ts`
- `src/interpret/translate-phrase-hooks.ts`
- `src/interpret/steps.ts`
- `docs/backlog/agent-decisions.tsv`
- `docs/backlog/follow-ups.md`

## Clusters left

1. C19 (D3, D11): sort and settle the 106 differences. Files: `src/truth-check/known.ts`, `src/truth-check/world.ts`, the `truth` lines under `src/grammar/`, and in `src/interpret/` the files that each group names under *Facts*. Groups that share no file go to leaves.
2. C12 (D9, D10, D11, D12, D13): after the last solver change, `sweep`, `engine-diff`, `claims -- --solver`, `word-test`, the laws (`npm run solver-laws -- --jobs 5`, 4 minutes), `round-trip` and the full verify, then the landing. The decisions and the follow-ups are written; add C19's.

## Open files

- none

## Facts

- **The list** is `tmp/scratch/p2/truth-106.txt` in the run worktree, a line for each difference with its rules and a world that shows it; `python3 tmp/scratch/p2/sort.py` groups it. The run took 25 minutes. It ran just before the last solver edit, which only leaves `zul` with `hual` out. Whether `main` gives any of them was not run, so first try the list there, with `--sentences`, to see which ones the story made.
- **Which are new.** For one group at a time, `npm run truth-check -- --sentences FILE` tries only the sentences in FILE (pairs), and `npm run truth-check -- --rows ID…` only a row's, in seconds to minutes. Never run the whole again before the groups are settled.
- **The groups,** solver against count. Settle each by its page first, then in the solver, in the row's `truth`, or as a mark in `src/truth-check/known.ts` when no page says what two words together mean:
  - 23 after an answered fill question with a second word or verb in it (`yel zar vowurol thelom. zazozon.` gives *yes* to `zazozon vowurol.`; `yel zar vowurol vul. zazozon zalazun zam.`). The question's own `edge:force` is left out in each. C2's `filledAnswer` in `src/interpret/translate-filled.ts`, and the truth on `link.answer`.
  - 4 of *while* before a next sentence, 2 after a universal and 2 with `hruwul` (`zual gebayol vowurol herom blarl. zazozon vozuyel.`): C7.
  - 9 of `xun` before a list of people (`zazozon vowurol xun zalazun zahelan zal vozuyel. ? zazozon vozuyel.` is *yes*), 6 of `thezem` and 10 of `thahum` over a denied list of people (`zuwen vowurol thahum blarl zazozon zalazun zal zahelan zam vozuyel vul.`), and 4 with `theyum thahum`. Likely C13's `deniedItems` and `secondClause` (`src/interpret/translate-condition-items.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-although.ts`); `xun` was not looked at.
  - 13 of `vul havem` and `vul hual` beside another list, `zul` or a second adverb (`zazozon zul vowurol vul havem.`, `zazozon zalazun zal vowurol vul havem. ? zahelan vowurol.`), and 9 of `hual ... vul` (`zazozon zalazun zal hual vowurol vul.`): C14A and C14C, `deniedAlways` and `restrictorBody` in `src/interpret/translate-body.ts`, `closedDenial` in `src/interpret/translate-closed.ts`.
  - 6 of `hramol` beside *while* or *before*: C17B, the rule `{A} {P} hramol.` in `src/grammar/numbers/roles.ts`.
  - 4 of a verb list inside a verb list after `zal`, 6 of a verb list on `vel` or `vael` with `han`, `hrawul` or `hruwul`, 4 with `gradol` and 4 with `thewum` after an *or* list, 2 with `gowuror`, 1 of `vul herulal hal`, and 1 with `zayam`: causes not looked at.
- **The pair test.** `src/truth-check/pairs.test.ts` lists the sentences whose two ways of building give two answers: a rule with its adverb before the verb (`{A} hramol {P}.`) adds to that list, so a rule puts its adverb last, as `{A} {P} hal.` does.
- **Names.** `viewed(term)` (`src/interpret/translate-marks.ts`) gives `{ wrap, inner }` of a `view(possible, T)`, and `inOwnView(tr, claim, text, ctx)` puts a clause in the view of its own *possibly*. `secondClause(tr, second, text, outer, denial?, several?)` claims a *because*'s condition; `several` is a denied list's items. `Translation.denials` holds the conditions that deny something of several.
- **Row numbers.** `TABLE_ROWS` in `src/interpret/solve-fns.test.ts` is 111; row 111 is `vul hual`.
- **The reports** of the leaves are `tmp/scratch/report-C*.md` in the run worktree, with their decisions and what they read.
- **The generators** run in one call, `bash tmp/scratch/gen.sh`, which confirms only stamps whose prose did not change: read its `confirm:` line.

## Decisions settled

- **General fix or case by case** (autonomous): case by case, since the faults share no cause.
- **The readings the leaves settled** are 15 lines of `docs/backlog/agent-decisions.tsv`, `solver-follow-ups-2027-01-01-1` to `-15`, for the user's later review.
