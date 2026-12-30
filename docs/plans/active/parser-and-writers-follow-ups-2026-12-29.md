# Parser and writers follow-ups: handoff

**Status:** IN PROGRESS (2026-12-30), phase 1.
**Landable cut:** none (nothing is built yet)

**Files:** `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/mark-context.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/gloss-structure.ts`, `src/parse/types.ts`, `src/interpret/read-terms.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/knowing/say.ts`, `src/grammar/speech/turns.ts`, `src/grammar/joins/relations.ts`, `docs/grammar/`, `docs/meta/unassigned-reserved.md`, `src/realize/`, `src/plan/machine.ts`, `src/plan/unknowns.ts`, `src/english-helper/analyze.ts`, `src/english-helper/tag.ts`

## Work map

- D1 (Part 1 items fixed or dropped): C1, C2; open. The `/ɡ/` half of the joined-adjectives item is sent on (the story's `## Dropped`).
- D2 (Part 1 sentences are tests or claims, refusals have ids, new refusals in `unassigned-reserved.md`): C1, C2; open
- D3 (`npm run claims` passes): C2's end; open
- D4 (Part 2 items fixed or dropped): C3; open
- D5 (Part 2 sentences are tests that the realizer writes back): C3; open
- D6 (`npm run round-trip -- --check`): C3; open
- D7 (Part 3 items fixed or dropped): C4; open
- D8 (step words hold the hook; the search gives the same answers in less time, both times stated): C4; open
- D9 (`npm test -- src/plan/machine.test.ts src/plan/unknowns.test.ts`): C4; open
- D10 (Part 4 items fixed or dropped): C5; open
- D11 (each English phrase is a test): C5; open
- D12 (`npm test -- src/english-helper/analyze.test.ts`): C5; open
- D13 (`npm run engine-diff -- --diff` changes only what a fixed item names): the last cluster; open
- D14 (`npm run build` and `npm test` pass): the last cluster; open
- D15 (`npm run verify -- --changed`): each cluster; open

- C1 (D1, D2): landable. The three refusals: a new one through another pointer, the speaker said again, the two errors that teach little. ~18k.
- C2 (D1, D2, D3): landable. A plain tag after a lone hosted landmark and after a hosted list's join; adjectives closed by a `/ɡ/` join after an `/h/` or `/th/` word's landmark. ~64k.
- C3 (D4, D5, D6): landable. The realizer's five sentences, and its spelling of what C2 parses. ~59k.
- C4 (D7, D8, D9): landable. The words of a plan's step, the search's limits. ~49k. Shares no file with the others.
- C5 (D10, D11, D12): landable. Amounts of several words in the English helper. ~14k. Shares no file with the others.

Forecast: about 200k over the five clusters, two phases with the landing, as the story's size says.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2, D15): `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts` (`enforceSaySpeaker`), `src/grammar/numeric-prefixes.ts` (`numeric.ending`), `src/grammar/speech/turns.ts` (`callAfterAct`), with `src/parse/invalid-forms.test.ts` and the rows' witnesses
2. C2 (D1, D2, D3, D15): `src/parse/mark-context.ts` (`hostedType`), `src/parse/grammar/modifier-rules.ts` (`landmarkHosted`, `joinedHosted`), `src/parse/grammar/package-rules.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read-terms.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/joins/relations.ts`, the tag page, locative relations, complex chaining
3. C3 (D4, D5, D6, D15): `src/realize/terms.ts`, `src/realize/frames.ts`, `src/realize/terms-clause.ts`, `src/realize/claim.ts`
4. C4 (D7, D8, D9, D15): `src/plan/machine.ts`, `src/plan/unknowns.ts` and their tests
5. C5 (D10, D11, D12, D13, D14, D15): `src/english-helper/tag.ts`, `src/english-helper/analyze.ts` and their tests

## Open files

none

## Facts

- Every quoted item was parsed or viewed on 2026-12-30 and still holds.
- No page example has a plain adjective and then a `/ɡ/` join after a landmark, nor a plain `/b/` tag after a lone one.

## Decisions settled

- The speaker said again by a role pointer (`zwuzer`) or a resume of *you and me* counts as the speaker too, as one said again by `zuwer` does (autonomous, *Following the design*: the page says *when the speaker has a part in the act*).
- A plain `/b/` tag right after a hosted landmark names that landmark, and one after a hosted list's join names the group (review later, *Meanings*, medium; its commit and ledger line come with C2). The tag page says that a tag right after a phrase in the same role names that phrase, *locative relations* that a tag without `bl-` names the landmark before it, and a hook's landmark is read so already.
- After an `/h/` or `/th/` word, a `/ɡ/` join closes the landmark's adjectives, as after a hook (autonomous, *Following the design*: *complex chaining* gives the adjectives to the landmark, and no other `/ɡ/` row stands there for the join to close).
- The items are five separate faults in five places, no one recipe, so there is no general change to choose.
