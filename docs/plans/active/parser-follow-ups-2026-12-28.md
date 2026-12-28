# Parser follow-ups, 2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 2 done
**Landable cut:** C3: D5 to D8 are open, no Done item holds whole; every commit on the branch is a finished change with its rows, pages and tests

## Work map

Items are numbered by part and place in the story (P1.4 is the fourth item of Part 1); a letter names a part of an item in the order the item gives them.

- D1: Part 1 fixed or dropped. Done: P1.1, P1.2, P1.3, P1.4, P1.7 (dropped), P1.9, P1.10b (dropped), P1.10d, P1.11a, b (dropped), c, d (dropped), e, g (dropped), h, i, P1.12, P1.13a, d, e, f (dropped). Open: P1.5, P1.8 (C2), P1.6, P1.10a, c, e, P1.11f, P1.13b, c (C4).
- D2: Part 1's sentences are tests or claims, newly refused spellings on the unassigned page. Holds for what is done; open with C2, C4.
- D3: Part 2 fixed or dropped. Done: P2.1, P2.2, P2.3, P2.4a, the first sentence of P2.4b, P2.5. Open: the second sentence of P2.4b (C2).
- D4: each refusal of Part 2 has an id whose message names its cause. Open with C2.
- D5: Part 3 fixed or dropped. Done: P3.1 (dropped, with a test), P3.3. Open: P3.2, P3.4 (C1).
- D6: a gloss test for each word of Part 3. Open: P3.2, P3.4 (C1).
- D7: Part 4 fixed or dropped. Done: P4.2, all but one cell. Open: P4.1 and that cell (C4).
- D8: the pages agree on whether a say word is an intention adverb. Open (C4).
- D9: `npm run engine-diff -- --diff` changes only what a fixed item names. Held at the end of phase 1 (18,630 sentences newly refused, all by `missingLandmark`); again in the last cluster.
- D10: `npm run claims` and `npm run round-trip -- --check` pass. Held at the end of phase 1; again in the last cluster.
- D11: `npm run build` and `npm test` pass (the full `verify`). Last cluster.
- D12: `npm run verify -- --changed`. Last cluster.

- C1 (D5, D6): landable. P3.2, P3.4.
- C2 (D1, D2, D3, D4): landable. P1.5, P1.8, the second sentence of P2.4b.
- C3: landable, done in phase 2.
- C4 (D1, D2, D7, D8, D9, D10, D11, D12): landable. P1.6, P1.10a, c, e, P1.11f, P1.13b, c, P4.1, then the landing checks.
- C5: landable, done in phase 1.

## Done items that hold

None whole yet; the map says which parts of each do.

## Closed files

- `src/parse/resolve-pointers.ts`
- `src/parse/enforce-binding.ts`
- `src/parse/gloss-leaf-number-label.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/interpret/read-units.ts`
- `src/forms/word-shape-rows.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/knowing/holder.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/relations/of-and-locative.ts`
- `src/parse/enforce-word.ts`
- `src/grammar/predication/reach.ts`
- `src/grammar/joins/relations.ts`
- `docs/grammar/beginner/digit-strings.md`
- `docs/grammar/beginner/intention.md`
- `docs/grammar/intermediate/label-reach.md`
- `docs/grammar/intermediate/digitless-exponents.md`

## Clusters left

1. C4 (D1, D2, D7, D8, D9, D10, D11, D12): the rest of the clause checks, about 90k. Files: `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce.ts`, `src/grammar/joins/universals.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/endings.ts` (`reading.greeting`), `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/terminology.md`, `data/lexicon-published.csv` (one cell: the Chagos root takes `chagossian`, since there is such a people, though it was removed from the islands). The rulings are under **Decisions settled**.
   - A small page edit, found by the reader of C3's claims: `docs/grammar/intermediate/locative-relations.md#locative-relations` says where an adjective goes in a hosted list, and not that a relation word, a role word or a number on `/ɡ/` can't describe a later item (`hostedItemRelation` refuses it; the section's agent summary says so).
2. C2 (D1, D2, D3, D4): the rest of the lists, about 100k. Files: `src/parse/grammar/vp-rules.ts`, `src/parse/sentence-build.ts`, `src/parse/mark-context.ts`, `src/parse/tokens.ts`, `src/parse/types.ts`, `src/parse/ast-walk.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read-terms.ts`, `src/grammar/spans/islands.ts`, `src/grammar/pronouns/tags.ts`, and `src/parse/enforce.ts` for the verb message.
   - P1.5: `zazozon vowurol { vehohel val } vam.`; P1.8: `zohel gedam blwol blwel bal.` and `zohel gedam blurahal bwol blurahal bwel bal.`; `zazozon vowurol veruvol thomam val.` blames the two verbs, and the word to blame is `thomam`.
3. C1 (D5, D6): the gloss, about 70k, after C2, since both edit `src/parse/sentence-build.ts`. Files: `src/parse/grammar/modifier-rules.ts` (`closedTail`), `src/parse/sentence-build.ts` (`foldSharedAdjs`), `src/parse/scope.ts` (`sharedHookJoin`), `src/parse/morph-gloss.ts`, `src/parse/mark-context.ts` (`isOccasionBeforeH`), `src/parse/morph-gloss.test.ts`.
   - P3.2: in `zalazun hedam bledavol blezahol bal gelazem vehohel.` the `/ɡ/` is SHARED, as `om` is there. P3.4: `zazozon vowurol w(zazozon vezuyol) hual.` glosses plain `h-always`, with the aside on it.

## Open files

None: each cluster left opens its files anew.

## Facts

- New ids: `missingLandmark` (rows `missingLandmark`, `.locative`, `.likeness`; `enforceLandmarks` in `src/parse/enforce-structure.ts`), `noAbstractSense`, `callAfterAct`; shape rows `reserved.pinnedLetters`, `reserved.standInBackPlural`, `reserved.roleNoReach`, `reserved.roleAbilitySlot`, `reserved.spanMarkOrder`. A claim whose fill tries bare hinges or relation words needs `leftOut: ["missingLandmark"]`.
- A sentence-start refusal gets its id from an `onFailure` row: the row, its id in the list of `diagnoseParseError` (`src/parse/enforce.ts`), and a detail line if the rejection is new.
- New in phase 2: `hostedItemRelation` (`enforceLocks`, by `hostedListSlip` in `src/parse/mark-context.ts`), and the row `missingLandmark.pairReach` (`enforcePairPartner` in `src/parse/enforce-structure.ts`). A new `predicate` name goes in `PREDICATES` (`src/parse/enforce-rows.ts`) and `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`); a row's slot can't name the set of x families.
- Before a scoped verify, which takes 5 to 9 minutes: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, the generators with `page-readers` last, `grammar-rows -- --check --render` and `npm run claims` find most of what it would. `src/parse/invalid-forms.test.ts` ends with a list of the word each refusal blames.
- A grep over `src/grammar/` prints whole claims: strip them with `sed -E 's/cite: \{.*quote: "([^"]{0,20})[^"]*" \}/«\1»/'`.
- C4, all in `src/parse/enforce-structure.ts` by name: P1.6, `enforceUnitList` has `unit.zone` on the `uom` hook. P1.10c, `enforceSaySpeaker` skips a say word with a hosted `bl-`, and `isSpeakerParticipant` counts any `/z/` `/d/` `/b/` phrase, so the owner after `om` too. P1.10e, the plural check is `enforceShared`, called from the visitor's `join` alone; a hosted join is `hosted.boundJoin`. P1.11f, `enforceZone` uses `isZoneStance` (`src/parse/classify.ts`). P1.13c, the `adjectivePackage` case runs `asOfOffset` on `asOf.bound` with no `amount`, and the parse makes the signed number the word the pair sits on: `zalazun wenam bazurom grubal gamahum vudurul.` is `[[w-as-of | b-day] | g-minus-one] | g-challenge`.
- C4, as the parser stands: `zazozon vowurol uom thagom zel thomam.` reads `z-no-options`, a `/z/` part with a join and no items, where `zalazun vezuvel thagom zaom.` is `joinlessRun`; `azozoxan zazozon vowurol.` parses, and `azozoxan.` and `yalazun azozoxan.` must go on parsing; `enforceShared` runs from the visitor's `join` for `np` and `vp` sites, so nothing checks `hewem blual godozelx`; `zalazun vudurul henam blarl zazozon henar vezuyol.` parses, while two pairs in one clause are `asOfPerHost`.
- C2: the verb message comes from the last loop of `diagnoseParseError`. `VpCoord.parts[].items` is `LexWord[]` and can't hold an island; the leaf's plan, not built, is a part field `islands?: { kind: "island"; at: number; island: IslandUnit }[]`, merged in `mergeIslandJoins` when the island holds a `vp`, and read in `vpTerm` with `readIsland` as `npTerm` does. Two verbs before an island need a run rule in `vp-rules.ts`. A tag is a `TagB` token, which neither `hostedType` nor `isBItemToken` (`src/parse/tokens.ts`) hosts; a noun with its tag needs `skipItemAdjs` and `buildBoundJoin` to take the tag. Nobody checked how a hosted tag binds.
- A lexicon CSV change needs `npm run english-helper-wordnet`; a claim whose sentence or claims changed needs a fresh reader (`grammar-rows -- --claims --brief DIR`, then `--confirm-claims --brief DIR`).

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
- P1.9c, P1.11c, as built: a `/ɡ/` relation on `-l` may stand alone (`gohel` is *door*), and a locative may too when its subject has several members (`relations.md#likeness`: every hosted relation but a hinge follows this rule).
- P2.2b, as built: `zwozeduyoxul` is a role word with an ability vowel, so it breaks `can-and-cant.md#can-be-role-ability` and not `roles.md#one-time-or-a-practice`.
- The rest of P1.13 and P1.12, dropped or sent on, is under the story's `## Dropped`.
