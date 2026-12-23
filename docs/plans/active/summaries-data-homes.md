# summaries-data-homes: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (nothing built yet).

## Work map

At the start 609 noise-kind sentences are owned by `summaries.texts` of 67 grammar files; 77 of them sit on the sound and lexicon pages of `summaries-sound-lexicon`, so 532 are in scope here.

- D1 readings from the row's reader note: C2 (field), C5 (moves), C8 (flip). Open.
- D2 memory cues from the inventories: C2 (field), C3 (moves), C8 (flip). Open.
- D3 advice field beside `prefer`: C2 (field), C4 (moves), C8 (flip). Open.
- D4 contrasts from a rejection row's `advice`: C2 (render), C6 (moves), C8 (flip). Open.
- D5 pointers dropped: C6, C8. Open.
- D6 the review park answered: C7. Open.
- D7 `--summaries` counts each home: C2. Open.
- D8 `grammar-tables.md#rows` states the advice field and the homes: C8. Open.
- D9 `engine-diff -- --diff` zero, `npm run build`: C8. Open.
- D10 `verify -- --since origin/main`: C8. Open.

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. Each noise sentence states its kind.
- C2 (D1, D2, D3, D4, D7): landable. The fields, their checks, the renders and the counts, proven in tests.
- C3 (D2): not landable (a cue stands in its home and in the owned text until the review).
- C4 (D3): not landable (advice stands in both places until the review).
- C5 (D1): not landable (readings stand in both places until the review).
- C6 (D4, D5): not landable (contrasts stand in both places until the review).
- C7 (D6): not landable (the coverage report; the story parks on it).
- C8 (D1, D2, D3, D4, D5, D8, D9, D10): landable. The owned text goes, the pages are rendered, the docs.

Forecast: 3 phases to the review park and the flip (C1 to C3; C4 to C7; C8), as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5): `src/grammar/types.ts`, `src/grammar/summary-text.ts` and its test, every grammar file with `summaries.texts` (by one script).
2. C2 (D1, D2, D3, D4, D7): `src/grammar/types.ts`, `summary-text.ts`, `registry.ts`, `check.ts`, `stamp.ts` and tests, `scripts/grammar-rows.ts`.
3. C3 (D2): `data/closed-words.csv`, `data/lexicon-overlays.csv`, `src/grammar/forms/*.ts`, the grammar files whose cues move.
4. C4 (D3), C5 (D1), C6 (D4, D5): the grammar files that own the sentences of each kind.
5. C7 (D6): the coverage report under `tmp/`.
6. C8 (D1, D2, D3, D4, D5, D8, D9, D10): the grammar files, the rendered stage pages, `docs/meta/grammar-tables.md`.

## Open files

None.

## Facts

- `reader` feeds the translation prompt (`constructionReaders`, `src/parse/llm-examples.ts`): 46 notes in gloss notation, for a reader who knows only the prompt's core. `engine-diff` does not record that prompt.
- `summaries.texts` entries are `{ anchor, says, name?, kind: "noise" | "pending", why }`; the order lists name them `noise#NAME`.
- `data/closed-words.csv`'s `cue` must stand word for word on its anchor page (`src/closed-words.test.ts`).

## Decisions settled

- **Kinds on owned text** (autonomous, code shape): a noise entry names its kind in a field of its own, so the map of which sentence goes where is in the grammar files and `--summaries` can count it.
- **The old text until the review** (autonomous, code shape): a home is filled while the owned sentence still renders, and the owned entry names the home that replaces it; C8 removes the entry once the user has reviewed the report. So nothing is deleted before the review, as the story asks.
