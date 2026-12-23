# summaries-flip: every stage page's agent summaries rendered from the grammar files

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (the bulk command's `--write` on every stage page): C2, open
- D2 (coverage report at no difference, its counts here): C2, open
- D3 (summary cites gone, the build fails one on any page, no list of pages): C1 rehomes 5 quotes, C2 drops 2,275, C3 drops the list; open
- D4 (`noise`, `pending`, `judged` gone, the verdict code gone, the `--summaries` counts by source): C3, open
- D5 (stamps rewritten by the tool's code, `--render` passes): C2, open
- D6 (row-less pages' checks unchanged, a test covers a recipe page): C3, open
- D7 (the hook warns on a hand edit of a stage page's summary line and names the owner's file): C4, open
- D8 (the three docs): C4, open
- D9 (`engine-diff -- --diff` at zero, `npm run build` passes): C5, open
- D10 (`npm run verify -- --since origin/main` passes): C5, open

- C1 (D3): landable. `src/grammar/relations/same-role.ts`, `src/grammar/sakes/core.ts`: the 5 cites whose quote only a summary holds.
- C2 (D1, D2, D5): landable. `src/grammar/own-summaries.ts` (keep a pending reason), then the bulk write over `src/grammar/**`, then the render and the stamps over `docs/grammar/{beginner,intermediate,advanced}/`, each committed alone.
- C3 (D3, D4, D6): not landable (the docs still name the fields it removes). `src/grammar/{types,summary-text,check,render,stamp,add-verdicts,own-summaries,write-own-text}.ts`, `src/lint/{summary-verdicts,grammar-absolutes}.ts`, `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-own-text.ts`, their tests, and one codemod over the `summaries` objects of `src/grammar/**`.
- C4 (D7, D8): landable. `scripts/hooks/procedure-at-edit.mjs` and its test, `docs/meta/grammar-docs.md`, `docs/meta/grammar-tables.md`, `docs/meta/doc-style.md`.
- C5 (D9, D10): landable. The checks and the landing.

Forecast: 2 phases, as sized.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D3): the 5 cites, in the files above.
2. C2 (D1, D2, D5): the bulk write, the render, the stamps.
3. C3 (D3, D4, D6): the fields, the list and the verdict code go.
4. C4 (D7, D8): the hook and the docs.
5. C5 (D9, D10): the checks and the landing.

## Open files

none

## Facts

- The dry run at the fork (`315e398c9`): 2,782 sentences the same, 0 reworded, 0 lost, 0 new, on 121 pages; 118 pages to move, `causation.md` moved already, no sentence without an owner, 2,275 summary quotes to drop, 5 to rehome, 13 entries to drop.
- `root-tails.md` and `tail-suffixes.md`, which no row cites, are judged by `src/grammar/compounds.ts`, so their sentences land there.
- Approach check: preflight: kept, one bulk command does every page.

## Decisions settled

- **What a dropped pending entry leaves** (autonomous, code shape). 12 pending entries quote part of a sentence that a row owns, and the bulk command drops them with their reason. The row's text keeps the reason instead, as `pending: "<why>"`, so the templates story still sees what no field states.
- **How the stamps are rewritten** (autonomous, code shape). By `stampLine`, `rowsHash` and `proseHash` of `src/grammar/stamp.ts`, keeping who confirmed each block and when. `--confirm` would write *confirmed today, prose changed* on 309 blocks that nobody read again.
- **How a rendered page is known** (autonomous, code shape). By the site's reading order, not a list in the grammar files.
