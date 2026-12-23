---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-opaque-codes"
  ],
  "related": [
    "forms-drill-at-boundary"
  ],
  "effort": "xhigh",
  "size": 5,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22 from an audit of the epic's code, which asked whether everything it built generalizes. Most of the special cases it found have one cause: a form table cannot say that a member is made of other sets' parts. This story builds toward `forms-from-rows.md#inventories` (*a set whose members share a part with another set states the part, so the spelling is still written once*) and `forms-from-rows.md#drill`.

## Problem

**A member made of parts is spelled whole.** A form table member is a literal (`form`) or another member whole (`same`, with `drop` and `dropStart` to cut letters). Nothing joins two parts. So where the grammar builds a form from parts, the table writes out the letters, and the parts are stated again somewhere else:

- **The hook grid three times.** A hook is its column's vowels and an ending (hooks.md#extra-noun). `parser.HOOK_EXTRA_NOUN` spells its named cells and the cells from `toward` to `against` as literals (`an`, `oel`, `uom`), and `parser.RANGE_MEMBER_CONSTRUCTIONS` spells three more (`oer`, `uar`, `uor`). `HOOK_PARTS` in `src/parse/hook-members.ts` lists the column and ending of every member of four hook sets by hand, *as the tree spelled them when the hook sets were first read by job*. `hookVowelsText` and `hookColumnOfText` rebuild a column's vowels by slicing and joining text.
- **One vowel series, written in several tables.** The ten hook columns are the ten members of `form.vowelSeries`, which the word grammar names for a hook's vowels (its comment, `src/grammar/forms/vowel-series.ts`). Yet `HookColumn` is a hand-written type. `STACKED_COLUMNS` (the two-vowel columns) and `SPAN_COLUMNS` are hand-written too. `parser.JOIN_SERIES` and `parser.SPAN_VOWELS` spell the same vowels again as literals, as do `form.numberMarker` (`r` and a series: `ra`, `ruo`) and `parser.TIME_JOINS` (a series and an ending: `al`, `ual`). The comment on `parser.TIME_JOINS` says it spells its members out because `same` can only name a whole member.
- **Endings, seams and linkers.** `parser.WORD_ENDING_CONSTRUCTIONS` spells `ln`, `rl`, `rm`, `rn` and `rth` whole. `form.wordMark` spells `mx`. `parser.LINKER_ENGLISH` repeats `dropStart: "form.roleLetter.joiner"` on all nine members.
- **The drill makes up for it, one rule a case.** In `src/forms/drill-sets.ts`: `composedMembers` finds composed endings by `member.startsWith(other)` and holds them back; `cutStartMembers` holds back what `dropStart` cuts; `closedWordMoves` moves closed words by `word.startsWith(letter)`. In `src/forms/drill.ts`: `hookWordMoves`, `recomposedPlaced` and `contentWordSet`. The idea `drill-trade-moves-one-word.md` counts five of these rules and proposes merging them inside the drill. The cause is upstream of the drill.
- **The word grammar reads letters.** The `HookedJoinHook` block of `src/parse/word-blocks.ts` picks the hooks by `/[lmr]$/` and drops an `l` by `endsWith("l")`, on the letters and not on the ending's job.

**What it costs.** A trade of a part's set leaves every member built from it as it was. Under a trade of endings, the endings move and no hook or time join does. The traded language then spells one ending two ways, and the drill and the boundary test of `forms-opaque-codes` both still pass, since every member reads to its code and every code spells back. A candidate of the epic `design-search.md` that moves an ending is judged on that mixed language.

**Reproduction:** in `src/grammar/forms/word-ending-constructions.ts`, trade the forms of `concrete` and `named` (`l` ↔ `n`, the trade `forms-fixed-codes` made buildable), then read `membersByJob(defaultFormInventory(), …)` under `npx --no-install tsx`. The endings give `concrete=n named=l`. `parser.HOOK_EXTRA_NOUN` still gives `in=al inNamed=an toward=oel towardNamed=oen`, and `parser.TIME_JOINS` gives `never=al always=ual`.

**28 of the 50 form tables spell nothing.** Each member names another set's member through `same`. They come in two kinds, and `same` does not tell them apart:

- **Subsets**, where the job stays the same: `parser.BAR_SERIES`, `BINDER_SERIES`, `KIND_SERIES`, `RANK_SERIES`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `STACKED_R_EXEMPT_VOWELS`, `ENDINGS`, `RESPECTIVELY_ENDINGS`, `JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`, `DIRECTIVE_ACTS`, `CLEARING_LINKERS`, the three `*_CHANNELS`, `HOOK_FORM_CONSTRUCTIONS`, `EXTRA_NOUN_HOOKS`, `POINT_BACK_HOOKS` and `TIME_HOOKS`. These are lists of jobs, which rows and readers test against. Each still gets codes, a drill entry and often a second spelling of each job (`rankMore` for `rank/more`). Several are filters on one part once the hooks are made of parts. `POINT_BACK_HOOKS` is the extra-noun hooks on the resume ending, `EXTRA_NOUN_HOOKS` those on the concrete and abstract endings, and `HOOK_FORM_CONSTRUCTIONS` all but those on the named ending. The three channel sets are one grid of channel by strength over `overlay.evidential`.
- **Shared spellings with a reading of their own**, where the job differs: `parser.STAND_IN_CONSTRUCTIONS` (`that` is the join series' `and`), `JOIN_JOB_STANDALONE` and `HOOK_IN_CLAUSE`. These are real members.

**Smaller cases.**

- `parser.JOIN_SERIES_CONSTRUCTIONS` copies `parser.JOIN_SERIES` member for member, only to give camelCase jobs. `parser.JOIN_SERIES` breaks the epic's camelCase rule for jobs (`rank/more`, `in-order`, `and/or`), and `SERIES_SET` in `src/parse/series-jobs.ts` names the copy.
- `parser.SPAN_ENDPOINT_KIND` spells the glyphs of `form.writtenMarker` (`+`, `#-`, `_-`) a second time, and doubles each job as `…Spoken`. That is why `writtenMembers` in `src/forms/drill-sets.ts` tells a written member by its having no letter. Decision 5 of `forms-from-rows.md#open-decisions` makes the spoken-written twin a member value.

## The change

1. **A member made of parts.** A form table member may be `{ job, parts: [...] }`. Each part is a member's `SET.JOB`, or letters no member owns written as a literal part, in the order the word spells them. This is the notation of the sequence tag (decision 6 of `forms-from-rows.md#open-decisions`), so a fragment tag and a table name parts alike. `src/forms/tables.ts` spells such a member by joining its parts under the inventory. `npm run grammar-sets` writes it, and a lookup gives a member's parts by job. A member made of parts has its own code, as any member does.
2. **Closed words keep their spelling.** `data/closed-words.csv` and `data/lexicon-overlays.csv` stay the source for their forms (`forms-from-rows.md#non-goals`). A closed word's parts are its parse under the inventory, which the word grammar already gives (a hook's vowels and ending, a word's role letter). A table that names a closed word (`same`) reads the word's parts from the parse, never from its letters.
3. **The vowel series is one source.** `parser.JOIN_SERIES`, `parser.SPAN_VOWELS`, the hook columns and the vowels of `form.numberMarker` and `parser.TIME_JOINS` name `form.vowelSeries` members. `form.vowelSeries` holds codes, has a row in the code table and is traded by the drill. This takes in the follow-up of 2026-12-22 from phase 3 of `forms-opaque-codes` (the word tree's seam vowels, `stanceVowel`, `reachVowel`, `locus`, `pointerVowel`, a tag's `vowels`, a say word's `reach` and `answer`, read by job). Once the series trades, those vowels move with it, and each reader of them must take the job.
4. **Readers by parts.** A hook's column is a `form.vowelSeries` job. Its column and ending come from the member's parts. Which columns are stacked is the vowel-series members of two vowels. The range hooks' columns are `parser.SPAN_VOWELS`' members. The word grammar's hook block picks hooks by ending job.
5. **One drill rule.** A trade of a set moves every member made of its parts, in every set, and every closed word whose parse holds a traded part. The trade still cycles only members that differ in the one job (`forms-from-rows.md#drill`). A member made of parts follows its parts and is never itself in a cycle.
6. **Subsets are lists of jobs.** A table that spells nothing and keeps its base set's jobs becomes `{ name, of: SET, jobs: [...] }`, or a filter on a part (`{ name, of: SET, where: { ending: "resume" } }`). It holds no codes of its own, has no drill entry, and its readers test the base set's job. `same` is kept only for a member whose job differs from the one it names.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** a member left spelled whole, or a reader that still takes a part from letters, passes every check under the default inventory. It shows only under the trade of the part's set, which only the full drill makes.

**Why size 5:** a map phase across the form tables, the four engines' readers and the drill; the member kind with the tables rewritten as parts; the vowel series as a traded set, with the seam readers by job; the readers and the drill's one rule; the subsets, the docs and the full drill.

## Definition of Done

- A form table member may be made of parts (`{ job, parts }`), each part a member's `SET.JOB` or a literal part in the notation of decision 6 of `forms-from-rows.md#open-decisions`. `src/forms/tables.ts` spells it under any inventory, `npm run grammar-sets` writes it, and a lookup gives a member's parts by job.
- Every form table member whose spelling is another set's members joined is stated by its parts, and a check `npm run grammar-sets` runs fails a literal member that equals a join of two or more members of other sets, unless its line carries a `// whole: <reason>` mark. The members named under **Problem** are among those stated by parts.
- `parser.JOIN_SERIES`, `parser.SPAN_VOWELS` and the hook columns name `form.vowelSeries` members, and `form.vowelSeries` has a code table row and is traded by the drill.
- The word tree's seam vowels (`stanceVowel`, `reachVowel`, `locus`, `pointerVowel`, a tag's `vowels`, a say word's `reach` and `answer`) are read by their `form.vowelSeries` job, the rows and construction ids that name them included, and the follow-up of 2026-12-22 that asks for this is deleted from `docs/backlog/follow-ups.md`.
- A closed word's parts are read from its parse under the inventory, and no code reads them from its letters.
- `HOOK_PARTS`, the hand-written `HookColumn` type, `STACKED_COLUMNS` and `SPAN_COLUMNS` in `src/parse/hook-members.ts` are gone, each replaced by a lookup of the members' parts, and `hookVowelsText` and `hookColumnOfText` slice and join no text.
- The `HookedJoinHook` block of `src/parse/word-blocks.ts` chooses hooks and writes them by ending job, with no letter test.
- The drill moves every member made of a traded set's parts, and every closed word whose parse holds one, by one rule. `composedMembers`, `cutStartMembers`, `closedWordMoves`, `hookWordMoves`, `recomposedPlaced` and `contentWordSet` are gone, as is `dropStart`, and the idea `drill-trade-moves-one-word.md` is deleted.
- The reproduction under **Problem** gives `in=an` and `never=an` with the trade made, and a test in `npm test` holds this for a trade of the endings and a trade of the vowel series.
- Each form table that spells nothing and keeps its base set's jobs is a list of the base set's jobs or a filter on a part, with no codes and no drill entry of its own. `same` remains only on members whose job differs from the member they name, and `npm run grammar-sets` fails a `same` member whose job equals its target's.
- `parser.JOIN_SERIES`' jobs are camelCase, `parser.JOIN_SERIES_CONSTRUCTIONS` is gone, and `npm run grammar-sets` fails a job that is not camelCase.
- `parser.SPAN_ENDPOINT_KIND` names `form.writtenMarker` and `form.numberMarker` members by job, spells no glyph of its own, and has no `…Spoken` job. The drill's `writtenMembers` holds members back by the `written` flag of the table that spells them, with no letter test.
- `docs/meta/grammar-tables.md` states the member made of parts, the list of jobs and the filter, and what the drill moves along with a traded set. The limit of the boundary test named by `forms-opaque-codes` is removed from the code table.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only by the sets this story removes or adds, each named in the commit.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
