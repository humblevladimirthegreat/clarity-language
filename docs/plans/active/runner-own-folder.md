# The runner in a folder of its own: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 2 done (C1 and C2).

**Landable cut:** C2: D7 holds through it.

**Files:** `runner/`, `scripts/`, `src/repo-paths.ts`, `src/tmp-paths.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.claude/settings.json`, `.runner/project.json`, `.devcontainer/post-start.sh`, `docs/meta/procedures/`, `docs/meta/run-recordings.md`, `docs/meta/project-settings.md`, `docs/meta/meta-docs.md`, `docs/meta/code-layout.md`, `docs/meta/testing.md`, `AGENTS.md`

## Work map

- D1 (everything that moves is under `runner/`, with tests, pages and a `package.json`): C2 the code and its tests (done), C4 the `package.json`, C5 the pages. Open.
- D2 (the edge check, both ways): C3. Open.
- D3 (own copies of the small helpers; no unrelated script imports from `runner/`): C1 and C2 made the copies; C3 checks it. Open.
- D4 (this repo's scripts use an exported function or a command, each export with its promise): C3. Open.
- D5 (type check, lint and tests pass in an empty folder): C4. Open.
- D6 (no file of `runner/` names the project, and a check keeps it so): C6. Open.
- D7 (the short names work as before): C2, checked again in C7. Holds.
- D8 (a reload takes the runner from the old place to the new, rehearsed on a second clone): C7. Open.
- D9 (`npm run verify -- --changed` passes): every cluster. Open.

Clusters, in order:

- C1 (D3): landable. Done: the runner's code imports none of this project's own, but for shared helpers.
- C2 (D1, D3, D7): landable. Done: the code and its tests are in `runner/src/`, with copies of the shared helpers in `runner/src/lib/`.
- C3 (D2, D3, D4): landable. The exports, and the lint of the edge both ways.
- C4 (D5): landable. The package, and the tests that read this project moved out of it or put on scenes of their own.
- C5 (D1): landable. The runner's pages to `runner/docs/`.
- C6 (D6): landable. The names of this project out of the code and the tests, and the lint that keeps them out.
- C7 (D7, D8, D9): landable. The rehearsal on a second clone, and the landing.

Forecast: four phases of about 300k (C1 and C2; C3 and C4; C5 and C6; C7 and what is left over), against a size of 3, so no resize.

## Done items that hold

- D7: each short name of `package.json` names its file in `runner/src/`, and `lint cli entries` passes on every one (phase 2). C7 tries them again in the second clone.

## Closed files

These hold what C1 and C2 made. Nothing in them is open but the respell of C5 and C6.

- `runner/src/lib/page-headings.ts`
- `runner/src/lib/snapshot-worktree.ts`
- `runner/src/lib/git-attributes.ts`
- `runner/src/lib/clip.ts`
- `runner/src/lib/checkout-root.ts`
- `runner/src/lib/repo-paths.ts`
- `runner/src/lib/tmp-paths.ts`
- `runner/src/lib/this-project.ts`
- `runner/src/lib/tsx-child.ts`
- `runner/src/lib/git-scene.ts`
- `runner/src/hooks/launch.mjs`
- `scripts/run-queue.ts`
- `scripts/runner-ui.ts`
- `scripts/conduct.ts`
- `scripts/usage-window.ts`
- `scripts/run-story.ts`
- `scripts/backlog.ts`
- `scripts/hooks/launch.mjs`

## Clusters left

- C3 (D2, D3, D4): the `exports` of `runner/package.json`, a lint of the edge both ways (`scripts/`, a job in `scripts/lib/build-jobs.ts`), the files of this project that import from the runner, and the runner's files that still import from the project (both under *Facts*).
- C4 (D1, D5): `runner/package.json`'s dependencies, `runner/`'s own settings for TypeScript and ESLint, its test command, and the tests that read this project.
- C5 (D1): the general pages of `docs/meta/procedures/` (`GENERAL_PAGES` in `scripts/lib/general-names.ts`), `docs/meta/run-recordings.md` and `docs/meta/project-settings.md`, to `runner/docs/`, with every link and cite.
- C6 (D6): `scripts/lib/general-names.ts` and `scripts/lib/runner-script-names.test.ts`, and the 106 files of `runner/src/` that name the language.
- C7 (D7, D8, D9): the rehearsal on a second clone, and the landing.

## Open files

None.

## Facts

**Where things are.** What was `scripts/X` of the runner is `runner/src/X`; the shared helpers' copies are in `runner/src/lib/` (`src/assert.ts` is `runner/src/lib/assert.ts`). `scripts/` keeps its own helpers. `scripts/run-heavy.mjs` moved too, since `project-checks.ts` starts it. `git-line-stats`, `temp-checkout`, `main-commit` and `models/adapters/claude-cli` moved whole. `runner/package.json` has a name, `"private": true` and the one script `record-git`; `npm --prefix runner run record-git -- NAME` records the runner's scenes, `npm run record-git` this project's, and `npm run release` checks both.

**Declarations.**

- `runner/src/lib/checkout-root.ts`: `PROJECT_SETTINGS_FILE`, `checkoutRoot(): string`. It imports node's own modules only, since every Bash call loads it: never import `project-settings.ts` (and so zod) from what a hook loads.
- `runner/src/lib/repo-paths.ts`: `REPO_ROOT`, the project's root.
- `runner/src/lib/tsx-child.ts`: `tsxChild(script: string, args?: readonly string[]): { command: string; args: string[] }`, `runnerFile(name: string): string` (absolute, in this install), `checkoutFile(cwd: string, name: string): string` (from `cwd`, falling back to `scripts/<name>` in a worktree whose branch is older than the move).
- `launch.mjs` takes a hook's name, or a project's hook by its absolute path; `.claude/settings.json` wires `check-new-skills` so.

**The edge, from outside (C3).** What this project's files import from `runner/src/`, tests included:

- `lib/heavy-lock.mjs`, `lib/mem-guard.mjs`, `lib/wave-active.ts`, `lib/heavy-lock-fake.ts`, `lib/live-process.mjs`, `lib/live-process-fake.ts`, `lib/snapshot-worktree.ts`, `lib/check-passes.ts`, `lib/tsx-child.ts`: the locks and long checks. `scripts/npm-ci.mjs` loads `heavy-lock.mjs` on plain `node` with no `node_modules`.
- `lib/plan-paths.ts` (19 places), `lib/backlog-standing.ts`, `lib/backlog-files.ts`, `lib/backlog-decisions.ts`, `lib/story-areas.ts`, `lib/run-queue-taken-up.ts`: the backlog.
- `lib/project-checks.ts`, `lib/phase-gate.ts`, `lib/this-project.ts`, `lib/project-rules.ts`, `lib/procedure-sections.ts`, `procedure.ts`, `lib/token-report-story.ts`, `lib/token-report-parse.ts`, `unit-worktree.ts`, `lib/unit-cap.ts`, `lib/models/adapters/claude-cli.ts`, `lib/git-attributes.ts`, `lib/main-commit.ts`, `lib/run-queue-world.ts`, `lib/run-queue-reload.ts`.
- The project's hooks `deny-prettier`, `deny-release` and `check-new-skills`: `hooks/rules.mjs`, `hooks/shell-read.mjs`, `hooks/fail-closed.mjs`, `hooks/fire-log.mjs`, `hooks/deny-run-queue.mjs`.
- Three are the copies' ties, to cut where it is cheap: `scripts/lib/cluster-size.ts` (`FOLLOW_UPS_FILE`), `scripts/lib/models/registry.ts` (`mainEnvFile`, `claudeCliProvider`).
- The forwarding files import past the exports by design: the lint names them, each with its reason.

**The edge, from inside (C3 and C4).** What `runner/src/` still imports from the project: `hooks/bash-denials.mjs` (`deny-prettier`, `deny-release`: it can read `hooks.bash` as `bash.mjs` does), and the tests `fold-run-state`, `run-queue`, `hooks/bash`, `hooks/deny-stdin-read` (the engines), `hooks/procedure-at-edit`, `lib/models/registry` (`scripts/models.ts`), `lib/project-rules`, with the scene `cli-run-queue` (`verify-result.ts`). By path: `hooks/guard-long-read.mjs` starts `scripts/outline.ts`, `lib/heavy-lock.test.ts` copies `scripts/npm-ci.mjs`, `hooks/parser-missing.test.ts` runs the project's two hooks.

**The forwarding files** (`scripts/run-queue.ts`, `runner-ui.ts`, `conduct.ts`, `usage-window.ts`, `run-story.ts`, `backlog.ts`, `hooks/launch.mjs`) set `process.argv[1]` to the file in `runner/src/` and import it, so its entry guard holds. They and `checkoutFile`'s fallback go once no process, session or branch from before the move is left: say so in the story `runner-repository` when C7 lands.

**The reload (C7).** The live launcher respawns `process.argv[1]`, `scripts/run-queue.ts`, at every reload until the user launches it again, and the runner's page respawns `scripts/runner-ui.ts` the same way. Between the merge and the reload, the old child still starts `scripts/conduct.ts`, `scripts/usage-window.ts` and `scripts/run-story.ts` in checkouts that may already be on the new `main`. It reads `git show HEAD:scripts/lib/backlog-store-version.json` after the merge; a miss is logged and changes nothing.

**The tests that read this project** (C4): `agent-rules`, `hooks/launch`, `hooks/procedure-at-edit` (every meta page), `hooks/guard-long-read`, `hooks/guard-long-output`, `runner-setup`, `story-areas`, `backlog-decisions`, `agent-decisions`, `backlog-files`, `optimization-ledger`, `run-queue-reload`, and 26 that read `.runner/project.json`, besides those the edge names.

**The names** (C6): 861 hits in 106 files, most in tests: `grammar` 300, `engine-diff` 103, `parser` 72, `lexicon` 66, `ageben` 55. `hooks/procedure-at-edit.mjs` (1031 lines) holds this project's own advice for each command, such as `grammar-rows` and `data-files`: that text belongs in a file of the project's that the hook reads.

**Left as they were:** paths in `docs/backlog/done/`, `docs/plans/run-state/`, `docs/meta/optimization-ledger.md` and `docs/backlog/follow-ups.md`, which are records.

## Decisions settled

- **The layout is `runner/src/`, `runner/docs/`, `runner/agents/`** (autonomous, code shape): the code keeps its relative shape, and the folder is what the later repository's root holds.
- **A file outside reaches the runner by a relative import of a file that `runner/package.json`'s `exports` names** (autonomous, code shape), not by a package name: a worktree links the main checkout's `node_modules`, so a name would resolve to the main checkout's runner and not the worktree's.
- **`verify`, `build`, `npm test` and the other heavy checks import the runner's exported locks and memory guard** (autonomous, following the design): the epic moves the machine's locks to the runner, and a check that takes one of its slots has to do with it.
- **Every merge driver that is not git's own counts as the project's** (autonomous, following the design): the runner cannot know a project's list, and the doctor already stops on a driver that git's config lacks. It names `npm run prepare` as the fix where the project has that script.
- **A forwarding file at each old path that a running process or session names** (autonomous, following the design): the epic wants no story lost at the reload, and each is three lines.
- **`conduct` and `usage-window` run on the code of the worktree they start in, as before** (autonomous, following the design): the main checkout's install comes with the package.
- **`scripts/merge-drivers/` and `outline` stay in this project** (autonomous, following the design): the first reads the lexicon and the sidebar, the second the grammar pages.
