# Handoff: runner-project-settings

**Status:** IN PROGRESS, 2026-12-28, phase 4 done (C9, C7); phase 5 starts at C5.

**Landable cut:** C7: D1, D3, D4, D5, D6, D7 and D8 hold through it.

## Work map

Forecast: 4 phases, as the story's size says, under the `phaseCap` of 6. Sizes are `outline --cluster`'s. After phase 4 about 160k is left (C5, C6, C8), which is one phase, so 5 in all; a sixth is the cap.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `.runner/project.json` under one schema; the runner refuses to start on a missing required setting, naming it | C1 | holds |
| D2 | the facts are read from it | C5, C6 | open |
| D2a | what a worktree links, the package step | C4, C9 | holds |
| D2b | the areas, the merge-safe paths | C5 | open |
| D2c | the main branch, the folders, the attribution line | C6 | open |
| D3 | the gate, the merge, the owner's cluster checks and `land` run the named checks; the runner's code names no `npm` script of this repo | C2, C3, C7 | holds |
| D4 | `verify` writes the result file; the gate decides as before on the five cases | C2 | holds |
| D5 | the forms drill: settled under *Decisions settled*, 1; the `extra` check itself is built and tested | C3 | holds |
| D6 | a test runs the gate and the merge with settings that name only `full`, a command that is no Node program | C3 | holds |
| D7 | a path with spaces, quotes or a `$` in `{files}` is one argument | C1 | holds |
| D8 | every recording replays with the same acts, its settings filled in | C2 | holds, but for the words of one issue (*Decisions settled*, 5 and 10) |
| D9 | a page under `docs/meta/` on each setting, its default, and how a later version may add, rename or drop one | C8 | the page is written; open until its last line under the intro goes |
| D10 | `npm run verify -- --changed` passes | C8 | open |

- C1 (D1, D7): landable. The schema, the loader, this repo's settings file, and the module that runs a check, about 35k.
- C2 (D3, D4, D8): landable. Done: the gate and `verify`'s result file.
- C3 (D3, D5, D6): landable. Done: the merge's `extra` checks, `land` and `optimize`.
- C4 (D2a): landable. Done: what a worktree gets, the generators of a unit merge.
- C9 (D2a): landable. Done: the settings' setup, in every checkout the runner makes or launches from.
- C5 (D2b): landable. The areas and the merge-safe paths, about 60k.
- C6 (D2c): landable. The main branch in about 35 files, by one script; the folders in one module, about 60k.
- C7 (D3): landable. Done: the checks in the owner's prompt, and the test of the names.
- C8 (D9, D10): landable. The page, its `AGENTS.md` row, the procedure pages that name a check, the landing, about 40k.

## Done items that hold

- D1: `scripts/lib/project-settings.test.ts`, `scripts/lib/runner-launch.test.ts`; the refusal is in `scripts/run-queue.ts` (launcher and child) and `scripts/lib/runner-launch.ts`.
- D4: `scripts/lib/verify-result.test.ts` (an error in a closed file, one in a file a later cluster owns, a changed test with no doc-reads record, each written, read back and judged), `scripts/lib/gate-test-reruns.test.ts` and `scripts/run-queue.test.ts` (a reused full run, a test that fails on `main` too).
- D7: `scripts/lib/project-checks.test.ts`, with eleven odd paths given to `sh`.
- D8: `scripts/lib/run-replay.test.ts` and `scripts/lib/run-recording-real.test.ts`; each recording's `start` holds `project`, the world's `WORLD_PROJECT`.
- D5: `scripts/lib/run-queue-merge.test.ts` (*the settings' extra checks*, with the drill's command); *Decisions settled*, 1.
- D6: `scripts/lib/run-queue-merge.test.ts` (*a project that names its whole check alone*), with the real `runCheck` and a shell command at the gate and the merge.

- D2a: `scripts/lib/setup-sync.test.ts` (npm's record, and a project that is not Node's), `scripts/lib/run-queue-npm-ci.test.ts`, `scripts/lib/reload-commands.test.ts`, `scripts/lib/runner-launch.test.ts`; what a worktree links in `scripts/lib/seed-worktree.test.ts`.
- D3: `scripts/lib/runner-script-names.test.ts`, `scripts/conduct.test.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/run-queue-merge.test.ts` and `scripts/land.test.ts`.

## Closed files

- `scripts/lib/project-settings.ts`
- `scripts/lib/project-checks.ts`
- `scripts/lib/project-checks.test.ts`
- `scripts/run-heavy.mjs`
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
- `scripts/lib/path-patterns.ts`
- `scripts/lib/path-patterns.test.ts`
- `scripts/lib/seed-worktree.ts`
- `scripts/lib/seed-worktree.test.ts`
- `scripts/lib/land-branch.ts`
- `scripts/land.ts`
- `scripts/land.test.ts`
- `scripts/optimize.test.ts`
- `scripts/lib/run-queue-merge.test.ts`
- `scripts/unit-worktree.ts`
- `scripts/unit-worktree.test.ts`
- `scripts/lib/verify-snapshot.ts`
- `scripts/lib/verify-snapshot.test.ts`
- `docs/meta/procedures/optimizations.md`
- `scripts/lib/setup-sync.ts`
- `scripts/lib/setup-sync.test.ts`
- `scripts/lib/lock-drift.ts`
- `scripts/lib/runner-launch.ts`
- `scripts/lib/runner-launch.test.ts`
- `scripts/lib/reload-commands.ts`
- `scripts/lib/reload-commands.test.ts`
- `scripts/lib/run-queue-npm-ci.test.ts`
- `scripts/lib/run-story-deps.ts`
- `scripts/lib/run-story-deps.test.ts`
- `scripts/conduct.ts`
- `scripts/conduct.test.ts`
- `scripts/lib/runner-script-names.test.ts`

## Clusters left

1. C5 (D2b): `scripts/lib/story-areas.ts`, `scripts/lib/story-areas.test.ts`, `scripts/lib/run-queue-slots.ts` (`HUB_PATHS`, `MERGE_SAFE_PATHS`), `scripts/lib/backlog-areas.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-cli.ts`, `scripts/backlog.ts`, `scripts/test-times.ts`, `scripts/lib/test-cost.ts`, `scripts/page-readers.ts`.
2. C6 (D2c): `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/push-main.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-session.ts`, `scripts/lib/retro-pack.ts`, `scripts/lib/worktree-gc.ts`, `scripts/lib/backlog-resize.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-epic-move.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/machine-load-checkouts.ts`, `scripts/hooks/deny-merge-main.mjs`.
3. C8 (D9, D10): `AGENTS.md` (its row for the page is there already), `docs/meta/procedures/queues.md` (*the merge*: the settings' checks, the `extra` ones and their fix; *dependency sync* is done), `docs/meta/procedures/stops.md` (its row on a verify that gave up twice; the one on a failed setup is done), `docs/meta/procedures/conducting.md`, `docs/meta/procedures/slots.md`, `docs/meta/procedures/backlog.md`, `docs/backlog/follow-ups.md` (one item: `scripts/lib/token-report-parse.ts` sorts a transcript's commands by this repo's script names, in `CHECK`, `PROBE`, `QUERY_TOOL` and `RERUN_CHECK`, which moves with the runner and no setting names).

## Open files

- `scripts/lib/project-settings.test.ts`: its last test holds the file to the constants that it is to replace. C5 and C6 each take out the lines of the constants they delete.
- `docs/meta/project-settings.md`: the item *What reads it so far* goes once C5 and C6 are in, each bringing it up to date.
- `scripts/lib/run-queue-prompts.ts`: `mergerPrompt` and `checkFixPrompt` still write `main`; C6 takes the settings' branch.
- `scripts/lib/run-queue-slots.ts`: `globMatch` has left it for the path patterns' own module; `HUB_PATHS` and `MERGE_SAFE_PATHS` are C5's.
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
- Patterns in the settings are `globMatch`'s (`path-patterns.ts`): `*` stops at `/`, `**` does not. `matches` in `story-areas.ts` knows no `**`, which the default area `all` needs, so C5 moves the areas to `globMatch`.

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
type MergeCheck = { command: readonly string[]; spec: RunSpec; what: string; at: string; tag: string };
function runMergeCheck(tr: QueueRun, cwd: string, { command, spec, tag }: Pick<MergeCheck, "command" | "spec" | "tag">, since?: string): Promise<number>; // its log: tmp/logs/merge-<tag>.log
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
- A recording may name no `.ts`, `.mjs` or `.js` file (`run-replay.test.ts`), so `WORLD_PROJECT` cannot take this repo's `setup` as it is (C4).
- A change to the runner's git calls makes git scenes stale: `npm run record-git -- --all --check` names them (2.5 min).

**The patterns, the landings and a new worktree (C3, C4).**

```ts
// scripts/lib/path-patterns.ts
export const matchesAny = (patterns: readonly string[], path: string): boolean => …;
export const checkReads = (ignores: readonly string[], paths: readonly string[]): boolean => …; // a path that no pattern of checks.full.ignores matches
export function globMatch(pattern: string, path: string): boolean;

// scripts/lib/land-branch.ts: LandingDeps has these in place of npm()
gitRaw: GitRun;
project(): ProjectSettings;
check(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number>;

// scripts/lib/seed-worktree.ts
export function worktreeSettings(root: string): WorktreeSettings; // all empty for a checkout with no settings file
export function seedWorktree(from: string, to: string, settings?: WorktreeSettings, leaves?: readonly string[]): void;

// scripts/lib/run-queue-world.ts, for tests
export const LANDING_PROJECT: ProjectSettings; // WORLD_PROJECT with test-doc-reads in generators.afterRebase
export const WORKTREE_SETTINGS_FILE: Record<string, string>; // the settings file of a scene's checkout, by its path
export function askedScript(command: readonly string[], run: CheckRun): string[];
```

- `buildReads`, `npmExit`, `npmRun`, `POST_MERGE_GENERATORS`, `UNIT_IGNORED_PATHS` and the two old `seedWorktree`s are gone.
- `scripts/land.ts` and `scripts/lib/land-branch.ts` take the main branch from the settings already; `scripts/optimize.ts` does in `apply`, and C6 has only its other sites, if any.
- The main checkout holds no `.runner/project.json` until this story merges, so a function that reads it there finds none during this run.

**What C9 and C7 left, and C5 and C6.**

- **The setup (C9).** `Deps` and `LandingDeps` have `setup` in place of `npmCi`, and the world `setupHook` and `setups`; `WORLD_PROJECT` and each recording name `npm ci` as `checks.setup`. `gitDirOf(path): string | null` is in `checkouts.ts`. The old module `node-modules-sync.ts` is gone.

```ts
// scripts/lib/setup-sync.ts
export function setupDue(checkout: string, setup: Setup | undefined): string | null; // why it has to run
export type SyncIo = { log(line: string): void; project(): Pick<ProjectSettings, "checks">; setup(setup: Setup, checkout: string, log: string): Promise<boolean>; millis?(): number }; // the runner's Deps is one
export async function syncCheckout(io: SyncIo, who: string, checkout: string, logFile: string): Promise<Synced>;
```

- **The prompt (C7).** `buildPrompt(project, args, session, …)`, `claudeArgs(project, args, …)` and `phaseRequest(project, args, o)` in `conduct.ts` take the settings of the checkout the owner works in. `runner-script-names.test.ts` fails on a script that the runner's code names; a new command of the runner's own goes in its `OWN`.
- The cloud routine's id and token are read from the environment (`run-story-fire.ts`), and the schema has no `cloud` group (*Decisions settled*, 15).
- C5: `isGeneratedPath` and `isTestPath` become `shared.generated` and `shared.tests`; `MAJOR_LINES` stays the runner's.
- C6: `plan-paths.ts` keeps its exported names, filled from the settings as it loads, so its 192 importers stay as they are. A file that cannot be read must end a program with the refusal's line, not a stack trace. `aiCommit` (`backlog-refine.ts`) is what reads the attribution. The sites of `"main"`: `grep -rnE '"(origin/)?main"|main\^|main\.\.|main:' scripts --include='*.ts'`, test files left out.

## Decisions settled

1. **The forms drill at the merge** (blocking, Scope; accepted at high confidence, ledger line `runner-project-settings-1`). The Done item takes for granted that the merge runs the drill. It has not since 2026-12-26 (`full-check-drill`, in the epic `full-check.md`, whose scope the user settled), and `docs/meta/forms-drill.md` says that the full drill runs in no build, verify or merge. So `extra` is built and tested, with the drill's command as the test's example, and this repo's settings name no `extra` check.
2. **The settings are read from the main checkout** (autonomous), never from the branch under check, so that no branch changes its own gate. The file counts as the runner's code, so a change to it on `main` reloads the runner.
3. **The recordings' acts stay as they are, byte for byte** (autonomous). Only a recording's `start` line changes: it gets the project's settings. A check that is no `npm` script is recorded as a `process` act, which has a `command` already.
4. **The runner's own commands are no scripts of this repo** (autonomous): `backlog`, `run-queue`, `optimize`, `land`, `conduct`, `procedure` and the like move with the runner. What its code may not name is a check, a generator or a record of this repo. The hooks' and the agents' texts are `runner-own-rules`'s.
5. **The words of the gate's issue changed in the recordings** (autonomous, writing). Decision 3 kept every act byte for byte, but five acts in four recordings (`gate-fixed`, `restart-gate-fix`, `stop-cut-now`, `stop-gate`) quote an issue that read *the full `npm test` fails; its output is in `tmp/logs/test-last.log`*. The runner's code may no longer name that script or its log, so the issue now names the settings' command and the gate's log. Only that string was replaced; the replays pass with every other act line as it was.
6. **A result's error may be marked `later`** (autonomous). The handoff had `verify` leave its failed tests out of the result. Then a failed check whose result names no error could not be told from one whose failed tests come up again, and the gate would have passed both. `verify` now lists them, marked `later`, and a result with no error fails the gate.
7. **A key's files are all of them** (autonomous). The gate read up to eight places of a new key from `verify`'s log; the result holds every place, so an error whose ninth place is in a closed file now fails the gate.
8. **When an `extra` check is owed** (autonomous). Once per merge, whether or not a whole check is, until the merge step was begun on the branch's tip; again after a rebase that brings a change it or the whole check reads, and after a fix that moves the tip. Its failure gets the run merger's one fix, which owes the whole check again; a second fix of the same check with no rebase between stops the story. These are the drill's old rules (before `full-check-drill`), for any number of checks.
9. **What decides no check is read from the checkout at hand** (autonomous), beside decision 2: what a worktree gets, from the checkout it is made from, and the generators after a unit merge, from the one the leaf's commits join. A branch that adds a generator needs its own list, and neither lets a branch change its gate.
10. **The merge's words changed in two recordings** (autonomous, writing), as decision 5's: `stop-verify` and `stop-memory` quote a stop's reason, which now says *the whole check* and names the log `tmp/logs/merge-verify.log`. Every other act line is as it was.
11. **A failure at the merge is not tried on the main branch** (autonomous), as before: only the gate drops what fails there too. This repo's `verify` leaves out what its baseline has.
12. **What says that the setup is due** (autonomous). A lockfile of npm's is judged by npm's own record, as before, which finds a package that went missing too. Any other input is judged by its hash at the last setup, kept in the folder the setup fills (`installs`) and so read through a link to it, else in the checkout's own git folder. `inputs` are files, not patterns, and the schema refuses a `*`.
13. **The setup is read from the main checkout's settings** in the runner, `land` and `optimize` (autonomous), as every check is (2). `unit-worktree -- add` reads the new worktree's own, and `conduct` the run worktree's, by decision 9.
14. **A landing and a leaf's worktree run the setup when it is due** (autonomous). The epic's table says *a new worktree, and when a file it depends on changed*; neither did before. In this repo both link the packages, so nothing runs while the lockfile stands. The words of a failed setup changed in one recording, `stop-install`, as in 5 and 10.
15. **No `cloud` setting** (autonomous). The routine's address and token are secrets of the environment, and a launch without them is refused already, so the settings need none. No Done item asks for one.
