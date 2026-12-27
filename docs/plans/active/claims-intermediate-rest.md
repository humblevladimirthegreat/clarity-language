# claims-intermediate-rest: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done, parked on one decision.
**Landable cut:** C9: D2 holds through it, and D1, D3, D4, D5 and D7 for all but six sentences and the three pages they are on.

## Work map

The 30 pages from *Quoting and mentioning* to the review had 149 rule sentences with no claim, on 25 pages. 143 now have claims that a reader compared, and six wait for the user.

- D1 (every rule sentence has a claim or a `noise` verdict): C1 to C9, holds but for the six sentences of C12
- D2 (a `noise` verdict says why the sentence states no rule): holds: none was given
- D3 (a reader that did not write the claims compared each, in two rounds at most): C1 to C9, holds but for the six; C11 changes some claims, and those are compared again
- D4 (every `untestable` reason says what no tool can check, the solver asked first): C11, open: reasons that say *no rejection id that a claim could name* are for refusals that the parser does make
- D5 (every false claim is fixed in the wording, with the row messages, or `pending`): C1 to C9, holds; C12 brings two more `pending`
- D6 (`prose-claims.md#found` lists each false sentence and the counts): C10, open
- D7 (these pages are in `claimedPages`): C10 and C12, holds but for `spans-as-words.md`, `number-roles.md`, `evidentiality.md` (C12) and `quote-contents.md` (C10)
- D8 (no part of the claims takes longer than the build's slowest other job): C10, open
- D9 (`engine-diff --diff` shows no changed reading): C10, open
- D10 (`npm run build` passes): C10, open
- D11 (`verify --since origin/main` passes): C10, open

Clusters. C1 to C9 were leaves, and have landed on this branch.

- C1 (D1, D2, D3, D5): landable, done but for one sentence (C12). `spans-as-words`, `scope-islands`, `word-reach`.
- C2 (D1, D2, D3, D5): landable, done. `number-markers`, `measures-and-percent`.
- C3 (D1, D2, D3, D5): landable, done but for four sentences (C12). `number-roles`, `digitless-exponents`.
- C4 (D1, D2, D3, D5): landable, done but for one sentence (C12). `evidentiality`, `holder`, `dated-channel`.
- C5 (D1, D2, D3, D5): landable, done. `in-clause-hooks`, `ranges`.
- C6 (D1, D2, D3, D5): landable, done. `more-occasions`, `discourse-hooks`.
- C7 (D1, D2, D3, D5): landable, done. `viewpoint`, `role-parts`, `compound-families`.
- C8 (D1, D2, D3, D5): landable, done. `comparative-arity`, `bars`, `contrary-to`, `notional`, `want-and-decide`, and the listing of `residue-and-former`, `mirative`, `vague-amounts`.
- C9 (D1, D2, D3, D5): landable, done. `locative-relations`, `same-role-words`, `review-intermediate`, and the listing of `of-relations`.
- C12 (D1, D3, D5, D7): landable. The six sentences that wait for the user.
- C11 (D3, D4): landable. A `refused` claim can say that a word is none (`by: "noWord"`), and the reasons that lacked it become claims.
- C10 (D6, D7, D8, D9, D10, D11): landable. The epic, the follow-ups, `quote-contents`, the time, and the last checks.

**Forecast:** one more phase, as the story is sized (2).

## Done items that hold

- D2: phase 1

## Closed files

- `src/grammar/spans/islands.ts`, `src/grammar/word-reach.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/restrictors/occasions.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`, `src/grammar/comparatives/arity.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/core.ts`: but for a *no rejection id* reason that C11 turns into a claim
- the grammar pages that C1 to C9 name

## Clusters left

- C12 (D1, D3, D5, D7): `src/grammar/claim-checks.ts`, `src/grammar/claims.test.ts`, `src/grammar/spans/words.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/knowing/channels.ts`
  1. Carry out the user's answer. For (a): `PART` and `writesForm` in `src/grammar/claim-checks.ts`, a case in `src/grammar/claims.test.ts` for each form, and a case that a form still fails when no frame has it. Tell the user in the report when a hook or permission refuses the edit; never go round it.
  2. Insert the claims, which are written, tried and compared (*Facts*): `npx --no-install tsx tmp/scratch/put-claims.ts FILE DRAFT` for each of the three drafts. Each draft lists its page as claimed.
  3. The nine claims of `evidentiality.md#hand-depth` have had no reader yet: `npm run grammar-rows -- --claims evidentiality.md#hand-depth --brief DIR`, a reader, then stamp all six sentences.
- C11 (D3, D4): `src/grammar/types.ts`, `src/grammar/claims.ts`, `src/grammar/claim-reading.ts`, `scripts/lib/claims-brief.ts`, `docs/meta/grammar-tables.md`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/exponents.ts`
  1. The change is built and committed as `39a82fcfa` on the branch `unit/claims-intermediate-rest.C11`, in the worktree `npm run -s unit-worktree -- path C11`, and not merged: 14 sentences on pages claimed before have new claims that nobody has compared (86 claims). The reader's files are in its `tmp/scratch/brief1/`; when the worktree is gone, `npm run grammar-rows -- --claims --brief DIR` writes them once the commit is picked. Its solver claims have not been run. Settle what the reader finds, merge, stamp.
  2. Then turn this story's own reasons into claims, which are compared in their turn: `grep -rnE 'untestable: "[^"]*(no rejection id|no rule names)' src/grammar`, 11 of them in `numbers/markers.ts` and `numbers/measures.ts` (*Facts*), one in `src/grammar/roles/core.ts` (a role compound with no reach vowel), perhaps one in `src/grammar/knowing/holder.ts` (*an attitude, a sake word, a number or a join takes no name*).
  3. The leaf left one `pending` claim for the user: `can-and-cant.md#can-be-role-ability` says the ability vowel on a role compound works only on `/ɡ/`, and the parser takes it on `bl-` (`zazozon vowurol hewem blwuzagebexal.`). It goes in `#found` with the others (C10).
- C10 (D6, D7, D8, D9, D10, D11): `docs/backlog/epics/prose-claims.md`, `docs/backlog/follow-ups.md`, `src/grammar/spans/core.ts`
  1. List `quote-contents.md` in the `claimedPages` of `src/grammar/spans/core.ts`: it has no rule sentence left.
  2. `prose-claims.md#found`: *By `claims-intermediate-rest`*, in the shape of the three before it (the counts by kind, the false sentences, what waits for the user), from `docs/plans/run-state/claims-intermediate-rest/found.md`. `#sentences` (*Intermediate, Quoting and mentioning to the review*: none, from 149), `#time`, and the Status line.
  3. `docs/backlog/follow-ups.md`: one item for what the solver can't answer yet, one for what the parser takes or refuses beside these, one for what a claim leaves out, from the same file.
  4. The time (D8): `npm run claims -- --solver --no-cache` and `npm run claims -- --no-cache`, alone on the machine, against `docs:publish` in a build.
  5. `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, `npm run verify -- --since origin/main --reuse`.

## Open files

- `src/grammar/spans/words.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/knowing/channels.ts`: the held claims and `claimedPages` (C12)
- `src/grammar/word-groups.ts`: only when a claim of C11 needs a phrase

## Facts

- **What phase 1 leaves in `docs/plans/run-state/claims-intermediate-rest/`** (it goes with the handoff when the story lands): `held-spans-as-words.txt` (18 claims for `src/grammar/spans/words.ts`), `held-number-roles.txt` (43 for `src/grammar/numbers/roles.ts`), `held-evidentiality.txt` (9 for `src/grammar/knowing/channels.ts`, two of them `pending`), `found.md` (each leaf's false sentences, pending claims, follow-ups and notes), and `put-claims.ts.txt`, `writer.md`, `reader.md`: the insert tool (copy it to `tmp/scratch/put-claims.ts`) and the briefs of a writer and a reader.
- The six sentences: `spans-as-words.md#span-noun` (*Write `bl` before its bracket…*), `number-roles.md#number-as-degree` (three: *With digits, only the ordinal marker…*, *`w#N` is used only in this shape…*, *With no digits, `/w/` has two blanks…*), `number-roles.md#number-as-stance-by-marker` (*`th_N` names a numbered source…*), `evidentiality.md#hand-depth` (*First-hand has no number…*). With their claims in, *names `bl`* (`w#N`, `th_N`, `th#N`)*, which no frame holds* is the only line that fails.
- `src/grammar/claim-checks.ts`: `const PART = /^(?:th|[^aeiou])?[aeiou]*$/;`, `function holds(word: string, form: string): boolean`, `function writesForm(number: string, form: string): boolean`. `writtenNumber` gives a number with no role letter (`#3`), so `writesForm` never matches `w#N`. Its earlier widenings: a pattern's capitals (`edb7bfb44`), `…thom` (`a54de1283`, the user's answer). With this one there are three, so the owner who makes it also writes the root-cause idea (*same fix again*).
- The time before this story, alone on the machine: the solver's 1,200 claims took 83 to 94 s a part in 4 parts, the parser's 2,300 took 85 and 128 s in 2, and `docs:publish` 157 s. The solver has 1,532 claims now, and the parser about 3,030.
- Two fixes of wording that a reader of `#found` may ask about: `holder.md#what-the-holder-covers` now speaks of a clause joined on with an `/x/` clause join (it spoke of a new `/x/` sentence, against `#naming-a-holder` and `evidentiality.md#carry-forward`), and `number-markers.md` says *At this stage, a `_` label takes no sign*, since Advanced teaches `g_-3`.
- **C11's claims:** `{ refused: Frame; by: "noWord" }` holds when the same one word of the frame is no word with every fill and every other word is a word; `by: "notInDictionary"` when only the dictionary lacks the word (`docs/meta/grammar-tables.md#claims-no-word` in its worktree). The insert tool takes the place of **all** claims a sentence has, so to turn one reason, put the sentence's other claims in the draft too, or swap the one line by script.
- The words that C2's 11 reasons name: `d@~+3`, `d~@+3` (both marks), `d=~_7`, `d=@_7` and their reverses (`=` with a mark), `g_+3`, `g-_3` (a sign on a label), `g+l`, `g~+m`, `g#r` (an ending after a bare symbol), `z+3xezuyol`, `z~ragexezuyol` (a prefix in digits or with a mark), `z_b,12`, `zrebuthebadol` (a comma in a code), `z_1xzy`, `z_xb` (`x` in a code), `g+b12`, `g#b` (a letter off `_`), `d_5e-` (an exponent in a code), `gradoyoyezal` (`yo` before `ye`), `g_25%` (percent on a label).
- Approach check: the `untestable` reasons that name no rejection id: kept, C11 builds the general change.

## Decisions settled

- **Autonomous (general fix or case by case): the claims are written sentence by sentence.** The check, the word groups and the reader are the general change, and they have landed.
- **Autonomous: a sentence about one form gets a claim on that form,** as in the two stories before.
- **Autonomous (code shape): a claim for the solver names the word it needs where its sentence speaks of one form,** and takes a group only where the sentence speaks of one, so that D8 holds.
- **Autonomous (general fix or case by case): a claim can say that a word is none (C11).** About 30 reasons, 11 of them this story's, call a refusal untestable because it has no rejection id. The parser does refuse those words, so the reason isn't true, and the main point of eleven sentences would stay unchecked. The change adds a claim and loosens none.

## Decisions for the user

1. **How a claim may name `bl`, `w#N`, `th_N` and `th#N`.** Six sentences have claims that hold on every word tried, but the check that a claim holds each form its sentence names (`src/grammar/claim-checks.ts`) can't see these four forms. It knows `th` or one letter as part of a word, but not `bl`, so `bl@<Ann>` doesn't count as holding `bl`. It compares a number without its role letter, so `w#3` doesn't count as `w#N`. You settled the same question for `…thom` in `claims-intermediate-first`.
   - (a) The check reads them: `bl` and `gl` as part of a word, as it reads `th`, and a number with its role letter, so that `w#3` is a `w#N`.
   - (b) The pages name whole words in their place, such as `bl@<Ann>` and `w#3`.
   - (c) The six sentences keep no claims, and `spans-as-words.md`, `number-roles.md` and `evidentiality.md` are not listed as claimed.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). A learner needs the general form (`w#N` for any place, `bl` before any bracket), which one whole word would hide, and a sentence whose claims have no such word still fails.
