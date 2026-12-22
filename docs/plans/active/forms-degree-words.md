# forms-degree-words handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (decision 1 built as (a); the drill finds `parser.DEGREE_WORDS` row-driven; a test trades two degree words on an in-memory copy of the tables): C1.
- D2 (`src/forms/drill-baseline.json` saved again, no set worse): C3.
- D3 (every page's degree gloss matches the parser; `engine-diff --diff` changes only the glosses decision 1 changes): C1 (engines), C2 (pages), C3 (the diff).
- C1 (D1, D3): not landable (the new glosses without the pages that print them).
- C2 (D3): landable.
- C3 (D2, D3): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the degree word read by its job** (D1, D3 engines):
   - `src/parse/mark-context.ts:480-505` (`degreeWords`): add the job lookup, a degree word's job by its spelling in the tables' inventory, and its English label (`slightly`, `quite`, `very`, `extremely`, `completely`, `sort-of`), as `src/parse/linkers.ts` `linkerEnglishOf` does for linkers.
   - `src/parse/morph-gloss-labels.ts:777-800` (`contentBody`): a degree word glosses by its job's label.
   - `src/parse/gloss-inverse.ts:288-326` (`closedNamedRoots`): each degree word's root is closed-named, so `w-extremely` finds `wohalal` with no row label.
   - `src/interpret/read-context.ts:425-450` (`detailAt`): a degree word's values carry its job (`degree`), not its root.
   - `src/realize/terms.ts:200-240` (`plainWord`): a detail with a `degree` value is the `w-<label>` leaf.
   - `data/lexicon-published.csv`: drop the `m.w:` cells of `elaze` (303), `adowe` (804), `uhura` (106).
   - tests: `src/forms/drill.test.ts` (the trade test), and each test the change breaks (`src/interpret/read-values.test.ts`, `src/interpret/read-degree.test.ts`, realizer tests naming a degree gloss).
2. **C2, the pages** (D3): every grammar gloss of `wamezem` (`w-small`), `wohalal` (`w-ocean`), `waburom` (`w-degree`) respelled to the job's label: `docs/grammar/beginner/very-and-slightly.md`, `docs/grammar/beginner/comparatives.md`, `docs/grammar/intermediate/label-reach.md`, `docs/grammar/say-amounts.md`, `docs/grammar/intermediate/feelings.md`, `docs/grammar/beginner/fill-ask-jobs.md`; `docs/meta/glosses.md` (degree words gloss by their job), `docs/meta/grammar-docs.md:387` (`welazem` is no longer an ordinary lexicon abstract).
3. **C3, the checks** (D2, D3): `npm run forms -- --drill --save` into `src/forms/drill-baseline.json`; `npm run engine-diff -- --diff`.

## Open files

none.

## Facts

- The six members (`src/grammar/forms/degree-words.ts`): `slightly` `wamezem`, `quite` `wadowem`, `very` `welazem`, `extremely` `wohalal`, `completely` `wuhuram`, `sortOf` `waburom`.
- Glosses before the change: `wamezem` `w-small`, `wadowem` `w-quite`, `welazem` `w-very`, `wohalal` `w-ocean`, `wuhuram` `w-completely`, `waburom` `w-degree`.
- The drill before the change: 97 of 116 differ, the first at the parse stage (`beginner/clause.md:259`).
- Approach check: not called for (one set, one recipe).

## Decisions settled

- **The degree word's label** (autonomous, Following the grammar): each job's English as `very-and-slightly.md#grading-a-quality` gives it first, `sortOf` as `sort-of`.
- **The meaning view's value** (autonomous, Code shape): a degree word's detail carries `degree: <job>` in place of `root`, so a trade of its spelling leaves the meaning as it was.
