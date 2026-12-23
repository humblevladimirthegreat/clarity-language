# forms-composed-members: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 4 done.

**Landable cut:** C5: D1, D2, D3, D4, D6, D7, D8, D9 and D10 hold through it.

## Work map

- D1 (a member may be `{ job, parts }`, spelled under any inventory, written by `grammar-sets`, its parts looked up by job): C1, holds.
- D2 (every member that is other sets' members joined is stated by its parts): C2, C7 and C8, holds; the 42 literals left are marked `// whole:`.
- D3 (`grammar-sets` fails a literal member that is a join, unless marked `// whole: <reason>`): C3, holds.
- D4 (`parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members): C8, holds.
- D5 (a closed word's parts come from its parse under the inventory): C5 and C9, open in part. The act, stance and polar words, the list verbs, the join relations, the hooks and every overlay's stem and ending do so; the pronouns do not (C9).
- D6 (`dropStart` is gone, `parser.LINKER_ENGLISH` names each linker's parts after its role letter): C5, holds; the unused `drop` went with it.
- D7 (`HOOK_PARTS`, `HookColumn`, `STACKED_COLUMNS`, `SPAN_COLUMNS` gone; `hookVowelsText` and `hookColumnOfText` cut and join no text): C4, holds.
- D8 (the `HookedJoinHook` block picks and writes hooks by ending job): C7, holds.
- D9 (the reproduction gives `in=an` and `never=an`, held by a test for a trade of the endings and of the vowel series): C7 and C8, holds.
- D10 (`docs/meta/grammar-tables.md` states the member made of parts; the boundary test's limit is removed): C5, holds.
- D11 (`npm run forms -- --drill --compare` passes, the baseline changed only by sets removed or added): C5 drilled 16 sets, all row-driven, with no edit to the baseline; C6 runs it in full, open.
- D12 (`npm run engine-diff -- --diff`: no reading changed): 0 differences after C5; again after C9, open.

Clusters, in order:

- C1 (D1): landable. Done.
- C2 (D2 in part): landable. Done.
- C7 (D2, D8, D9): landable. Done.
- C8 (D2, D4, D9): landable. Done.
- C3 (D3): landable. Done.
- C4 (D7): landable. Done.
- C5 (D5 in part, D6, D10): landable. Done.
- C9 (D5): landable. The pronouns' parts by parse.
- C6 (D11, D12): landable. The full drill, the engine diff, the note to the next story, the landing.

## Done items that hold

- D1: `src/forms/tables.test.ts`, `src/forms/set-jobs.test.ts`, `src/forms/map.test.ts`.
- D2, D3: `scripts/lib/whole-members.test.ts`, and `npm run grammar-sets` passes.
- D4: `src/grammar/forms/join-series.ts` and `src/grammar/forms/span-vowels.ts` hold no `form`; `src/forms/vowel-trade.test.ts` trades them.
- D6: `src/forms/tables.test.ts` (a linker's root and ending), and no `dropStart` is left in `src`, `scripts` or `docs/meta`.
- D7: no such name is left in `src` or `scripts`; `src/forms/vowel-trade.test.ts` reads range, resume, stacked and same-role hooks under the vowel trade.
- D8: `src/forms/word-blocks.test.ts`.
- D9: `src/forms/ending-trade.test.ts` (`never` is `an`) and `src/forms/vowel-trade.test.ts` (`never` is `el`, `in` is `el`).
- D10: `docs/meta/grammar-tables.md#inventories`, `#code-table` and `#boundary-test`.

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
- `src/forms/series-parts.ts`
- `src/forms/word-codes.ts`
- `src/forms/word-reads.ts`
- `src/forms/built.ts`
- `src/forms/code-table.ts`
- `src/forms/tables.ts`
- `src/forms/tables.test.ts`
- `src/forms/inventory.ts`
- `src/forms/map.ts`
- `src/forms/fragments.ts`
- `src/forms/drill-sets.ts`
- `src/forms/series-trade.test.ts`
- `src/forms/test-trades.ts`
- `src/forms/retie-data.test.ts`
- `src/grammar/types.ts`
- `src/grammar/forms/linker-english.ts`
- `scripts/lib/design-search/oracle.ts`

## Clusters left

1. C9 (D5): `src/parse/pronoun-parts.ts`, `src/parse/classify.ts:755-795` (`pronounShape`, `anchorPronounShape`), `src/forms/closed-trade.test.ts`, `src/forms/series-parts.test.ts` (its pronoun test), and for option (c) below the engines' tests of a pronoun's root. The choice is under **Facts**.
2. C6 (D11, D12): the full drill, `engine-diff`, the note to the next story (**Facts**), the landing.

## Open files

- `src/parse/pronoun-parts.ts`: the `PARTS` table by job, and its header, which says the set keeps its spellings when the endings trade (the retie does respell `uwen`; C9).
- `src/forms/closed-trade.test.ts`: its two pronoun cases, by the choice C9 makes.
- `src/forms/series-parts.test.ts`: the test that holds the pronoun table to the parse goes when the table does (C9).
- `docs/meta/grammar-tables.md`: one sentence in `#code-table` says where a pronoun's parts come from (C9).

## Facts

- **The notation.** `parts` holds a sequence tag's parts: `"SET.JOB"`, or letters in single quotes (`"'elaze'"`), read by `partOf` (`src/forms/form-tag.ts`). A part may be a member of the same set.
- **The lookups.** `partsOfMember(set, job)` (`src/forms/tables.ts`) gives a member's parts in order, `{ set, job }` or `{ literal }`, or undefined. `memberPart(set, job, partSet)` (`src/forms/set-jobs.ts`) gives the one part of `partSet`, typed, or undefined, and throws on two.
- **The check.** `wholeErrors` (`scripts/lib/whole-members.ts`), run by `npm run grammar-sets`, reads each form table's source for its `// whole: <reason>` marks. It fails a needless mark too. A linker spelled `parts: ["'aho'", …]` passes it, since a literal part is not checked.
- **A hook's parts.** `hookParts(members)` gives `{ column, ending }`, the column a `form.vowelSeries` job. A form table's hook reads them by `memberPart`, a closed hook by `hookSpellingParts` on its spelling in the default inventory, both once per process. `columnHookText(column)` is the column's **-l** hook as text, and `spanJobOfColumn(column)` a range hook's job.
- **What a trade moves.** `movedFormInventory` spells a member again from its parts; `partMoves` and `withPartMoves` (`src/forms/drill-sets.ts`) and `closedHookMoves` (`src/forms/drill.ts`) carry it to the respeller and to the closed hooks. A table stated by parts needs no rule of its own.
- **A closed word's parts.** `partsOf(set, job)` and `jobOfParts(sets, series, ending)` (`src/forms/series-parts.ts`) read a word made of a series and an ending; `stemParts(form, inventory)` gives any other closed word's `{ stem, ending, plural }`, or undefined on a composed ending or none. Both parse with the default inventory's spellings, so a trade in memory moves a word's spelling and never its parts.
- **C9, the choice.** `pronounParts` lists each pronoun's root (by closed root), ending and plural by hand, by job. Phase 4 tried `stemParts(memberSpelling("closed.pronoun", job, inventory), inventory)` in its place: every test passed but the two pronoun cases of `src/forms/closed-trade.test.ts`, which swap *speaker* and *listener* in the data and expect each to read as its job. The engines tell a pronoun by its root (`CLOSED.microphone`, `CLOSED.headphones`), so by the parse each reads as the other. The cases pass on `main` and guard something that works, so phase 4 put the table back and left the item open. Options: (a) take the parse and drop the two cases, as C5 did for whole act words, so a pronoun given another's spelling is that other pronoun; (c) take the parse, and have the engines ask `word.pronoun` (the job the word already holds) where they test a root, so the cases keep passing; the sites are in `src/interpret/read.ts`, `read-terms.ts`, `read-topic-person.ts`, `src/parse/resolve.ts`, `enforce-word.ts`, `enforce-structure.ts` and the two label tables of `morph-gloss-tables.ts`, and a holder's anchor holds no `pronoun` today. Recommendation, medium confidence: (c) when it sizes under about 60k, else (a). Leaving the table as it is does not meet D5 as written, and changing D5 is the user's.
- **What a member may be.** `form`, `same`, `same` with `part: "rootEnding"` (the root and the ending of the closed word it names), or `parts`. `partAt` and `roleLetterOf` (`src/forms/tables.ts`) read a role letter or an ending off a word, the longest first.
- **For the next story, `forms-drill-moves-by-parts`, to be written into its file before this handoff is deleted.** Its Done list has `cutStartMembers` go and the baseline change only by the sets it removes, and both cannot hold: with the joiner letter no longer held back, `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS` stay row-driven, but each loses its held-back `x` and gains about 30 texts, so their three baseline entries change (measured in phase 4). `recomposedPlaced` also respells the act, stance and polar words now.
- **What stays for the next story.** `recomposedPlaced` still moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins' parts do not name. `composedMembers` still holds the composed endings out of the cycle.
- **The drill baseline** needs no edit when only a set's text count grew: `--compare` passes and says so.
- Root-cause ideas: `drill-trade-moves-one-word.md` (seven cases, C5 added the act words) and `drill-texts-left-out.md` (two cases, C5 removed `madeActHomograph`).
- Approach check: preflight: kept, the clusters are one general change (a member made of parts) and its readers, not cases of one recipe.
- Approach check: `drill-trade-moves-one-word.md`: kept, C8's tables followed their parts with no new rule, and `forms-drill-moves-by-parts` takes the drill's rules.
- Approach check: `drill-trade-moves-one-word.md`, its seventh case: kept, no cluster left adds a case, and `forms-drill-moves-by-parts` makes the general change.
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
- **An act, stance or polar word, a list verb or a join relation given another's spelling has that word's parts.** Autonomous (code shape), high. The story has a closed word's parts come from its parse, as C4 settled for the hooks. It changes what a trade of two whole words in the data files does: *question* spelled `yal` now reads as a statement, where the table by hand kept it a question. `src/forms/closed-trade.test.ts` trades no such word any more, and their cases stand in the series, ending and vowel trades, where they move by their parts. A trade in memory (the drill, a candidate's build) reads as before.
- **An act word follows its parts in the respeller and the drill.** Autonomous (code shape), high. With its parts from the parse, a retie that left `yel` as written would break a committed ending or series trade.
- **A linker is `same` with `part: "rootEnding"`, not its letters as parts.** Autonomous (code shape), high. Parts written out would spell each root a second time beside `data/closed-words.csv`.
- **The joiner letter stays held back in the drill.** Autonomous (a check's scope), high. Trading it changes three baseline entries, which this story's Done list rules out.

## Decisions for the user

none
