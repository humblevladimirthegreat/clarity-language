# Parser and realizer follow-ups: handoff

**Status:** IN PROGRESS, 2027-01-02, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet)

**Files:** `src/grammar/roles/core.ts`, `src/grammar/residue/core.ts`, `src/grammar/knowing/core.ts`, `src/grammar/spans/islands.ts`, `src/grammar/spans/core.ts`, `src/parse/enforce.ts`, `src/parse/enforce-failure.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/gloss-structure.ts`, `src/realize/terms-list.ts`, `src/realize/frames-binder.ts`, `src/realize/claim.ts`, `src/realize/terms.ts`, `src/round-trip/round-trip-ratchet-ok.txt`, `docs/grammar/intermediate/viewpoint.md`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/intermediate/scope-islands.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`

## Work map

- D1 (every Part 1 item fixed or dropped): C1 (D1a, the side word and the two claims), C2 (D1b, the island in a cite), C3 (D1c, the gloss of a list); open. Item 1 is dropped.
- D2 (tests or claims, unassigned spellings, rejection ids): C1 (D2a), C2 (D2b), C3 (D2c); open.
- D3 (a side word refuses a time on both letters, claims, D-103): C1; open.
- D4 (`npm run claims`): C3; open.
- D5 (every Part 2 item fixed or dropped): C4 (D5a), C5 (D5b), C6 (D5c), C7 (D5d), C3 (D5e, the round-trip record); open.
- D6 (the realizer writes each sentence back): C4 (D6a), C5 (D6b), C6 (D6c), C7 (D6d); open.
- D7 (round-trip lists no newly passing text): C3; open.
- D8 (`engine-diff`): C3; open.
- D9 (build and tests): C3; open.
- D10 (`verify -- --changed`): C3; open.

Clusters:

- C1 (D1a, D2a, D3): landable. A side word on `/ɡ/` takes no time, by the row `hostedJob`; claims on both letters; the gravity and NOTIONAL claims try every root and number. A leaf.
- C2 (D1b, D2b): landable. A brace fault in a cite's words is refused unless `#` marks them. A leaf.
- C4 (D5a, D6a): landable. The realizer writes an untagged list with a hook on its left. A leaf.
- C5 (D5b, D6b): landable. The realizer writes a name and a new noun before a join on `-r`. A leaf.
- C6 (D5c, D6c): landable. The realizer writes a hook after a verb's own sentence. A leaf.
- C7 (D5d, D6d): landable. The realizer writes a quote that is a `/w/` restrictor's occasion. A leaf.
- C3 (D1c, D2c, D4, D5e, D7, D8, D9, D10): landable. The gloss nests a list whose last item has a tag and then a hook pair; then the round-trip record, `engine-diff`, `claims`, the full check and the landing.

Forecast: the six leaves keep their files out of the owner's context, so one phase, or two if a realizer leaf stops partway. The size stays 2.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1a, D2a, D3): `src/grammar/roles/core.ts`, `src/grammar/residue/core.ts`, `src/grammar/knowing/core.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.test.ts`, `docs/grammar/intermediate/viewpoint.md`, `docs/meta/design-decisions.md`.
2. C2 (D1b, D2b): `src/parse/enforce.ts`, `src/parse/enforce-failure.ts`, `src/grammar/spans/islands.ts`, `src/grammar/spans/core.ts`, `src/parse/invalid-forms.test.ts`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/intermediate/scope-islands.md`.
3. C4 (D5a, D6a): `src/realize/terms-list.ts`, `src/realize/terms-list.test.ts`, `src/realize/lists.ts`.
4. C5 (D5b, D6b): `src/realize/frames-binder.ts`, `src/realize/frames-binder.test.ts`.
5. C6 (D5c, D6c): `src/realize/claim.ts`, `src/realize/claim.test.ts`.
6. C7 (D5d, D6d): `src/realize/terms.ts`, `src/realize/details-g-span.ts`, `src/realize/terms-quote.test.ts`.
7. C3 (D1c, D2c, D4, D5e, D7, D8, D9, D10): `src/parse/gloss-structure.ts`, `src/parse/morph-gloss.test.ts`, `src/round-trip/round-trip-ratchet-ok.txt`.

## Open files

None.

## Facts

- The start baseline was saved with `--harness` on `fe38ca88c`.
- C3: in `npPackage` (`src/parse/gloss-structure.ts`) a hook pair before a list's join sits in `pack.adjs` with its landmark as `hosted`, and `pack.tag` is taken after all of `adjs`, so a tag before the pair is out of word order and `wellFormed` drops the tree. The realizer already writes the nested gloss `[z-dog | [z-cat | z-tag.O | [used-by | bl-Ahelan]] | z-and] | v-walk`.

## Decisions settled

- User, 2027-01-02 (the story's decision 1): (a), a side word refuses an offset and a date on `/ɡ/` too. Side words alone; what other relation words take stays in `offset-after-a-relation-word.md`.
- Autonomous (Following the design): the `/ɡ/` refusal is the row `hostedJob`, which refuses the same `/b/` on `/h/`, and not a new rejection, so that the message says the same thing on both letters.
- Autonomous (Following the design): C2 refuses a stray `}` in a cite as well as an open `{`, each by the rejection that the same fault has in a sentence (`islandStrayClose`, `islandUnclosed`). The gloss drops either brace without a word, and `span-nesting.md` says a cite's words are Ageben unless `#` marks them. `|` closes an island still open at the cite's end, as the page says.
- Autonomous (Following the design): the four realizer items are built one at a time. They raise in four functions that share no code, so no general change settles them together.
