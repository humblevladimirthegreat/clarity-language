---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-opaque-codes",
    "forms-vowel-series-codes"
  ],
  "related": [
    "forms-drill-at-boundary",
    "forms-drill-moves-by-parts"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22 from an audit of the epic's code, which asked whether everything it built generalizes, and split the same day. Most of the special cases the audit found have one cause: a form table cannot say that a member is made of other sets' parts. This story adds that member kind, states every such member with it, and has the readers that rebuild parts by hand read them from the members. The drill's move rules and the tables that spell nothing go in `forms-drill-moves-by-parts`, which waits on this story. It builds toward `forms-from-rows.md#inventories` (*a set whose members share a part with another set states the part, so the spelling is still written once*) and `forms-from-rows.md#drill`.

## Problem

**A member made of parts is spelled whole.** A form table member is a literal (`form`) or another member whole (`same`, with `drop` and `dropStart` to cut letters). Nothing joins two parts. So where the grammar builds a form from parts, the table writes out the letters:

- **Hooks.** A hook is its column's vowels and an ending (hooks.md#extra-noun). `parser.HOOK_EXTRA_NOUN` spells its named cells and the cells from `toward` to `against` as literals (`an`, `oel`, `uom`), and `parser.RANGE_MEMBER_CONSTRUCTIONS` spells three more (`oer`, `uar`, `uor`).
- **The vowel series, written again.** `parser.JOIN_SERIES` and `parser.SPAN_VOWELS` spell the vowels of `form.vowelSeries` as literals, as do `form.numberMarker` (`r` and a series: `ra`, `ruo`) and `parser.TIME_JOINS` (a series and an ending: `al`, `ual`). The comment on `parser.TIME_JOINS` says it spells its members out because `same` can only name a whole member.
- **The hook grid, stated again in code.** `HOOK_PARTS` in `src/parse/hook-members.ts` lists the column and ending of every member of four hook sets by hand, *as the tree spelled them when the hook sets were first read by job*. The ten columns are the ten members of `form.vowelSeries`, yet `HookColumn` is a hand-written type, and so are `STACKED_COLUMNS` (the two-vowel columns) and `SPAN_COLUMNS`. `hookVowelsText` and `hookColumnOfText` rebuild a column's vowels by slicing and joining text. The `HookedJoinHook` block of `src/parse/word-blocks.ts` picks the hooks by `/[lmr]$/` and drops an `l` by `endsWith("l")`, on the letters and not on the ending's job.
- **Endings, seams and linkers.** `parser.WORD_ENDING_CONSTRUCTIONS` spells `ln`, `rl`, `rm`, `rn` and `rth` whole, and `form.wordMark` spells `mx`. `parser.LINKER_ENGLISH` repeats `dropStart: "form.roleLetter.joiner"` on all nine members.

**What it costs.** A trade of a part's set leaves every member built from it as it was. Under a trade of endings, the endings move and no hook or time join does. The traded language then spells one ending two ways, and the drill and the boundary test of `forms-opaque-codes` both still pass, since every member reads to its code and every code spells back. A candidate of the epic `design-search.md` that moves an ending is judged on that mixed language.

**Reproduction:** in `src/grammar/forms/word-ending-constructions.ts`, trade the forms of `concrete` and `named` (`l` ↔ `n`), then read `membersByJob(defaultFormInventory(), …)` under `npx --no-install tsx`. The endings give `concrete=n named=l`. `parser.HOOK_EXTRA_NOUN` still gives `in=al inNamed=an toward=oel towardNamed=oen`, and `parser.TIME_JOINS` gives `never=al always=ual`.

## The change

1. **A member made of parts.** A form table member may be `{ job, parts: [...] }`. Each part is a member's `SET.JOB`, or letters no member owns written as a literal part, in the order the word spells them. This is the notation of the sequence tag (decision 6 of `forms-from-rows.md#open-decisions`), so a fragment tag and a table name parts alike. `src/forms/tables.ts` spells such a member by joining its parts under the inventory, `npm run grammar-sets` writes it, and a lookup gives a member's parts by job. A member made of parts has its own code, as any member does.
2. **The vowel series is the one source of its vowels.** `parser.JOIN_SERIES`, `parser.SPAN_VOWELS` and the vowels of the hooks, of `form.numberMarker` and of `parser.TIME_JOINS` name `form.vowelSeries` members, which `forms-vowel-series-codes` makes a set with codes that the drill trades.
3. **Closed words keep their spelling.** `data/closed-words.csv` and `data/lexicon-overlays.csv` stay the source for their forms (`forms-from-rows.md#non-goals`). A closed word's parts are its parse under the inventory, which the word grammar already gives (a hook's vowels and ending, a word's role letter). A table that names a closed word (`same`) reads the word's parts from the parse, never from its letters.

4. **Readers by parts.** A hook's column is a `form.vowelSeries` job. Its column and ending come from the member's parts. Which columns are stacked is the vowel-series members of two vowels. The range hooks' columns are `parser.SPAN_VOWELS`' members. The word grammar's hook block picks hooks by ending job.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** a member left spelled whole, or a reader that still takes a part from letters, passes every check under the default inventory. It shows only under a trade of its part's set, which only the full drill makes.

## Definition of Done

- A form table member may be made of parts (`{ job, parts }`), each part a member's `SET.JOB` or a literal part in the notation of decision 6 of `forms-from-rows.md#open-decisions`. `src/forms/tables.ts` spells it under any inventory, `npm run grammar-sets` writes it, and a lookup gives a member's parts by job.
- Every form table member whose spelling is another set's members joined is stated by its parts, the members named under **Problem** among them.
- A check that `npm run grammar-sets` runs fails a literal member that equals a join of two or more members of other sets, unless its line carries a `// whole: <reason>` mark.
- `parser.JOIN_SERIES` and `parser.SPAN_VOWELS` name `form.vowelSeries` members, and spell no vowel of their own.
- A closed word's parts are read from its parse under the inventory, and no code reads them from its letters.
- `dropStart` is gone: `parser.LINKER_ENGLISH` names the parts of each linker after its role letter.
- `HOOK_PARTS`, the hand-written `HookColumn` type, `STACKED_COLUMNS` and `SPAN_COLUMNS` in `src/parse/hook-members.ts` are gone, each replaced by a lookup of the members' parts, and `hookVowelsText` and `hookColumnOfText` slice and join no text.
- The `HookedJoinHook` block of `src/parse/word-blocks.ts` chooses hooks and writes them by ending job, with no letter test.
- The reproduction under **Problem** gives `in=an` and `never=an` with the trade made, and a test in `npm test` holds this for a trade of the endings and a trade of the vowel series.
- `docs/meta/grammar-tables.md` states the member made of parts, and the limit of the boundary test that `forms-opaque-codes` wrote into the code table is removed.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only by the sets this story removes or adds, each named in the commit.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
