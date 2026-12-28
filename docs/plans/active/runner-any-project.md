# runner-any-project: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 done.

**Landable cut:** C2: no Done item holds through it yet, but the branch holds no half-made change.

## Work map

- D1 (three samples run from start to merge with a stand-in, among the runner's tests): C3, C4. Open.
- D2 (the samples cover every case of `separate-runner.md#samples`): C3, C4. Open.
- D3 (no `package.json` outside `.runner/` in the Python and the shell sample): possible since C1; C3 and C4 show it. Open.
- D4 (`init` in an empty repository gives a project whose story the runner builds, tested): C5. Open.
- D5 (`doctor` names each thing missing or wrong, with its command): C5. Open.
- D6 (a settings page section for a new project, which the test follows): C5. Open.
- D7 (`npm run verify -- --changed` passes): each cluster; the full `verify` passed at phase 1's end. Open.

Clusters:

- C1 (D3): landable. Done. The runner works from `.runner/node_modules/story-runner/`, in a project with no `package.json` and no `node_modules` of its own.
- C2 (D1, D2): landable. Done. The sites the story lists under *Where the code still names this repo's checks*.
- C3 (D1, D2, D3): landable. The harness (a project made from a sample, a stand-in `claude` on the `PATH`) and the shell sample.
- C4 (D1, D2, D3): landable. The Python and the TypeScript sample.
- C5 (D4, D5, D6, D7): landable. `init`, `doctor`, the settings page's section, and the test that follows it.

Forecast at phase 1: five phases, the size of 5 kept: C1 and C2 in phase 1, then C3, C4 and C5, and one for what the samples find wrong in the runner.

## Done items that hold

None yet.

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

## Clusters left

1. C3 (D1, D2, D3), about 100k. New: `runner/samples/shell/` (its `.runner/project.json`, `.runner/package.json`, a check script and a story or two), a stand-in for `claude`, a harness module under `runner/src/lib/` and its test under `runner/src/`. It reads `runner/src/lib/installed-project.ts`, `runner/src/lib/run-queue-procs.ts` (`runAgent`), `runner/src/conduct.ts` (`launchProcess`), `runner/src/lib/models/adapters/claude-cli.ts` (`usageWindows`) and `runner/src/run-queue.ts` (`main`, 1208 on). It covers a story of two phases, a parked story and its answer, and a restart in the middle of a phase. `docs/meta/code-layout.md` (the bullet *The runner's tests*) gets a sentence on the samples.
2. C4 (D1, D2, D3), about 90k. New: `runner/samples/python/` and `runner/samples/typescript/`, on C3's harness. Python covers a failed gate and its fix, and a conflict at the merge; TypeScript, with `quick`, `failures` and `rerun`, a failure the main branch has too, and a restart in the middle of a merge.
3. C5 (D4, D5, D6, D7), about 90k. New: `runner/src/init.ts` and `runner/src/doctor.ts` with their tests; `runner/src/lib/runner-commands.json`, `runner/src/lib/runner-scripts.ts`, `package.json` (scripts, if this project calls them), `runner/docs/project-settings.md` (a section *Starting a project*, after *Where the runner is*).

## Open files

- `runner/src/lib/installed-project.ts`: `LEFT_OUT` already leaves out `runner/samples/`; C3 builds its harness on `installRunner`.
- `runner/docs/project-settings.md`: the section of C5.

## Facts

- `runner/src/lib/checkout-root.ts`: `INSTALLED_DIR = ".runner/node_modules/story-runner"`, `INSTALLED: boolean` (this code lies under a `node_modules`), `RUNNER_DIR: string` (`runner`, or `INSTALLED_DIR`), `PIN_FILES = [".runner/package.json", ".runner/package-lock.json"]`, `PROJECT_ENV = "STORY_RUNNER_PROJECT"`, `rootFrom(start: string): string`, `checkoutRoot(): string`. An installed runner works for the nearest project from its working folder up, or the one `PROJECT_ENV` names, which `launch.mjs` sets from `CLAUDE_PROJECT_DIR`.
- `runner/src/lib/runner-commands.ts`: `COMMANDS`, `PROGRAM = ".runner/node_modules/.bin/story-runner"`, `hasNpmScripts(root: string): boolean`, `inProjectForm(root: string, text: string, installed = INSTALLED): string`, `commandLine(root: string, command: string): string` (for a message that names a command, as `doctor`'s do), `ownCommand(command: string, args: readonly string[] = []): string[]`.
- `runner/src/lib/installed-project.ts`: `installRunner(root: string): void` copies the runner as npm would install it, with its packages linked, so no test reaches the network. Start a command with `spawnSync(join(root, PROGRAM), [command, ...args], { cwd: root })`. `runner/src/story-runner.test.ts` does all this, in about 7 s.
- The project's form is used by `setup`, `procedure` and a phase owner's prompt. The log lines, the hooks' reasons and the other commands' messages still say `npm run …` in a project with no scripts. C5's `doctor` uses `commandLine`; the rest is not a Done item.
- The agent is started as `spawn("claude", …)` from the `PATH`: by `conduct` for a phase (`-p <prompt>`, in the run worktree), by `runAgent` for the merger, the retro, the applier and the auditor, and by `usageWindows` for a reading. A phase whose reading fails waits in its slot, so the stand-in must answer that call too.
- `usage-window` keeps each reading in the project's `tmp/state/rate-limits.json`. The runner writes under `tmp/`, so a project ignores `tmp/`, and also `.runner/node_modules` with no slash after it, since a worktree has a link there.
- `seedWorktree` links `.runner/node_modules` into every worktree of a project with an installed runner. `.runner/agent-rules.json` is optional.
- `pushMain` returns `NO_ORIGIN` in a repository without that remote, and the merge goes on. `push: false` in the settings turns the merge's push off. This project's `.runner/project.json` must not name `push` before the running runner knows it.
- `blockingDirtyPaths` passes over a Markdown file only under the backlog's or the plans' folder, or where `checks.full.ignores` matches it.
- `REPO_DRIVERS` and the `AGEBEN_ROUTINE_*` names, which the story lists, were gone from the runner before this story.
- `reportFields` takes `verify: PASS`, or the last `PASS` or `FAIL` of the `- Checks:` line.

## Decisions settled

- **Where the samples keep the runner** (autonomous, following the design): `.runner/node_modules/story-runner/`, with `.runner/package.json` as the pin, since `separate-runner.md#package` says so. A copy at `runner/` would put a `package.json` outside `.runner/`.
- **How a project without npm scripts calls the runner's commands** (autonomous, following the design): `story-runner <command>`, the package's one program, by its path in the project. A project whose `package.json` has a `backlog` script keeps `npm run <command>`.
- **An `outline` of the runner's own** (autonomous, code shape): its agents and pages name that command, and only this project had it. `runner/src/outline.ts` gives a file's size, a Markdown file's headings and `--cluster`; this project keeps its own.
- **Pushing `main`** (autonomous, following the design): the setting `push`, on by default as today.
- **Which left-over notes stop a phase** (autonomous, following the story's list): those that the `full` check reads, by `checks.full.ignores`.
- **A general change or one site at a time** (autonomous): general for C1, one module that knows where the runner is and how it is called.
