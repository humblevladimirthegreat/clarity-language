# Parser follow-ups, 2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 4 done
**Landable cut:** C6: D1, D2, D3, D4, D7 and D8 hold through it; every commit on the branch is a finished change with its rows, pages and tests

## Work map

Items are numbered by part and place in the story (P1.4 is the fourth item of Part 1); a letter names a part of an item in the order the item gives them.

- D1: Part 1 fixed or dropped. Holds (P1.5 in C2, P1.8 in C6).
- D2: Part 1's sentences are tests or claims, newly refused spellings on the unassigned page. Holds.
- D3: Part 2 fixed or dropped. Holds (P2.4b in C2).
- D4: each refusal of Part 2 has an id whose message names its cause. Holds.
- D5: Part 3 fixed or dropped. Done: P3.1 (dropped, with a test), P3.3. Open: P3.2, P3.4 (C1).
- D6: a gloss test for each word of Part 3. Open: P3.2, P3.4 (C1).
- D7: Part 4 fixed or dropped. Holds (C4).
- D8: the pages agree on whether a say word is an intention adverb. Holds (C4).
- D9: `npm run engine-diff -- --diff` changes only what a fixed item names. Held at the end of phase 4 (18,594 sentences newly refused, all by `missingLandmark`; 349 refusals with another message); again in the last cluster (C1).
- D10: `npm run claims` and `npm run round-trip -- --check` pass. Held at the end of phase 4, `claims -- --solver` too; again in the last cluster (C1).
- D11: `npm run build` and `npm test` pass (the full `verify`). Last cluster (C1).
- D12: `npm run verify -- --changed`. Last cluster (C1).

- C1 (D5, D6, D9, D10, D11, D12): landable. P3.2, P3.4, then the landing checks.
- C2 (D1, D2, D3, D4): landable, done in phase 4.
- C3: landable, done in phase 2.
- C4 (D1, D2, D7, D8): landable, done in phase 3.
- C5: landable, done in phase 1.
- C6 (D1, D2): landable, done in phase 4 (P1.8).

## Done items that hold

- D1: phase 4, an island as an item of a verb list (`parse.test.ts`) and tags in a hosted list (`resolve.test.ts`).
- D2: phase 4, the row `sentence.boundJoinTail.tag` and the claims on `locative-relations.md`; `sentence.unit.islandUnit`.
- D3: phase 4, `verbJoinApart`.
- D4: phase 4, the list of blamed words at the end of `invalid-forms.test.ts`.
- D7: phase 3, the Chagos cell of `data/lexicon-published.csv` and P4.1.
- D8: phase 3, `permission-consent.md#say-words` calls a say word an intention adverb, as `can-and-cant.md#intention-adverbs` defines it.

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
- `docs/grammar/intermediate/permission-consent.md`
- `docs/grammar/intermediate/contrary-to.md`
- `docs/grammar/intermediate/locative-relations.md`
- `src/parse/enforce-structure.ts`
- `src/parse/resolve.ts`
- `src/parse/classify.ts`
- `src/interpret/translate-say.ts`
- `src/grammar/joins/universals.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/knowing/say.ts`
- `src/grammar/residue/contrary.ts`
- `src/grammar/relations/as-of.ts`
- `data/lexicon-published.csv`
- `src/parse/grammar/vp-rules.ts`
- `src/parse/grammar/package-rules.ts`
- `src/parse/enforce.ts`
- `src/parse/verb-items.ts`
- `src/parse/ast-walk.ts`
- `src/parse/types.ts`
- `src/parse/gloss-structure.ts`
- `src/interpret/read-terms.ts`
- `src/grammar/joins/verbs.ts`
- `src/grammar/spans/islands.ts`
- `src/grammar/pronouns/tags.ts`
- `src/realize/terms.ts`
- `src/realize/terms-clause.ts`
- `src/realize/terms-clause-verb.ts`

## Clusters left

1. C1 (D5, D6, D9, D10, D11, D12): the gloss, about 70k, then the landing checks and the style tail of the story's page edits. Files: `src/parse/grammar/modifier-rules.ts` (`closedTail`), `src/parse/sentence-build.ts` (`foldSharedAdjs`), `src/parse/scope.ts` (`sharedHookJoin`), `src/parse/morph-gloss.ts`, `src/parse/mark-context.ts` (`isOccasionBeforeH`), `src/parse/morph-gloss.test.ts`.
   - P3.2: in `zalazun hedam bledavol blezahol bal gelazem vehohel.` the `/ɡ/` is SHARED, as `om` is there. P3.4: `zazozon vowurol w(zazozon vezuyol) hual.` glosses plain `h-always`, with the aside on it.

## Open files

None: each cluster left opens its files anew.

## Facts

- New ids: `missingLandmark` (rows `missingLandmark`, `.locative`, `.likeness`; `enforceLandmarks` in `src/parse/enforce-structure.ts`), `noAbstractSense`, `callAfterAct`; shape rows `reserved.pinnedLetters`, `reserved.standInBackPlural`, `reserved.roleNoReach`, `reserved.roleAbilitySlot`, `reserved.spanMarkOrder`. A claim whose fill tries bare hinges or relation words needs `leftOut: ["missingLandmark"]`.
- A sentence-start refusal gets its id from an `onFailure` row: the row, its id in the list of `diagnoseParseError` (`src/parse/enforce.ts`), and a detail line if the rejection is new.
- New in phase 2: `hostedItemRelation` (`enforceLocks`, by `hostedListSlip` in `src/parse/mark-context.ts`), and the row `missingLandmark.pairReach` (`enforcePairPartner` in `src/parse/enforce-structure.ts`). A new `predicate` name goes in `PREDICATES` (`src/parse/enforce-rows.ts`) and `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`); a row's slot can't name the set of x families.
- Before a scoped verify, which takes 5 to 9 minutes: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, the generators with `page-readers` last, `grammar-rows -- --check --render` and `npm run claims` find most of what it would. `src/parse/invalid-forms.test.ts` ends with a list of the word each refusal blames.
- A grep over `src/grammar/` prints whole claims: strip them with `sed -E 's/cite: \{.*quote: "([^"]{0,20})[^"]*" \}/«\1»/'`.
- New in phase 3: `enforceHostedShared` (`src/parse/enforce-structure.ts`) runs `enforceShared(join, shared, tables)` on a hosted join with no items (`hostedJoin`, `hostedShared` in `src/parse/scope.ts`), so a rule of a list's shared words now holds there too; a `/ɡ/` that C1 makes SHARED after a hosted list with items is not in `hostedShared`, and needs the same call. An as-of pair is `open` until its clause ends (`closeAsOf`, `src/parse/resolve.ts`). The word group `holderWord` holds a channel or MAY with a name.
- New in phase 4: `VpCoord.parts[].items` is `VpItem[]`, `VpItem = LexWord | { kind: "island"; island: IslandUnit }`; `itemVerbs(item)` and `verbsOf(coord)` (`src/parse/ast-walk.ts`) give the verbs. An island counts in the role of its phrase (`enforceOnePerRole`), so a test sentence such as `zazozon { hogugem zodozel } vayebel.` has two subjects; write `dodozel`.
- Hosted lists (P3.2 works beside them): the grammar rule is `boundJoinTail` (`src/parse/grammar/package-rules.ts`), whose tokens `markContext` sets: `HostedBJoined` for the first item, `GOnItem` for an item's adjective, `HostedTag` for its tag. `hostedListStart(before, i)` finds the list that ends at `i`, and `skipHosted(tokens, next)` goes past a list, its join and its `Amount`. `BoundJoin = { firstAdjs?: AdjectivePackage[]; firstTag?: LexWord; members: BoundMember[]; join: LexWord }`; `Hosted.adjs` are the adjectives after the slot, which describe the landmark.
- A refusal at a word after an open verb list is named by `openVerbList` (`src/parse/enforce.ts`) before the rows with an `onFailure`. After a grammar change that lets the parse go further, read the *rejection changed* group of `engine-diff`, which showed a wrong message here.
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
- P1.10a: sent on, not refused as phase 1 settled it: `stand-in-vowels.md#stand-in-back`, `in-clause-hooks.md#hook-resume` and `word-reach.md#past-the-period` say what a goodbye sentence still points back to, and their rows accept `alazuxan zawan vebal darth.`, so the pages differ and the user rules (line 7 of `rulings-parser-silent-pages.md`).
- P1.10c, as built: `hwuvam bluwen` is refused where the speaker has a `/z/`, `/d/` or plain `/b/` part, and any `bl-` phrase after a hook (an owner, a companion) is no part; `bluwenx` and `blayan` name someone else too, so they stand.
- P1.10d: the parser stands (a `bl-` word completes the word right before it), and the page says *right after it*.
- P1.10e: the kind after `blual` takes no `-x`, since a hosted list reads as it does in a role (`list-structure.md#a-word-for-the-whole-list`).
- P1.11a: `~` goes before `^@`, so `d^@~[…]` is refused (`spans-as-words.md#one-of-a-title`).
- P1.11e: a holder may be a hyphenated name (`theyomagebexazozon`), since a holder word takes the person's name (`contrary-to.md#contrary-to-holder`, `proper-names.md#multipart-names`).
- P1.11f, as built: `uom` takes a holder on MAY, alone or before a plan; the solver writes it as it does a channel's holder, and bare MAY stays refused.
- P1.12c: `rua` stands on `/w/` alone (`stacked-markers.md#stacked-markers`: *an error bound is a `/w/` word*).
- P1.12e: the page changes: every marker but the error bound can drop its digits.
- P1.13b, as built: a resume in its pair's own clause, or in the sentence after `blarl` that is the pair's snapshot, takes the pair before it or is refused; a clause joined by `x` and another word's dependent are later clauses, which the page's *in a later clause* allows.
- P1.13c: `wenam bazurom grubal` is an offset of two words, refused by `asOfOffset` as `henam blazurom grugel` is.
- P4.1: `can-and-cant.md#intention-adverbs` owns the term, and a say word fits it, so `permission-consent.md` calls it one.
- P1.9c, P1.11c, as built: a `/ɡ/` relation on `-l` may stand alone (`gohel` is *door*), and a locative may too when its subject has several members (`relations.md#likeness`: every hosted relation but a hinge follows this rule).
- P2.2b, as built: `zwozeduyoxul` is a role word with an ability vowel, so it breaks `can-and-cant.md#can-be-role-ability` and not `roles.md#one-time-or-a-practice`.
- The rest of P1.13 and P1.12, dropped or sent on, is under the story's `## Dropped`.
- P1.5, as built: an island fills the role of the phrase it holds, so it is an item of that role's list and a second one with no join is refused (`joins.md#right-close`, `scope-islands.md#scope-islands`).
- P1.8, as built: a tag in `bl-` is a landmark of its own, anywhere in the list, and a plain `/b/` tag names the item before it (`tag-pronouns.md#naming-with-a-tag`: *Inside a join fence, each tag names the item right before it*). A lone `bl-` tag as a landmark (`gorel blwol`) parses too, as `al blwol` did. A tag after a lone landmark or after the hosted list's join is not in the item: it is a follow-up.
