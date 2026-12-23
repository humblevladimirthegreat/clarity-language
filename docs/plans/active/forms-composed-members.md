# forms-composed-members: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 3 done.

**Landable cut:** C4: D1, D2, D3, D4, D7, D8 and D9 hold through it.

## Work map

- D1 (a member may be `{ job, parts }`, spelled under any inventory, written by `grammar-sets`, its parts looked up by job): C1, holds.
- D2 (every member that is other sets' members joined is stated by its parts): C2, C7 and C8, holds; the 42 literals left are marked `// whole:`.
- D3 (`grammar-sets` fails a literal member that is a join, unless marked `// whole: <reason>`): C3, holds.
- D4 (`parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members): C8, holds.
- D5 (a closed word's parts come from its parse under the inventory): C5, open; the closed hooks do so since C4.
- D6 (`dropStart` is gone, `parser.LINKER_ENGLISH` names each linker's parts after its role letter): C5, open.
- D7 (`HOOK_PARTS`, `HookColumn`, `STACKED_COLUMNS`, `SPAN_COLUMNS` gone; `hookVowelsText` and `hookColumnOfText` cut and join no text): C4, holds.
- D8 (the `HookedJoinHook` block picks and writes hooks by ending job): C7, holds.
- D9 (the reproduction gives `in=an` and `never=an`, held by a test for a trade of the endings and of the vowel series): C7 and C8, holds.
- D10 (`docs/meta/grammar-tables.md` states the member made of parts; the boundary test's limit is removed): both are written; C5's removal of `dropStart` changes the same paragraph, C6 checks it, open.
- D11 (`npm run forms -- --drill --compare` passes, the baseline changed only by sets removed or added): the sets C8 and C4 touch pass with no edit to the baseline; C6 runs it in full, open.
- D12 (`npm run engine-diff -- --diff`: no reading changed): ran after C4; again after C5 and in C6, open.

Clusters, in order:

- C1 (D1): landable. Done.
- C2 (D2 in part): landable. Done.
- C7 (D2, D8, D9): landable. Done.
- C8 (D2, D4, D9): landable. Done.
- C3 (D3): landable. Done.
- C4 (D7): landable. Done.
- C5 (D5, D6): landable. The act, stance, polar, list verb and join relation words' parts by parse, the time joins' from their table, the linkers by parts, `dropStart` gone.
- C6 (D10, D11, D12): landable. The docs' last line, the full drill, the engine diff, the landing.

## Done items that hold

- D1: `src/forms/tables.test.ts`, `src/forms/set-jobs.test.ts`, `src/forms/map.test.ts`.
- D2, D3: `scripts/lib/whole-members.test.ts`, and `npm run grammar-sets` passes.
- D4: `src/grammar/forms/join-series.ts` and `src/grammar/forms/span-vowels.ts` hold no `form`; `src/forms/vowel-trade.test.ts` trades them.
- D7: no such name is left in `src` or `scripts`; `src/forms/vowel-trade.test.ts` reads range, resume, stacked and same-role hooks under the vowel trade.
- D8: `src/forms/word-blocks.test.ts`.
- D9: `src/forms/ending-trade.test.ts` (`never` is `an`) and `src/forms/vowel-trade.test.ts` (`never` is `el`, `in` is `el`).

## Closed files

- `src/forms/form-tag.ts`
- `src/forms/parts.ts`
- `src/forms/set-jobs.ts`
- `src/forms/map.test.ts`
- `src/forms/hook-compound-trade.test.ts`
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
- `src/forms/ending-trade.test.ts`
- `src/forms/vowel-trade.test.ts`
- `src/forms/closed-trade.test.ts`
- `src/forms/boundary.test.ts`
- `src/forms/inventory.test.ts`
- `src/forms/respell.ts`
- `src/forms/drill.ts`
- `src/forms/hook-members.ts`
- `src/forms/vowel-parts.ts`
- `src/grammar/forms/join-series.ts`
- `src/grammar/forms/span-vowels.ts`
- `src/grammar/forms/number-marker.ts`
- `src/grammar/forms/time-joins.ts`
- `scripts/grammar-sets.ts`
- `scripts/lib/whole-members.ts`
- `scripts/lib/whole-members.test.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/hooks/joined.ts`
- `src/grammar/residue/contrary.ts`
- `src/parse/hook-jobs.ts`
- `src/parse/resolve.ts`
- `src/parse/gloss-inverse.ts`
- `src/interpret/steps.ts`

## Clusters left

1. C5 (D5, D6): `src/forms/series-parts.ts` and `src/forms/series-parts.test.ts`, `src/forms/word-codes.ts:120-145` (`wholeWordParts`), `src/parse/classify.ts:136-156`, `src/parse/slot-match.ts:92`, `src/parse/enforce-structure.ts:459`, `src/grammar/forms/linker-english.ts`, `src/forms/series-trade.test.ts`, `src/forms/test-trades.ts`, and `dropStart` in the open files below. Sized about 59k by `outline --cluster`.
2. C6 (D10, D11, D12): `docs/meta/grammar-tables.md` (`dropStart` in `#inventories`), the full drill, `engine-diff`, the landing.

## Open files

- `src/grammar/types.ts`: `dropStart` in `FormMember` and its comment (`:1359-1362`; C5).
- `src/forms/tables.ts`: `dropStart` in the header (`:5`), `:120`, `partsOfMember` (`:170`) and `memberForm` (`:184-186`; C5).
- `src/forms/inventory.ts`: `dropStart` in `spellingRoot` (its `start`) and the doc comments (`:184-204`; C5).
- `src/forms/map.ts`: `dropStart` in the header (`:9`) and `checkedMember` (`:56-66`; C5).
- `src/forms/fragments.ts`: `dropStart` (`:27`, `:106`, `:115`; C5).
- `src/forms/tables.test.ts`: the two `dropStart` asserts (`:21`, `:47`), and the `parser.LINKER_ENGLISH` line of the parts test (C5).
- `src/forms/drill-sets.ts`: `cutStartMembers` (`:250-274`; C5). `slotOwnedElsewhere` stays: `parser.SPAN_VOWELS` still needs it.
- `docs/meta/grammar-tables.md`: `dropStart` in the *Form tables* item (C5 or C6).

## Facts

- **The notation.** `parts` holds a sequence tag's parts: `"SET.JOB"`, or letters in single quotes (`"'elaze'"`), read by `partOf` (`src/forms/form-tag.ts`). A part may be a member of the same set.
- **The lookups.** `partsOfMember(set, job)` (`src/forms/tables.ts`) gives a member's parts in order, `{ set, job }` or `{ literal }`, or undefined. `memberPart(set, job, partSet)` (`src/forms/set-jobs.ts`) gives the one part of `partSet`, typed, or undefined, and throws on two.
- **The check.** `wholeErrors` (`scripts/lib/whole-members.ts`), run by `npm run grammar-sets`, reads each form table's source for its `// whole: <reason>` marks. It fails a needless mark too. A linker spelled `parts: ["'aho'", …]` passes it, since a literal part is not checked.
- **A hook's parts.** `hookParts(members)` gives `{ column, ending }`, the column a `form.vowelSeries` job. A form table's hook reads them by `memberPart`, a closed hook by `hookSpellingParts` on its spelling in the default inventory, both once per process. `columnHookText(column)` is the column's **-l** hook as text, and `spanJobOfColumn(column)` a range hook's job.
- **What a trade moves.** `movedFormInventory` spells a member again from its parts; `partMoves` and `withPartMoves` (`src/forms/drill-sets.ts`) and `closedHookMoves` (`src/forms/drill.ts`) carry it to the respeller and to the closed hooks. A table stated by parts needs no rule of its own.
- **C5, the parts table.** `PARTS` in `src/forms/series-parts.ts` lists `series` (a `SERIES` job) and `ending` by hand for six sets: `parser.TIME_JOINS`, `closed.turn`, `closed.stance`, `closed.polar`, `overlay.listVerb`, `overlay.joinRelation`. A time join's parts can come from `memberPart("parser.TIME_JOINS", job, "form.vowelSeries")`, whose join series is the `parser.JOIN_SERIES_CONSTRUCTIONS` job made of the same vowel. An act, stance or polar word is its role letter `y`, a series and an ending; an overlay's sense form is a series and an ending alone. `hookSpellingParts` shows the pattern: a map from each spelling an inventory can build to its jobs.
- **C5, the readers.** `partsOf` and `isPartsSet` in `src/parse/classify.ts:145`, `jobOfParts` in `src/parse/slot-match.ts:92` and `src/parse/enforce-structure.ts:459`, `wholeWordParts` in `src/forms/word-reads.ts:60` and `:66`; `jobsBySeries` (`src/parse/construction-trace.ts:145`) is not part of it.
- **C5, the committed trades.** `src/forms/series-trade.test.ts` trades the parts of three pairs of `parser.JOIN_SERIES` and of *never* and *always*, and expects the act, stance, polar, overlay and time words to read as before while the data files keep their spelling. Once their parts come from the parse, a time join's series follows its vowel, so *never* and *always* traded would read as each other's series, and the closed words hold only if the test respells them too, as `retie-docs -- --forms` would; `commitPartTrade` (`src/forms/test-trades.ts`) is the place. C4 met the same case with whole hooks and settled it (see **Decisions settled**).
- **C5, the linkers.** `rootEnding` sets hold their ending as the tree spells it (`heldSpelling`, `src/forms/inventory.ts`), so `rootEndingJob` finds a linker by the tree's ending letter. Parts that name an ending would move `parser.LINKER_ENGLISH` under an ending trade and miss there, unless that lookup changes too. The choice open to C5's owner is parts written in the table (`"'aho'"` and the ending) or `same` with the role letter left off by the parse; the first writes each root a second time beside `data/closed-words.csv`.
- **What stays for the next story.** `recomposedPlaced` still moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins' parts do not name. `composedMembers` still holds the composed endings out of the cycle.
- **The drill baseline** needs no edit when only a set's text count grew: `--compare` passes and says so.
- Root-cause ideas: `drill-trade-moves-one-word.md` (six cases) and `drill-texts-left-out.md`; phase 3 added a case to neither.
- Approach check: preflight: kept, the clusters are one general change (a member made of parts) and its readers, not cases of one recipe.
- Approach check: `drill-trade-moves-one-word.md`: kept, C8's tables followed their parts with no new rule, and `forms-drill-moves-by-parts` takes the drill's rules.
- Approach check: `drill-texts-left-out.md`: kept, no cluster left adds a test that leaves a text out.

## Decisions settled

- **A series member names its vowel as a one-part member** (`parts: ["form.vowelSeries.open"]`), not by `same`. Autonomous (code shape), high. `same` shares the code of the member it names, so `parser.JOIN_SERIES` would lose its codes and its own trade in the drill; the story gives a member made of parts its own code.
- **The six vowel pairs of `form.vowelSeries` stay whole**, marked `// whole:`. Autonomous (code shape), high. A trade cycles the ten vowels, and a pair rebuilt from traded single vowels would be a pair the language does not have (`eu`).
- **All 37 extra-noun hooks and the five range hooks are stated by parts**, none by `same` of a closed hook. Autonomous (code shape), high. The reproduction asks for `in=an`, which a `same` of `closed.discourseHook.add` cannot give. Two range hooks (`throughThere`, `withIt`) keep their `same` of the extra-noun hook, whose parts the lookups read through it.
- **The drill leaves out a hook prefix on a hook compound whose hook the trade gives another count of vowels** (`brokenPrefixStem`). Autonomous (a check's scope), high. The tree has no such word either (`guoxowuroluel` does not parse), and reading one would be a grammar change, which the story rules out. Two of 2,330 texts are left out.
- **The check leaves out `form.letter`**. Autonomous (code shape), high. Every spelling is a join of letters.
- **The `r` of the number markers and the `th` of `-rth` are named as `form.letter` members.** Autonomous (code shape), high. The alphabet owns those letters, and no trade moves it.
- **A hook's column follows its parts, so a hook given another hook's parts takes its column.** Autonomous (code shape), high. The story has the column come from the member's parts, and `forms-drill-moves-by-parts` rules that a member made of parts is never itself in a cycle. `src/forms/closed-trade.test.ts` trades no hook any more, and its hook cases stand in `src/forms/vowel-trade.test.ts` under a trade of the vowels, their expected readings taken from the untraded tree. The drill still trades whole hooks, each kept in its old column, until that story lands.
- **A time join names the vowel series, not the join series.** Autonomous (code shape), high. The story names `form.vowelSeries` for it.
- **The 42 literals that stay whole carry one reason per kind**: a digit's, a letter's or a number word's own syllable, a vowel pair a trade moves as one, a glyph of the shorthand no trade moves. Autonomous (code shape), high.

## Decisions for the user

none
