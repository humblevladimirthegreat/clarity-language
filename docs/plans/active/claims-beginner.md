# claims-beginner: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

`npm run grammar-rows -- --claims beginner` lists 220 sentences with no claim, on 35 pages: 219 rule sentences, and 2 that say one thing works like another (one is both).

- D1 (every rule sentence has a claim or a `noise` verdict): C2 to C11, open
- D2 (a `noise` verdict says why the sentence states no rule): C2 to C11, open
- D3 (a reader that did not write the claims compared each): C12, open
- D4 (every `untestable` reason holds, the solver asked first): C2 to C11, then C12, open
- D5 (every false claim is fixed in the wording, with the row messages, or `pending`): C2 to C11, then C12, open
- D6 (`prose-claims.md#found` lists each false sentence and the counts): C13, open
- D7 (the pages are in `claimedPages`): C13, open
- D8 (no part of the claims takes longer than the build's slowest other job): C13, open
- D9 (`engine-diff --diff` shows no changed reading): C13, open
- D10 (`npm run build` passes): C13, open
- D11 (`verify --since origin/main` passes): C13, open

Clusters. C2 to C11 are leaves: each writes the claims of its pages into the grammar files named, and no two share a file. `src/grammar/word-groups.ts` and `data/claim-stamps.csv` are the owner's.

- C1 (part of D1): landable. The phrases of these sentences that no word group has, in `src/grammar/word-groups.ts` and the phrase check of `src/grammar/claim-checks.ts`.
- C2 (D1, D2, D4, D5): landable once C12 stamps it. 25 sentences of `already-still-yet`, `knowing`, `how-you-feel`, `sakes`, `ought-for-a-sake`.
- C3 (D1, D2, D4, D5): landable once C12 stamps it. 24 sentences of `can-and-cant`, `intention`, `causation`, `fault`, `roles`, and two of `review`.
- C4 (D1, D2, D4, D5): landable once C12 stamps it. 21 sentences of `restrictors`, and one of `review`.
- C5 (D1, D2, D4, D5): landable once C12 stamps it. 25 sentences of `fill-ask-jobs`, `questions`.
- C6 (D1, D2, D4, D5): landable once C12 stamps it. 22 sentences of `joins`, `clause-sequence`, `comparatives`.
- C7 (D1, D2, D4, D5): landable once C12 stamps it. 22 sentences of `pronouns`, `plurality`, `label-seams`.
- C8 (D1, D2, D4, D5): landable once C12 stamps it. 23 sentences of `speech-moves`, `firm-soft`, `spans`.
- C9 (D1, D2, D4, D5): landable once C12 stamps it. 24 sentences of `hooks`, `extra-noun-hooks`, `relations`, `social-ties`.
- C10 (D1, D2, D4, D5): landable once C12 stamps it. 21 sentences of `clause`, `left-bound-adjectives`, `very-and-slightly`, `predication`.
- C11 (D1, D2, D4, D5): landable once C12 stamps it. 13 sentences of `dependents`, `digit-strings`, `numbers`, `word-endings`.
- C12 (D3, D4, D5): landable. Readers with a fresh context compare every new claim; the owner settles what they find and stamps.
- C13 (D6 to D11 as listed above): landable. The epic's *What was found*, `claimedPages`, the time of the claims, and the close.

**Forecast:** 2 phases, as the story's size says. C1 to C11 and as much of C12 as fits, then the rest.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1): `src/grammar/word-groups.ts`, `src/grammar/claim-checks.ts`, `src/grammar/claims.test.ts`
- C2 (D1, D2, D4, D5): `src/grammar/residue/phase.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/may.ts`, `src/grammar/feelings/more.ts`, `src/grammar/feelings/core.ts`, `src/grammar/sakes/core.ts`, `src/grammar/sakes/stances.ts`, and its pages under `docs/grammar/beginner/` where a sentence is false
- C3 (D1, D2, D4, D5): `src/grammar/intention/ability.ts`, `src/grammar/intention/core.ts`, `src/grammar/causation/core.ts`, `src/grammar/causation/because.ts`, `src/grammar/roles/core.ts`, and its pages
- C4 (D1, D2, D4, D5): `src/grammar/restrictors/core.ts`, and its page
- C5 (D1, D2, D4, D5): `src/grammar/fill-ask.ts`, `src/grammar/questions/core.ts`, and its pages
- C6 (D1, D2, D4, D5): `src/grammar/joins/lists.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/comparatives/core.ts`, and its pages
- C7 (D1, D2, D4, D5): `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/plurality.ts`, `src/grammar/predication/reach.ts`, and its pages
- C8 (D1, D2, D4, D5): `src/grammar/speech/turns.ts`, `src/grammar/spans/core.ts`, and its pages
- C9 (D1, D2, D4, D5): `src/grammar/hooks/core.ts`, `src/grammar/relations/core.ts`, and its pages
- C10 (D1, D2, D4, D5): `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/predication/core.ts`, and its pages
- C11 (D1, D2, D4, D5): `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/numbers/core.ts`, `src/grammar/endings.ts`, and its pages
- C12 (D3, D4, D5): `data/claim-stamps.csv`, and what the readers find
- C13 (D6, D7, D8, D9, D10, D11): `docs/backlog/epics/prose-claims.md`, `claimedPages` in the files above, `scripts/lib/claims-shard.ts` if the solver's part is too slow, `docs/meta/grammar-tables.md` if a rule there changes

## Open files

None.

## Facts

- `npm run claims` with nothing kept took 37 s for 360 claims; the solver had 124 claims.
- A solver's claim costs by the words it tries, about 8 ms each, so one with a fill of one word costs next to nothing.

## Decisions settled

- **Autonomous: the claims are written page by page, with no general change in place of the 220 cases.** The check, the word groups and the reader are the general change, and they have landed. What is left is what each sentence says, which nothing can write for it.
- **Autonomous: a sentence about one form gets a claim on that form.** The list takes in any sentence with *no*, *only* or *each*, and many speak of one word (*bare `hal` means never*). Such a sentence states a rule, so it takes a claim with a fill of one slot, and `noise` is only for one that states none (a term defined, a pointer, what an example shows).
