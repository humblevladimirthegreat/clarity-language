---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-codes",
    "forms-literal-lint"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null
}
---
The first stage of the word grammar, as designed in `forms-from-rows.md#word-grammar` (decision 1 of `forms-from-rows.md#open-decisions`): the rules of `src/parse/word.peggy` that list spellings are generated from the form tables, and the rules that combine parts stay hand-written.

An inventory rule lists spellings (`Pos`, `Ending`, `JoinSeries`, `StandInCoda`, `Onset`, the digit table in the preamble). Write the generated alternatives longest first, which is the order the hand-written rules keep. `generate:word` and its `onlyIfTouched` entry in `scripts/unit-worktree.ts` already rebuild the parser when the file changes; the block writer is a mode of `npm run grammar-sets`, so add the generated blocks to the rebase rule for generated files in [conducting](../../meta/procedures/conducting.md).

For an inventory other than the default, the word parser is generated in the process from the same template. `peggy` is a development dependency, so this path is for tools and tests and never for a browser entry; the site keeps the generated default parser.

## Definition of Done

- Each rule or preamble table of `word.peggy` that lists spellings sits between markers and is written from the form tables by a mode of `npm run grammar-sets`, whose first commit holds nothing else.
- The build fails a generated block that is stale.
- The build fails a letter literal in `word.peggy` outside a generated block, unless its line carries the `form:` mark with a reason.
- Given an inventory other than the default, the word parser is generated in the process, with no file written, and no browser entry reaches that code.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run forms -- --drill` reports every spelling set as row-driven, and each member it holds back is named with its row.
- `npm test` runs the drill on a sample of sets within the test cost budget, and the full drill stays a command.
- [Grammar tables](../../meta/grammar-tables.md) states which rules of the word grammar are generated and how.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
