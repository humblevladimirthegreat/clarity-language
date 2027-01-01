# Handoff: runner-reports-follow-ups-2026-12-29

**Status:** IN PROGRESS (2026-12-31, phase 1, parked again: the runner's update of 2026-12-30 failed, so the version installed here still can't build a story that changes the runner)

**Landable cut:** C3: D3 and D7 hold through it

## Work map

Paths under `R:` are in the runner's repository, read at `87a1fef` (its `origin/main`), not in this repo and never in the installed copy.

- D1 (Part 1, each item fixed or dropped): C1, C2 and C5, open; C3's part is built. One of its eight items is dropped.
- D2 (Part 1, a test for each fix): C1, C2 and C5, open; C3's part is built.
- D3 (`npm test -- scripts/lib/cluster-size.test.ts`): C3, holds.
- D4 (Part 2, each item fixed or dropped): C5 and C4, open; C3 built the item on a story's `areas`.
- D5 (Part 2, a test for each fix of code): C5, open; C3's part is built.
- D6 (every verdict of `224c69525` in the runner's ledger): C4, open.
- D7 (`npm test -- scripts/backlog-data.test.ts`): C3, holds.
- D8 (the runner's `npm run check`): C4, open.
- D9 (`npm test`): C4, open.
- D10 (`npm run verify -- --changed`): C4, open.

Clusters:

- C1 (D1, D2): landable.
- C2 (D1, D2): landable.
- C3 (D1, D2, D3, D4, D5, D7), this repo's half: landable, built.
- C5 (D1, D2, D4, D5), the runner's half of what C3 was: landable.
- C4 (D4, D6, D8, D9, D10): landable.

Forecast: 1 working phase, as the story's `size` says, so no resize. By `outline --cluster`, C1 and C2 come to about 110k together, and C5 to less than the 43k that it and C3 had. C4 is a script and the checks.

## Done items that hold

- D3: `npm test -- scripts/lib/cluster-size.test.ts` passes (phase 1).
- D7: `npm test -- scripts/backlog-data.test.ts` passes (phase 1).

## Closed files

- `scripts/lib/cluster-size.ts`
- `scripts/lib/cluster-size.test.ts`
- `scripts/lib/backlog-areas-check.ts`
- `scripts/lib/backlog-areas-check.test.ts`
- `scripts/backlog-data.test.ts`
- `scripts/lib/test-shard-line.ts`
- `scripts/lib/test-shard-line.test.ts`
- `scripts/test.mjs`
- `scripts/outline.ts`
- `.runner/rules/backlog.md`

## Clusters left

1. C1, the token report's flags and its cloud record (D1, D2).
   - `R:src/lib/token-report-parse.ts:612` (`flagResult`): `TIMED_OUT` (`:419`) is tested on the whole result. `isError` is at hand there.
   - `R:src/lib/token-report-parse.ts:572-583` (`flagBashCall`) and `:410` (`isHeavy`): the whole command is tested, a heredoc's body included. `bashCommands`, which `R:src/lib/token-report-clusters.ts` uses already, reads a command's parts. The `rerun` flag of the same function tests the same text.
   - `R:src/lib/token-report-story.ts:138-149` (`storyState`): falls back to the story's state file alone. The run's record is `runRecordFile` (`R:src/lib/plan-paths.ts:181`), *the store a cloud session reads and writes, as one JSON dump*. The store's refusal has the reason `cloud` (`CloneStoreProblem`, `R:src/lib/backlog-store-clone.ts:35`). The item names `optimization-ledger -- --triage` too: check that it goes the same way.
   - Tests: `R:src/lib/token-report-parse.test.ts`, `R:src/lib/token-report-story.test.ts`.
2. C2, the cluster growth and the file closure (D1, D2).
   - `R:src/lib/token-report-clusters.ts:76-79` (`endsStart`) and its caller `sessionGrowth` (`:166-200`): any commit ends the start, one that names a cluster included.
   - `R:src/lib/token-report-clusters.ts:129-158` (`spanReadTokens`): an edited file counts whole. The mean is in `clusterGrowthLines` (`:308-330`), beside `MIN_READ` and `ratioOf`.
   - The second root, the worktree of the runner's clone, in three places: `repoPath` (`R:src/lib/ledger-probe.ts:204-209`), which gives a path outside the main checkout back absolute, so `spanReadTokens` leaves it out, and `gitTextAt` (`R:src/lib/token-report-clusters.ts:256`), which reads in `mainRoot` alone; `closedAt` (`R:src/lib/token-report-closure.ts:112`), which takes only paths in backticks; and `handoffIssues` (`R:src/lib/handoff-check.ts:169-181`), which looks each path up in one root. `runnerWorktree(root, id)` (`R:src/lib/runner-worktree.ts:17`) gives that worktree's `path` and `branch`. `R:agents/phase-owner.md:18` tells owners to write the runner's paths without backticks because of the check, and changes with it.
   - Tests: `R:src/lib/token-report-clusters.test.ts`, `R:src/lib/token-report-closure.test.ts`, and the handoff check's.
3. C5, the runner's half of the sizes and the backlog's tools (D1, D2, D4, D5).
   - `clusterMain` in `R:src/lib/cluster-size.ts:80`, which exits at the first path that is no file, with `R:src/lib/cluster-size.test.ts`: make the change of C3 there too (**Facts**).
   - `R:src/lib/backlog-standing.ts:176-181` (`itemKey`): leave out the leading `../` of a link's target. Test in `R:src/lib/backlog-standing.test.ts`.
   - `R:src/lib/backlog-doctor.ts:135-155` (`underWay`): it joins the worktree's path to `ctx.root`. `mainRoot(ctx)` (`:309`) gives the main checkout, and `claimRun` (`:319`) uses it already. Its `fix:` lines are relative to the same root. Test in `R:src/lib/backlog-doctor.test.ts`.
4. C4, the ledger and the landing (D4, D6, D8, D9, D10).
   - `R:docs/optimization-ledger.md`: 60 verdicts to add, by one script, and `RUN-276` back to `trial`. See **Facts**.
   - Then the runner's `npm run check` in its worktree, and here `npm test`, `npm run verify -- --changed` and the full `verify`.

## Open files

None.

## Facts

- The update of 2026-12-30 failed: `tmp/state/queues/update-failed.json` of the main checkout holds why. The runner made it at its reload, as a process of its own, and the store's upgrade (version 18 to 19) refuses while another process holds the runner's lock. `87a1fef` has the same code, so an update at a reload fails again each time. `npm run update` with the runner stopped makes the update at once and doesn't meet it. A story that was ever parked, as this one, doesn't hold it back (`inFlight` in `R:src/lib/backlog-store-startup.ts`). It is in `docs/backlog/follow-ups.md`, tagged urgent.
- C3's change, for the same one in the runner's copy: `export function clusterReport(args: readonly string[], tokensOf: (s: string) => number): { lines: string[]; wrong: string[] }` holds what `clusterMain` did, with a line in `wrong` for each argument that is no file in place of the exit, and no `lines` when none is a file. `clusterMain` prints both, `wrong` on stderr, and sets `process.exitCode = 1` when `wrong` has a line.
- `npm test` prints each line of a test that starts with `TEST_WARNING` (`warning: test data: `, `scripts/lib/test-shard-line.ts`). `areaWarnings` in `scripts/lib/backlog-areas-check.ts` makes the lines on a story's areas.
- The pin in `.runner/package.json` is `eeeef65`, which refuses the key `target`. `87a1fef` knows it.
- Under `87a1fef`, `giveRunnerWorktree` (`R:src/lib/runner-story.ts:21`) makes a story's runner worktree and the run worktree's own install. The runner calls it only from `plan`, for a story at `todo`. This story is at `running`, so when it is taken up again after the update it has neither until its owner makes them.
- That worktree's place is `~/.local/state/story-runner/worktrees/ageben-runner-reports-follow-ups-2026-12-29`, on the branch `ageben/runner-reports-follow-ups-2026-12-29`, from `origin/HEAD` of the clone `~/.local/state/story-runner/clone`. It needs `npm ci`. Then `<main checkout>/.runner/node_modules/.bin/story-runner rehearse --install`, in the run worktree, makes the install.
- The runner of `87a1fef` lands both parts, the runner's first. No owner pushes.
- The merge moves no pin, so what the story changes in this repo has to pass on the version before the change too.
- The doctor's fault shows from this worktree: `npm run -s backlog -- doctor` says that the worktrees of the three stories under way are missing, and all three are there.
- The verdicts: `224c69525` wrote 142 in `docs/meta/optimization-ledger.md`. 82 are still there, and 60 are in neither ledger. Each of the 60 has a `RUN-NNN` of its number in the runner's ledger. The numbers: 026 027 038 051 060 062 065 071 074 075 081 083 084 085 093 094 095 096 097 098 101 103 104 110 111 112 119 121 123 132 150 151 152 196 197 198 206 209 214 242 247 248 250 251 253 259 262 268 269 273 274 276 279 280 285 287 288 289 298 300. `tmp/scratch/lost-verdicts.mts` of this worktree finds them, with the runner's folder as its argument.
- One test file of the runner runs with `npm test -- src/<file>` in its worktree. A bare `tsx --test` there fails on paths.
- `runner-machinery-follow-ups-2026-12-29` is parked on the same decision, and shares no file with this story.

## Decisions settled

None.

## Decisions for the user

1. **How the runner gets updated, now that its update failed.** The recommendation is (a), medium: stop the runner, run `npm run update` by hand, give both stories their `target`, and only then answer. The options are in the phase report. It replaces the decision of 2026-12-29, whose answer (a) stands and waits on this.
