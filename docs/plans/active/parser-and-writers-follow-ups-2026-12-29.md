# Parser and writers follow-ups: handoff

**Status:** IN PROGRESS (2026-12-30), phase 1 done.
**Landable cut:** C1: no whole Done item holds through it yet; the first three items of D1 and D2 do

**Files:** `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/mark-context.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/gloss-structure.ts`, `src/parse/types.ts`, `src/interpret/read-terms.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/knowing/say.ts`, `src/grammar/speech/turns.ts`, `src/grammar/joins/relations.ts`, `docs/grammar/`, `docs/meta/unassigned-reserved.md`, `src/realize/`, `src/plan/machine.ts`, `src/plan/unknowns.ts`, `src/english-helper/analyze.ts`, `src/english-helper/tag.ts`

## Work map

- D1 (Part 1 items fixed or dropped): C1 is done (the first three items); C2 is open. The `/ɡ/` half of the joined-adjectives item is sent on (the story's `## Dropped`).
- D2 (Part 1 sentences are tests or claims, refusals have ids, new refusals in `unassigned-reserved.md`): C1 is done; C2 is open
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

- C1 (D1, D2): landable. Done in phase 1 (commit *C1: a new one refused …*).
- C2 (D1, D2, D3): landable. A plain tag after a lone hosted landmark and after a hosted list's join; adjectives closed by a `/ɡ/` join after an `/h/` or `/th/` word's landmark. ~64k.
- C3 (D4, D5, D6): landable. The realizer's five sentences, and its spelling of what C2 parses. ~59k.
- C4 (D7, D8, D9): landable. The words of a plan's step, the search's limits. ~49k. Shares no file with the others.
- C5 (D10, D11, D12): landable. Amounts of several words in the English helper. ~14k. Shares no file with the others.

Forecast: about 180k over the four clusters left, C4 and C5 of it in leaves, so one phase with the landing if they go out first; else two.

## Done items that hold

none

## Closed files

- `src/parse/enforce-binding.ts`
- `src/parse/enforce-failure.ts`
- `src/parse/enforce-failure.test.ts`
- `src/parse/resolve-pointers.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/knowing/say.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/check.ts`
- `src/grammar/render.ts`

## Clusters left

C4 and C5 share no file with the rest and nobody has read their bodies: start both as leaves in one message, before C2 (`conducting run-leaf --no-core`). C3 goes after C2, since C2's tag on a landmark is one more place the realizer writes.

1. C2 (D1, D2, D3, D15), in this order:
   - `src/parse/mark-context.ts` (`hostedType` at 619, `hostedListStart` at 755): a plain `/b/` tag (`isItemTag`) also becomes `HostedTag` right after a lone hosted landmark (`HostedBNoun`, `HostedBNumber`, their `Amount`, and the landmark's plain adjectives) and right after a hosted list's `JoinB`. Not after a hook's landmark: that is a phrase of its own and takes the tag as `TagB` already. A recall (`bwar`, or a bare `bwan` with an assignment) stays the clause's own word
   - `src/parse/grammar/modifier-rules.ts` (`landmarkHosted` at 335, `joinedHosted` at 403, `trailingAdjs` at 413): an optional `HostedTag` at the end of each branch; and for an `/h/` or `/th/` host only, a `/ɡ/` join after the landmark's adjectives. `landmarkHosted` serves every host, and the `/ɡ/` hosts must not take the join (it is sent on), so give the host as a parameter
   - `src/parse/sentence-build.ts` (464, where `firstTag` is built), `src/parse/types.ts` (`Hosted`: add `tag?`, and `adjCoord?` as on `NpPackage`)
   - `src/parse/ast-walk.ts` (`taggedItems` at 306, `visitHosted` at 313), `src/parse/resolve.ts` (531, 933: `itemTags` for one landmark, `groupTags` for a list's join), `src/parse/gloss-structure.ts` (`hostedSlot`, 107)
   - `src/interpret/read-terms.ts` (`tagLink` at 866, the hosted terms at 517 to 575)
   - rows: `sentence.npPackage.tag` and `sentence.npCoordPart.groupTag` in `src/grammar/pronouns/tags.ts`, `sentence.boundJoinTail.tag` in `src/grammar/joins/relations.ts`; pages: `tag-pronouns.md#naming-with-a-tag`, `locative-relations.md#locative-relations`, `longer-chains.md#complex-chaining` (the join after an `/h/` word's landmark)
   - then `npm run grammar-check`, whole `npm run claims`, and the decision's own commit with its line in `docs/backlog/agent-decisions.tsv`
2. C3 (D4, D5, D6, D15): `src/realize/terms.ts` (`verbWord` 655, `adjectives` 432, `landmarkOf` 407), `src/realize/frames.ts` (`writeFrame` 140), `src/realize/terms-clause.ts` (`plainIsland` 25), `src/realize/claim.ts` (`bodyPieces` 463)
3. C4 (D7, D8, D9, D15): `src/plan/machine.ts` (`wordsOf` 101, `wordsUnder` 88, `commandStates` 123), `src/plan/unknowns.ts` (`searchForked` 520) and their tests
4. C5 (D10, D11, D12, D13, D14, D15): `src/english-helper/tag.ts` (`joinPercents` 256), `src/english-helper/analyze.ts` (`numberCuePhrase` 694, its call at 972) and their tests; `src/english-helper/tag.test.ts` pins today's split at *leaves a number of several words apart from its percent* (124)

## Open files

none

## Facts

- Every quoted item was parsed or viewed on 2026-12-30 and holds.
- No page example has a plain adjective and then a `/ɡ/` join after a landmark, nor a plain `/b/` tag after a lone one, so C2 changes no example.
- What C2's sentences gloss today, and what they should:
  - `zohel gorel blohahal bwol vowurol.`: `[z-door | [g-IDENTITY | bl-house]] | b-tag.O | v-walk`; the tag belongs with the house, `[g-IDENTITY | [bl-house | b-tag.O]]`, as `al blohahal bwal` is `[in | [bl-house | b-tag.A]]`
  - `gedam blodozel blogozel bal bwol`: `[g-between | [bl-dog | bl-cat | b-and]] | b-tag.O`; it should name the group, as `al blodozel blogozel bal bwal` is `[in | [[bl-dog | bl-cat | b-and] | b-tag.A]]`
  - `zazozon vowurol hewem blodozel gelazem gamahum gal.`: `[h-like | [bl-dog | g-big | g-challenge]] | g-none`; it should be `[h-like | [bl-dog | [g-big | g-challenge | g-and]]]`, as after `al`. The same after `thahum`, with one adjective (`gelazem gal`) and with `gul`
- `export function namedBy(word: LexWord, anaphors: readonly AnaphorBind[]): LexWord[]` (`src/parse/enforce-binding.ts`): the word or words that first named what a word stands for.
- `FailurePattern.past?: string[]` (`src/grammar/types.ts`): the token types a failure row passes over from the failed token to the one `at` names.
- A sentence refused with no rejection id is rare now; `src/grammar/claims.test.ts` uses `zazozon al xahom …`.
- The realizer's gaps as `npm run realize -- view` names them, in the story's order: `hookJob:clause: a verb with its own frame or detail` (`verbWord`); `slot:newMember: frame unit:writingSpan` (`writeFrame`); `slot:newMember: a tag on a term the claim does not write in a role` (`bodyPieces`); `noSpell` on `[d-Ahelan | [h-possibility | v-see]]`, where the island's `SCOPE[…]` is lost; `claim: a clause term with a binder, a verb, a frame or a link` (`plainIsland`).
- The claims pass after C1 (`npm run claims`), so C2 tries only what it changes.
- The harness record for `npm run engine-diff -- --diff` was saved on this phase's baseline.

## Decisions settled

- The speaker said again by a role pointer (`zwuzer`) or a resume of *you and me* counts as the speaker too, as one said again by `zuwer` does (autonomous, *Following the design*: the page says *when the speaker has a part in the act*).
- A plain `/b/` tag right after a hosted landmark names that landmark, and one after a hosted list's join names the group (review later, *Meanings*, medium; its commit and ledger line come with C2). The tag page says that a tag right after a phrase in the same role names that phrase, *locative relations* that a tag without `bl-` names the landmark before it, and a hook's landmark is read so already.
- After an `/h/` or `/th/` word, a `/ɡ/` join closes the landmark's adjectives, as after a hook (autonomous, *Following the design*: *complex chaining* gives the adjectives to the landmark, and no other `/ɡ/` row stands there for the join to close).
- The items are five separate faults in five places, no one recipe, so there is no general change to choose.
