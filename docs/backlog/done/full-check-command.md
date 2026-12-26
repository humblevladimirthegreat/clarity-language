---
{
  "epic": "full-check.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "check",
  "audit": "review"
}
---
Builds `npm run full-check`, the command that runs every check too slow for a build, as `full-check.md#command` describes it.

Not safe in the cloud: its proof runs checks that need this machine's Playwright browser and several GB of memory at once.

**The change.**

1. `scripts/full-check.ts` holds `CHECKS`, one entry a check, as `scripts/hygiene.ts` does for hygiene: its name, what it finds, the command it runs, how the command's output becomes failures, and, where the check can take named cases, how to run it on those alone. The first seven are the table's first seven rows in `full-check.md#command`. Three of them have such a form today: `truth-check -- --sentences FILE`, `solver-laws -- --sentences FILE`, and `lint:cheat-sheet-print` with sheet ids.
2. The flags are `--check NAME`, `--blame NAME` and `--save-passes`. What each does, and what the command writes, is in `full-check.md#command`.
3. **`no-cache-build`** runs `npm run build` with `BUILD_NO_CACHE=1` and `TEST_NO_CACHE=1`. A job or test that fails there and that the caches would have skipped is reported as the cache's fault, by the keys the caches hold before the run.
4. **`read-records`** makes the records of `test-doc-reads` and `build-job-reads` again and compares them with the ones in git. A file that a test or job reads and its record lacks is a failure, since a change to that file skips it; a file only the old record names is not. It leaves both files as it found them.
5. **`--blame`** makes its worktree as `scripts/lib/verify-snapshot.ts` makes a snapshot, and removes it however the run ends. It says so, and searches nothing, when the check has no pass recorded. A case that fails at the last pass's commit too is reported as not new: the check or the case was added since.
6. `docs/meta/full-check.md` is the command's page: what belongs in it, the passes, `--blame`, and how to add or move a check. It takes these from the epic, which then points to it. `AGENTS.md` gets its routing row, and `solver.md`, `grammar-tables.md`, `read-ageben.md` and `cheat-sheets.md` say, where each tells the reader when to run its check, that this command runs it too.

Read the `--full` rule in `docs/meta/solver.md` as it stands on `main` first: the change that made the default run smaller also told stories never to pass `--full`. This command is the place that does.

## Definition of Done

- `npm run full-check` runs the first seven checks of `full-check.md#command`, carries on past one that fails, and ends with a line for each: its verdict and its time.
- A test shows that a check that crashes, or gives up for lack of memory, is reported as not run, and that `--save-passes` leaves its pass as it was.
- A test shows that `--save-passes` refuses a tree whose code differs from the commit of `main` it would record.
- A test shows that `--blame` names the first merge on which the failing cases fail, and that it reports a case that failed at the last pass too as not new.
- A test shows that `read-records` fails on a record that lacks a file its test reads, and passes one that names a file its test no longer reads.
- `docs/meta/full-check.md` holds what item 6 lists, and `AGENTS.md` routes to it.
- One run of the whole command has finished on this machine. Its verdicts and times are in the handoff, each failure is a follow-up or a story of `full-check.md` with no priority, and `scripts/lib/full-check-passes.json` holds the checks that passed.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
