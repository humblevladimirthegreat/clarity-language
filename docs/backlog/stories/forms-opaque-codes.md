---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-spelling-code-types",
    "forms-words-as-parts"
  ],
  "related": [
    "forms-words-spelled-once",
    "forms-drill-at-boundary"
  ],
  "effort": "xhigh",
  "size": 6,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22 as a follow-up to `forms-spelling-code-types`, and split on the same day: `forms-words-as-parts` builds words as sequences of codes first, and `forms-drill-at-boundary` narrows the merge's drill after. `forms-spelling-code-types` makes a spelling and a code two types. This story makes them two kinds of value, so that the engines between the tokenizer and the final spelling cannot read a spelling at all, and a trade of spellings cannot change what they compute. It builds toward `forms-from-rows.md#drill` and `forms-from-rows.md#goals`.

## Problem

**A code is its job's default spelling** (`grammar-tables.md#code-table`). Under the default inventory a code and a spelling are the same string, so every fault that reads one as the other passes `npm test`. Only a trade parts them, and only the full drill trades: `npm run forms -- --drill --compare`, about 8 minutes.

**The types narrow the fault, not its reach.** `Spelling` and `Code` (`src/forms/spelling.ts`) catch a spelling handed to a code lookup, but a code is still a string shaped like a spelling. Engine code can still compare one with a literal shorter than the literal lint checks (`MIN_LENGTH` in `scripts/lint-form-literals.ts`), slice it, or test its letters (`form.startsWith("th")`), and each of those passes every check but the drill. `defaultSpelling` still turns a code into a spelling by its letters.

**Inventories that default.** Nine engine functions take their inventory as a parameter that defaults to `defaultFormInventory()`, so a caller that holds tables and leaves it out reads a traded text by the tree's spellings and still compiles: `segmentUtterance` (`src/parse/tokenize.ts`), `spanFrontAt`, `writingSpanEnd`, `scanWordTokens` and `scanChunks` (`src/parse/span-scan.ts`), `parseWords` (`src/parse/word.ts`), `numberMarkerIdentity` (`src/parse/resolve.ts`), and `bodyMarker` and `bodyMatches` (`src/parse/number-body.ts`). Each reads spellings, so each belongs to the boundary.

**Reproduction:** the fault of `forms-spelling-code-types`, `joinOverlayShape` in `src/parse/classify.ts` as it was before `a9ad7aca8`, rewritten to test the code's letters (`code.startsWith(…)`) in place of a lookup. The types let it compile, and no test of `npm test` trades `overlay.joinRelation`; phase 1's owner confirms in a scratch copy that `npm test` passes and `npm run forms -- --drill overlay.joinRelation` finds it, and records both in the handoff.

## The change

**Spellings only at the edges.**

1. **Codes are opaque.** A code names a set and a job (an id such as `overlay.joinRelation:including`, or an object of the two; the owner chooses and the handoff says why) and equals no spelling of any inventory.
2. **One boundary.** One module or folder holds every function that turns a spelling into a code (the tokenizer's words, the word parser's parts, an overlay row's sense form) or a code into a spelling (the spelling step of `forms-words-as-parts`, the gloss and inspect text, a member the respeller writes). The word grammar, `src/parse/word.peggy` with its generated blocks, belongs to it, since it reads letters. Its paths are one list, which its build check reads and which `forms-drill-at-boundary` reads for the merge.
3. **Only codes inside.** Every module of the parser, the reader, the solver and the realizer outside the boundary takes and returns codes, jobs and trees of codes. None imports the spelling type or reads an inventory's spellings.

**What this does to the drill.** Every engine result but the boundary's final spelling then depends on codes alone, so a trade of spellings changes nothing inside, by construction. A **boundary test** for each set then checks, under the set's traded inventory, that every member reads to its code and every code spells back to its member, word grammar included, cheaply enough for `npm test`. The full drill stays a command; `forms-drill-at-boundary` has the merge run it only when the boundary changes.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** a spelling that survives inside (a letter test on a code, a gloss string read back as a form) passes the boundary test and shows only under a trade the full drill makes, which after `forms-drill-at-boundary` the merge no longer runs for an interior change. So the check that keeps spellings out of the interior must have no hole.

**Why size 4:** a map phase across four engines; the opaque codes and the boundary with its direct callers; the interior's call sites, folder by folder; the boundary test, the docs and the full drill.

## Definition of Done

- A code is a value that names its set and job and equals no member's spelling under the default inventory or any inventory the drill trades, and a test holds that no code of any set equals any member's spelling.
- One boundary, a module or a folder named in `grammar-tables.md#code-table`, holds every function that turns a spelling into a code or a code into a spelling, and the word grammar's generated blocks are read only through it.
- The boundary's paths are one exported list, which the build check of the next item reads.
- No module of `src/parse/`, `src/interpret/`, `src/realize/` or `src/round-trip/` outside the boundary imports the spelling type or reads a member's spelling from an inventory, and a check the build runs fails on one that does.
- No code outside the boundary joins, slices or tests the letters of a code, and `defaultSpelling` is gone or inside the boundary.
- Each boundary function that reads spellings takes its inventory as a required parameter, the nine named under **Inventories that default** included, and each caller that passes the tree's inventory carries a `// default inventory: <reason>` marker.
- The reproduction above, made again in a scratch copy, fails `npm test` (a type error, or a test under the default inventory), not only the drill; the handoff records the failure.
- A boundary test that `npm test` runs within the [test cost budget](../../meta/testing.md) checks, for every set of `src/grammar/sets.generated.ts`, that under the set's traded inventory each member reads to its code and each code spells to its member, word grammar included.
- `grammar-tables.md` (the code table) states the opaque codes, the boundary and its list of paths, and the boundary test.
- `npm run forms -- --drill --compare` passes, with `src/forms/drill-baseline.json` unchanged.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
- The per-set lookups the boundary takes in (`roleCode` / `roleText` / `roleOfText` / `roleOfTextIn` / `roleSpelling`, and the same for endings, series, hooks and extra-noun hooks, in `src/parse/role-jobs.ts`, `ending-jobs.ts`, `series-jobs.ts` and `hook-members.ts`) are one generic family keyed by set and job, the `member*` lookups of `src/parse/set-jobs.ts`, and each set's job constants (`ROLE`, `ENDING`, `SERIES`, the hand-written `RoleJob`) are generated from its form table, so a set's lookups add no names of their own. A caller keeps its typed job; only the per-set wrappers go.
- `grammar-tables.md#code-table` states what the boundary test cannot catch: a member spelled whole that is made of another set's parts (a hook is its column's vowels and an ending, `parser.TIME_JOINS` a series and an ending, `parser.WORD_ENDING_CONSTRUCTIONS`'s `ln`) keeps its letters when the part's set is traded, so every member still reads to its code and every code spells back, while the traded language spells the part two ways. Reproduction: with `concrete` and `named` traded in `src/grammar/forms/word-ending-constructions.ts`, `defaultFormInventory()` gives the endings `concrete=n named=l` and `parser.HOOK_EXTRA_NOUN` still `in=al inNamed=an`. The section names story `forms-composed-members` as the work that closes it, and no sentence of the code table says that a trade changes nothing inside for such a set.
