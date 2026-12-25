# Forms trade: old words (handoff)

**Status:** IN PROGRESS (2026-12-25, phase 1, preflight)
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (each old word read under the inventory the map moves from, on pages, in summaries, fixtures and source literals; a test per shape): C1, open.
- D2 (a hook compound respelled at its cited ending and at its hook, also in `data/lexicon-compounds.csv`, no warning): C1, open.
- D3 (a word that holds a moved spelling and that neither grammar reads gets a `review` line): C1, open.
- D4 (`npm run engine-diff -- --diff` reports no reading changed on the untraded tree): C2, open.

- C1 (D1, D2, D3): landable. The respeller and the span checks take the word parser of the text they read (`src/forms/parts.ts`, `src/forms/respell.ts`, `src/forms/word-endings.ts`, `src/parse/try-parse.ts`, `src/forms/fragments.ts`, `src/retie/source.ts`), the map builds it (`src/forms/map.ts`), the retie reads with it (`src/forms/retie.ts`, `src/forms/retie-data.ts`, `scripts/lib/retie-forms.ts`), and the map's corpus index too (`src/forms/drill-sets.ts`, `scripts/forms.ts`); tests in `src/forms/retie.test.ts`, `src/forms/retie-data.test.ts` and one test file in a process of its own on a trade committed to the tree; `docs/meta/procedures/retie.md#closed-forms` says so.
- C2 (D4): landable. A dry run of the trade in a scratch worktree, `engine-diff`, the full verify and the landing.

Forecast: 2 clusters of about 116k and 30k, one or two phases; the story's size 2 stands.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2, D3), its files above.
2. C2 (D4), no files of its own.

## Open files

none

## Facts

- `walkForms` also runs on an untraded tree, for a design-search candidate (`scripts/lib/design-search/landing.ts`), where the text is spelled as the tree spells it. So the source inventory comes from the map: each moved member spelled `from`, which on that tree is the default inventory.

## Decisions settled

1. **Where the retie takes the old grammar from** (autonomous): from the map alone, each moved member of the tree's inventory put back to its `from`, and the parser `wordParserFor` builds for it. Reading REV's tree again would need git at retie time, and a candidate's map has no commit.
2. **One general change, not one case per shape** (autonomous): a say word, a hooked join, a name instance and a hook compound fail for one cause, the grammar they are read with, so the reader is passed through the respeller and no shape gets a rule of its own.
