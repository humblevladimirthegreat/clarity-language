PARKED
- Incidents: the story's premise misses the CLI lints. Moving `cli` (the `defineCli` call) out of `scripts/backlog.ts` fails `lint:cli-entries` and the `lint meta docs` flag check (16 findings), since both require the package script's entry file to call `defineCli(` itself. Everything else held in a trial move: `--help` `cmp` identical, `check-move` silent, `typecheck`, `lint:load-order`, `npm test -- scripts/backlog.test.ts`. The move was reverted and left uncommitted; its diff and scripts are in the run worktree's `tmp/scratch/` (`backlog-cli-split-move.patch`). `scripts/backlog.test.ts` (1232 lines, no banners) fails D4 whatever the move does, so I settled to add banners (autonomous, in the handoff).
- Checks: verify --changed on the trial move: 16 new `lint meta docs` errors, plus `lint:cli-entries` failing; the committed tree has only the handoff changed.
- Inefficient: none

## Open decisions

1. **Where `backlog`'s spec may live.** Both CLI lints (`lintCliEntries` in `scripts/lib/cli-entry-lint.ts`, `repoSpecs` in `scripts/lib/script-specs.ts`) require the package script's entry file to call `defineCli(` itself, so moving the `cli` spec to `scripts/lib/backlog-cli.ts` fails `lint:cli-entries` and the meta-docs flag check.
   - (a) Teach `lint:cli-entries` and `repoSpecs` to follow an entry's import of a module that calls `defineCli(` (reading that module whole for work, as a bundled `cli-args.ts` is read), and say so in `code-layout.md#script-arguments`; then move as the story says.
   - (b) Keep `cli` (the `defineCli` call, about 445 lines) in `scripts/backlog.ts` and move only the types and the parse; `backlog.ts` stays about 1200 lines, with banners.
   - (c) Turn the story down; add banners to `scripts/backlog.ts` and `scripts/backlog.test.ts` only.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It keeps the check as strict (the spec module must still do no work), matches the existing bundled `cli-args.ts` exception, and lets the story reach the soft target; (b) leaves the file far over 800 lines.
