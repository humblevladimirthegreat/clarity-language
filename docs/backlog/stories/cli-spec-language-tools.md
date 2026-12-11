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
    "engine",
    "learner",
    "tooling"
  ]
}
---
Part 4 of `cli-spec.md`, the language tools batch (`cli-spec.md#part-4-moving-the-scripts-over`): `grammar-check`, `parse-snapshot`, `free-english-review`, `llm-eval`, `convert-word`, `retie-docs`, `rename-language`, `grammar-map`, `grammar-rows`, `grammar-sets`, `unassigned-rows`, `engine-diff`, `inventory-jobs`, `core-vocabulary`, `regloss-docs`, `metaphor-assign`, `lexicon-review`, `lexicon-search`, `check-compounds`, `compound-fill`, `lint:lexicon`, `unused-roots`, `english-helper-recall`, `english-helper-eval`, `english-helper-wordnet`, `round-trip`, `realize`, `realizer-tables`, `reader-fields`, `spell-docs`, `sweep`, `scope-report`, `context-report`, `class-row`, `solve-rows` and `rejection-of` read their arguments with `defineCli`.

**Item** (taken out of the follow-ups stories on 2026-12-10 to wait for this epic):

- 2026-12-09 (`meta-docs-procedures.md` P3): `english-helper-eval --help` says to run the oracle variants with the same `--n` and `--seed`, while `english-helper-eval.md` says to run them with `--only` on a stored plain run's items; bring them into line.

**State at the story (2026-12-10):** `grammar-rows` has subcommands. `english-helper-eval` and `llm-eval` are paid; proving their help and refusals must not start a paid call. `english-helper-recall` and `engine-diff` are long checks whose `--help` must not start the check.

## Definition of Done

- Each of the 36 scripts reads its arguments with `defineCli`, with no hand help, hand `--help` branch or direct `parseArgs` call left, and its header comment names no flag.
- `grammar-rows` and every other script of the batch with subcommands has one spec per subcommand; `<script> --help` lists them and `<script> <command> --help` prints the command's help.
- `english-helper-eval --help` and `docs/meta/procedures/english-helper-eval.md` say the same about running the oracle variants, and both match what the code does.
- No paid model call is made by this story's proofs.
- The help test of part 2 covers the 36.
- The pages that name these scripts' flags (`lexicon.md`, `retie.md`, `read-ageben.md`, `english-helper.md`, `english-helper-eval.md`, `grammar-tables.md`, `realizer.md`, `solver.md` and any other a grep finds) agree with the new help texts.
- `npm run engine-diff -- --diff` and `npm run round-trip -- --check` give the same result as before on the current tree.
- `npm run verify -- --since origin/main` reports no new error.
