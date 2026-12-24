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
    "engine"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-24 refill (scout S2's `round-trip-keep-turn-parses`, with `grammar-check-witness-parses`, left out for rank on 2026-12-23): two jobs of the build parse the same texts again and again, though the process has a table of parses, `corpusParse` (`src/parse/corpus-parse.ts`), filled as texts are read. Both use it. No output changes.

## The change

**1. The turns the round trip reads.** A variant is parsed first by `readTurnParsed` (`src/round-trip/corpus.ts:62`) or by its log (`oneTurnParse`, line 89), through `plainParse`, which keeps nothing for a text outside the doc corpus. `lineParse` (`src/interpret/reply.ts:75`) and `canonicalText` (`src/interpret/equal.ts:76`) then parse the same text. Both look in the table first, so it only has to be filled.

- In `src/parse/corpus-parse.ts`, add `keptPlainParse(text, tables)`: `corpusParse(text, tables)` without its `constructions`. Leave `plainParse` and `heldCorpusParse` as they are: other callers rely on them to add nothing.
- In `src/round-trip/corpus.ts`, call it in place of `plainParse` at lines 62 and 89.
- Widen the header comment of `corpus-parse.ts` and the comments of the two functions: the table also holds the turns the round trip reads, and a reader of a kept parse must not change it.
- **Memory.** The table lives as long as its tables do, and `readTurn` also serves the drill (`src/forms/drill.ts:112`), the `prefer` witnesses and many realizer tests. So run `npm test -- --memory` and then `npm run test-times -- --memory` before and after, which prints each shared shard's heap and its peak (a shard is capped at 2 GB). If the largest peak rises by more than 10%, keep the parses for the variants run alone, through an option that `readTurnParsed` and `oneTurnParse` take and that run passes; if that does not fit in the files below, leave part 1 out, land part 2, and say so in the merge commit.

**2. The witnesses the grammar rows check.** `src/grammar/check.ts` parses through `parseWithTables` in `acceptedWith` (line 838) and `parseOutcome` (line 896), so a witness is parsed again for each check that reads it.

- Import `corpusParse` and `plainParse` in place of `parseWithTables`. In `parseOutcome`, call `corpusParse(text, tables)` when `constructions` is true, else `plainParse(text, tables)`. In `acceptedWith`, call `plainParse(text, tables)`; its own memo stays. A kept rejection is thrown again, so both `catch` paths work as they do now.
- Name the grammar rows' witnesses in the header comment of `corpus-parse.ts`.

**Files:** `src/parse/corpus-parse.ts` (with a case for `keptPlainParse` in `src/parse/corpus-parse.test.ts`), `src/round-trip/corpus.ts`, `src/grammar/check.ts`. The story `page-lint-one-parse` adds a line to the same header comment; the one built second rebases.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23-2/S2.md`, `## round-trip-keep-turn-parses` and `## grammar-check-witness-parses`. All figures are user CPU, with equal output in every pair. The gain comes only when the job cache and the trip cache do not answer, that is after a change to the engine, a row or the lexicon.

- **Part 1:** `scripts/round-trip.ts --variants --check --no-cache` makes 67,105 parses, 33,322 of them of a text already parsed (7.7 of 19.9 s of parse time). Whole runs: 48.7, 48.7, 48.3, 49.2 s before, 43.8, 44.2, 45.0, 43.8 s after, about 9%. Its peak memory was 2,034 MB before and 2,012 MB after. The test shards' was not measured.
- **Part 2:** `scripts/grammar-rows.ts --rulings --check --render --prose` makes 8,536 parses, 3,673 of a text already parsed. Whole runs: 9.7, 9.9, 9.7, 9.8 s before, 8.9, 8.9, 8.8, 8.8 s after.

## Definition of Done

- The output and exit code of `npm run round-trip -- --variants --check --no-cache` and `npm run round-trip -- --variants --no-cache` are the same before and after, apart from the run's seconds.
- The stdout, stderr and exit code of `npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose`, and its `tmp/logs/grammar-rows-prose.txt`, are byte-identical before and after.
- The largest shard peak that `npm run test-times -- --memory` prints after `npm test -- --memory`, before and after the change, and the user CPU of both commands, three runs each, are named in the merge commit.
- `npm run engine-diff -- --diff` reports no difference.
- `npm run round-trip -- --check` reports no change.
- `npm test -- src/parse/corpus-parse.test.ts src/grammar/check.test.ts src/round-trip/round-trip.test.ts src/round-trip/variants.test.ts src/interpret/equal.test.ts` passes, then `npm test`.
- `npm run verify` passes.
