---
{
  "epic": "cli-spec.md",
  "after": [
    "cli-spec-helper"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Part 4 of `cli-spec.md`, the doc tools and lints batch (`cli-spec.md#part-4-moving-the-scripts-over`): `lint:ageben`, `lint:forward-links`, `lint:anchors`, `lint:meta-docs`, `lint:source-size`, `lint:unused-results`, `lint:test-hooks`, `lint:prose`, `lint:agent-summaries`, `lint:cheat-sheet-print`, `lint:json-format`, `format-json`, `docs:publish`, `outline`, `procedure`, `page-refs`, `page-lines`, `page-readers`, `peel-band`, `peel-headings`, `move-heading`, `retarget-id`, `plan-units`, `changed-sections`, `wording-only`, `cheat-sheet-blocks` and `agent-rules` read their arguments with `defineCli`.

**Item** (taken out of the follow-ups stories on 2026-12-10 to wait for this epic):

- 2026-12-09 (`meta-docs-procedures.md` P3): `npm run lint:cheat-sheet-print -- --help` says `npx playwright install chromium`, while `cheat-sheets.md` says `--with-deps`; bring them into line.

**State at the story (2026-12-10):** `format-json` and `lint:json-format` are one file (`lint:json-format` adds `--check`) and share one spec. `outline` and `lint:prose` have path fixes in `script-small-fixes.md`; whichever lands second keeps the other's behaviour, and `outline`'s relative paths then come from the spec's `path` marking. `docs:publish` is a `.mjs` script.

## Definition of Done

- Each of the 27 scripts reads its arguments with `defineCli`, with no hand help, hand `--help` branch or direct `parseArgs` call left, and its header comment names no flag.
- Each path argument of the batch is marked `path`, so `cd src/parse && npm run -s outline -- tokens.ts` finds the file, and the same holds for every other script of the batch that takes a page or file.
- `npm run lint:cheat-sheet-print -- --help` and `docs/meta/procedures/cheat-sheets.md` give the same Playwright install command.
- The help test of part 2 covers the 27.
- The pages that name these scripts' flags (`grammar-docs.md`, `meta-docs.md`, `restructure-sittings.md`, `cheat-sheets.md`, `code-layout.md`, `AGENTS.md` and any other a grep finds) agree with the new help texts.
- Each lint gives the same findings and exit code as before on the current tree.
- `npm run verify -- --since origin/main` reports no new error.
