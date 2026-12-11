---
{
  "epic": "cli-spec.md",
  "after": [
    "cli-spec-helper"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Part 4 of `cli-spec.md`, the run and build tooling batch (`cli-spec.md#part-4-moving-the-scripts-over`): `backlog`, `run-queue`, `run-story`, `runner-ui`, `conduct`, `optimize`, `optimization-ledger`, `unit-worktree`, `verify`, `token-report`, `usage-window`, `run-stats`, `fold-run-state`, `handoff-check`, `build`, `test`, `release`, `test-times`, `test-doc-reads`, `deps` and `move-decl` read their arguments with `defineCli`. `reload` is set, since the runner's own argument parsing changes.

**Items** (taken out of the follow-ups stories on 2026-12-10 to wait for this epic):

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run optimize -- --help` leaves out four exit-1 cases: the main checkout off `main`, the tips file not on `main`, `git worktree add` refused, and a tips file outside the main checkout.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run run-queue -- --help` names only part of what `--status` prints.

**State at the story (2026-12-10):** `backlog` prints its header comment as help and has subcommands; `optimization-ledger` builds a `HELP` in code and has subcommands; `unit-worktree` also has subcommands. `token-report` is a `.mjs` script that registers `tsx` itself. `build` and `test` are `.mjs` launchers with their own help.

## Definition of Done

- Each of the 21 scripts reads its arguments with `defineCli`, with no hand help, hand `--help` branch or direct `parseArgs` call left, and its header comment names no flag.
- `backlog`, `optimization-ledger` and every other script of the batch with subcommands has one spec per subcommand; `<script> --help` lists them and `<script> <command> --help` prints the command's help.
- `npm run optimize -- --help` lists every exit code with each case, the four exit-1 cases of the item among them.
- `npm run run-queue -- --help` describes everything `--status` prints.
- `token-report --since` and every other date or number flag of the batch refuses a value it cannot read, with exit 2.
- The help test of part 2 covers the 21.
- The pages that name these scripts' flags (`queues.md`, `backlog.md`, `conducting.md`, `optimizations.md`, `releases.md`, `code-layout.md` and any other a grep finds) agree with the new help texts.
- `npm run verify -- --since origin/main` reports no new error.
