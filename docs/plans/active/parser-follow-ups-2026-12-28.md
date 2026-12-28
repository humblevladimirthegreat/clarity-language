# Parser follow-ups, 2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight)
**Landable cut:** none (no cluster is built yet)

## Work map

Items are numbered by part and place in the story (P1.4 is the fourth item of Part 1); a letter names a part of an item in the order the item gives them.

- D1: Part 1 fixed or dropped. P1.7 dropped; C2 has P1.3, P1.4, P1.5, P1.6, P1.8; C3 has P1.1, P1.9b, P1.11e, P1.12c; C4 has P1.2, P1.9c, P1.10a, c, e, P1.11a, c, f, h, i, P1.13b, c; C5 has P1.9a, d, P1.10d, P1.12e; C1 has P1.12d. Open.
- D2: Part 1's sentences are tests or claims, newly refused spellings on the unassigned page. With each cluster. Open.
- D3: Part 2 fixed or dropped. C3 has P2.2b (`zwozeduyoxul`, `zwzeduyol`, a root with no abstract), P2.3, P2.4a; C4 has P2.1, P2.2a, P2.4b, P2.5. Open.
- D4: each refusal of Part 2 has an id whose message names its cause. C3, C4. Open.
- D5: Part 3 fixed or dropped. P3.1 dropped; C1 has P3.2, P3.3, P3.4. Open.
- D6: a gloss test for each word of Part 3. C1. Open.
- D7: Part 4 fixed or dropped. C5. Open.
- D8: the pages agree on whether a say word is an intention adverb. C5. Open.
- D9: `npm run engine-diff -- --diff` changes only what a fixed item names. Last cluster. Open.
- D10: `npm run claims` and `npm run round-trip -- --check` pass. Last cluster. Open.
- D11: `npm run build` and `npm test` pass (the full `verify`). Last cluster. Open.
- D12: `npm run verify -- --changed`. Last cluster. Open.

- C1 (D5, D6): landable. The gloss and the reader: `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss.ts`, `src/parse/sentence-build.ts` (`foldSharedAdjs`), `src/parse/grammar/modifier-rules.ts` (`closedTail`), `src/parse/scope.ts` (`sharedHookJoin`), `src/interpret/read.ts` (`H_RELATION_KEYS`), `src/parse/mark-context.ts` (`isOccasionBeforeH`), with their tests.
- C2 (D1, D2): landable. The sentence grammar's lists: `src/parse/grammar/clause-rules.ts`, `src/parse/grammar/np-rules.ts`, `src/parse/sentence-build.ts` (`mergeIslandJoins`, `mergeFloatingJoins`), `src/parse/mark-context.ts` (`hostedType`, `joinClosesAhead`), `src/grammar/joins/lists.ts`, `src/grammar/joins/structure.ts`, `src/grammar/spans/islands.ts`, `src/grammar/pronouns/tags.ts`.
- C3 (D1, D3, D4): landable. The word rules and word shapes: `src/parse/enforce-word.ts`, `src/parse/classify.ts` (`holderSeam`), `src/grammar/knowing/holder.ts`, `src/grammar/endings.ts`, `src/grammar/roles/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/joins/structure.ts` (`unpickedJoin`).
- C4 (D1, D3, D4): landable. The clause checks and the refusals at a sentence's start: `src/parse/resolve-pointers.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-binding.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/hinge.ts`, `src/grammar/joins/universals.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/speech/turns.ts`, `src/grammar/spans/words.ts`.
- C5 (D1, D7, D8): landable. Pages and data: `data/lexicon-published.csv`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/terminology.md`, `docs/grammar/beginner/digit-strings.md`, `docs/grammar/beginner/intention.md`, `docs/grammar/intermediate/label-reach.md`, `docs/grammar/intermediate/digitless-exponents.md`, with the rows that quote the changed sentences.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order: C1, C3 and C5 share no file with one another and may go to leaves at once; then C2, then C4.

## Open files

None.

## Facts

- `npm run -s rejection-of`, `node scripts/parse.mjs --rejections` print a failed parse's id. A word refused by its letters gets an id only by a `noWord` row with a `wordShape` (`src/forms/word-shape-rows.ts`), printed as `reserved shape <id>`.

## Decisions settled

All autonomous, by the rules of `grammar-tables.md#settling`; the page named states the rule.

- **One change for the refusals with no id** (general fix): a word's refusal gets its id from a `noWord` row with a `wordShape`, one row for each rule and not one for each word (`-rl` / `-rm` on any word that is no plain root is one row); a sentence's *expected EOF* gets one from the pair of words it stops between, so `yol yalazun`, `yol y[odoze]` and `yel yrobal` share one id for a call, reaction, span or number after the act word.
- P1.6: `zel` or `zaom` after the stances of an `uom` pair is a `/z/` join with nothing to join, refused with `joinlessRun` as it is with no `uom` (`joins.md#right-close`).
- P1.8: the parser takes a list of tags as a landmark, since a tag stands wherever its noun does (`tag-pronouns.md#naming-with-a-tag`).
- P1.9a: the page changes: `z_bx` names every label that starts with B, as `z_90x` does; only a label with nothing after its marker (`drelx`) takes no `-x`.
- P1.9b: `-rm` on a root with no published abstract is no word, as `-m` is (`word-endings.md#abstract-m`).
- P1.9c, P1.11c: a hinge or a locative relation with no landmark is refused (`dependents.md#hinges`, `locative-relations.md`); `hewem` keeps the joined or plural subject that `relations.md#likeness` gives it.
- P1.9d: the page changes: `hagon` is a name, and *don't put the map root on `/h/`* leaves names out.
- P1.10a: a greeting with a time offer is refused inside a sentence (`conversation-length.md#conversation-length`: with a period).
- P1.10c: `hwuvam bluwen` is refused when the speaker has a part in the act, and an owner in the clause has none, so `om bluwen … hwevam` is allowed (`permission-consent.md#permission`).
- P1.10d: the parser stands (a `bl-` word completes the word right before it), and the page says *right after it*.
- P1.10e: the kind after `blual` takes no `-x`, since a hosted list reads as it does in a role (`list-structure.md#a-word-for-the-whole-list`).
- P1.11a: `~` goes before `^@`, so `d^@~[…]` is refused (`spans-as-words.md#one-of-a-title`).
- P1.11e: a holder may be a hyphenated name (`theyomagebexazozon`), since a holder word takes the person's name (`contrary-to.md#contrary-to-holder`, `proper-names.md#multipart-names`).
- P1.11f: `uom` takes MAY with a holder (`contrary-to.md#contrary-to-holder`), and bare MAY stays refused.
- P1.12c: `rua` stands on `/w/` alone (`stacked-markers.md#stacked-markers`: *an error bound is a `/w/` word*).
- P1.12e: the page changes: every marker but the error bound can drop its digits.
- P1.13b: a resume of an as-of word inside its own pair's sentence is refused (`as-of.md#as-of`: *in any earlier sentence*).
- P1.13c: `wenam bazurom grubal` is an offset of two words, refused by `asOfOffset` as `henam blazurom grugel` is.
- P4.1: `can-and-cant.md#intention-adverbs` owns the term, and a say word fits it, so `permission-consent.md` calls it one.
