# Handoff: ageben-marked-in-tests

**Status:** IN PROGRESS, 2027-01-01, phase 1 done (C1, C2 and C3 built; C4 and C5 left).
**Landable cut:** C3: D2 and D3 hold through it.

## Work map

- D1 (every idea built or dropped): C4; open. The marks, the tool and the lint are built (C1 to C3); the pass is left.
- D2 (`LiteralReader` guesses nothing in a test, the retie respells marked text alone): C3; holds.
- D3 (a lint fails on a test literal that reads as Ageben with no mark, a test for each listed case): C3; holds.
- D4 (a pass of `npm run full-check` makes the two trades): C4; open.
- D5 (the dry run lists fewer lines): C5; open. By the user's decision it counts the lines in tests alone: fewer than the 104 of 2026-12-26 (169 on 2026-12-30).
- D6 (`npm run engine-diff -- --diff` shows no change): C5; open.
- D7 (`npm run round-trip -- --check`): C5; open.
- D8 (`npm test`): C5, by the full `verify`; open.
- D9 (`npm run verify -- --changed`): C5, met by the full `verify`; open.

Clusters:

- C1 (D1): landable. Done: the marks and what respells them.
- C2 (D1): landable. Done: the tool, and its output in a commit of its own.
- C3 (D2, D3): landable. Done: the lint in the build, and the retie by marks alone.
- C4 (D1, D4): landable. The full check's pass and its lines in `full-check.md`.
- C5 (D5, D6, D7, D8, D9): landable. The closing measurements and the landing.

## Done items that hold

- D2: phase 1, `src/forms/retie-source.test.ts` and `src/forms/marks.test.ts`.
- D3: phase 1, `npm run lint:ageben-marks` (a build job, `lint ageben marks`) and `src/forms/marks.test.ts`.

## Closed files

- `src/ageben-marks.ts`, `src/forms/marks.ts`, `src/forms/unmarked.ts`, `src/forms/literal-reader.ts`, `src/forms/test-marks.ts`, `src/forms/marks.test.ts`
- `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/forms/lone-words.ts`, `src/forms/bare-endings.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/forms/retie-committed.test.ts`
- `scripts/lint-ageben-marks.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/retie-forms.ts`
- `docs/meta/testing.md`, `docs/meta/procedures/retie.md`

The first trade on the marked tests may show one of them wrong: fix it there.

## Clusters left

1. **C4 (D1, D4), the pass.** `scripts/full-check.ts` (`CHECKS`, lines 21-33), `scripts/lib/full-check-output.ts`, `scripts/lib/full-check-output.test.ts`, `scripts/lib/full-check-passes.json` (a new check's entry is `null`), `docs/meta/full-check.md:18-42`. First make the trade of `concrete` and `named` once by hand with the recipe below: no trade has run on the marked tests yet, so its failures show what of `marks.ts` is wrong before the pass is written.
2. **C5 (D5, D6, D7, D8, D9), the close.** The review lines of that trade in `*.test.ts` files, counted from its dry run; `engine-diff -- --diff` (the start record is saved); `round-trip -- --check`; the full `verify`; the landing.

## Open files

None.

## Facts

- **The marks:** `ab<const T extends string | RegExp>(text: T, ..._parts: readonly string[]): T` and `notAgeben<const T extends string | RegExp>(text: T): T`, in `src/ageben-marks.ts`. 21,214 texts in 446 tests have one.
- **What respells them:** `respellMarks(source: string, fileName: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>): FormsRetieResult` in `src/forms/marks.ts`, which `respellSourceForms` calls for a `.test.ts` file. Its `lines` are the review lines that D5 counts.
- **What finds a text with no mark:** `unmarkedIn(source: string, fileName: string, context: UnmarkedContext): Unmarked[]` in `src/forms/unmarked.ts`. A rebase that brings new tests makes `lint ageben marks` fail: run `npm run lint:ageben-marks -- --write`, then commit its output alone.
- **A wrong form in a code span** of a marked text with no part moves only by a row's witness, not by a row's shape; one that is a part, or stands in a marked text with no code span, moves by both. If the trade lists such a span, name the wrong form as a part.
- **Tests no longer quote a message:** `MovedQuotes.message` and the `messages` of `SourceFormsResult` are gone, since a pattern's ending is a part of its mark.
- **The dry run of the trade of `concrete` and `named`, by where its review lines are:**

  | Tree | All | Backlog and plan records | `docs/meta` | Rows | Tests | Other code and JSON | Grammar pages |
  |------|-----|------|------|------|------|------|------|
  | 2026-12-26 (`2e2f2cd37`) | 2,834 | 2,094 | 274 | 172 | 104 | 174 | 12 |
  | 2026-12-30 (`81c8b79ef`) | 4,059 | 3,043 | 253 | 433 | 169 | 136 | 22 |

- **The recipe of a trade in a scratch tree** (about 2 minutes to the dry run, no package install), which C4's pass can take over: `git worktree add --detach tmp/scratch/<name> HEAD`; symlinks to the main checkout's `node_modules`, `.venv` and `.runner/node_modules`; trade the two `form` values in `src/grammar/forms/word-ending-constructions.ts`; `npm run grammar-sets -- --write`; `npm run generate:word`; commit with `-c core.hooksPath=/dev/null`; `npm run forms -- --map HEAD~1`; `npm run retie-docs -- --forms tmp/state/forms-map.json`. What of the trade itself still fails after `--write`: `forms-tree-trade-trial-12.md` names two tests and one row witness.
- **The vowel pair:** `forms-trade-vowel-gaps.md` has landed, so its gaps are no longer the pass's to name.
- **A failure of the base's, fixed:** `scripts/backlog-data.test.ts` failed on this branch's base (`runner-session-transport` named a removed story). The branch now holds the same patch as `main`'s `1f08037a2`, so the next rebase drops that commit.
- **A scoped check of this branch runs out of heap:** `verify -- --since main` puts its 488 test files in one parser shard (`scripts/lib/changed-scope.ts` sets `TEST_SHARDS` to 1), past the 2 GB cap. `TEST_HEAP_MB=6144 npm run -s verify -- --since main` passes, in about 9 minutes. The full `verify` has four shards and needs nothing set.
- `FORMS_SOURCE_SKIP` (`scripts/lib/retie-forms.ts`) leaves out `src/forms/` whole, `scripts/lib/retie-forms.test.ts` and the oracle's test, in the retie and in the lint.

## Decisions settled

- **The count of review lines (the user, 2026-12-30):** (a), the lines in tests alone.
- **The general change over one case at a time; the mark does nothing when the test runs; a pass of the full check finds new cases.** Settled in the story (its decisions 1, 2 and 3).
- **The mark is a call, `ab(…)`, not a template tag, and a text of two languages names its parts after it.** Autonomous, Code shape, high and medium: a tag loses the literal's type.
- **The other mark is `notAgeben`, not `english`.** Autonomous, Code shape, high: several tests have a function `english` of their own, and a name in code is no English.
- **A text with code spans is read as a page is, and its parts name what stands outside them.** Autonomous, Code shape, medium: else a fixture page names each of its sentences twice.
