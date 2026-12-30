# Handoff: ageben-marked-in-tests

**Status:** IN PROGRESS, 2026-12-30, phase 1 (preflight, parked on one decision; no code changed).
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (every idea built or dropped): C1, C2, C3 and C4; open. The one idea holds: `LiteralReader` still guesses, and no story landed the general change.
- D2 (`LiteralReader` guesses nothing in a test, the retie respells marked text alone): C3; open.
- D3 (a lint fails on a test literal that reads as Ageben with no mark, a test for each listed case): C3; open.
- D4 (a pass of `npm run full-check` makes the two trades): C4; open.
- D5 (the dry run lists fewer lines than 2,817): C5; open, waits for the user (**Decisions for the user**). It can't hold as written.
- D6 (`npm run engine-diff -- --diff` shows no change): C5; open.
- D7 (`npm run round-trip -- --check`): C5; open.
- D8 (`npm test`): C5, by the full `verify`; open.
- D9 (`npm run verify -- --changed`): C5, met by the full `verify`; open.

Clusters:

- C1 (D1): landable. The mark, and the retie respelling what is marked, the guesses still on for a literal with none.
- C2 (D1): landable. The tool that adds the marks, then its output in a commit of its own.
- C3 (D2, D3): landable. The lint and the switch to marks alone. It comes after C2, whose output it needs: before that, the lint fails on every unmarked literal.
- C4 (D4): landable. The full check's pass and its lines in `full-check.md`. It needs C3 only for its last run.
- C5 (D5, D6, D7, D8, D9): landable. The closing measurements and the landing.

Forecast: 4 phases (C1 with C2's tool, C2's output with its fixes, C3, C4 with C5) against a `size` of 3 and a phase cap of 6, so no resize.

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. **C1 (D1), the mark.** A new module for `ab` and `english` (**Decisions settled**); `src/forms/retie-source.ts:445-661` (`respellSourceForms`: a marked literal is respelled whole or by its named parts, before any guess at lines 505-578); `src/retie/source.ts:25-65` (`SourceLiteral`, `sourceLiterals`, which gives a literal's place); `src/forms/retie-source.test.ts` (new cases).
2. **C2 (D1), the tool.** A new script with an `npm run` name; the guesses of `src/forms/retie-source.ts:121-398` (`partsOf`, `LiteralReader`, `placeOf`) move to a module of its own that the tool and the lint of C3 share, with `npm run move-decl`; `src/forms/lone-words.ts:21-36,117-190` (`readingOf`, `respellLoneWords`). Then `--write` over the 428 test files, committed alone, then `npm run -s typecheck` and the failing tests.
3. **C3 (D2, D3), the lint and the switch.** `src/forms/retie-source.ts:445-661` (the `isTest` branches go), `src/forms/retie-source.test.ts`, a new lint beside `scripts/lint-form-literals.ts` with a row in `scripts/lib/build-jobs.ts` and `package.json`, `docs/meta/procedures/retie.md:86-93` (**Tests**), `docs/meta/testing.md`.
4. **C4 (D4), the pass.** `scripts/full-check.ts`, `scripts/lib/full-check-output.ts`, `scripts/lib/full-check-output.test.ts`, `scripts/lib/full-check-passes.json`, `docs/meta/full-check.md:18-42`.
5. **C5 (D5, D6, D7, D8, D9), the close.** The dry run of the trade by the recipe under **Facts**, `engine-diff -- --diff`, `round-trip -- --check`, the full `verify`.

## Open files

None.

## Facts

- **What a test holds** (measured 2026-12-30 with the retie's own reader, `src/forms/` and the 8 files with `retie: skip` left out): 84,698 literals in 674 files. 19,633 of them in 428 files hold Ageben: 16,299 read as Ageben whole, 305 are spelled like English, 2,321 are mixed with English or a gloss, 565 are Markdown and 143 are patterns. 33 object keys move too. 617 more read as Ageben but the retie moves nothing in them, so a person or the tool's rule says which they are (`english`). The most in one file: 930 in `src/parse/invalid-forms.test.ts`.
- **No listed case is one of the 16,299:** each gap the idea lists is a literal the reader does not read whole as Ageben (an ending alone, a word that is English too, a label, a quote, a wrong form).
- **The dry run of the trade of `concrete` and `named`, by where its review lines are:**

  | Tree | All | Backlog and plan records | `docs/meta` | Rows | Tests | Other code and JSON | Grammar pages |
  |------|-----|------|------|------|------|------|------|
  | 2026-12-26 (`2e2f2cd37`) | 2,834 | 2,094 | 274 | 172 | 104 | 174 | 12 |
  | 2026-12-30 (`81c8b79ef`) | 4,059 | 3,043 | 253 | 433 | 169 | 136 | 22 |

- **The recipe of a trade in a scratch tree** (about 2 minutes to the dry run, no package install), which C4's pass can take over: `git worktree add --detach tmp/scratch/<name> HEAD`; symlinks to the main checkout's `node_modules`, `.venv` and `.runner/node_modules`; trade the two `form` values in `src/grammar/forms/word-ending-constructions.ts`; `npm run grammar-sets -- --write`; `npm run generate:word`; commit with `-c core.hooksPath=/dev/null`; `npm run forms -- --map HEAD~1`; `npm run retie-docs -- --forms tmp/state/forms-map.json`. What of the trade itself still fails after `--write`: `forms-tree-trade-trial-12.md` names two tests and one row witness.
- **The vowel pair:** `forms-trade-vowel-gaps.md` has landed, so its gaps are no longer the pass's to name.
- `respellSourceForms(source: string, fileName: string, moves: FormsRetieContext, names?: ReadonlyMap<string, string>, quotes?: MovedQuotes): SourceFormsResult` is called by `walkForms` in `scripts/lib/retie-forms.ts`, which leaves out `FORMS_SOURCE_SKIP` (`src/forms/` whole, its own test and the oracle's).

## Decisions settled

- **The general change over one case at a time; the mark does nothing when the test runs; a pass of the full check finds new cases.** Settled in the story (its decisions 1, 2 and 3).
- **The mark is a call, `ab("zazozon vowurol.")`, not a template tag.** Autonomous, Code shape, high. A tag gives back a `string`, so a literal passed where a union or a literal type is wanted no longer compiles, and Markdown in a tag needs its backticks escaped. A generic call keeps the literal's type and takes a string, a template or a pattern: `ab<const T extends string | RegExp>(text: T, ...parts: string[]): T`. The idea names "a tag or a call".
- **A text of two languages names its Ageben parts after it:** `ab("marks a join -l as no blank", "-l")`. Autonomous, Code shape, medium. It works in a pattern and a title alike and leaves the text readable. The lint fails on a part the text does not hold.
- **`english("hal")` says that a literal which reads as Ageben is not.** Autonomous, Code shape, medium. Without it the lint has no way to pass on an English word.

## Decisions for the user

1. **What the count of review lines measures.** The Done item asks that a dry run of the trade list fewer than the 2,817 lines of 2026-12-26. Tests hold 169 of today's 4,059 lines, so marks in tests leave at least 3,890. The count grew with the records under `docs/backlog/` and `docs/plans/`, which hold 3,043 lines (2,094 then).
   - (a) Count the lines in tests alone: fewer than the 104 of 2026-12-26 (169 today). The records' lines stay in the list.
   - (b) Keep the number, and have the retie leave out finished stories, ideas and run state. The list falls to about 1,130 lines, and those records keep the spelling of their day. It goes against `retie.md#skipped`, which says that proposals and plans are retied.
   - (c) Drop the item.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It measures what this story changes, and a trade's reader gets no unmarked guess from a test. (b) makes the list shorter for that reader too, but an idea or a run state read after a trade would then teach spellings that no longer exist, so it deserves a story of its own.
