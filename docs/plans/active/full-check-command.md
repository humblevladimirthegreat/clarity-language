# Full check command: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 2 done but for the last verify.
**Landable cut:** C3: D1, D2, D3, D4, D5, D6 and D7 hold through it.

## Work map

- D1: C1, holds.
- D2: C1, holds.
- D3: C1, holds.
- D4: C1, holds.
- D5: C1, holds.
- D6: C2, holds.
- D7: C3, holds; see *Facts*.
- D8 (`npm test` passes): C3, open: the full verify runs it.
- D9 (`npm run verify -- --since origin/main` passes): C3, open.

- C1 (D1, D2, D3, D4, D5): not landable (a command no page describes, and no agent is routed to).
- C2 (D6): landable.
- C3 (D7, D8, D9): landable.

## Done items that hold

- D1: phase 1; `CHECKS` in `scripts/full-check.ts`, and the first test of `scripts/lib/full-check-run.test.ts`. All seven checks have run through the command.
- D2, D3, D4: phase 1; `scripts/lib/full-check-run.test.ts`.
- D5: phase 1; `scripts/lib/full-check-records.test.ts`.
- D6: phase 1; `docs/meta/full-check.md` and its row in `AGENTS.md`.

## Closed files

- `scripts/full-check.ts`
- `scripts/lib/full-check-run.ts`
- `scripts/lib/full-check-run.test.ts`
- `scripts/lib/full-check-blame.ts`
- `scripts/lib/full-check-records.ts`
- `scripts/lib/full-check-records.test.ts`
- `scripts/lib/full-check-output.ts`
- `scripts/lib/full-check-output.test.ts`
- `scripts/lib/git-scenes/full-check.ts`
- `docs/meta/full-check.md`
- `AGENTS.md`
- `docs/meta/solver.md`
- `docs/meta/grammar-tables.md`
- `docs/meta/procedures/read-ageben.md`
- `docs/meta/procedures/cheat-sheets.md`
- `docs/backlog/epics/full-check.md`

## Clusters left

1. C3 (D8, D9): `npm run verify`, then `npm run verify -- --since origin/main --reuse`, and land the story. Every edit is made.

## Open files

None.

## Facts

- D7's run, 2026-12-26 on `813860d68`, 1 h 43 min in all, 5 of 7 passed. The five passes are in `scripts/lib/full-check-passes.json`.

| Check | Verdict | Time |
|-------|---------|------|
| `truth-check` | passed | 29 min |
| `solver-laws` | failed, 1: the story `solver-say-contrary` | 8 min |
| `claims-every-word` | passed | 33 s |
| `grammar-check` | passed | 2 min |
| `cheat-sheet-print` | passed | 31 s |
| `no-cache-build` | passed | 12 min |
| `read-records` | failed, 1709, of which about 1300 are real: the story `cache-records-fresh` | 52 min |

- `read-records` counted about 400 paths that no key could hold (what git ignores, a path looked for in vain, `package.json`). `scripts/lib/full-check-records.ts` now leaves them out, and three tests and five jobs run again through the real recorders give only real gaps.

## Decisions settled

- Autonomous: the branch's own tree is never `main`'s, since it adds the command, so `--save-passes` rightly refuses it. D7's run therefore goes over a worktree of the branch's fork from `main`, by the branch's command, and its passes name that commit.
- Autonomous: `read-records` compares only the records the caches use. A test or job whose record is missing or older than its source always runs, so its record can skip nothing; the run counts these and says so. One that fails while it is recorded is a failure, since what it reads is not known.
- Autonomous: `solver-laws` runs with `--jobs 4`, as the truth check does; the answers are the same.
- Autonomous: `--save-passes` runs nothing and reads the last run's results, each of which holds the commit its check ran on. It refuses when the code differed then or differs now; `docs/plans/`, `docs/backlog/`, `tmp/` and the passes file are not code.
- Autonomous: `--blame` tries the last run's own commit first, so a case that fails by luck is not laid at a merge, and it tells apart cases that two merges broke.
- Autonomous: `read-records` was not run whole again after its fix, 52 minutes more: the fix only takes failures away, so it was applied to the run's saved list, and tried on eight readers.
- Autonomous: the 1300 gaps are one story, since one cause explains them all: the record stays as it was when what a run reads changes.
