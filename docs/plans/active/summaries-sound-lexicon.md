# Handoff: summaries-sound-lexicon

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: C1 (the `sounds` field and its check), C2 (the file). Open.
- D2: C2 writes the sound rows and names each as the `home` of its owned sentence; C5 deletes the owned text. Open.
- D3: C2 (alphabet, vowel stack, `'`), C3 (root and place-name shape); C5 deletes the pending entries. Open.
- D4: C3; C5 deletes. Open.
- D5: the review park after C4; C5 carries the answer out. Open.
- D6: C4. Open.
- D7: C5. Open.
- D8: C5. Open.

Clusters:

- C1 (D1): landable. The homes `sound ROW` and `root NAME` beside `reader`, `choose` and `near`: `src/grammar/types.ts`, `src/grammar/summary-homes.ts`, `src/grammar/summary-text.ts`, `src/grammar/check.ts`, `scripts/lib/grammar-rows-own-text.ts`, `scripts/grammar-rows.ts`, their tests.
- C2 (D1, D2, D3): landable. `src/grammar/sounds.ts` (new), `src/grammar/index.ts`, `src/grammar/endings.ts` (`home` on each entry of phonology, phonotactics, letter-names and singability).
- C3 (D3, D4): landable. `src/grammar/root-text.ts` (new, the sentences over the tail rules), `src/root-shape.ts`, `src/lexicon-compounds.ts`, `src/grammar/compounds.ts`, `src/grammar/endings.ts` (place-name-roots).
- C4 (D6): landable. `docs/meta/grammar-tables.md` (rows, owned text), `docs/meta/grammar-docs.md` where it lists the homes.
- C5 (D2, D3, D4, D5, D7, D8): landable. After the review: the owned text goes, the order lists name the homes, `--render --write`, `page-readers --write`, `engine-diff -- --diff`, `npm run build`, the full `verify`.

Forecast: 2 phases (C1 to C4, then the review park; C5), as the story's `size` says.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1, 2. C2, 3. C3, 4. C4, 5. C5, each with the files above.

## Open files

none

## Facts

- The seven pages own 60 noise and 17 pending sentences, in `summaries.texts` of `src/grammar/endings.ts` and `src/grammar/compounds.ts`; two row texts of `word.family.content` have a `pending` part on a root's shape.
- An owned sentence that names a `home` still renders until the review; `npm run grammar-rows -- --homes PAGE…` writes the review's report.

## Decisions settled

- Sound rows render through the homes the data-homes story built, named `sound ROW` in an order list; sentences on tails and place names are `root NAME`, templates over the tables in `src/root-tails.ts`. Autonomous, code shape.
- A sentence that only points to a table or another page is dropped, as decision 2 of `summaries-from-rows.md#open-decisions` settles. Autonomous, following the epic.
