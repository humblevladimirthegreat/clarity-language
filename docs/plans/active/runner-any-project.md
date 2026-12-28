# runner-any-project: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 2 done.

**Landable cut:** C4: D1, D2 and D3 hold through it.

## Work map

- D1 (three samples run from start to merge with a stand-in, among the runner's tests): C3, C4. Holds.
- D2 (the samples cover every case of `separate-runner.md#samples`): C3, C4. Holds.
- D3 (no `package.json` outside `.runner/` in the Python and the shell sample): C3, C4. Holds.
- D4 (`init` in an empty repository gives a project whose story the runner builds, tested): C5. Open.
- D5 (`doctor` names each thing missing or wrong, with its command): C5. Open.
- D6 (a settings page section for a new project, which the test follows): C5. Open.
- D7 (`npm run verify -- --changed` passes): each cluster; at phase 2's end the full `verify` failed on one test alone, mended since. Open until C5.

Clusters:

- C1 (D3): landable. Done. The runner works from `.runner/node_modules/story-runner/`, in a project with no `package.json` and no `node_modules` of its own.
- C2 (D1, D2): landable. Done. The sites the story lists under *Where the code still names this repo's checks*.
- C3 (D1, D2, D3): landable. Done. The harness (a project made from a sample, a stand-in `claude` on the `PATH`) and the shell sample.
- C4 (D1, D2, D3): landable. Done. The Python and the TypeScript sample.
- C5 (D4, D5, D6, D7): landable. `init`, `doctor`, the settings page's section, and the test that follows it.

Forecast at phase 1: five phases. C3 and C4 took one, and what the samples found wrong in the runner is mended, so C5 is the last cluster.

## Done items that hold

- D1: `runner/src/sample-shell.test.ts`, `runner/src/sample-python.test.ts` and `runner/src/sample-typescript.test.ts`, phase 2.
- D2: shell has the story of two phases, the parked story and its answer, and the restart in the middle of a phase; Python the failed gate and its fix, and the conflict at the merge; TypeScript the failure the main branch has too, and the restart in the middle of a merge (phase 2).
- D3: a case in the shell sample's test and one in the Python sample's, phase 2.

## Closed files

- `runner/src/story-runner.mjs`
- `runner/src/outline.ts`
- `runner/src/lib/runner-commands.json` (C5 adds the rows `init` and `doctor`, with the same names in `PAGE_SCRIPTS`)
- `runner/src/lib/runner-commands.ts`
- `runner/src/lib/tsx-child.ts`
- `runner/src/lib/checkout-root.ts`
- `runner/src/lib/run-queue-reload.ts`
- `runner/src/lib/seed-worktree.ts`
- `runner/src/hooks/launch.mjs`
- `runner/src/hooks/shell-read.mjs`
- `runner/src/hooks/deny-run-queue.mjs`
- `runner/src/lib/live-activity.ts`
- `runner/src/lib/push-main.ts`
- `runner/samples/claude.mjs`
- `runner/samples/agent.sh`
- `runner/src/sample-shell.test.ts`
- `runner/src/sample-python.test.ts`
- `runner/src/sample-typescript.test.ts`
- `runner/src/lib/run-queue-phases.ts`
- `runner/src/lib/run-queue-procs.ts`
- `runner/src/lib/runner-lock.ts`

## Clusters left

1. C5 (D4, D5, D6, D7), about 90k. New: `runner/src/init.ts` and `runner/src/doctor.ts` with their tests; `runner/src/lib/runner-commands.json`, `runner/src/lib/runner-scripts.ts` (both hold the same names, which a test checks), `package.json` (scripts, if this project calls them), `runner/docs/project-settings.md` (a section *Starting a project*, after *Where the runner is*), `runner/src/lib/sample-project.ts` (below), `scripts/lib/test-cost-allow.tsv` and `scripts/lib/test-processes.tsv` (a row for a test that runs a queue).

## Open files

- `runner/docs/project-settings.md`: the section of C5.
- `runner/src/lib/sample-project.ts`: C5's test starts from an empty repository. `new SampleProject(agent)` makes the empty folder with the stand-in on the `PATH`, and `open` does the rest for a sample; split out of `open` what both need (the Git repository with its user's name).

## Facts

- `runner/src/lib/checkout-root.ts`: `INSTALLED_DIR = ".runner/node_modules/story-runner"`, `INSTALLED: boolean` (this code lies under a `node_modules`), `RUNNER_DIR: string` (`runner`, or `INSTALLED_DIR`), `PIN_FILES = [".runner/package.json", ".runner/package-lock.json"]`, `PROJECT_ENV = "STORY_RUNNER_PROJECT"`, `rootFrom(start: string): string`, `checkoutRoot(): string`. An installed runner works for the nearest project from its working folder up, or the one `PROJECT_ENV` names, which `launch.mjs` sets from `CLAUDE_PROJECT_DIR`.
- `runner/src/lib/runner-commands.ts`: `COMMANDS`, `PROGRAM = ".runner/node_modules/.bin/story-runner"`, `hasNpmScripts(root: string): boolean`, `inProjectForm(root: string, text: string, installed = INSTALLED): string`, `commandLine(root: string, command: string): string` (for a message that names a command, as `doctor`'s do), `ownCommand(command: string, args: readonly string[] = []): string[]`.
- `runner/src/lib/installed-project.ts`: `installRunner(root: string): void` copies the runner as npm would install it, with its packages linked, so no test reaches the network. Start a command with `spawnSync(join(root, PROGRAM), [command, ...args], { cwd: root })`. `runner/src/story-runner.test.ts` does all this, in about 7 s.
- The project's form is used by `setup`, `procedure` and a phase owner's prompt. The log lines, the hooks' reasons and the other commands' messages still say `npm run …` in a project with no scripts. C5's `doctor` uses `commandLine`; the rest is not a Done item.
- The runner writes under `tmp/`, so a project ignores `tmp/`, and also `.runner/node_modules` with no slash after it, since a worktree has a link there.
- `seedWorktree` links `.runner/node_modules` into every worktree of a project with an installed runner. `.runner/agent-rules.json` is optional.
- `pushMain` returns `NO_ORIGIN` in a repository without that remote, and the merge goes on. `push: false` in the settings turns the merge's push off. This project's `.runner/project.json` must not name `push` before the running runner knows it.
- `blockingDirtyPaths` passes over a Markdown file only under the backlog's or the plans' folder, or where `checks.full.ignores` matches it.
- `REPO_DRIVERS` and the `AGEBEN_ROUTINE_*` names, which the story lists, were gone from the runner before this story.
- `reportFields` takes `verify: PASS`, or the last `PASS` or `FAIL` of the `- Checks:` line.

- `runner/src/lib/sample-project.ts`: `class SampleProject { readonly root: string; constructor(agent: string); static open(name: string, stories: readonly string[]): SampleProject; tried(command: string, ...args: string[]): Ran; passes(command: string, ...args: string[]): string; git(...args: string[]): string; runner(...args: string[]): string; static queueArgs(...args: string[]): string[]; cutOff(file: string, ...args: string[]): Promise<string>; remove(): void }`, with `type Ran = { status: number | null; out: string }`. `agent` is a folder with `<story>/phase-1.sh`; a script starts with `. "$SAMPLES/agent.sh"` and ends with `report DONE`. Its environment is its own, so the runner takes its caller for a user, not a Claude Code session. A run is `sample.runner(...SampleProject.queueArgs("--stories", "1"))`, which exits 0 once that many stories merged, and idles for good when none can start: `tried` then throws after 50 s with what was printed.
- **What a new project needs before its first run,** as the samples do it: `git init` with `main` as the branch and a user's name, the runner installed, `.runner/project.json`, a `.gitignore` with `tmp/` and `.runner/node_modules`, `setup`, everything committed (`setup`'s files too, since a worktree gets only what is tracked), `backlog migrate --write` (makes the empty store; without it a launch is refused in one line and `backlog priority` too), and a `backlog priority <story> 1`.
- **A lone story that is ready** needs front matter with `epic` (null), `effort`, `size`, `after`, `areas` (`all` when the settings name none) and `cloud`, a `**Design authority:** none.` line and a `## Definition of Done`. `backlog new <id> --effort low --areas all --no-cloud --part TEXT --priority 1` writes one.
- `backlog doctor` is another command: it compares the store with the files and git.
- What `doctor` can ask: `settingsRefusal(root: string): string | null` and `readProjectSettings(root: string): ProjectSettings` in `runner/src/lib/project-settings.ts`; `setupRefusal(root: string): string | null` and `setupChanges(root: string): SetupChange[]` in `runner/src/lib/runner-setup.ts` (the agents not written); `setupDue(checkout: string, setup: Setup | undefined): string | null`, `realSetup(setup: Setup, checkout: string, log: string): Promise<boolean>` and `setupLog(root: string, id: string | null): string` in `runner/src/lib/setup-sync.ts`.
- `migrateToStore(root: string, opts?): MigrateOutcome` in `runner/src/lib/backlog-migration-views.ts` is what `backlog migrate --write` runs.
- A story that a phase reports `DONE` merges with no run of the `full` check by the runner while `main` has not moved; a follow-up holds it. So a test that wants the check to run has a phase hand off, or moves `main` (`on_main` in `runner/samples/agent.sh`).
- `runner/src/lib/main-commit-scan.test.ts` lists the files of `runner/src/` that may run git's `commit` or `add`: `init` commits nothing, or goes there.

## Decisions settled

- **Where the samples keep the runner** (autonomous, following the design): `.runner/node_modules/story-runner/`, with `.runner/package.json` as the pin, since `separate-runner.md#package` says so. A copy at `runner/` would put a `package.json` outside `.runner/`.
- **How a project without npm scripts calls the runner's commands** (autonomous, following the design): `story-runner <command>`, the package's one program, by its path in the project. A project whose `package.json` has a `backlog` script keeps `npm run <command>`.
- **An `outline` of the runner's own** (autonomous, code shape): its agents and pages name that command, and only this project had it. `runner/src/outline.ts` gives a file's size, a Markdown file's headings and `--cluster`; this project keeps its own.
- **Pushing `main`** (autonomous, following the design): the setting `push`, on by default as today.
- **Which left-over notes stop a phase** (autonomous, following the story's list): those that the `full` check reads, by `checks.full.ignores`.
- **A general change or one site at a time** (autonomous): general for C1, one module that knows where the runner is and how it is called.
- **What the stand-in does** (autonomous, code shape): a shell script for each step of a story, in the sample's `agent/`, outside the project the test copies; a step with no script fails, so a run that goes another way is seen.
- **The restart of a merge** (autonomous, following the design): the runner aborts a rebase that a dead one left open, and does the step again. It stopped the story for the user before.
