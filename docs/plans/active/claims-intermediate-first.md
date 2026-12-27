# claims-intermediate-first: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done, parked on one decision.
**Landable cut:** C10: every Done item holds but D8, and D1, D3 and D7 for one sentence and its page.

## Work map

`npm run grammar-rows -- --claims` on the 31 pages from *Names and spelling* to *Feelings and choices* lists 160 rule sentences with no claim, on 29 pages. `letter-names` has none.

- D1 (every rule sentence has a claim or a `noise` verdict): C2 to C10, holds but for one sentence of `for-a-sake.md`, which waits for the user (C10)
- D2 (a `noise` verdict says why the sentence states no rule): C2 to C9, holds: none was given
- D3 (a reader that did not write the claims compared each): C2 to C9, holds but for that sentence (C10)
- D4 (every `untestable` reason holds, the solver asked first): C2 to C9, holds
- D5 (every false claim is fixed in the wording, with the row messages, or `pending`): C2 to C9, holds
- D6 (`prose-claims.md#found` lists each false sentence and the counts): C10, holds; C10 adds that sentence to the counts
- D7 (the pages are in `claimedPages`): C10, holds but for `for-a-sake.md`
- D8 (no part of the claims takes longer than the build's slowest other job): C11, open: the parser\'s hold, the solver\'s take three times as long
- D9 (`engine-diff --diff` shows no changed reading): C10, held at the end of phase 1 (0 differences); checked again after C11
- D10 (`npm run build` passes): C11, checked at the end
- D11 (`verify --since origin/main` passes): C11, checked at the end

Clusters. C2 to C9 were leaves, and have landed on this branch.

- C1 (part of D1): landable, done. A phrase that names no word group is listed by its noun, not once for each word before it, and a quoted *no* is no group (`no-group-by-its-noun.md`).
- C2 (D1, D2, D3, D4, D5): landable, done. 20 sentences: `phonotactics` 2, `proper-names` 5, `place-name-roots` 1, `conversation-length` 3, `longer-chains` 3, `label-reach` 2, `more-hinges` 2, `fill-ask-roles` 2.
- C3 (D1, D2, D3, D4, D5): landable, done. 18 sentences: `more-turn-words` 3, `tone-marks` 4, `polar-inventory` 4, `sentence-linkers` 3, `feelings` 2, `try` 2.
- C4 (D1, D2, D3, D4, D5): landable, done. 19 sentences: `stand-in-vowels` 10, `topic` 9.
- C5 (D1, D2, D3, D4, D5): landable, done. 18 sentences: `resume-sense` 7, `tag-pronouns` 11.
- C6 (D1, D2, D3, D4, D5): landable, done. 22 sentences: `collectives` 13, `list-structure` 6, `rank-joins` 3.
- C7 (D1, D2, D3, D4, D5): landable, done. 20 sentences: `set-joins` 3, `universals-domains` 11, `list-verbs` 5, `join-relations` 1.
- C8 (D1, D2, D3, D4, D5): landable, done but for the sentence that waits. 21 sentences: `verb-and-stance-joins` 13, `for-a-sake` 6, `cause` 2.
- C9 (D1, D2, D3, D4, D5): landable, done. 22 sentences: `because-and-iff` 11, `permission-consent` 11.
- C10 (D1, D3, D6, D7, D9): landable, done but for the sentence that waits for the user.
- C11 (D8, D10, D11): landable. The solver's claims cost a third of what they do, and the last checks.

**Forecast:** one more phase: the sentence of C10 is small, and C11 is an engine change of about half a phase.

## Done items that hold

- D2, D4, D5, D6: phase 1
- D1, D3 and D7: phase 1, but for one sentence of `for-a-sake.md`
- D9: 0 differences at the end of phase 1

## Closed files

- `src/grammar/word-groups.ts`, `scripts/lib/claims-brief.ts`, `src/parse/slot-match.ts`, `src/grammar/render.ts`
- `src/grammar/endings.ts`, and each other grammar file with this story's claims that is not open below
- `docs/backlog/follow-ups.md`: phase 1's 11 items are in
- the 13 grammar pages this story reworded

## Clusters left

- C10 (D1, D3, D6, D7, D9), the sentence that waits:
  1. Carry out the user's answer: (a) in `holds`, `src/grammar/claim-checks.ts:37`, with a case in `src/grammar/claims.test.ts`, or (b) on the page and wherever a row quotes the sentence.
  2. Put the four claims (*Facts*) into `src/grammar/sakes/stances.ts`, have a reader that did not write them compare them (`grammar-rows -- --claims "for-a-sake.md#motive-tho-time-horizon" --brief DIR`; the readers' brief of phase 1 was a scratch file, and `docs/meta/grammar-tables.md#claims-stamps` says what a reader gets), and stamp them.
  3. List `for-a-sake.md` in that file's `claimedPages`.
  4. In `docs/backlog/epics/prose-claims.md`: the counts of *By `claims-intermediate-first`* (161 sentences, and the four claims by kind), its paragraph *One sentence has no claim yet*, the row *1, from 160* of `#sentences` (and 221 there and in `#time` becomes 220), and the Status line.
- C11 (D8, D10, D11), the solver's claims under the build's slowest other job: `docs/backlog/ideas/agent-created/solver-claims-cost.md` (two ways, measured), `src/interpret/solve-clingo.ts`, `src/interpret/solve-questions.ts`, `scripts/lib/claims-solver.ts`, `scripts/lib/claims-shard.ts`. Measure with `npm run claims -- --solver --no-cache` alone on the machine (over 8 minutes today). Then `#time` of the epic, the idea (gone when it is built), `npm run engine-diff -- --diff`, the full `verify`, `npm run build` and `npm run verify -- --since origin/main --reuse`. If a try of each way does not come near a third of the cost, whether the story lands without D8 is the user's decision (*Scope*).

## Open files

- `src/grammar/sakes/stances.ts`: the four claims, after its last claim that quotes the page on sakes; `claimedPages`
- `docs/backlog/epics/prose-claims.md`: the lines C10 and C11 name

## Facts

- The claims that wait. A reader found them the same as the sentence:

  ```
  { cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." }, given: "zuwen vezuyol … hual.", follows: "zuwen vezuyol.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "the motive word", stanceVowel: ["back"] }] }] },
  { cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." }, given: "zuwen vezuyol … hual.", notFollows: "zuwen vezuyol hual.", answer: "unknown", yesFrom: "zuwen vezuyol hual.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "the motive word", stanceVowel: ["back"] }] }] },
  { cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." }, given: "zuwen … thawethom hual.", notFollows: "zuwen … hual.", answer: "unknown", yesFrom: "zuwen … hual.", fill: [{ group: "verb" }] },
  { cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." }, untestable: "That the reason is the usual one: a question with a motive word asks only about the act, so it gets the same answer with `hual` after the word and without." },
  ```
- `holds` reads `-thom` as an ending: `if (form.startsWith("-")) return word.endsWith(form.slice(1));`. It has no case for `…thom`.
- **The time (D8), nothing kept and nothing else on the machine, 2026-12-27:** the solver's 1,197 claims ask about 120,000 words, and its 4 parts take 468, 492, 515 and 516 s; the parser's 2,300 claims take 85 and 128 s; `docs:publish`, the slowest other job, 157 s in a build before this story. No few claims hold the time: the 10 largest have 9% of the words, and 400 claims ask about 200 each. Memory allows no more parts (`SPLIT`).
- What a question calls: `export async function follows(log: Pick<Log, "readings">, question: Reading | Claim, options: SolveOptions = {}, prepared?: Prepared): Promise<Answer>`, and under it `call(program: string, models: number, args: string[]): Promise<Raw>`, `worlds(program: string)`, `consequences(program: string, mode: "cautious" | "brave"): Promise<Run>` of `src/interpret/solve-clingo.ts`.
- Dealing the claims out by how many words they try made the parts no more even. What held the parser's second part back was its parent, which never let the message go out; that is fixed, with a test.
- Approach check: `no-group-by-its-noun.md`: kept, C1 built the general change and the idea is gone.

## Decisions settled

- **Autonomous (general fix or case by case): the phrases that name no word group are listed by their noun** (`NO_GROUP_NOUNS`). Every claim that stood before reads the same groups as it did.
- **Autonomous (general fix or case by case): the claims are written sentence by sentence.** The check, the word groups and the reader are the general change, and they have landed.
- **Autonomous: a sentence about one form gets a claim on that form,** as in `claims-beginner`.
- **Autonomous (pages and tools in line): *A stand-in takes no `-x`* now says on `/z/`, `/d/` or `/b/`,** since `varnx`, which Advanced teaches, is a word.
- **Autonomous (tools in line): a slot can say whether a resume is pinned** (`pinned`), since `endings` reads `-rl` and `-rm` as `-r`, and a sentence that names only `-r` could not be claimed without them. No parser row uses it.

## Decisions for the user

1. **How a claim may name `…thom`.** The one sentence left without a claim names the motive ending as `…thom` (*add `hual` always after the motive word*). The check that a claim holds each form its sentence names (`holds` in `src/grammar/claim-checks.ts`) knows `-thom` but not `…thom`, so it refuses claims that a reader found right. A worker tried to change `holds`, and the permission check refused it as weakening oversight. The phase owner did not make that edit in its place, and did not reword the page to get past the check.
   - (a) `holds` reads a form that starts with `…` as it reads one that starts with `-`: a word tried must end in it.
   - (b) The page names a whole word, `thawethom`, in place of `…thom`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The page writes `…thom` because the ending goes on every motive word, which one whole word would hide from a learner, and the check stays as strict as it is for `-thom`.
