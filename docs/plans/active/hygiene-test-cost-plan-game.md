# Cheaper plan and sandbox tests: handoff

**Status:** IN PROGRESS, 2027-01-01, phase 1 done.

**Landable cut:** C1: no Done item holds whole through it, and four of the story's ten files are off the list of D1.

## Work map

- D1 (after a full `npm test`, hygiene's `test-cost` lists none of the ten files): C2, C3; open. C1's four files and `src/plan/driver.test.ts` are off the list.
- D2 (each commit that cuts or shrinks a test names its bug and the test that still catches it): C2, C3; holds for C1's commits.
- D3 (`npm test` passes): C3; open.
- D4 (`verify -- --changed` passes, run once, last): C3; open.

Clusters:

- C1 (D1, D2): landable, done. The sandbox's planner and copy.
- C2 (D1, D2): landable. The plan commands.
- C3 (D1, D2, D3, D4): landable. The table runs, then the full run.

## Done items that hold

None whole yet; D1 and D2 in part, by C1 (the full run at the end of phase 1).

## Closed files

- `src/game/planner-standing.test.ts`, `src/game/planner-methods.test.ts`, `src/game/planner-unknowns.test.ts`, `src/game/trial-copy.test.ts`, `src/game/planner-run.test.ts`, `src/plan/planner.test.ts`
- `src/game/test-planned.ts`, `src/game/voice.ts`
- `src/plan/look-ahead.ts`, `src/plan/trial-copy.ts`, `src/agent/permissions/check.ts`
- `scripts/full-check.ts`, `scripts/lib/full-check-passes.json`, `docs/meta/full-check.md`, `docs/meta/plan-planner.md`

## Clusters left

- C2 (D1, D2): `scripts/plan-make-files.test.ts`, `scripts/plan-files.test.ts`, `scripts/plan.ts` (lines 84 to 98: `files.open` connects a server for each command and closes it after), `scripts/lib/test-processes.tsv`, `scripts/lib/test-cost-allow.tsv`. Each planner answer and each run starts one file server (`src/generic-ui/mcp.ts:104`, all 38 and 35 of the processes), about 0.25 s each, which is now most of these files' time. The largest: every ban beside every spelling of the path (5 by 4, 20 runs, 5.0 s), four spellings each planned and run (4.3 s), six bans each planned (2.6 s).
- C3 (D1, D2, D3, D4): `src/game/descriptions.test.ts`, `src/game/quest-model.test.ts`, `src/game/application.test.ts`, `scripts/lib/test-cost-allow.tsv`, then `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv` and the full run.

## Open files

- `scripts/lib/test-cost-allow.tsv`: a row for each file of C2 and C3 that keeps a test over half a second.

## Facts

- Seconds in the full run at the end of phase 1, then alone: plan-make-files 14.9 (16.5 alone before C1), plan-files 10.1 (10.4 alone before), descriptions 7.4, 7.0. Single tests of files within the file budget: quest-model's *deliver-book* reachability 2.1, application's *an act that is refused* 1.4. `src/plan/driver.test.ts` has no finding left, so it needs no work.
- descriptions: the tests over half a second are *tell* 1.4, *find* 0.9, *see* 0.8, *pour* and *peek* 0.5. Before C1 about 40% of the file was `copyOf` (`src/game/test-copy.ts`): `unsaidChanges` and `needsToldWrong` each make a copy of the same world `was`, and cases that differ only in the doer or the receiver make near copies again.
- quest-model: nearly all of it is `next` in `src/game/quest-model.ts` (from line 227), which asks `clauseTruth` of each need at each state.
- application: `fresh()` makes a new engine after every act that is not refused, and a voice remembers its lines only within its own engine.
- `scripts/plan.ts` exports `make(goal: string, { app, folder, policy, out, … }): Promise<Left & …>`, `startRun(file, { app, folder, policy, approve, record, ...starter }): Promise<Left>`, `resumeRun(record, …)`, `check(file, app, policy, { now, zone, folder })`, and `type Left = { exit: 0 | 1 | 3 | 4; lines: string[] }`.
- `src/generic-ui/filesystem.ts` exports `filesystemManifest(tables): Manifest`, `filesystemPolicy(host: string, tables): Turn[]`, `connectFilesystem(folders: readonly string[], { writes = false } = {}): Promise<FilesystemAdapter>`, and `type FilesystemAdapter = McpAdapter & Required<Pick<Adapter, "spellings">>`. The spellings of a path are already tested on the adapter's `spellings(path)` in `src/generic-ui/filesystem.test.ts`.
- `casesToRun(cases, nameOf, kept)` (`scripts/lib/every-case.ts`) keeps a few cases and leaves the rest to the full check, which needs an entry in `CHECKS` (`scripts/full-check.ts`), one of `null` in `scripts/lib/full-check-passes.json` in the same order, and a row in `docs/meta/full-check.md`.
- An allow row covers both budgets of its file, and turns stale once the file is under 3 s with no test over 0.3 s (`STALE_SHARE`, `scripts/lib/test-cost.ts`).
- What C1 changed in the engines gives the same answers, found once: the game's voice remembers each line it read, `ask` in `look-ahead.ts` remembers the solver's answer for one `Asking` object, and `readTurns` in `check.ts` reads on from the turns of the check before.

## Decisions settled

- Autonomous (test design): the engines are made faster before a test is cut, since one cause slowed seven files: the same line read, the same need asked and the same turns read again and again.
- Autonomous (test design): the drawn sequences `npm test` no longer runs go to the full check as `trial-copies`, and the three planner files keep allow rows for their tests over half a second.
