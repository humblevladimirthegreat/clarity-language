# Claims and replies follow-ups: handoff

**Status:** IN PROGRESS (2027-01-02, phase 1 done).

**Landable cut:** C8: D1 and D2 hold through it, with the claims of C2, C3, C4, C5 and C6 compared and stamped.

**Files:** `src/parse/verbless.ts`, `src/parse/enforce-structure.ts`, `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/fill-ask.ts`, `data/claim-stamps.csv`

## Work map

- D1 (Part 1, each item fixed or dropped): C1, holds
- D2 (Part 1, a test for each fix): C1, holds
- D3 (Part 2, each item fixed or dropped): C2, C3, C4, C5, C6 done; C10 open
- D4 (Part 2, each part named as not tried has a claim): C2, C3, C4, C5, C6 done; C10 open
- D5 (`npm run claims` passes): passed at the end of phase 1; C10 reruns it
- D6 (Part 3, each item fixed or dropped): C7, C8 done; C9 open
- D7 (Part 3, each fixed item's sentences a test, its claims no longer waiting): C7, C8 tests done; C9, C10 open
- D8 (`npm run claims -- --solver` and `npm run truth-check` pass): C11, open
- D9 (`npm run engine-diff -- --diff` changes only what a fixed item names): C11, open
- D10 (`npm run build` and `npm test` pass): C11, open
- D11 (`npm run verify -- --changed`): C11, open

- C1 (D1, D2): landable. Done.
- C2 (D3, D4): landable. Done: the claims on numbers and word reach.
- C3 (D3, D4): landable. Done: the claims on pronouns and resume.
- C4 (D3, D4): landable. Done: the claims on dependents.
- C5 (D3, D4): landable. Done: the claims on hooks and landmarks.
- C6 (D3, D4): landable. Done: the claims on stances, feelings and sakes.
- C7 (D6, D7): landable. Done: `vul` beside other words in a reply.
- C8 (D6, D7): landable. Done: bare `ham` in the solver.
- C9 (D6, D7): landable. A reply after a reply of `/w/` words alone.
- C10 (D3, D4, D5, D7): not landable (its claims need a reader's comparison and stamps, which C11 makes). Every claim of `src/grammar/fill-ask.ts`.
- C11 (D8, D9, D10, D11): landable. Two rounds of a fresh reader over C10's claims, the whole checks and the landing.

## Done items that hold

- D1, D2: C1 (`src/grammar/claims.test.ts`, `scripts/lib/claims-shard.test.ts`, `scripts/lib/claims-brief.test.ts`)

## Closed files

- `src/grammar/claim-checks.ts`, `scripts/claims.ts`, `scripts/grammar-rows.ts`, `scripts/lib/claims-brief.ts`
- `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/core.ts`, `src/grammar/word-reach.ts`
- `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/resume.ts`
- `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/linkers.ts`
- `src/grammar/hooks/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/clause/core.ts`, `src/grammar/spans/islands.ts`
- `src/grammar/knowing/core.ts`, `src/grammar/knowing/moods.ts`, `src/grammar/feelings/core.ts`, `src/grammar/feelings/more.ts`, `src/grammar/sakes/core.ts`
- `src/grammar/restrictors/core.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-open-restrictor.test.ts`
- `docs/backlog/ideas/page-parser-rulings.md`, `docs/backlog/follow-ups.md` (append only)

## Clusters left

1. C9 (D6, D7): `src/parse/verbless.ts`, and as needed `src/parse/enforce-structure.ts` (`wReplyHost`), `src/interpret/reply-clause.ts`, `src/interpret/read-reply.test.ts`. After `yel zazozon guzemel. wal.` the next reply must build on the sentence as `wal.` left it: `hanurul.` reads as `zazozon wal guzemel hanurul.`, and `wamezem.` adds *slightly* and keeps `wal`.
2. C10 (D3, D4, D5, D7): `src/grammar/fill-ask.ts`, the claims from line 374 on (read lines 374-506 alone). Under `fill-ask-jobs.md#short-replies`, by the first words of the sentence:
   - *With no blank and no claim*: what a `/w/` reply says of a `/th/` word other than a channel or a feeling word (today `works` alone), a number, and a sentence before with two such words.
   - *If that sentence has none*: a `/w/` reply on a `/ɡ/` or `/h/` word that is no adjective or adverb.
   - *Like any reply, it can come right after a polar word or a call*: a reply under `/d/`, `/b/` or `/v/`, and a call that is no name.
   - *Person pointers*: under `/d/` and `/b/`, where today only `/z/` is tried.
   - *A `should` in the reply itself*: that the earlier one is gone, with every *should*, where today `thawethel` and `thuwathel` are tried.
   - *A noun before `vul`*: a `bl-` noun.
   - *After your own no*: a feeling word by the solver (`openFeeling` has `works` alone at line 454).
   - *If the sentence before is itself a denial*: each kind of denial with more than one word and more than `yuol tholezem`, and a list of verbs or of `/ɡ/` words that ends in a denial.
   - *Only `thelom`*: against the plans, wants, decisions and `thezem`.
   - *A reply with any other word after your no*: a `gl-` word and an `/x/` word.
   - the row `reading.shortReply`: the `same` pairs under Facts.
3. C11 (D8, D9, D10, D11): `npm run -s grammar-rows -- --claims --brief DIR`, an `Explore` reader (two rounds at most), `--confirm-claims --brief DIR`, then `npm run claims -- --solver`, `npm run truth-check`, `npm run engine-diff -- --diff`, the full `verify`, and the landing.

## Open files

- `src/grammar/fill-ask.ts`: only the two exceptions for `ham` are taken off so far, the rest is C10's.

## Facts

- `sentenceBeforeReply(utterances, goodbyes, utteranceIndex, bodyIndex): SentenceAt | undefined` and the private `hasClause(utterances, at): boolean` are in `src/parse/verbless.ts`. `hasClause` is false for a body of `/w/` words alone, since its `clause.units` is empty; such a body holds its words in `body.wReply`. `src/parse/resolve.ts`, `src/parse/enforce-structure.ts`, `src/parse/topic-adjs.ts`, `src/interpret/read-reply.ts` and `src/interpret/reply-clause.ts` all call it. `replyReader` (`src/interpret/reply-clause.ts`) keeps each rebuilt clause by reading id (`rebuilt`), so once the `/w/` reply counts as the sentence before, its rebuilt clause is found there.
- Bare `ham` is *never, as far as I know*, not *usually* (`huam`). The solver reads it now, alone, graded and as `wam`.
- `same` pairs that read alike, each after the first sentence said again: after `yel zazozon vowurol.`, `hanurul vul.` and `vul hanurul.` as `hanurul zazozon vowurol vul.`, `vul thawethem blazozon.` as `zazozon vowurol vul thawethem blazozon.`, `zalazun hanurul vul.` as `hanurul zalazun vowurol vul.`; after `yel zazozon vowurol thobathel.`, `vul thobathel.` and `thobathel vul.` as `zazozon vowurol vul thobathel.`; after `yel zazozon vowurol hal.`, `har vul.` as `har zazozon vowurol vul.`; after `yel zodozel gelazem.`, `hanurul vul.` as `hanurul zodozel gelazem gul.`
- `engine-diff` in the leaves: nothing changed for C7, and one doc example for C8 (`zalazun vowurol ham.`, now read).
- `grammar-rows -- --claims PAGE` writes its list to `tmp/logs/grammar-rows-claims.txt` and takes the page with its `.md`.

## Decisions settled

- Autonomous, *Following the design*: the solver reads bare `ham` as the open twin of `hal`, the way bare `huam` is read as the open twin of `hual`, since `restrictors.md#listed-occasions-open` calls both pairs *the same choice*.
- Autonomous, *Stated by an owner*: `hooks.md#extra-noun` says *as with any `u` join on `-l` or `-m`*, since `clause-sequence.md` teaches `xun` as *and then not*, which denies only the later clause.
- Autonomous, *Code shape*: `--claims --brief` fails and writes nothing when the readers' key has a gap.
- Left to the user, with no park: four page sentences and a tool disagree, each held by a `pending` claim and written up as lines 10 to 13 of `page-parser-rulings.md`. Nothing later in the story waits for them.
