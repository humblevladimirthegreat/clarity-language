# forms-composed-members: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.

**Landable cut:** C2: D1 holds through it.

## Work map

- D1 (a member may be `{ job, parts }`, spelled under any inventory, written by `grammar-sets`, its parts looked up by job): C1, holds.
- D2 (every member that is other sets' members joined is stated by its parts): C2 did the composed endings and the degree words; C7 and C8 the rest, open.
- D3 (`grammar-sets` fails a literal member that is a join, unless marked `// whole: <reason>`): C3, open.
- D4 (`parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members): C8, open.
- D5 (a closed word's parts come from its parse under the inventory): C5, open.
- D6 (`dropStart` is gone, `parser.LINKER_ENGLISH` names each linker's parts after its role letter): C5, open.
- D7 (`HOOK_PARTS`, `HookColumn`, `STACKED_COLUMNS`, `SPAN_COLUMNS` gone; `hookVowelsText` and `hookColumnOfText` cut and join no text): C4, open.
- D8 (the `HookedJoinHook` block picks and writes hooks by ending job): C4, open.
- D9 (the reproduction gives `in=an` and `never=an`, held by a test for a trade of the endings and of the vowel series): C7 gives `in`, C8 `never`, open.
- D10 (`docs/meta/grammar-tables.md` states the member made of parts; the boundary test's limit is removed): C6, open.
- D11 (`npm run forms -- --drill --compare` passes, the baseline changed only by sets removed or added): C7 and C8 for the sets they touch, C6 in full, open.
- D12 (`npm run engine-diff -- --diff`: no reading changed): 0 differences after C2; again after each engine cluster and in C6, open.

Clusters, in order:

- C1 (D1): landable. Done.
- C2 (D2 in part): landable. Done: the drill and a design-search candidate follow a traded part; the composed endings and the degree words are stated by parts.
- C7 (D2, D9): landable. The hooks and the `mx` seam by parts, the closed hooks moving with them in the drill.
- C8 (D2, D4, D9): landable. The join series, the span vowels, the number markers and the time joins by parts, in one step, since a vowel-series trade moves them all.
- C3 (D3): landable. The check in `grammar-sets` and the `// whole:` marks; after C7 and C8, since it fails every member they have not stated.
- C4 (D7, D8): landable. The hook grid read from the members' parts, rows' hook `vowels` as `form.vowelSeries` jobs.
- C5 (D5, D6): landable. Closed words' parts by parse, the linkers by parts, `dropStart` gone.
- C6 (D10, D11, D12): landable. The docs, the full drill, the engine diff, the landing.

Forecast: 4 phases, the story's size: C7 and C8 in phase 2, C3 and C4 in phase 3, C5 and C6 in phase 4.

## Done items that hold

- D1: `src/forms/tables.test.ts` (joined spelling under two inventories), `src/forms/set-jobs.test.ts` (`memberPart`), `src/forms/map.test.ts` (a revision's table read from text); `npm run grammar-sets` is current with members made of parts in two tables.

## Closed files

- `src/forms/form-tag.ts`
- `src/forms/parts.ts`
- `src/forms/set-jobs.ts`
- `src/forms/map.test.ts`
- `src/forms/hook-compound-trade.test.ts`
- `src/grammar/forms/word-ending-constructions.ts`
- `src/grammar/forms/degree-words.ts`
- `scripts/lib/design-search/build.ts`

## Clusters left

1. C7 (D2, D9): `src/grammar/forms/hook-extra-noun.ts`, `src/grammar/forms/range-member-constructions.ts`, `src/grammar/forms/word-mark.ts` (`approximateSeam`), `src/forms/drill.ts` (`hookWordMoves`, `inventoryMovedBy`), `src/forms/drill-sets.ts` (`tradedInventory`), `src/forms/ending-trade.test.ts` (assert `in=an`), `src/forms/vowel-trade.test.ts`, `src/forms/hook-compounds.ts`, `src/forms/inventory.test.ts` (its two tests that expect the extra-noun hooks to follow `closed.discourseHook` by `same`).
2. C8 (D2, D4, D9): `src/grammar/forms/join-series.ts`, `src/grammar/forms/span-vowels.ts`, `src/grammar/forms/number-marker.ts`, `src/grammar/forms/time-joins.ts`, `src/forms/series-trade.test.ts` and `src/forms/vowel-trade.test.ts` (their trades edit `form` fields that become `parts`), `src/forms/inventory.test.ts` (`parser.JOIN_SERIES` `and` follows a vowel-series trade), `src/forms/boundary.test.ts` (its number-marker branch covers `parser.SPAN_ENDPOINT_KIND` alone).
3. C3 (D3): `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`, and the marks in the tables whose literals stay whole: `digit`, `letter-name`, `number-word`, `vowel-series` (its six pairs), `written-marker`, `written-exponent`, `span-endpoint-kind`.
4. C4 (D7, D8): `src/forms/hook-members.ts`, `src/forms/word-blocks.ts`, `src/forms/vowel-parts.ts`, the 25 rows with hook `vowels` (`src/grammar/hooks/{core,discourse,in-clause,joined}.ts`, `src/grammar/residue/contrary.ts`), `src/grammar/types.ts:196`, and the readers `src/parse/{morph-gloss-labels,hook-jobs,resolve,gloss-inverse}.ts`, `src/realize/{details,words}.ts`, `src/interpret/{steps,read-context}.ts`.
5. C5 (D5, D6): `src/forms/series-parts.ts` and its test, `src/forms/word-codes.ts` (`wholeWordParts`), `src/parse/classify.ts:136-156`, `src/parse/slot-match.ts:92`, `src/parse/enforce-structure.ts:459`, `src/grammar/forms/linker-english.ts`, `src/forms/series-trade.test.ts`, and `dropStart` in the open files below.
6. C6 (D10, D11, D12): `docs/meta/grammar-tables.md` (`#inventories`, `#code-table`, `#boundary-test`, `#forms-drill`), the full drill, `engine-diff`.

## Open files

- `src/grammar/types.ts`: `HookColumn` in the slot's `vowels` (`:9`, `:196`; C4); `dropStart` in `FormMember` (C5).
- `src/forms/tables.ts`: `dropStart` in `memberForm` (C5).
- `src/forms/inventory.ts`: `dropStart` in `spellingRoot` (its `start`) and the doc comments (C5).
- `src/forms/map.ts`: `dropStart` in `checkedMember` (C5).
- `src/forms/tables.test.ts`: the two `dropStart` asserts, and the `parser.LINKER_ENGLISH` line of the parts test (C5).
- `src/forms/drill-sets.ts`: C7, then `cutStartMembers` (C5).
- `src/forms/drill.ts`: C7.
- `src/forms/ending-trade.test.ts`: the `in=an` and `never=an` asserts beside the composed endings' (C7, C8).

## Facts

- **The notation.** `parts` holds a sequence tag's parts: `"SET.JOB"`, or letters in single quotes (`"'elaze'"`), read by `partOf` (`src/forms/form-tag.ts`). A part may be a member of the same set (`ln` is `concrete` then `named`).
- **The lookups.** `partsOfMember(set, job)` (`src/forms/tables.ts`) gives a member's parts in order, `{ set, job }` or `{ literal }`, following a whole `same`, or undefined. `memberPart(set, job, partSet)` (`src/forms/set-jobs.ts`) gives the one part of `partSet`, typed, or undefined, and throws on two. C4 reads a hook's column as `memberPart("parser.HOOK_EXTRA_NOUN", job, "form.vowelSeries")`.
- **What a trade moves.** `movedFormInventory` spells a member again from its parts, unless the trade moves the member itself or an earlier one did. `partMoves(before, after)` (`src/forms/drill-sets.ts`) lists what followed, by set, and `withPartMoves` adds it to the respeller's inventory in the place `measureSets` finds; it throws when a spelling would move two ways. `tradedInventory` and `buildCandidate` both call them, so a table stated by parts needs no new rule for its own words.
- **What C7 must add.** A hook word is in several sets, and the closed hook sets are data, so they do not follow the parts. When a trade of the endings or the vowel series moves the extra-noun hooks, `closed.discourseHook` and `closed.pointBackHook` must take the same moves by spelling, in `inventoryMovedBy` as in the respeller. `hookWordMoves` does this today for a trade of hooks only.
- **What stays for the next story.** `recomposedPlaced` still moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins' parts do not name. It now reads the tree's spelling, so a member that has followed its parts is not moved twice. `composedMembers` still holds the composed endings out of the cycle; they follow their parts.
- **The hook columns** as vowel-series jobs: in=open, at=front, from=close, for=back, on=openFront, toward=backFront, outOf=closeOpen, through=closeFront, using=openBack, against=closeBack. Two-vowel columns are those with two entries in `VOWEL_PARTS`.
- **`mx`** is the abstract ending and `form.wordMark.compoundSeam`. `prefixZone` (`src/forms/respell.ts`) already turns the `m` of a hook prefix's `mx` under an ending trade, so check that the two agree.
- **C5, the linkers.** `rootEnding` sets hold their ending as the tree spells it (`heldSpelling`, `src/forms/inventory.ts`), so `rootEndingJob` finds a linker by the tree's ending letter. Parts that name an ending would move `parser.LINKER_ENGLISH` under an ending trade and miss there, unless that lookup changes too. The choice open to C5's owner is parts written in the table (`"'aho'"` and the ending) or `same` with the role letter left off by the parse; the first writes each root a second time beside `data/closed-words.csv`.
- **C5, the committed trades.** `series-trade.test.ts` expects the act, stance and polar words to read as before while the data files keep their spelling. Once their parts come from the parse, that holds only if the test respells those words too, as `retie-docs -- --forms` would.
- **The drill baseline** needs no edit when only a set's text count grew: `--compare` passes and says so.
- 98 literal members were joins of other sets' members at the start, with `form.letter` left out; `tmp/scratch/composed/joins.ts` lists them (a scratch file, so it may be gone).
- Approach check: preflight: kept, the clusters are one general change (a member made of parts) and its readers, not cases of one recipe.

## Decisions settled

- **A series member names its vowel as a one-part member** (`parts: ["form.vowelSeries.open"]`), not by `same`. Autonomous (code shape), high. `same` shares the code of the member it names, so `parser.JOIN_SERIES` would lose its codes and its own trade in the drill; the story gives a member made of parts its own code.
- **The six vowel pairs of `form.vowelSeries` stay whole**, marked `// whole:`. Autonomous (code shape), high. A trade cycles the ten vowels, and a pair rebuilt from traded single vowels would be a pair the language does not have (`eu`).
- **All 37 extra-noun hooks and the five range hooks are stated by parts**, none by `same` of a closed hook. Autonomous (code shape), high. The reproduction asks for `in=an`, which a `same` of `closed.discourseHook.add` cannot give.
- **The check leaves out `form.letter`**. Autonomous (code shape), high. Every spelling is a join of letters.
- **The `r` of the number markers and the `th` of `-rth` are named as `form.letter` members.** Autonomous (code shape), high. The alphabet owns those letters, and no trade moves it.

## Decisions for the user

none
