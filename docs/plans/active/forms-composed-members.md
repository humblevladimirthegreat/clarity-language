# forms-composed-members: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 2 done.

**Landable cut:** C7: D1 and D8 hold through it.

## Work map

- D1 (a member may be `{ job, parts }`, spelled under any inventory, written by `grammar-sets`, its parts looked up by job): C1, holds.
- D2 (every member that is other sets' members joined is stated by its parts): C2 did the composed endings and the degree words, C7 the hooks and the `mx` seam; C8 the rest, open.
- D3 (`grammar-sets` fails a literal member that is a join, unless marked `// whole: <reason>`): C3, open.
- D4 (`parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members): C8, open.
- D5 (a closed word's parts come from its parse under the inventory): C5, open.
- D6 (`dropStart` is gone, `parser.LINKER_ENGLISH` names each linker's parts after its role letter): C5, open.
- D7 (`HOOK_PARTS`, `HookColumn`, `STACKED_COLUMNS`, `SPAN_COLUMNS` gone; `hookVowelsText` and `hookColumnOfText` cut and join no text): C4, open.
- D8 (the `HookedJoinHook` block picks and writes hooks by ending job): done in C7, which needed it, holds.
- D9 (the reproduction gives `in=an` and `never=an`, held by a test for a trade of the endings and of the vowel series): `in` holds for both trades (C7); C8 gives `never`, open.
- D10 (`docs/meta/grammar-tables.md` states the member made of parts; the boundary test's limit is removed): C6, open.
- D11 (`npm run forms -- --drill --compare` passes, the baseline changed only by sets removed or added): C7's sets pass with no edit to the baseline; C8 for the sets it touches, C6 in full, open.
- D12 (`npm run engine-diff -- --diff`: no reading changed): 0 differences after C7; again after each engine cluster and in C6, open.

Clusters, in order:

- C1 (D1): landable. Done.
- C2 (D2 in part): landable. Done.
- C7 (D2, D8, D9): landable. Done: the hooks and the `mx` seam by parts, the closed hooks moving with them in the drill.
- C8 (D2, D4, D9): landable. The join series, the span vowels, the number markers and the time joins by parts, in one step, since a vowel-series trade moves them all.
- C3 (D3): landable. The check in `grammar-sets` and the `// whole:` marks; after C8, since it fails every member C8 has not stated.
- C4 (D7): landable. The hook grid read from the members' parts, rows' hook `vowels` as `form.vowelSeries` jobs.
- C5 (D5, D6): landable. Closed words' parts by parse, the linkers by parts, `dropStart` gone.
- C6 (D10, D11, D12): landable. The docs, the full drill, the engine diff, the landing.

## Done items that hold

- D1: `src/forms/tables.test.ts` (joined spelling under two inventories), `src/forms/set-jobs.test.ts` (`memberPart`), `src/forms/map.test.ts` (a revision's table read from text); `npm run grammar-sets` is current with members made of parts in five tables.
- D8: `src/forms/word-blocks.test.ts` (the block under two trades of the endings), and no letter test is left in `src/forms/word-blocks.ts` or `hookedJoinHookCodes` (`src/forms/word-codes.ts`).

## Closed files

- `src/forms/form-tag.ts`
- `src/forms/parts.ts`
- `src/forms/set-jobs.ts`
- `src/forms/map.test.ts`
- `src/forms/hook-compound-trade.test.ts`
- `src/forms/ending-trade.test.ts`, but for its `never=an` assert (C8)
- `src/forms/word-blocks.ts`
- `src/forms/word-blocks.test.ts`
- `src/forms/word-shape-rules.ts`
- `src/forms/hook-compounds.ts`
- `src/forms/code-respell.ts`
- `src/parse/written-forms.ts`
- `src/parse/gloss-built.ts`
- `src/grammar/check-word-shape.ts`
- `src/grammar/shape-rows.ts`
- `src/grammar/forms/word-ending-constructions.ts`
- `src/grammar/forms/degree-words.ts`
- `src/grammar/forms/hook-extra-noun.ts`
- `src/grammar/forms/range-member-constructions.ts`
- `src/grammar/forms/word-mark.ts`
- `scripts/lib/design-search/build.ts`

## Clusters left

1. C8 (D2, D4, D9): `src/grammar/forms/join-series.ts`, `src/grammar/forms/span-vowels.ts`, `src/grammar/forms/number-marker.ts`, `src/grammar/forms/time-joins.ts`, `src/forms/respell.ts` (a join word's `series` slot under a vowel-series trade), `src/forms/series-trade.test.ts` (its trades edit `form` fields that become `parts`), `src/forms/vowel-trade.test.ts` and `src/forms/ending-trade.test.ts` (the `never` asserts), `src/forms/inventory.test.ts` (the test *moves a member that is one letter without the letter* expects `parser.JOIN_SERIES` `and` to stay `a`), `src/forms/boundary.test.ts` (its number-marker branch covers `parser.SPAN_ENDPOINT_KIND` alone).
2. C3 (D3): `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`, and the marks in the tables whose literals stay whole: `digit`, `letter-name`, `number-word`, `vowel-series` (its six pairs), `written-marker`, `written-exponent`, `span-endpoint-kind`.
3. C4 (D7): `src/forms/hook-members.ts`, `src/forms/vowel-parts.ts`, the 25 rows with hook `vowels` (`src/grammar/hooks/{core,discourse,in-clause,joined}.ts`, `src/grammar/residue/contrary.ts`), `src/grammar/types.ts:196`, the readers `src/parse/{morph-gloss-labels,hook-jobs,resolve,gloss-inverse}.ts`, `src/realize/{details,words}.ts`, `src/interpret/{steps,read-context}.ts`, and `src/forms/closed-trade.test.ts` (see **Facts**).
4. C5 (D5, D6): `src/forms/series-parts.ts` and its test, `src/forms/word-codes.ts` (`wholeWordParts`), `src/parse/classify.ts:136-156`, `src/parse/slot-match.ts:92`, `src/parse/enforce-structure.ts:459`, `src/grammar/forms/linker-english.ts`, `src/forms/series-trade.test.ts`, and `dropStart` in the open files below.
5. C6 (D10, D11, D12): `docs/meta/grammar-tables.md` (`#inventories`, `#code-table`, `#boundary-test`, `#forms-drill`), the header comment of `src/forms/boundary.test.ts`, the full drill, `engine-diff`.

## Open files

- `src/grammar/types.ts`: `HookColumn` in the slot's `vowels` (`:9`, `:196`; C4); `dropStart` in `FormMember` (C5).
- `src/forms/tables.ts`: `dropStart` in `memberForm` (C5).
- `src/forms/inventory.ts`: `dropStart` in `spellingRoot` (its `start`) and the doc comments (C5).
- `src/forms/map.ts`: `dropStart` in `checkedMember` (C5).
- `src/forms/tables.test.ts`: the two `dropStart` asserts, and the `parser.LINKER_ENGLISH` line of the parts test (C5).
- `src/forms/drill-sets.ts`: `slotOwnedElsewhere`, whose one case is `parser.SPAN_VOWELS` (C8: see whether its parts make the rule needless), then `cutStartMembers` (C5).
- `src/forms/drill.ts`: nothing C8 needs is known; `recomposedPlaced` moves `parser.TIME_JOINS` (C8).
- `src/forms/hook-members.ts`: C7 added `hookSpellingParts`; the rest is C4.
- `docs/meta/grammar-tables.md`: `#boundary-test`'s *What it cannot catch* now names the time joins alone (C8 settles them), and C6 removes it.

## Facts

- **The notation.** `parts` holds a sequence tag's parts: `"SET.JOB"`, or letters in single quotes (`"'elaze'"`), read by `partOf` (`src/forms/form-tag.ts`). A part may be a member of the same set (`ln` is `concrete` then `named`).
- **The lookups.** `partsOfMember(set, job)` (`src/forms/tables.ts`) gives a member's parts in order, `{ set, job }` or `{ literal }`, following a whole `same`, or undefined. `memberPart(set, job, partSet)` (`src/forms/set-jobs.ts`) gives the one part of `partSet`, typed, or undefined, and throws on two. C4 reads a hook's column as `memberPart("parser.HOOK_EXTRA_NOUN", job, "form.vowelSeries")`.
- **A hook's parse.** `hookSpellingParts(form, inventory)` (`src/forms/hook-members.ts`) gives `{ vowels, ending }`, each a job, of a hook as an inventory spells it, and throws on a spelling that is no hook's. It is the parse D5 asks for of a closed hook, and C4 can read the closed hook sets' columns by it.
- **What a trade moves.** `movedFormInventory` spells a member again from its parts, unless the trade moves the member itself or an earlier one did. `partMoves(before, after)` (`src/forms/drill-sets.ts`) lists what followed, by set, and `withPartMoves` adds it to the respeller's inventory in the place `measureSets` finds; it throws when a spelling would move two ways. `tradedInventory` and `buildCandidate` both call them, so a table stated by parts needs no new rule for its own words.
- **The closed hooks follow.** `closedHookMoves` (`src/forms/drill.ts`) moves `closed.discourseHook` and `closed.pointBackHook` with the form tables' hooks; `inventoryMovedBy` and `wordsMovedWith` call it. `movedFormInventory` alone does not, so a test that trades a hook set, the endings or the vowel series and then builds a word parser uses `inventoryMovedBy`; otherwise the grammar throws *the hooks X and Y are both written Z*.
- **How a hook is spelled in a word.** `spellHook` (`src/forms/respell.ts`): a hooked join's hook by the whole-word map, a hook compound's by the hook map, each else by the `seamVowel` and `ending` maps of its parts; a hook prefix's always by its parts. `writtenHookForm(hook, concrete)` leaves off the concrete ending, which the seam stands for.
- **A shape value `{ member: "SET.JOB" }`** (`ShapeValue`, `src/grammar/types.ts`) gives a member's text whatever the shape read; the value `written` is gone.
- **Committed trades in tests.** `commitPartTrade({ vowels, endings })` (`src/forms/test-trades.ts`) respells the closed hooks and rewrites `GRAMMAR_SETS` after a test has traded a form table. A test of C8's that trades the vowel series or the endings calls it.
- **C4 and `src/forms/closed-trade.test.ts`.** Its trade of two hooks (`toward` and `through`, `towardThere` and `againstThere`, `in` and `on`) swaps their `parts`, and it expects every reading to stay. That holds while `HOOK_PARTS` gives a hook's column by its job. Once the column comes from the parts, such a swap moves the column with the spelling, so C4 settles what a whole-hook trade keeps, and the test with it.
- **What stays for the next story.** `recomposedPlaced` still moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins' parts do not name. It reads the tree's spelling, so a member that has followed its parts is not moved twice. `composedMembers` still holds the composed endings out of the cycle; they follow their parts.
- **The hook columns** as vowel-series jobs: in=open, at=front, from=close, for=back, on=openFront, toward=backFront, outOf=closeOpen, through=closeFront, using=openBack, against=closeBack. Two-vowel columns are those with two entries in `VOWEL_PARTS`.
- **C5, the linkers.** `rootEnding` sets hold their ending as the tree spells it (`heldSpelling`, `src/forms/inventory.ts`), so `rootEndingJob` finds a linker by the tree's ending letter. Parts that name an ending would move `parser.LINKER_ENGLISH` under an ending trade and miss there, unless that lookup changes too. The choice open to C5's owner is parts written in the table (`"'aho'"` and the ending) or `same` with the role letter left off by the parse; the first writes each root a second time beside `data/closed-words.csv`.
- **C5, the committed trades.** `series-trade.test.ts` expects the act, stance and polar words to read as before while the data files keep their spelling. Once their parts come from the parse, that holds only if the test respells those words too, as `retie-docs -- --forms` would; `commitPartTrade` is the place.
- **The drill baseline** needs no edit when only a set's text count grew: `--compare` passes and says so.
- 69 literal members are still joins of other sets' members, with `form.letter` left out. C8 states 27 of them (`form.numberMarker` 8, `parser.TIME_JOINS` 8, `parser.JOIN_SERIES` 6 and its four single vowels, `parser.SPAN_VOWELS` 5); the rest take C3's marks.
- Root-cause ideas: `drill-trade-moves-one-word.md` gained its sixth case (`closedHookMoves`), and `drill-texts-left-out.md` is new (`brokenPrefixStem`, the third test that leaves a text out of the drill).
- Approach check: preflight: kept, the clusters are one general change (a member made of parts) and its readers, not cases of one recipe.
- Approach check: `drill-trade-moves-one-word.md`: kept, C8's tables follow their parts with no new rule, and `forms-drill-moves-by-parts` takes the drill's rules.
- Approach check: `drill-texts-left-out.md`: kept, no cluster left adds a test that leaves a text out.

## Decisions settled

- **A series member names its vowel as a one-part member** (`parts: ["form.vowelSeries.open"]`), not by `same`. Autonomous (code shape), high. `same` shares the code of the member it names, so `parser.JOIN_SERIES` would lose its codes and its own trade in the drill; the story gives a member made of parts its own code.
- **The six vowel pairs of `form.vowelSeries` stay whole**, marked `// whole:`. Autonomous (code shape), high. A trade cycles the ten vowels, and a pair rebuilt from traded single vowels would be a pair the language does not have (`eu`).
- **All 37 extra-noun hooks and the five range hooks are stated by parts**, none by `same` of a closed hook. Autonomous (code shape), high. The reproduction asks for `in=an`, which a `same` of `closed.discourseHook.add` cannot give. Two range hooks (`throughThere`, `withIt`) keep their `same` of the extra-noun hook, whose parts the lookups read through it.
- **The drill leaves out a hook prefix on a hook compound whose hook the trade gives another count of vowels** (`brokenPrefixStem`). Autonomous (a check's scope), high. The tree has no such word either (`guoxowuroluel` does not parse), and reading one would be a grammar change, which the story rules out. Two of 2,330 texts are left out.
- **The check leaves out `form.letter`**. Autonomous (code shape), high. Every spelling is a join of letters.
- **The `r` of the number markers and the `th` of `-rth` are named as `form.letter` members.** Autonomous (code shape), high. The alphabet owns those letters, and no trade moves it.

## Decisions for the user

none
