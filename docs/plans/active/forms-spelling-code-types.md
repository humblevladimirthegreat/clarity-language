# A spelling and a code as two types

**Status:** `IN PROGRESS`, 2026-12-22, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (two distinct types, a type test in both directions): C2, open.
- D2 (every exported function of `inventory.ts` and `word-codes.ts` typed; a code read by a function that takes a code): C2, open.
- D3 (no `codeInventory()` call outside the code-typed functions; each `defaultFormInventory()` call marked; a build check): the calls C2, the markers and the check C3, open.
- D4 (no cast to either type outside their module; a build check): C3, open.
- D5 (the word parser gives a hook word its members; `hookShape` and the cast gone; a test under a trade of a hook set alone): C1, open.
- D6 (the reproduction fails to compile at `joinOverlayShape`): C4, open.
- D7 (the code table section states the types, their inventories and the boundary functions): C4, open.
- D8 (`npm run forms -- --drill --compare` passes, the baseline unchanged): C4, open.
- D9 (`npm run engine-diff -- --diff` reports no reading changed): C4, open.

Clusters:

- C1 (D5): landable.
- C2 (D1, D2, part of D3): landable. The types flip together, so it has no seam: about 110 call sites in 55 files, most a line each, converted from one `typecheck` list.
- C3 (D3, D4): landable.
- C4 (D6, D7, D8, D9): landable.

Forecast: two or three phases, so `size` 3 stands. C1 and C2 need one context, C3 and C4 the rest of it or a second.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D5): `src/parse/word.ts`, `src/parse/word-grammar.ts`, `src/parse/word-blocks.ts`, `src/parse/hook-members.ts`, `src/parse/classify.ts` (`hookShape`, `defaultWordParserFor`), `src/parse/word-grammar.test.ts`; and the callers that parse with the default parser and then classify under tables they hold: `src/lint/ageben-docs.ts`, `src/lint/ageben-words.ts`, `src/lint/word-bank-tables.ts`, `src/grammar/check.ts`, `src/find/examples.ts`, `src/find/walk.ts`, `src/english-helper/browser.ts`. Comments that name `hookShape`: `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/realize/details.ts`, `src/realize/words.ts`, `src/realize/lists.ts`, `src/parse/code-table.ts`.
- C2 (D1, D2, D3): a new `src/forms/spelling.ts`, `src/forms/inventory.ts`, `src/parse/word-codes.ts`, `src/parse/set-jobs.ts`, `src/parse/role-jobs.ts`, `src/parse/series-jobs.ts`, `src/parse/ending-jobs.ts`, `src/parse/types.ts`, `src/lexicon-search.ts` (`OverlayRow.senseForm`), and each file one `npm run -s typecheck` then names.
- C3 (D3, D4): a new lint under `scripts/`, run from `scripts/lint-typed.ts` or `scripts/lib/build-jobs.ts`, its test, and a marker at each `defaultFormInventory()` call left.
- C4 (D6, D7, D8, D9): `docs/meta/grammar-tables.md`, then the reproduction in scratch, the full drill and the engine diff.

## Open files

None.

## Facts

- Design of the types, tried in scratch: `Spelling` and `Code` are `string` with one shared `unique symbol` property of two different literal values. Each passes as a plain `string`; neither passes as the other, comparing one with the other does not compile, and a `Record`, `Set` or `Map` keyed by one refuses the other and a plain `string`.
- `asSpelling` and `asCode` take text of no known side and refuse a value already typed, so neither can turn one type into the other.
- The code inventory gets a type of its own, whose sets hold codes, so it does not pass as a `FormInventory`; it stays private to `src/forms/inventory.ts`.
- `perInventory` tables read with `codeInventory()` (`rankSeries`, `barSeries`, `glossEndings`, `spanLabels`, …) go through one typed function that builds the table from the code inventory and types its spellings as codes.
- An overlay sense form is a stem and its ending as a code, looked up among the tables' overlay rows, so it is a `Spelling` by the story's rule; one named function builds it from the two.

## Decisions settled

- Where a hook word's members are read (the story leaves it to the owner; autonomous): the word parser carries its inventory, and its memo is keyed by the word blocks and the hook sets' spellings. `parseWord` takes no inventory beside its parser, so a step after the memo would need one passed to every caller, and a caller that forgot it would bring the fault back. Inventories with the same key still share one parser and its memo, and a trade of a hook set alone reuses the compiled grammar.
