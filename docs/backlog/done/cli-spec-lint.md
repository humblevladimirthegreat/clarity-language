---
{
  "epic": "cli-spec.md",
  "after": [
    "cli-spec-bundled",
    "cli-spec-run-tools",
    "cli-spec-doc-tools",
    "cli-spec-language-tools"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 5 of `cli-spec.md` (`cli-spec.md#part-5-the-lint-and-the-closing-check`): the meta-docs `flags` rule checks each `--flag` a page names against the script's spec, and the help test covers every script.

**State at the story (2026-12-10):** the `flags` rule (`scripts/lib/meta-docs-commands.ts`, line 261) checks that a `--flag` after a command occurs as text in the script's sources (line 222 builds the texts). `drift-guards.md` adds other rules to `lint:meta-docs`; if it has landed, keep its rules as they are.

## Definition of Done

- The `flags` rule reads each script's spec (subcommand included) and reports a `--flag` a page names after a command that the spec does not have; it no longer reads the script's source text.
- A test shows the rule passing a flag of a subcommand's spec and failing a flag that occurs in the script's source but not in its spec.
- Every `--flag` the meta pages, procedures, `AGENTS.md` and agent files name passes the new rule, with each page fixed rather than allowlisted.
- The help test covers every `package.json` script but the five of the epic's non-goals, and fails on a script that does not read its arguments with `defineCli`.
- No file under `scripts/` or `src/` keeps a hand-written help text, a hand `--help` branch or a direct `parseArgs` call outside the helper; a grep shows it.
- `npm run verify -- --since origin/main` reports no new error.
