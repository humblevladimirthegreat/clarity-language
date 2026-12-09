# Removed from `auditor.md`

| Old line | Text | Carrier |
|----------|------|---------|
| `auditor.md:26` | (a `refactor` under `src/` must run `engine-diff --diff`, `round-trip -- --check` and `npm test`) | `docs/meta/procedures/standing-epics.md#kinds`, line 60 (moved) |
| `auditor.md:27` | no output, none of the runner's machinery, no spending, nothing in `data/` | `docs/meta/procedures/standing-epics.md#kinds`, line 58 |
| `auditor.md:49` | Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename | rules file `no-backlog-links` |
| `auditor.md:50` | Before reading a long file, list its headings with `npm run -s outline` | rules file `outline-long-files` |
| `auditor.md:50` | Run each long command (`npm test`, `npm run engine-diff`) in its own Bash call | rules file `long-cmd-foreground` |
| `auditor.md:51` | If a Bash call fails because the auto-mode classifier gave no verdict, retry it | rules file `classifier-retry` (the stop with undecided stories stays under *Stop and report*) |
