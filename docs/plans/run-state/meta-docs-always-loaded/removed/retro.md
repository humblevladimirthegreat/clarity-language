# Removed from `retro.md`

Old lines are of `.claude/agents/retro.md` at `18991fb91`. Lines in `optimizations.md` are of the page as this unit leaves it.

| Old line | Text | Carrier |
|----------|------|---------|
| `retro.md:10` | After a runner session's run, the ids are the runner's and one per conductor | `docs/meta/procedures/runs.md#after-each-phase`, line 119 |
| `retro.md:10` | After a run of npm run run-queue they are also the planners' and the run merger's | `docs/meta/procedures/queues.md#retro-and-optimize`, line 104 (*every session the story started*), which also states the cost in dollars, planning first, and that the retro covers planning |
| `retro.md:26` | the runner wrote it with npm run -s token-report -- --story <id> --retro and | `docs/meta/procedures/queues.md#the-retro-pack`, line 121 |
| `retro.md:26` | It gives the story's steps with their dollars and minutes, its phases | `--help of scripts/token-report.mjs` (`--retro`, lines 62-70 of its help) |
| `retro.md:34` | Judge each by them, per unit or per worker, since runs differ in size | `docs/meta/procedures/optimizations.md#watch-verdicts`, line 79 |
| `retro.md:34` | helped, no effect, harm, not exercised, or, for a deferred entry whose trigger | `docs/meta/procedures/optimizations.md#watch-verdicts`, lines 81-87 |
| `retro.md:40` | You start without AGENTS.md; these are the parts of it a retro uses. | deleted: the generated rules block replaces the section's own intro |
| `retro.md:42` | Never link to a file under docs/backlog/ or docs/plans/ | rules file `no-backlog-links` |
| `retro.md:43` | Scratch scripts go in tmp/scratch/. | rules file `scratch-tmp-tiers` |
| `retro.md:43` | List a long file's headings with npm run -s outline -- <file> | rules file `outline-long-files` |
| `retro.md:44` | If a Bash call fails because the auto-mode classifier gave no verdict | rules file `classifier-retry` (its fallback stays under *Stop and report*) |
| `retro.md:48` | a tool or its flags, a hook, a test, the brief generator, a procedure page | `docs/meta/meta-docs.md#where-a-new-sentence-goes`, lines 44-51 |
| `retro.md:53` | Tier: unattended, only when the fix is within the envelope: its kind | `docs/meta/procedures/optimizations.md#unattended`, lines 40-55 (the draft keeps *within the envelope*) |
| `retro.md:54` | Tier: needs-user: <reason> | `docs/meta/procedures/optimizations.md#tiers`, line 31 |
