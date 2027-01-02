# Claims and replies follow-ups: handoff

**Status:** IN PROGRESS (2027-01-02, phase 1).

**Landable cut:** none (no cluster's commits are on the branch yet).

**Files:** `src/grammar/claim-checks.ts`, `scripts/claims.ts`, `scripts/lib/claims-brief.ts`, `scripts/grammar-rows.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/core.ts`, `src/grammar/word-reach.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/hooks/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/clause/core.ts`, `src/grammar/spans/islands.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/moods.ts`, `src/grammar/feelings/core.ts`, `src/grammar/feelings/more.ts`, `src/grammar/sakes/core.ts`, `src/grammar/fill-ask.ts`, `src/grammar/restrictors/core.ts`, `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/parse/verbless.ts`, `data/claim-stamps.csv`

## Work map

- D1 (Part 1, each item fixed or dropped): C1, open
- D2 (Part 1, a test for each fix): C1, open
- D3 (Part 2, each item fixed or dropped): C2, C3, C4, C5, C6, C9, open
- D4 (Part 2, each part named as not tried has a claim): C2, C3, C4, C5, C6, C9, open
- D5 (`npm run claims` passes): C9, open
- D6 (Part 3, each item fixed or dropped): C7, C8, C9, open
- D7 (Part 3, each fixed item's sentences a test, its claims no longer waiting): C7, C8, C9, open
- D8 (`npm run claims -- --solver` and `npm run truth-check` pass): C9, open
- D9 (`npm run engine-diff -- --diff` changes only what a fixed item names): C9, open
- D10 (`npm run build` and `npm test` pass): C9, open
- D11 (`npm run verify -- --changed`): C9, open

- C1 (D1, D2): landable. The claims' tools: the message of `sentenceProblems`, the first failure on the last line of `npm run claims`, and `--brief` refusing a brief whose key lacks an entry. A leaf.
- C2 (D3, D4): not landable (its claims wait for a reader's comparison and stamps in C9). Numbers and reach: `numeric-derivation.md#longer-part-count`, `digit-strings.md#plural-labels`, `word-reach.md#earlier-covers-later`. A leaf.
- C3 (D3, D4): not landable (stamps, C9). Pronouns: `pronouns.md#role-pointers`, `pronouns.md#a-new-one`, `resume-sense.md#how-english-approximates-r`. A leaf.
- C4 (D3, D4): not landable (stamps, C9). Dependents: `dependents.md#dependent-clauses`, `sentence-linkers.md#sentence-linkers`, `stand-in-roles.md#speech-act-verbs`. A leaf.
- C5 (D3, D4): not landable (stamps, C9). Hooks and landmarks: `hooks.md#extra-noun`, `locative-relations.md#locative-relations`, `clause.md#extra-nouns`, `scope-islands.md#scope-islands`. A leaf.
- C6 (D3, D4): not landable (stamps, C9). Stances: `knowing.md#when-unsure`, `usually-vs-must.md#general-claims`, `how-you-feel.md#feeling-word`, `how-you-feel.md#urge-landmark`, `for-a-sake.md#attachment-sites`. A leaf.
- C7 (D6, D7): landable. A reply that holds `vul` and a word that is no noun (`hanurul vul.`, `vul thobathel.`, `vul thawethem blazozon.`): `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`. A leaf.
- C8 (D6, D7): landable. Bare `ham`, *never, as far as I know*, alone and graded, has no row in the solver: `src/grammar/restrictors/core.ts` and the solver's files. A leaf.
- C9 (D3, D4, D5, D6, D7, D8, D9, D10, D11): landable. The phase owner's: a reply after a reply of `/w/` words alone (`src/parse/verbless.ts`), every claim of `src/grammar/fill-ask.ts`, the fresh readers' two rounds over all changed claims and their stamps, and the landing.

Parts 2 and 3 are single claims and single readings, each in one file, so no general change would settle them together: a fresh reader is the general check there, and C9 runs it once over all of them.

Forecast: one to two phases (the owner's own C9 is about 60k, the leaves' work stays out of its context), as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1 to C8 are leaves beside each other, then C9.

- C1 (D1, D2): the claims' tools
- C2, C3, C4, C5, C6 (D3, D4): the claims of each page group
- C7, C8 (D6, D7): the reader's `vul` beside other words, the solver's bare `ham`
- C9 (D3, D4, D5, D6, D7, D8, D9, D10, D11): the reply after a `/w/` reply, the claims of `src/grammar/fill-ask.ts`, the readers and the landing

## Open files

None yet.

## Facts

- Bare `ham` is *never, as far as I know* (`restrictors.md#listed-occasions-open`), and *usually* is `huam`. The third item of Part 3 and a claim's reason in `src/grammar/fill-ask.ts` call `ham` *usually*. A graded *usually* (`welazem huam`) already answers *yes*.

## Decisions settled

- Autonomous, *Following the design*: the solver reads bare `ham` as the open twin of `hal`, the way bare `huam` is read as the open twin of `hual`, since `restrictors.md#listed-occasions-open` calls both pairs *the same choice*.
