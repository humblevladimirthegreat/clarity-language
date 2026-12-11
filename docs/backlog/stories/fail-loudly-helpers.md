---
{
  "epic": "fail-loudly.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
The shared helpers that make the loud way the easy way, and the strict CSV reader. Design: `fail-loudly.md#helpers`.

## Definition of Done

- `assertNever` lives in `src/` (moved with `git mv` or `npm run move-decl`, every importer updated) and `invariant(cond, message)` sits beside it.
- `tryParse` and `tryParseWord` in `src/parse/` return `undefined` on a `WordParseError`, `SentenceParseError` (`ConstructionError` included) or `UnknownWordError`, and rethrow anything else; tests show both.
- `rowOf(key)` beside `classOf` in `src/interpret/` and `membersOf(set)` beside `GRAMMAR_SETS` in `src/grammar/` throw a message naming the key or set on a miss; tests show both.
- `parseCsv` (`src/csv.ts`) throws on a row whose field count differs from the header's, naming the file, the line and both counts, and takes a `requireCols` option that throws on an empty required cell; every data row the strict check exposes is fixed in the data, not in the reader. Reproduction: a CSV with a short row loads today with its last columns `""`.
- `readRequired(path)` and `listDirRequired(path)` throw with the path on any error; the JSONL reader tolerates only a cut-off last line and throws, naming file and line, on any other bad line; each has a test.
- `docs/meta/code-layout.md#fail-loudly` names each helper and where it lives, replacing the bare class and path names it gives today.
- `npm run verify -- --changed` passes.
