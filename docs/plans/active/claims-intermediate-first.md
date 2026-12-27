# claims-intermediate-first: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

`npm run grammar-rows -- --claims` on the 31 pages from *Names and spelling* to *Feelings and choices* lists 160 rule sentences with no claim, on 29 pages. `letter-names` has none.

- D1 (every rule sentence has a claim or a `noise` verdict): C2 to C9, open
- D2 (a `noise` verdict says why the sentence states no rule): C2 to C9, open
- D3 (a reader that did not write the claims compared each): C2 to C9, each at its own end, open
- D4 (every `untestable` reason holds, the solver asked first): C2 to C9, open
- D5 (every false claim is fixed in the wording, with the row messages, or `pending`): C2 to C9, open
- D6 (`prose-claims.md#found` lists each false sentence and the counts): C10, open
- D7 (the pages are in `claimedPages`): C10, open
- D8 (no part of the claims takes longer than the build's slowest other job): C10, open
- D9 (`engine-diff --diff` shows no changed reading): C10, open
- D10 (`npm run build` passes): C10, open
- D11 (`verify --since origin/main` passes): C10, open

Clusters. C2 to C9 are leaves: each writes the claims of its pages into the grammar files named, and no two share a file. `src/grammar/word-groups.ts` and `data/claim-stamps.csv` are the owner's. Each of them ends with its own reader, its fixes and its stamps, so each is landable alone and a phase can end after any.

- C1 (part of D1): not landable (the groups `wWord` and `hinge` gained a phrase, and no reader has compared them yet; C9's reader does). A phrase that names no word group is listed by its noun, not once for each word before it, and a quoted *no* is no group (`no-group-by-its-noun.md`).
- C2 (D1, D2, D3, D4, D5): landable once compared and stamped. 20 sentences: `phonotactics` 2, `proper-names` 5, `place-name-roots` 1, `conversation-length` 3, `longer-chains` 3, `label-reach` 2, `more-hinges` 2, `fill-ask-roles` 2.
- C3 (D1, D2, D3, D4, D5): landable once compared and stamped. 18 sentences: `more-turn-words` 3, `tone-marks` 4, `polar-inventory` 4, `sentence-linkers` 3, `feelings` 2, `try` 2.
- C4 (D1, D2, D3, D4, D5): landable once compared and stamped. 19 sentences: `stand-in-vowels` 10, `topic` 9.
- C5 (D1, D2, D3, D4, D5): landable once compared and stamped. 18 sentences: `resume-sense` 7, `tag-pronouns` 11.
- C6 (D1, D2, D3, D4, D5): landable once compared and stamped. 22 sentences: `collectives` 13, `list-structure` 6, `rank-joins` 3.
- C7 (D1, D2, D3, D4, D5): landable once compared and stamped. 20 sentences: `set-joins` 3, `universals-domains` 11, `list-verbs` 5, `join-relations` 1.
- C8 (D1, D2, D3, D4, D5): landable once compared and stamped. 21 sentences: `verb-and-stance-joins` 13, `for-a-sake` 6, `cause` 2.
- C9 (D1, D2, D3, D4, D5): landable once compared and stamped. 22 sentences: `because-and-iff` 11, `permission-consent` 11.
- C10 (D6, D7, D8, D9, D10, D11): landable. The epic's *What was found*, `claimedPages`, the time of the claims, and the close.

**Forecast:** 1 to 2 phases, as the story's size says (`claims-beginner` wrote 220 in one, past its context threshold).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1): `src/grammar/word-groups.ts`, `src/grammar/claim-checks.ts`, `src/grammar/claims.test.ts`, `docs/backlog/ideas/root-cause/no-group-by-its-noun.md`
- C2 (D1, D2, D3, D4, D5): `src/grammar/endings.ts`, `src/grammar/numbers/core.ts`, `src/grammar/compounds.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/predication/core.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/fill-ask.ts`, and its pages under `docs/grammar/intermediate/` where a sentence is false
- C3 (D1, D2, D3, D4, D5): `src/grammar/questions/core.ts`, `src/grammar/questions/polar.ts`, `src/grammar/speech/more-turns.ts`, `src/grammar/speech/tone.ts`, `src/grammar/speech/turns.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/feelings/more.ts`, `src/grammar/feelings/core.ts`, `src/grammar/intention/core.ts`, and its pages
- C4 (D1, D2, D3, D4, D5): `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/topic.ts`, and its pages
- C5 (D1, D2, D3, D4, D5): `src/grammar/pronouns/resume.ts`, `src/grammar/pronouns/tags.ts`, and its pages
- C6 (D1, D2, D3, D4, D5): `src/grammar/plurality.ts`, `src/grammar/joins/structure.ts`, and its pages
- C7 (D1, D2, D3, D4, D5): `src/grammar/joins/universals.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/list-verbs.ts`, `src/grammar/joins/relations.ts`, and its pages
- C8 (D1, D2, D3, D4, D5): `src/grammar/joins/verbs.ts`, `src/grammar/sakes/stances.ts`, `src/grammar/sakes/core.ts`, `src/grammar/causation/core.ts`, and its pages
- C9 (D1, D2, D3, D4, D5): `src/grammar/causation/because.ts`, `src/grammar/knowing/say.ts`, and its pages
- C10 (D6, D7, D8, D9, D10, D11): `docs/backlog/epics/prose-claims.md`, `docs/backlog/follow-ups.md`, `claimedPages` in the files above, `scripts/lib/claims-shard.ts` if the solver's part is too slow

## Open files

None.

## Facts

- The solver had 487 claims and the parser 1,026 before this story. The solver's longest part took 94 s with nothing kept, and `docs:publish`, the slowest other job, 157 s.
- `scripts/lib/claims-brief.test.ts` fails on a slot field, family or reading of a claim that `SLOT_KEY` or `BODY_KEY` (`scripts/lib/claims-brief.ts`) does not explain. Run it after each merge of claims, before a reader gets the files.

## Decisions settled

- **Autonomous (general fix or case by case): the phrases that name no word group are listed by their noun.** The 160 sentences hold about 75 such phrases, and the stories after this one about 100 more. The idea `no-group-by-its-noun.md` says how, it is one file and its check, and every claim passes as before.
- **Autonomous (general fix or case by case): the claims themselves are written sentence by sentence.** The check, the word groups and the reader are the general change, and they have landed.
- **Autonomous: a sentence about one form gets a claim on that form,** as in `claims-beginner`. `noise` is only for a sentence that states no rule (a term defined, a pointer, what an example shows).
