---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-inventories",
    "rulings-realizer-doc-residue",
    "engine-follow-ups-2026-12-16"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Engine code names a closed form by its set and job, and the engines run on an inventory given to them, as designed in `forms-from-rows.md#by-id` and `forms-from-rows.md#injectable`.

The work list is the drill's report from story `forms-drill`: a set fails the drill where some code still reads a spelling. Measured 2026-12-17, 151 string literals in 41 engine files spell a form of the two data files (88 in `src/parse/`, 37 in `src/interpret/`), and the series and letter literals of the form tables are on top of that. Work one engine at a time, the parser first, and rerun the drill for the sets that engine reads after each; the drill, not a grep, says when a set is done.

For the inventory given to the engines, an explicit argument through the tables each engine already takes is the default choice: `createClassifyTables` already works this way. A value swapped in a module-level variable can leak between two runs when the solver's calls interleave, which the test below is there to catch.

It waits on stories `rulings-realizer-doc-residue` and `engine-follow-ups-2026-12-16` because they edit eight of the same engine files (three under `src/realize/`, five under `src/interpret/` and `src/realize/`), and each replaces lines this story also replaces. `rulings-realizer-variants-claims-frames` and `rulings-realizer-labels`, which edit the same files, wait on this one instead.

## Definition of Done

- One module gives the lookups (the form of a set's job, the job of a set's form, a set's members by job), each throwing on a miss, and it uses no Node API.
- No engine file compares a word part with a closed spelling or holds a list of closed spellings: each is a job or a list of jobs.
- The build fails a string literal in engine code that equals a member of a spelling set, outside the inventories, generated files and tests, unless its line carries `// form: <reason>`.
- The lint's shortest checked length is set from a measured count of false matches, and the count and the length are in the handoff.
- The parser, the reader, the solver and the realizer each run on an inventory given to them, and on the default when given none.
- No module computes a value from the default inventory when it is imported.
- A test runs two inventories in one process, one after the other and interleaved, the solver's calls included, and each gives what it gives alone.
- `npm run forms -- --drill` reports every set of the two data files as row-driven.
- [Grammar tables](../../meta/grammar-tables.md) states the by-id rule and the lint, and [what the build checks](../../meta/doc-style.md#what-the-build-checks) names the lint.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
