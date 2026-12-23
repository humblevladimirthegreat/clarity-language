# Summaries, rehomed cites on the later Intermediate pages: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 under way.

**Landable cut:** none (no cluster is committed yet).

## Work map

`npm run grammar-rows -- --summary-only` on this story's 29 pages lists 102 pairs at the start, on 22 of the pages (`in-clause-hooks.md`, `discourse-hooks.md`, `locative-relations.md`, `of-relations.md`, `contrary-to.md`, `residue-and-former.md` and `mirative.md` have none): 82 with a prose sentence that holds one of the row's forms, 14 with an example only, 2 with a table row only, 4 with nothing. The story's 195 counted a set row once per member; the report counts it once.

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

1. C1 (D1, D2, D4, D5): the new cites, chosen one pair at a time, written with `npm run grammar-rows -- --add-verdicts --from TSV`. Files, with their pairs: `src/grammar/numbers/core.ts` (11), `src/grammar/roles/core.ts` (9), `src/grammar/knowing/channels.ts` (8), `src/grammar/spans/core.ts` (6), `src/grammar/numbers/markers.ts` (6), five each in `src/grammar/sakes/bars.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/compounds.ts`, `src/grammar/clause/modifiers.ts`, four each in `src/grammar/restrictors/core.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/core.ts`, three each in `src/grammar/predication/reach.ts`, `src/grammar/joins/structure.ts`, two each in `src/grammar/speech/more-turns.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/questions/core.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/intention/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/comparatives/arity.ts`, and one each in `src/grammar/speech/tone.ts`, `src/grammar/residue/core.ts`, `src/grammar/predication/core.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/knowing/may.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/clause/core.ts`.
2. C2 (D3, D6, D7): the views written by tools: `src/grammar/fixtures/expand-rows.jsonl` (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`), the generated row blocks on the pages (`npm run grammar-rows -- --render --write`) and the read-by blocks (`npm run page-readers -- --write`).

Forecast: one phase, both clusters (C1 reads about 56k tokens of pairs and section prose).

## Open files

None yet.

## Facts

- A row's generated block prints an `also cites:` line with one anchor per cite after the first, so each added cite changes a generated comment on a page, and a stale block fails the build.
- `--add-verdicts` appends a `cite` line to a row by its id. It leaves the row's first cite, where the row's block sits, as it is. It writes quoted cites of rows only: a bare cite, and a cite of a `pairExceptions` entry, are written by hand.
- Approach check: 102 cases of one recipe at preflight: kept, each case is one hand-made choice in one file, and decision 5 of `summaries-from-rows.md#open-decisions` rules out a general rule in place of the choice.

## Decisions settled

- **What *no page changes* covers** (autonomous, *Pages and tools in line*; as `summaries-rehome-beginner` and `summaries-rehome-intermediate-1` settled it): nothing a person writes on a page changes, neither prose, example, table nor agent summary. The generated row blocks are refreshed by `grammar-rows -- --render --write`, because their `also cites:` lines follow the rows' cites. A comparison of the pages with their generated blocks taken out shows D3.
