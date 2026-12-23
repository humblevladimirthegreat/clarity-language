# forms-composed-members: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (a member may be `{ job, parts }`, spelled under any inventory, written by `grammar-sets`, its parts looked up by job): C1, open.
- D2 (every member that is other sets' members joined is stated by its parts): C2, open.
- D3 (`grammar-sets` fails a literal member that is a join, unless marked `// whole: <reason>`): C3, open.
- D4 (`parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members): C2, open.
- D5 (a closed word's parts come from its parse under the inventory): C5, open.
- D6 (`dropStart` is gone, `parser.LINKER_ENGLISH` names each linker's parts after its role letter): C5, open.
- D7 (`HOOK_PARTS`, `HookColumn`, `STACKED_COLUMNS`, `SPAN_COLUMNS` gone; `hookVowelsText` and `hookColumnOfText` cut and join no text): C4, open.
- D8 (the `HookedJoinHook` block picks and writes hooks by ending job): C4, open.
- D9 (the reproduction gives `in=an` and `never=an`, held by a test for a trade of the endings and of the vowel series): C2, open.
- D10 (`docs/meta/grammar-tables.md` states the member made of parts; the boundary test's limit is removed): C6, open.
- D11 (`npm run forms -- --drill --compare` passes, the baseline changed only by sets removed or added): C2 per set, C6 in full, open.
- D12 (`npm run engine-diff -- --diff`: no reading changed): C6, and after C2, C4 and C5, open.

Clusters, in order:

- C1 (D1): landable. `FormMember` gains `parts`; `tables.ts`, `inventory.ts`, `map.ts`, `fragments.ts` and their tests take it.
- C2 (D2, D4, D9, D11): landable. The drill and the retie map move what follows a traded part, then the tables state their members by parts.
- C3 (D3): landable. The check in `grammar-sets` and the `// whole:` marks.
- C4 (D7, D8): landable. The hook grid read from the members' parts, rows' hook `vowels` as `form.vowelSeries` jobs.
- C5 (D5, D6): landable. Closed words' parts by parse, the linkers by parts, `dropStart` gone.
- C6 (D10, D11, D12): landable. The docs, the full drill, the engine diff.

Forecast: 4 phases (C1 and C2; C3 and C4; C5; C6 with the landing), the story's size, so no resize.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1): `src/grammar/types.ts` (`FormMember`), `src/forms/tables.ts`, `src/forms/tables.test.ts`, `src/forms/inventory.ts`, `src/forms/inventory.test.ts`, `src/forms/map.ts` (`checkedMember`), `src/forms/map.test.ts`, `src/forms/fragments.ts` (`:106-120`), `src/forms/form-tag.ts` (the parts notation).
2. C2 (D2, D4, D9, D11): `src/forms/drill-sets.ts`, `src/forms/drill.ts`, `src/forms/drill.test.ts`, `src/forms/respell.ts` (`:121-210`), the tables `hook-extra-noun`, `range-member-constructions`, `join-series`, `span-vowels`, `number-marker`, `time-joins`, `word-mark`, `word-ending-constructions` and `degree-words` under `src/grammar/forms/`, `src/forms/ending-trade.test.ts`, `src/forms/series-trade.test.ts`, `src/forms/vowel-trade.test.ts`, `src/forms/boundary.test.ts`, and what fails in `scripts/lib/design-search/`.
3. C3 (D3): `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`, and the tables whose literals stay whole: `digit`, `letter-name`, `number-word`, `vowel-series` (its six pairs), `written-marker`, `written-exponent`, `span-endpoint-kind`.
4. C4 (D7, D8): `src/forms/hook-members.ts`, `src/forms/word-blocks.ts`, `src/forms/vowel-parts.ts`, the 25 rows with hook `vowels` (`src/grammar/hooks/{core,discourse,in-clause,joined}.ts`, `src/grammar/residue/contrary.ts`), `src/grammar/types.ts:196`, and the readers `src/parse/{morph-gloss-labels,hook-jobs,resolve,gloss-inverse}.ts`, `src/realize/{details,words}.ts`, `src/interpret/{steps,read-context}.ts`.
5. C5 (D5, D6): `src/forms/series-parts.ts` and its test, `src/forms/word-codes.ts`, `src/parse/classify.ts:136-156`, `src/parse/slot-match.ts:92`, `src/parse/enforce-structure.ts:459`, `src/grammar/forms/linker-english.ts`, `src/forms/drill-sets.ts` (`cutStartMembers`), `src/forms/series-trade.test.ts`.
6. C6 (D10, D11, D12): `docs/meta/grammar-tables.md` (`#inventories`, `#code-table`, `#boundary-test`), the full drill, `engine-diff`.

## Open files

none

## Facts

- The hook reader is `src/forms/hook-members.ts` (moved from `src/parse/` since the story was written), and the word blocks are `src/forms/word-blocks.ts`.
- A part is written as a sequence tag's part is (`src/forms/form-tag.ts`): `SET.JOB`, or letters in single quotes (`'elaze'`).
- 98 literal members are joins of other sets' members when `form.letter` is left out (every spelling is a join of letters): the 41 C2 states by parts, and the rest, which C3 marks `// whole:`.
- The hook columns as vowel-series jobs: in=open, at=front, from=close, for=back, on=openFront, toward=backFront, outOf=closeOpen, through=closeFront, using=openBack, against=closeBack.
- `mapInventory` (`src/forms/map.ts`) already merges several sets' moves into one respeller inventory, which is what a trade of a part needs.
- Approach check: preflight: kept, the clusters are one general change (a member made of parts) and its readers, not cases of one recipe.

## Decisions settled

- **A series member names its vowel as a one-part member** (`parts: ["form.vowelSeries.open"]`), not by `same`. Autonomous (code shape), high. `same` shares the code of the member it names, so `parser.JOIN_SERIES` would lose its codes and its own trade in the drill; the story gives a member made of parts its own code.
- **The six vowel pairs of `form.vowelSeries` stay whole**, marked `// whole:`. Autonomous (code shape), high. A trade cycles the ten vowels, and a pair rebuilt from traded single vowels would be a pair the language does not have (`eu`).
- **All 37 extra-noun hooks and the five range hooks are stated by parts**, none by `same` of a closed hook. Autonomous (code shape), high. The reproduction asks for `in=an`, which a `same` of `closed.discourseHook.add` cannot give.
- **The check leaves out `form.letter`**. Autonomous (code shape), high. Every spelling is a join of letters.

## Decisions for the user

none
