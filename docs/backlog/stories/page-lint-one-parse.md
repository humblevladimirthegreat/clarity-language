---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-24 refill (scout S2): the build job `lint ageben` parses more than half of its texts a second time, though the process has a table of parses, `corpusParse` (`src/parse/corpus-parse.ts`), filled as texts are read. It uses that table. Its output is unchanged.

## The change

1. `parseSpan` (`src/lint/ageben-docs.ts:139`): when `used` is given, call `corpusParse(text.trim(), tables)`, which parses with constructions, as the call does now; with no `used`, call `parseWithTables` as today. `corpusParse` keeps a rejection and throws it again, so the `catch` stays as it is.
2. `lintWordBankUsage` (`src/lint/word-bank-docs.ts:253`): it calls `collectExamples(filled, tables)` (line 259) on every page, which parses again each span `parseSpan` has parsed. Call `collectPageSpans(filled, tables, CORPUS_PARSER).examples` instead; both names are exported by `src/find/examples.ts`, and `CORPUS_PARSER` reads its parses from the same table.
3. In the same function, the examples are used only inside the loop over `practiceRanges(lines)` (line 261). Compute the ranges once, before the examples, and return `[]` when there is none.
4. Every reader of a text now gets the same parse, so check that nothing in the lint changes a `ParseResult` it reads. Name the page lint in the header comment of `src/parse/corpus-parse.ts`.

**Files:** `src/lint/ageben-docs.ts`, `src/lint/word-bank-docs.ts`, `src/parse/corpus-parse.ts` (its comment only). The story `round-trip-keep-turn-parses` edits that comment too; the one built second rebases. `lint-ageben-seed-lookahead` speeds up the same job in other files. A seeded parser makes a repeat cheaper, so the two gains will not add up in full.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23-2/S2.md`, `## page-lint-one-parse`.

- `scripts/lint-ageben-docs.ts --no-cache` makes 26,159 parses, 14,529 of a text already parsed. 7,137 of the repeats (2.4 s) come from `lintWordBankUsage`, 1,993 (0.6 s) from `parseSpan` meeting a text again.
- User CPU of whole runs with steps 1 and 2: 22.7, 22.1, 22.4, 22.5 s before, 20.2, 19.2, 19.6, 19.4 s after, about 13%. The gain of step 3 alone is within the noise. Peak memory: 1,222 MB before, 1,194 MB after.
- Output was equal in every pair, and so were the 172 pages' entries in `tmp/cache/lint-ageben-pages.json`; only its `codeKey`, a hash of the code, moved.
- The gain comes only when the page cache is empty, that is after a change to code the lint imports or to the lexicon.

## Definition of Done

- The stdout, stderr and exit code of `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` are byte-identical before and after.
- With `tmp/cache/lint-ageben-pages.json` deleted first, a run without `--no-cache` writes the same `pages` before and after.
- The user CPU of the first command, three runs before and three after, is named in the merge commit.
- `npm run engine-diff -- --diff` reports no difference.
- `npm run round-trip -- --check` reports no change.
- `npm test -- src/lint/word-bank-docs.test.ts src/lint/ageben-docs.test.ts src/parse/corpus-parse.test.ts` passes, then `npm test`.
- `npm run verify` passes.
