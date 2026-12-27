# claims-intermediate-rest: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 preflight.
**Landable cut:** none (no cluster is built yet)

## Work map

The 30 pages from *Quoting and mentioning* to the review have 149 rule sentences with no claim, on 25 pages. `quote-contents`, `of-relations`, `vague-amounts`, `residue-and-former` and `mirative` have none left, and only need listing.

- D1 (every rule sentence has a claim or a `noise` verdict): C1 to C9, open
- D2 (a `noise` verdict says why the sentence states no rule): C1 to C9, open
- D3 (a reader that did not write the claims compared each, in two rounds at most): C1 to C9, open
- D4 (every `untestable` reason holds, the solver asked first): C1 to C9, open
- D5 (every false claim is fixed in the wording, with the row messages, or `pending`): C1 to C9, open
- D6 (`prose-claims.md#found` lists each false sentence and the counts): C10, open
- D7 (these pages are in `claimedPages`): C1 to C9 for their own, C10 for the five with none left, open
- D8 (no part of the claims takes longer than the build's slowest other job): C10, open
- D9 (`engine-diff --diff` shows no changed reading): C10, open
- D10 (`npm run build` passes): C10, open
- D11 (`verify --since origin/main` passes): C10, open

Clusters. C1 to C9 are leaves: each writes the claims of its pages in the grammar files named, a reader that wrote none of them compares each, and a fixer settles what the reader found. They share `src/grammar/word-groups.ts` and `data/claim-stamps.csv`, which take one line for each new phrase or stamp and merge line by line.

- C1 (D1, D2, D3, D4, D5, D7): landable. 16 sentences: `spans-as-words` 6, `scope-islands` 6, `word-reach` 4.
- C2 (D1, D2, D3, D4, D5, D7): landable. 18 sentences: `number-markers` 15, `measures-and-percent` 3.
- C3 (D1, D2, D3, D4, D5, D7): landable. 19 sentences: `number-roles` 14, `digitless-exponents` 5.
- C4 (D1, D2, D3, D4, D5, D7): landable. 18 sentences: `evidentiality` 6, `holder` 5, `dated-channel` 7.
- C5 (D1, D2, D3, D4, D5, D7): landable. 18 sentences: `in-clause-hooks` 9, `ranges` 9.
- C6 (D1, D2, D3, D4, D5, D7): landable. 16 sentences: `more-occasions` 13, `discourse-hooks` 3.
- C7 (D1, D2, D3, D4, D5, D7): landable. 14 sentences: `viewpoint` 2, `role-parts` 8, `compound-families` 4.
- C8 (D1, D2, D3, D4, D5, D7): landable. 16 sentences: `comparative-arity` 6, `bars` 1, `contrary-to` 6, `notional` 2, `want-and-decide` 1.
- C9 (D1, D2, D3, D4, D5, D7): landable. 14 sentences: `locative-relations` 4, `same-role-words` 3, `review-intermediate` 7.
- C10 (D6, D7, D8, D9, D10, D11): landable. The epic's `#found`, `#sentences`, `#time` and Status line, the follow-ups, the five pages with none left, the time, and the last checks.

**Forecast:** 2 phases, as the story is sized: `claims-intermediate-first` wrote the claims of 160 sentences in one phase, and its second was one sentence and the time.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7): `src/grammar/spans/words.ts`, `src/grammar/spans/islands.ts`, `src/grammar/word-reach.ts`, `docs/grammar/intermediate/spans-as-words.md`, `docs/grammar/intermediate/scope-islands.md`, `docs/grammar/intermediate/word-reach.md`
- C2 (D1, D2, D3, D4, D5, D7): `src/grammar/numbers/markers.ts`, `src/grammar/numbers/measures.ts`, `docs/grammar/intermediate/number-markers.md`, `docs/grammar/intermediate/measures-and-percent.md`
- C3 (D1, D2, D3, D4, D5, D7): `src/grammar/numbers/roles.ts`, `src/grammar/numbers/exponents.ts`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/intermediate/digitless-exponents.md`
- C4 (D1, D2, D3, D4, D5, D7): `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/core.ts`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/holder.md`, `docs/grammar/intermediate/dated-channel.md`
- C5 (D1, D2, D3, D4, D5, D7): `src/grammar/hooks/in-clause.ts`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/intermediate/ranges.md`
- C6 (D1, D2, D3, D4, D5, D7): `src/grammar/restrictors/occasions.ts`, `src/grammar/hooks/discourse.ts`, `docs/grammar/intermediate/more-occasions.md`, `docs/grammar/intermediate/discourse-hooks.md`
- C7 (D1, D2, D3, D4, D5, D7): `src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`, `src/grammar/compounds.ts`, `docs/grammar/intermediate/viewpoint.md`, `docs/grammar/intermediate/role-parts.md`, `docs/grammar/intermediate/compound-families.md`
- C8 (D1, D2, D3, D4, D5, D7): `src/grammar/comparatives/arity.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/core.ts`, `src/grammar/intention/core.ts`, `docs/grammar/intermediate/comparative-arity.md`, `docs/grammar/intermediate/bars.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/want-and-decide.md`
- C9 (D1, D2, D3, D4, D5, D7): `src/grammar/relations/of-and-locative.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/restrictors/core.ts`, `docs/grammar/intermediate/locative-relations.md`, `docs/grammar/intermediate/same-role-words.md`, `docs/grammar/intermediate/review-intermediate.md`
- C10 (D6, D7, D8, D9, D10, D11): `docs/backlog/epics/prose-claims.md`, `docs/backlog/follow-ups.md`, `src/grammar/spans/core.ts`, `src/grammar/comparatives/core.ts`

## Open files

- none

## Facts

- The time before this story, alone on the machine: the solver's 1,200 claims take 83 to 94 s a part in 4 parts, the parser's 2,300 take 85 and 128 s in 2, and `docs:publish`, the slowest other job, 157 s. So the claims of this story may cost about half of what stood before.

## Decisions settled

- **Autonomous (general fix or case by case): the claims are written sentence by sentence.** The check, the word groups and the reader are the general change, and they have landed.
- **Autonomous: a sentence about one form gets a claim on that form,** as in the two stories before.
- **Autonomous (code shape): a claim for the solver names the word it needs where its sentence speaks of one form,** and takes a group only where the sentence speaks of one, so that D8 holds.
