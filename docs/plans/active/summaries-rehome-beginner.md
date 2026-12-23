# Summaries, rehomed cites on the Beginner pages: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 under way.

**Landable cut:** none (no cluster is committed yet).

## Work map

`npm run grammar-rows -- --summary-only beginner` lists 126 pairs of 83 rows on 41 pages at the start: 103 with a prose sentence that holds one of the row's forms, 23 with an example only.

- D1 (each listed pair has a cite a learner reads, by the order prose, then example or table row, then bare): C1, open.
- D2 (an example is quoted only where it is one of the row's witnesses, and is marked as a teaching witness): C1, open.
- D3 (no page under `docs/grammar/` changes): C2, open.
- D4 (each bare cite's reason names what the section lacks, and the handoff lists each one): C1, open.
- D5 (the report lists no Beginner pair, and the summary quotes stay): C1, open.
- D6 (`grammar-rows -- --check` passes, `engine-diff -- --diff` gives 0 differences): C2, open.
- D7 (`verify -- --since origin/main` passes): C2, open.

- C1 (D1, D2, D4, D5): not landable (the generated row blocks on the pages are stale until C2's render).
- C2 (D3, D6, D7): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D4, D5): the new cites, chosen one pair at a time, written with `npm run grammar-rows -- --add-verdicts --from TSV`. Files, with their pairs: `src/grammar/clause/modifiers.ts` (15), `src/grammar/hooks/core.ts` (11), `src/grammar/clause/core.ts` (10), `src/grammar/joins/lists.ts` (9), `src/grammar/speech/turns.ts` (8), `src/grammar/sakes/core.ts` (7), `src/grammar/roles/core.ts` (7), `src/grammar/endings.ts` (6), `src/grammar/joins/clauses.ts` (5), `src/grammar/hooks/in-clause.ts` (5), `src/grammar/restrictors/core.ts` (4), `src/grammar/feelings/core.ts` (4), `src/grammar/speech/tone.ts` (3), `src/grammar/relations/core.ts` (3), `src/grammar/questions/core.ts` (3), `src/grammar/numbers/core.ts` (3), `src/grammar/fill-ask.ts` (3), `src/grammar/predication/core.ts` (2), `src/grammar/plurality.ts` (2), `src/grammar/knowing/core.ts` (2), `src/grammar/joins/structure.ts` (2), `src/grammar/feelings/more.ts` (2), `src/grammar/dependents/hinges.ts` (2), and one each in `src/grammar/spans/core.ts`, `src/grammar/sakes/stances.ts`, `src/grammar/questions/polar.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/intention/ability.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/compounds.ts`.
2. C2 (D3, D6, D7): the views written by tools: `src/grammar/fixtures/expand-rows.jsonl` (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`) and the generated row blocks on the pages (`npm run grammar-rows -- --render --write`).

## Open files

None yet.

## Facts

- A row's generated block prints an `also cites:` line with one anchor per cite after the first, so each added cite changes a generated comment on a page, and a stale block fails the build.
- `--add-verdicts` appends a `cite` line to a row by its id. It leaves the row's first cite, where the row's block sits, as it is.
- Approach check: 126 cases of one recipe at preflight: kept, each case is one hand-made choice in one file, and decision 5 of `summaries-from-rows.md#open-decisions` rules out a general rule in place of the choice.

## Decisions settled

- **What *no page changes* covers** (autonomous, *Pages and tools in line*): nothing a person writes on a page changes, neither prose, example, table nor agent summary. The generated row blocks are refreshed by `grammar-rows -- --render --write`, because their `also cites:` lines follow the rows' cites. A comparison of the pages with their generated blocks taken out shows D3.
