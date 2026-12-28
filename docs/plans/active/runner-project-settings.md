# Handoff: runner-project-settings

**Status:** IN PROGRESS, 2026-12-28, phase 2 done (C1, C2); phase 3 starts at C3.

**Landable cut:** C2: D1, D4, D7 and D8 hold through it.

## Work map

Forecast: 4 phases, as the story's size says, under the `phaseCap` of 6. Sizes are `outline --cluster`'s.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `.runner/project.json` under one schema; the runner refuses to start on a missing required setting, naming it | C1 | holds |
| D2 | the facts are read from it | C4, C5, C6 | open |
| D2a | what a worktree links, the package step | C4 | open |
| D2b | the areas, the merge-safe paths | C5 | open |
| D2c | the main branch, the folders, the attribution line | C6 | open |
| D3 | the gate, the merge, the owner's cluster checks and `land` run the named checks; the runner's code names no `npm` script of this repo | C2, C3, C7 | the gate and the merge's whole check do; the rest is open |
| D4 | `verify` writes the result file; the gate decides as before on the five cases | C2 | holds |
| D5 | the forms drill: settled under *Decisions settled*, 1; the `extra` check itself is built and tested | C3 | open |
| D6 | a test runs the gate and the merge with settings that name only `full`, a command that is no Node program | C3 | open |
| D7 | a path with spaces, quotes or a `$` in `{files}` is one argument | C1 | holds |
| D8 | every recording replays with the same acts, its settings filled in | C2 | holds, but for the words of one issue (*Decisions settled*, 5) |
| D9 | a page under `docs/meta/` on each setting, its default, and how a later version may add, rename or drop one | C8 | the page is written; open until its last line under the intro goes |
| D10 | `npm run verify -- --changed` passes | C8 | open |

- C1 (D1, D7): landable. The schema, the loader, this repo's settings file, and the module that runs a check, about 35k.
- C2 (D3, D4, D8): landable. Done: the gate and `verify`'s result file.
- C3 (D3, D5, D6): landable. The merge's `extra` checks and its test, `land` and `optimize`, about 60k.
- C4 (D2a): landable. The setup step, the links and the generators of a unit merge, about 35k.
- C5 (D2b): landable. The areas and the merge-safe paths, about 60k.
- C6 (D2c): landable. The main branch in about 35 files, by one script; the folders in one module, about 60k.
- C7 (D3): landable. The phase owner's checks and the test that the runner's code names no script of this repo, about 30k.
- C8 (D9, D10): landable. The page, its `AGENTS.md` row, the procedure pages that name a check, the landing, about 40k.

## Done items that hold

- D1: `scripts/lib/project-settings.test.ts`, `scripts/lib/runner-launch.test.ts`; the refusal is in `scripts/run-queue.ts` (launcher and child) and `scripts/lib/runner-launch.ts`.
- D4: `scripts/lib/verify-result.test.ts` (an error in a closed file, one in a file a later cluster owns, a changed test with no doc-reads record, each written, read back and judged), `scripts/lib/gate-test-reruns.test.ts` and `scripts/run-queue.test.ts` (a reused full run, a test that fails on `main` too).
- D7: `scripts/lib/project-checks.test.ts`, with eleven odd paths given to `sh`.
- D8: `scripts/lib/run-replay.test.ts` and `scripts/lib/run-recording-real.test.ts`; each recording's `start` holds `project`, the world's `WORLD_PROJECT`.

## Closed files

- `scripts/lib/project-settings.ts`
- `scripts/lib/project-checks.ts`
- `scripts/lib/project-checks.test.ts`
- `scripts/run-heavy.mjs`
- `scripts/lib/runner-launch.ts`
- `scripts/lib/runner-launch.test.ts`
- `scripts/lib/run-queue-reload.ts`
- `scripts/lib/run-queue-reload.test.ts`
- `scripts/lib/phase-gate.ts`
- `scripts/lib/phase-gate.test.ts`
- `scripts/lib/gate-test-reruns.ts`
- `scripts/lib/gate-test-reruns.test.ts`
- `scripts/verify.ts`
- `scripts/lib/verify-reuse.ts`
- `scripts/lib/verify-result.ts`
- `scripts/lib/verify-result.test.ts`
- `scripts/failed-tests.ts`
- `scripts/failed-tests.test.ts`
- `scripts/lib/run-recorder.ts`
- `scripts/lib/run-replay.ts`
- `scripts/lib/run-recording-schema.ts`
- `docs/meta/run-recordings.md`

## Clusters left

3. C3 (D3, D5, D6): `scripts/lib/run-queue-phases.ts` (`runFull`, `verifyAfterRebase`, `verifyPasses`), `scripts/lib/run-queue-state.ts` (`buildReads`), `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/land-branch.ts`, `scripts/land.ts`, `scripts/land.test.ts`, `scripts/optimize.ts`, `scripts/optimize.test.ts`, `scripts/lib/run-story-land.ts`.
4. C4 (D2a): `scripts/lib/node-modules-sync.ts`, `scripts/lib/node-modules-sync.test.ts`, `scripts/lib/lock-drift.ts`, `scripts/npm-ci.mjs`, `scripts/lib/verify-snapshot.ts` (`seedWorktree`), `scripts/unit-worktree.ts` (`LINKED`, `POST_MERGE_GENERATORS`), `scripts/unit-worktree.test.ts`, `scripts/lib/run-story-deps.ts`, `scripts/run-story.ts`.
5. C5 (D2b): `scripts/lib/story-areas.ts`, `scripts/lib/story-areas.test.ts`, `scripts/lib/run-queue-slots.ts` (`HUB_PATHS`, `MERGE_SAFE_PATHS`), `scripts/lib/backlog-areas.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-cli.ts`, `scripts/backlog.ts`, `scripts/test-times.ts`, `scripts/lib/test-cost.ts`, `scripts/page-readers.ts`.
6. C6 (D2c): `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/push-main.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-session.ts`, `scripts/lib/retro-pack.ts`, `scripts/lib/worktree-gc.ts`, `scripts/lib/backlog-resize.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-epic-move.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/machine-load-checkouts.ts`, `scripts/hooks/deny-merge-main.mjs`.
7. C7 (D3): `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`.
8. C8 (D9, D10): `AGENTS.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/slots.md`, `docs/meta/procedures/backlog.md`.

## Open files

- `scripts/lib/project-settings.test.ts`: its last test holds the file to the constants that it is to replace. C4, C5 and C6 each take out the lines of the constants they delete.
- `docs/meta/project-settings.md`: the item *What reads it so far* goes once C7 is in; C3 to C6 each bring it up to date.
- `scripts/lib/run-queue-procs.ts`: `npmExit` and `npmRun` are left for `land` and `optimize` alone; C3 drops them.
- `scripts/lib/run-queue-merge.test.ts` and `scripts/lib/run-recordings/scenes/stop-verify.jsonl`: `verifyAfterRebase` names `tmp/logs/verify-last.log` in a stop's reason, which that recording holds. C3 gives the merge's check a `log` and changes the words, in the recording too.
- `scripts/lib/story-areas.ts`: `.runner/` is in `workflow` already (C5 deletes the tables).

## Facts

**The settings and the checks (C1).**

```ts
// scripts/lib/project-settings.ts
export function readProjectSettings(root: string): ProjectSettings; // throws ProjectSettingsError, which names each fault
export function settingsRefusal(root: string): string | null;
export type ProjectChecks = ProjectSettings["checks"];
export type Generator = { command: string[]; paths?: string[]; writes?: string[] };
export type RunSpec = Pick<ProjectChecks["full"], "weight" | "minutes" | "env">;
// ProjectSettings: name, mainBranch, attribution, folders {backlog, plans, runState}, areas, shared {noArea, mergeSafe,
// hubs, generated, tests}, worktrees {link, copy, make, unitLeaves, unitIgnores}, checks, generators {afterUnitMerge, afterRebase}
// checks: setup? {command, inputs, installs?}, quick?, full {command, gate?: string[][], since?, ignores}, failures?, rerun?, extra [{name, command, paths}]

// scripts/lib/project-checks.ts
export type CommandValues = { main?, worktree?, since?, log?, result?: string; files?: readonly string[] };
export type CheckRun = { cwd: string; values?: CommandValues; log?: string; env?: NodeJS.ProcessEnv; track?: (child: ChildProcess) => ChildProcess };
export async function runCheck(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number>; // 127 not started, 124 (CHECK_TIMED_OUT) at its limit
export function readCheckResult(file: string): CheckResult | null; // null: it wrote none
export type CheckResult = { errors: { message: string; files: string[]; always: boolean }[]; reused: string | null; complete: boolean };
```

- `runCheck` removes an old result, fills `{worktree}` itself, and fills placeholders in the values of `env` too. A caller in the runner passes `childEnv()` and `track` (`run-queue-procs.ts`).
- Patterns in the settings are `globMatch`'s (`run-queue-slots.ts`): `*` stops at `/`, `**` does not. `matches` in `story-areas.ts` knows no `**`, which the default area `all` needs, so C5 moves the areas to `globMatch`.

**The runner's check call (C2).**

```ts
// Deps, scripts/run-queue.ts (Deps.npm and Deps.npmExit are gone)
project(): ProjectSettings; // from the main checkout, at each use
check(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number>; // the placeholders of run.values are filled in
failures(command: readonly string[], spec: RunSpec, run: CheckRun & { values: { log: string } }): Promise<string>; // "" when it lists nothing

// scripts/lib/project-checks.ts, new since C1
export function commandText(argv: readonly string[]): string; // for a log line or an issue
export const ranToEnd: (code: number) => boolean; // false for 69, 124, 126 and 127: the check found nothing out
export class CheckResultError extends Error {} // readCheckResult throws it on a file that is no result
// CheckRun has `stdout?: string` too; an error of a CheckResult has `later: boolean`

// scripts/lib/run-queue-phases.ts, not exported
function runFull(tr: QueueRun, cwd: string, since?: string): Promise<number>; // checks.full.command, or checks.full.since
const CHECK_RESULT: string; // tmp/state/check-result.json, from the checkout

// scripts/lib/run-queue-procs.ts: a script of the runner's own
export function ownScript(script: string, ...args: string[]): string[];
export const OWN_RUN: RunSpec;

// scripts/lib/run-recording-world.ts
export function npmScript(argv: readonly string[]): { script: string; args: string[] } | null;
export function checkAct(root: string, command: readonly string[], run: CheckRun, call: number): Act;
```

- `checks.full.env` names `{result}`, so every caller of `full`'s commands gives `values.result`, `land` too. `checks.full.minutes` is 240 here, since a wait for a heavy slot counts.
- **A test world** (`run-queue-world.ts`): `w.project` is the raw settings (`WORLD_PROJECT`, with no `setup`, areas or `extra`), which `deps.project()` parses at each call. `w.npmHook(cwd, script, args, values)` answers each check by its npm script, or by its program when it is none. `w.failuresHook(cwd, log)` gives the lines of `checks.failures`. The gate alone runs on fakes in `gate-test-reruns.test.ts` (`runGate(deps: GateDeps, checks, id, handoff)`), with `ONLY_FULL` for settings that name `full` alone.
- **D6** wants the real `runCheck` under both: a world whose `w.deps.check` is `runCheck`, `w.project` naming only `full` as a shell command.
- **An `extra` check** is recorded as `check` or `process` by `checkAct`, with nothing to add. A recording whose `project` names no `extra` runs none.
- A recording may name no `.ts`, `.mjs` or `.js` file (`run-replay.test.ts`), so `WORLD_PROJECT` cannot take this repo's `setup` as it is (C4).
- A change to the runner's git calls makes git scenes stale: `npm run record-git -- --all --check` names them (2.5 min).

**C3 to C7.**

- The merge already runs `command`, or `since` in a later round of a pass whose whole check passed, with one fix by the run merger and a second try on exit 69 (`LOW_MEMORY`). C3 adds, after it, each `extra` whose `paths` the branch changed. `buildReads` (`run-queue-state.ts`, read by `land.ts` too) becomes `checks.full.ignores`.
- `land` and `optimize` run `test-doc-reads --write --since main` after the rebase and commit its record: `generators.afterRebase`.
- C4: `lockDrift` compares the lockfile with npm's own record, which finds more than a changed input would. Keep what it finds: a setup's inputs alone would miss a package that went missing. `install.jsonl` and `restart-install.jsonl` hold the `install` act. `verify-snapshot.ts` and `unit-worktree.ts` each have a `seedWorktree`. The cloud routine's id and token are read from the environment (`run-story-fire.ts`), so the schema has no `cloud` group; C4 decides whether it needs one.
- C5: `isGeneratedPath` and `isTestPath` become `shared.generated` and `shared.tests`; `MAJOR_LINES` stays the runner's.
- C6: `plan-paths.ts` keeps its exported names, filled from the settings as it loads, so its 192 importers stay as they are. A file that cannot be read must end a program with the refusal's line, not a stack trace. `aiCommit` (`backlog-refine.ts`) is what reads the attribution. The sites of `"main"`: `grep -rnE '"(origin/)?main"|main\^|main\.\.|main:' scripts --include='*.ts'`, test files left out.
- C7: the owner's prompt (`conduct.ts`) names the commands of `quick` and `full` from the settings. A test then reads the runner's programs for `npm run <script>` with a script that is not the runner's own.

## Decisions settled

1. **The forms drill at the merge** (blocking, Scope; accepted at high confidence, ledger line `runner-project-settings-1`). The Done item takes for granted that the merge runs the drill. It has not since 2026-12-26 (`full-check-drill`, in the epic `full-check.md`, whose scope the user settled), and `docs/meta/forms-drill.md` says that the full drill runs in no build, verify or merge. So `extra` is built and tested, with the drill's command as the test's example, and this repo's settings name no `extra` check.
2. **The settings are read from the main checkout** (autonomous), never from the branch under check, so that no branch changes its own gate. The file counts as the runner's code, so a change to it on `main` reloads the runner.
3. **The recordings' acts stay as they are, byte for byte** (autonomous). Only a recording's `start` line changes: it gets the project's settings. A check that is no `npm` script is recorded as a `process` act, which has a `command` already.
4. **The runner's own commands are no scripts of this repo** (autonomous): `backlog`, `run-queue`, `optimize`, `land`, `conduct`, `procedure` and the like move with the runner. What its code may not name is a check, a generator or a record of this repo. The hooks' and the agents' texts are `runner-own-rules`'s.
5. **The words of the gate's issue changed in the recordings** (autonomous, writing). Decision 3 kept every act byte for byte, but five acts in four recordings (`gate-fixed`, `restart-gate-fix`, `stop-cut-now`, `stop-gate`) quote an issue that read *the full `npm test` fails; its output is in `tmp/logs/test-last.log`*. The runner's code may no longer name that script or its log, so the issue now names the settings' command and the gate's log. Only that string was replaced; the replays pass with every other act line as it was.
6. **A result's error may be marked `later`** (autonomous). The handoff had `verify` leave its failed tests out of the result. Then a failed check whose result names no error could not be told from one whose failed tests come up again, and the gate would have passed both. `verify` now lists them, marked `later`, and a result with no error fails the gate.
7. **A key's files are all of them** (autonomous). The gate read up to eight places of a new key from `verify`'s log; the result holds every place, so an error whose ninth place is in a closed file now fails the gate.
