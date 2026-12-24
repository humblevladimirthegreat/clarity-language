# Handoff: summaries-templates

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (one renderer over a row's fields, tags on its fragments): C1, open.
- D2 (a row says template or owned text): C1, open.
- D3 (each accepted sentence rendered by the template, its owned text gone): C3 marks them, C5 deletes, open.
- D4 (`--summaries` lists each rule only owned text states, by row and field lacking): C2, open.
- D5 (`--summaries` counts per page and band by source): C2, open.
- D6 (the review park answered): C4, open.
- D7 (follow-on stories, and the dry-run count in the epic's Stories section): C5, open. One pass covers every family (**Decisions settled** 1), so no family is left for a follow-on story; the section gets the count.
- D8 (`grammar-tables.md#rows` states the templates): C1, open.
- D9 (`engine-diff -- --diff` at zero, `npm run build`): C5, open.
- D10 (`verify -- --since origin/main`): C5, open.

- C1 (D1, D2, D8): landable.
- C2 (D4, D5): landable.
- C3 (D3): landable. The owned text still renders until C5.
- C4 (D6): not landable (it only waits for the user's review).
- C5 (D3, D7, D9, D10): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D8): `src/grammar/types.ts` (the `AgentText` types, lines 40-75), `src/grammar/summary-homes.ts`, `src/grammar/summary-text.ts`, `src/grammar/render.ts` (the slot, ending and form strings, read only), a new module for the templates beside them, their tests, `docs/meta/grammar-tables.md` (`#rows`, `#owned-text`). About 55k with C2.
2. C2 (D4, D5): `scripts/grammar-rows.ts` (`runSummaries`, lines 505-541), `scripts/lib/grammar-rows-own-text.ts` and its test.
3. C3 (D3): the rows whose sentence a template carries, across the files under `src/grammar/`, and the coverage report under `tmp/out/`.
4. C4 (D6): the review park.
5. C5 (D3, D7, D9, D10): the owned text the user accepted deleted, `docs/backlog/epics/summaries-from-rows.md` (Stories section), the landing.

## Open files

None.

## Facts

- Rows own 2,142 summary sentences (`agentText` with `says`), in 68 files. The rest come from noise-kind and pending-kind text and from the homes `reader`, `choose` and `near` (`npm run grammar-rows -- --summaries`).
- **The dry-run count.** Two measures, neither of them a template's real output:
  - By words: 84 sentences (69 fully, 15 at 80% or more) hold only forms and content words that some field of their row gives. It counts hand-written strings such as `summary`, `message` and `advice` as fields, so it is generous there, and it misses a sentence a template would word anew. No family has more than 4: `clause/modifiers.ts` and `spans/core.ts` 4, then `joins/lists.ts`, `joins/universals.ts`, `joins/verbs.ts`, `hooks/discourse.ts`, `hooks/core.ts`, `knowing/holder.ts`, `dependents/hinges.ts`, `pronouns/tags.ts`, `numbers/roles.ts` and `roles/core.ts` 3 each, and 28 more families 1 or 2.
  - By hand: of 60 sentences drawn at random and read beside their rows' fields, about 7 say something a template could render, on a generous reading (some lose an example). That is one reader's judgment on a small sample: roughly 5% to 22%.
- What the hand-read hits rest on: `hosted` (nothing, or only some jobs, in `/b/` after a word), a rejection row's `advice`, the endings a slot lists, the English of an inventory member, and one placement. Most other sentences give a reading, an example with its English, or a contrast, which no field holds.
- A data home is named in an order list as `reader ROW`, `choose ROW` or `near ROW` (`src/grammar/summary-homes.ts`); a noise sentence whose `home` waits still renders, and `npm run grammar-rows -- --homes` prints the two side by side.
- `stampedTexts` (`src/grammar/summary-text.ts`) feeds each row's owned text into the section stamp's rows hash, so deleting owned text makes the stamp stale.

## Decisions settled

1. **One pass over every family, not first families and a story for each one left** (autonomous, *general fix or case by case*, chosen before any work started). The count finds no family that carries most of the sentences, so a story per family would be about 60 stories of 0 to 4 sentences each. The review park states the low yield and offers to stop at the sentences accepted there.
