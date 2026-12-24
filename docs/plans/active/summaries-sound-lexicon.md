# Handoff: summaries-sound-lexicon

**Status:** IN PROGRESS, 2026-12-24, phase 1 done up to the user's review.

**Landable cut:** C4: D1 and D6 hold through it.

## Work map

- D1: C1, C2. Holds.
- D2: C2 built the sound rows; C5 deletes the owned text.
- D3: C2 and C3 built the homes; C5 deletes the pending entries.
- D4: C3 built the root sentences; C5 deletes the owned text.
- D5: the review below; C5 carries the answer out.
- D6: C4. Holds.
- D7: C5. Both held at the end of phase 1; run again after the deletion.
- D8: C5.

Clusters:

- C1 (D1): landable. Done.
- C2 (D1, D2, D3): landable. Done.
- C3 (D3, D4): landable. Done.
- C4 (D6): landable. Done.
- C5 (D2, D3, D4, D5, D7, D8): landable.

Forecast: 2 phases, as the story's `size` says.

## Done items that hold

- D1: `src/grammar/sounds.ts`; `grammar-rows --lint --check` with 0 findings, its cites among those checked.
- D6: [what a row holds](../../meta/grammar-tables.md#rows), its *Sound rows* item, and the table of homes.

## Closed files

- src/grammar/types.ts
- src/grammar/summary-homes.ts
- src/grammar/summary-text.ts
- src/grammar/check.ts
- src/grammar/index.ts
- src/grammar/sounds.ts
- src/grammar/sounds.test.ts
- src/grammar/root-text.ts
- src/grammar/root-text.test.ts
- src/root-shape.ts
- src/root-tails.ts
- src/lexicon-compounds.ts
- src/lint/grammar-literals.ts
- scripts/grammar-rows.ts
- scripts/lib/grammar-rows-own-text.ts
- docs/meta/grammar-tables.md

## Clusters left

1. C5 (D2, D3, D4, D5, D7, D8), after the review: `src/grammar/endings.ts`, `src/grammar/compounds.ts`, `src/grammar/fixtures/expand-rows.jsonl`, the seven pages (rendered only). With one script over the two grammar files:
   - Delete each `summaries.texts` entry on the seven pages that has a `home`, and the `word.family.content` `agentText` entry on `singability.md#word-shapes-that-are-easy-to-sing`. For a sentence the user keeps, take only its `home` out.
   - In each of those pages' order lists put the home's name where the sentence's name stood, once where two sentences share a home (`sound sound.spellAloud`, `root noTail`), and nothing for `drop`. A sound row whose every sentence is kept as owned text must be deleted, since the check fails a sound row no order list names.
   - Then `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, `npm run grammar-rows -- --render --write` (confirm the sections it names, after reading them), `npm run page-readers -- --write`, each tool's output committed alone; `npm run engine-diff -- --diff`; `npm run build`; the full `verify`; `npm run verify -- --since origin/main --reuse`.

## Open files

- src/grammar/endings.ts: the owned entries with a `home` (its `summaries.texts`) and their order lists; `word.family.content`'s singability text.
- src/grammar/compounds.ts: the owned entries with a `home` on the root-tails and tail-suffixes pages, and those pages' two order lists.

## Facts

- An order list names a sound row `sound sound.NAME` and a root sentence `root NAME` (the keys of `ROOT_TEXTS`); each owned entry's `home` already holds that exact name, or `drop`.
- The pages have not changed yet but for their read-by blocks: an owned sentence renders until its entry goes.
- A summary states a sound row only in a section the row cites (`summaryTextProblems`).
- `word.family.content`'s `edge-table-every` text lost its `pending` part: `sound.rootShape` states that rule now.

## Decisions settled

- Sound rows render through the homes the data-homes story built; sentences on tails and place names are templates over the tables in `src/root-tails.ts` and `src/root-shape.ts`. Autonomous, code shape.
- A row text can name a `home` too, since the singable-shapes sentence was a row's. Autonomous, code shape.
- The left-out suffix kinds (`NO_SUFFIX_KINDS`) are stated once in `src/root-tails.ts`, and `isTailSuffix` reads them. Autonomous, code shape.

## Decisions for the user

1. **The coverage report for the sound and root sentences.** 94 owned summary sentences on `phonology.md`, `phonotactics.md`, `letter-names.md`, `singability.md`, `place-name-roots.md`, `root-tails.md` and `tail-suffixes.md` now have a home in a sound row or the root rules, and wait beside it. The report is `tmp/out/summary-homes.md` in the run worktree (`npm run grammar-rows -- --homes` with those seven pages prints it again): each sentence as it is now, beside what replaces it. Most keep every word; the rest change a connecting word, or merge two sentences that said the same (country names have no tail) or belong together (the `ogoze` spelling example). Two are dropped with nothing in their place: the pitch drill's *Check me* and *Strict* tolerances, and the line that only announces the table of singable word shapes. Two also lose a pointer to other pages (*later pages name each family's set*, *as on phonology.md#opposite-vowels*).
   - (a) Accept the report: the owned text goes, and the sound rows and root rules render the seven pages' summaries.
   - (b) Accept it apart from the sentences you name, which keep their owned text.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Every rule a reader acts on is still stated; what goes is a drill control its own page explains, a line about a table, and pointers a summary's reader cannot use.
