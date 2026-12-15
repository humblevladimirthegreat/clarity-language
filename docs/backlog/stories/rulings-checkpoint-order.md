---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Make the reading order the one order a checkpoint recycles by, with each page's `checkpoint.path` written from it. Split from `rulings-pages-and-data`, since its ruling is settled and the owner chooses only how to build it.

## The order a checkpoint recycles by

**Design authority:** *none* for forms and readings. The rule a checkpoint recycles by (`drill-generation.md#recycle`, `learning-levels.md#cross-doc-path`), and the `checkpoint.path` values on each stage page. Related: `docs/grammar/.vitepress/lib/reading-order.json`, `src/lint/allowlist.ts`, and the readers of `checkpoint.path`: `src/core-vocabulary.ts`, `src/page-contracts.ts`, `scripts/allowlist.ts`.

#### Problem

The recycle rule (`drill-generation.md#recycle`) says a checkpoint recycles what pages with a **smaller path number** introduce. The path numbers no longer follow the reading order, which the learning-order lint and the sidebar go by. The reported case: `beginner/relations.md` is `path: 13` and `beginner/very-and-slightly.md` is `path: 15`, though the reading order puts very-and-slightly first. It is not the only one. In Beginner reading order the numbers run: `knowing` 16 before `joins` 10, `spans` 14 and `causation` 15 before `hooks` 12, and `numbers`, `very-and-slightly` and `comparatives` (15) before `relations` (13). About half the Beginner pages share `path: 16`, so they never recycle one another. A drill writer who follows the rule can use a form the page has not taught, or leave out one it has.

#### Ruling

The idea's recommendation (a, medium): the reading order rules, since it is already what the lint, the sidebar and the learner go by, and a second order kept by hand drifts again. Of (a)'s two shapes, `path` is written from the reading order, not removed: removing the field would change what `src/core-vocabulary.ts`, `src/page-contracts.ts` and `scripts/allowlist.ts` read, a format change the audited-runs blocking list keeps for the user. The options not taken: (b) renumber every page's `path` by hand and lint the drift; (c) keep coarse numbers as levels, renumbered so no page has a smaller number than a page before it.

## Definition of Done

- The ruling above lands as written, and it is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out unless it is autonomous (`idea-rulings.md#how-a-ruling-lands`).
- `drill-generation.md#recycle` says a checkpoint recycles every page before it in the reading order (`reading-order.json`), less same-slot siblings, and `learning-levels.md#cross-doc-path` says the same.
- Each stage page's `checkpoint.path` is written from its reading-order position by a tool's `--write`, and a check the build runs fails when a value drifts from it.
- The readers of `checkpoint.path` read the new values with no change to their format, and any output they generate is regenerated.
- `npm run lint:ageben` runs after the change, and each drill that uses a form a reading-order recycle rules out is fixed.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows no difference, since the story changes no form or reading (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger line, if it has one.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
