# Summaries, rehomed cites on the Advanced pages: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 under way.

**Landable cut:** none (no cluster is committed yet).

## Work map

`npm run grammar-rows -- --summary-only` on the 18 pages of `advancedUnits` lists 56 pairs of 49 rows at the start, on 14 of the pages (`as-of.md`, `mood-on-one-adjective.md`, `initials.md` and `tail-suffixes.md` have none): 49 with a prose sentence that holds one of the row's forms, 7 with an example only, none with a table row only or with nothing. The story's 63 counted a set row once per member; the report counts it once.

- D1 (each listed pair has a cite a learner reads, by the order prose, then example or table row, then bare): C1, open.
- D2 (an example is quoted only where it is one of the row's witnesses, and is marked as a teaching witness): C1, open.
- D3 (no page under `docs/grammar/` changes): C2, open.
- D4 (each bare cite's reason names what the section lacks, and the handoff lists each one): C1, open.
- D5 (the report lists no pair on these pages, and the summary quotes stay): C1, open.
- D6 (`grammar-rows -- --check` passes, `engine-diff -- --diff` gives 0 differences): C2, open.
- D7 (`verify -- --since origin/main` passes): C2, open.

- C1 (D1, D2, D4, D5): not landable (the generated row blocks on the pages are stale until C2's render).
- C2 (D3, D6, D7): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D4, D5): the new cites, chosen one pair at a time, written with `npm run grammar-rows -- --add-verdicts --from TSV`. Files, with their pairs:
   `src/grammar/numeric-prefixes.ts` (6), `src/grammar/numbers/special-values.ts` (6), `src/grammar/sakes/bars.ts` (5), `src/grammar/hooks/joined.ts` (5), `src/grammar/dependents/stand-ins.ts` (4), `src/grammar/speech/turns.ts` (3), `src/grammar/causation/core.ts` (3), `src/grammar/spans/core.ts` (2), `src/grammar/numbers/roles.ts` (2), `src/grammar/joins/verbs.ts` (2), `src/grammar/joins/lists.ts` (2), `src/grammar/joins/clauses.ts` (2), `src/grammar/hooks/in-clause.ts` (2), `src/grammar/clause/modifiers.ts` (2), `src/grammar/restrictors/core.ts` (1), `src/grammar/numbers/markers.ts` (1), `src/grammar/numbers/exponents.ts` (1), `src/grammar/numbers/core.ts` (1), `src/grammar/knowing/channels.ts` (1), `src/grammar/joins/structure.ts` (1), `src/grammar/hooks/core.ts` (1), `src/grammar/endings.ts` (1), `src/grammar/dependents/stand-in-vowels.ts` (1), `src/grammar/clause/core.ts` (1).
2. C2 (D3, D6, D7): the views written by tools: `src/grammar/fixtures/expand-rows.jsonl` (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`), the generated row blocks on the pages (`npm run grammar-rows -- --render --write`) and the read-by blocks (`npm run page-readers -- --write`).

Forecast: one phase, both clusters (C1 reads about 40k tokens of pairs and section prose), as the story's size says.

## Open files

None yet.

## Facts

- A row's generated block prints an `also cites:` line with one anchor per cite after the first, so each added cite changes a generated comment on a page, and a stale block fails the build.
- `--add-verdicts` appends a `cite` line to a row by its id, to every row of the file that has the id. It leaves the row's first cite, where the row's block sits, as it is. It writes quoted cites of rows only: a bare cite, and a cite of a `pairExceptions` entry, are written by hand.
- Approach check: 56 cases of one recipe at preflight: kept, each case is one hand-made choice in one file, and decision 5 of `summaries-from-rows.md#open-decisions` rules out a general rule in place of the choice.

## Decisions settled

- **What *no page changes* covers** (autonomous, *Pages and tools in line*; as the three `summaries-rehome` stories before this one settled it): nothing a person writes on a page changes, neither prose, example, table nor agent summary. The generated row blocks are refreshed by `grammar-rows -- --render --write`, because their `also cites:` lines follow the rows' cites. A comparison of the pages with their generated blocks taken out shows D3.
