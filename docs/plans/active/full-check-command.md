# Full check command: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1 done.
**Landable cut:** C2: D1, D2, D3, D4, D5 and D6 hold through it.

## Work map

- D1: C1, holds.
- D2: C1, holds.
- D3: C1, holds.
- D4: C1, holds.
- D5: C1, holds.
- D6: C2, holds.
- D7 (one whole run on this machine, its verdicts and times here, its failures filed, the passes saved): C3, open.
- D8 (`npm test` passes): C3, open; rerun it after C3's last edit.
- D9 (`npm run verify -- --since origin/main` passes): C3, open.

- C1 (D1, D2, D3, D4, D5): not landable (a command no page describes, and no agent is routed to).
- C2 (D6): landable.
- C3 (D7, D8, D9): landable.

## Done items that hold

- D1: phase 1; `CHECKS` in `scripts/full-check.ts`, and the first test of `scripts/lib/full-check-run.test.ts`. Three checks have run through the command for real; see *Facts* for the four that have not.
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

1. C3 (D7, D8, D9), the run and what it finds, in this order:
   1. Before any edit, start the run in the background: `npx --no-install tsx tmp/scratch/full-run.ts > tmp/scratch/full-run.log 2>&1` (the script is under *Facts*). The branch may be edited while it runs. With names after the script's own, it runs those checks alone.
   2. Fix what turns out wrong in how a check's output is read, in the closed file, and run that check again by name.
   3. File each failure by cause: a story with `npm run backlog -- new <id> --epic full-check.md --kind K --audit review --areas A,B --effort E --cloud|--no-cloud` and no `--priority`, or an item in `docs/backlog/follow-ups.md`.
   4. Save the passes in `scripts/lib/full-check-passes.json` with `npx --no-install tsx tmp/scratch/save-passes.ts`, and put the verdicts and times in this file.
   5. `npm run verify`, then `npm run verify -- --since origin/main --reuse`, and land the story.

## Open files

- `scripts/lib/full-check-passes.json`: holds `{}`; the passes of D7's run go in.

## Facts

- `tmp/scratch/` is not in git. Should `full-run.ts` be gone, write it again: `makeSnapshot(REPO_ROOT, treeCode(REPO_ROOT).main, STORE_GIT, ".full-check.baseline")` (`scripts/lib/verify-snapshot.ts`, `scripts/lib/full-check-passes.ts`) gives `root`; then `runAndKeep(checks, root, commands, REPO_ROOT)` from `scripts/full-check.ts`, with `commands = new Commands()` from `scripts/lib/full-check-run.ts`, its `stop(signal)` on SIGINT, SIGTERM and SIGHUP; and `removeSnapshot` in a `finally`. The results land in this checkout's `tmp/logs/full-check.json` and `.txt`, and each command's output in `tmp/logs/full-check-NAME.log`.
- `save-passes.ts` calls `passesAfter(readPasses(REPO_ROOT), checks, () => [], names)` on those results and `writePasses`: the run's worktree held the commit's own code, so nothing differs from it. `npm run full-check -- --save-passes` refuses on this branch, as it should.
- Runs on `813860d68`, each through the command: `claims-every-word` passed in 43 s, `grammar-check` in 2 min, `cheat-sheet-print` in 58 s.
- `truth-check`, `solver-laws`, `no-cache-build` and `read-records` have not finished once through the command; their readers are tested on written output only. `truth-check --full` ran 15 min with no kept answers before the phase stopped it, and printed nothing in that time. The page `solver.md#truth-run` gives it most of an hour.
- At the phase's start three build jobs had no current record (`page readers`, `grammar rows`, `grammar exceptions`), so `read-records` leaves them out and says so in its note.
- `--blame` has not run for real: with `{}` as passes it says there is no range.
- Forecast: 2 phases, as the story's `size` says.

## Decisions settled

- Autonomous: the branch's own tree is never `main`'s, since it adds the command, so `--save-passes` rightly refuses it. D7's run therefore goes over a worktree of the branch's fork from `main`, by the branch's command, and its passes name that commit.
- Autonomous: `read-records` compares only the records the caches use. A test or job whose record is missing or older than its source always runs, so its record can skip nothing; the run counts these and says so. One that fails while it is recorded is a failure, since what it reads is not known.
- Autonomous: `solver-laws` runs with `--jobs 4`, as the truth check does; the answers are the same.
- Autonomous: `--save-passes` runs nothing and reads the last run's results, each of which holds the commit its check ran on. It refuses when the code differed then or differs now; `docs/plans/`, `docs/backlog/`, `tmp/` and the passes file are not code.
- Autonomous: `--blame` tries the last run's own commit first, so a case that fails by luck is not laid at a merge, and it tells apart cases that two merges broke.
