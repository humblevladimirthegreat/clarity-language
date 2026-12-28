# The runner in a folder of its own: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 4 done (C1, C2, C3 and C4).

**Landable cut:** C4: D3, D4 and D7 hold through it.

**Files:** `runner/`, `scripts/`, `src/repo-paths.ts`, `src/tmp-paths.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.claude/settings.json`, `.runner/project.json`, `.devcontainer/post-start.sh`, `docs/meta/procedures/`, `docs/meta/run-recordings.md`, `docs/meta/project-settings.md`, `docs/meta/meta-docs.md`, `docs/meta/code-layout.md`, `docs/meta/testing.md`, `AGENTS.md`

## Work map

- D1 (everything that moves is under `runner/`, with tests, pages and a `package.json`): C2 the code and its tests (done), C3 the packages that `runner/package.json` names (done), C5 the pages. Open.
- D2 (the edge check, both ways): C3 made the imports' half, `lint runner edge`; C6 adds the half on paths a file of `runner/` names, once C5 has moved the pages. Open.
- D3 (own copies of the small helpers; no unrelated script imports from `runner/`): C1, C2 and C3. Holds.
- D4 (this repo's scripts use an exported function or a command, each export with its promise): C3. Holds.
- D5 (type check, lint and tests pass in an empty folder): C4 made the type check, the lint, the test command and the sample project; three tests still read a page that C5 moves. C5. Open.
- D6 (no file of `runner/` names the project, and a check keeps it so): C6. Open.
- D7 (the short names work as before): C2, checked again in C7. Holds.
- D8 (a reload takes the runner from the old place to the new, rehearsed on a second clone): C7. Open.
- D9 (`npm run verify -- --changed` passes): every cluster. Open.

Clusters, in order:

- C1 (D3): landable. Done: the runner's code imports none of this project's own, but for shared helpers.
- C2 (D1, D3, D7): landable. Done: the code and its tests are in `runner/src/`, with copies of the shared helpers in `runner/src/lib/`.
- C3 (D2, D3, D4): landable. Done: the exports, and the lint of the edge both ways for imports.
- C4 (D5): landable. Done: the runner's own settings for TypeScript and ESLint, its test command on a sample project, and the tests that read this project's files.
- C5 (D1, D5): landable. The runner's pages to `runner/docs/`, and the last three tests of the copied folder.
- C6 (D2, D6): landable. The names of this project out of the code and the tests, and the lint that keeps them out.
- C7 (D7, D8, D9): landable. The rehearsal on a second clone, and the landing.

Forecast: seven phases of about 300k (C1 and C2 took two, C3 one, C4 one; C5; C6; C7), against a size of 3.

## Done items that hold

- D3 and D4: `lint runner edge` passes in the full `verify` (phase 3): no file outside imports past `exports`, and each exported name has its sentence. `scripts/lib/live-process.ts`, `main-env-file.ts` and `models/adapters/claude-cli.ts` are this project's own copies.
- D7: each short name of `package.json` names its file in `runner/src/`, and `lint cli entries` passes on every one (phase 2). C7 tries them again in the second clone.

## Closed files

These hold what C1, C2 and C3 made. Nothing in them is open but the respell of C5 and C6.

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
- `runner/src/exports/locks.ts`
- `runner/src/exports/worktrees.ts`
- `runner/src/exports/units.ts`
- `runner/src/exports/backlog-paths.ts`
- `runner/src/exports/project.ts`
- `runner/src/exports/backlog.ts`
- `runner/src/exports/procedures.ts`
- `runner/src/exports/checks.ts`
- `runner/src/exports/passes.ts`
- `runner/src/exports/spend.ts`
- `runner/src/exports/testing.ts`
- `runner/src/exports/hooks.mjs`
- `runner/src/hooks/project-rules.mjs`
- `runner/src/hooks/bash-denials.mjs`
- `runner/src/fold-run-state.ts`
- `scripts/lib/live-process.ts`
- `scripts/lib/live-process-fake.ts`
- `scripts/lib/main-env-file.ts`
- `scripts/lib/models/adapters/claude-cli.ts`
- `scripts/npm-ci.mjs`
- `scripts/npm-ci.test.ts`
- `runner/tsconfig.json`
- `runner/eslint.config.js`
- `runner/src/runner-ui/tsconfig.json`
- `runner/src/test.mjs`
- `eslint.config.js`
- `runner/src/hooks/guard-long-output.mjs`
- `runner/src/hooks/guard-long-read.mjs`
- `runner/src/hooks/guard-long-read.test.ts`
- `runner/src/hooks/parser-missing.test.ts`
- `scripts/hooks/grammar-prose.mjs`
- `scripts/hooks/grammar-prose.test.ts`
- `scripts/hooks/parser-missing.test.ts`
- `scripts/full-check.ts`
- `scripts/lib/full-check-output.ts`

## Clusters left

- C5 (D1, D5): the 19 general pages (`GENERAL_PAGES` in `scripts/lib/general-names.ts`) of `docs/meta/procedures/`, `docs/meta/run-recordings.md` and `docs/meta/project-settings.md`, to `runner/docs/`, with every link and cite: about 105 files of `runner/src/`, 25 of `scripts/`, 24 of `docs/backlog/` (epics and stories only), 18 of `docs/meta/`, 8 of `.runner/rules/`, 8 of `.claude/agents/` (written by `npm run setup` from `runner/agents/` and `.runner/agents/`), and `.gitattributes`, `.env.example`, `README.md`, `AGENTS.md`, `.devcontainer/post-start.sh`. Never read the pages whole: one script moves them and rewrites the links. The code that knows the folder is under *The pages' folder* below.
- C6 (D2, D6): `scripts/lib/general-names.ts`, `scripts/lint-runner-edge.ts` (a rule on the paths a file of `runner/` names) and `runner/src/lib/runner-script-names.test.ts`, and the 106 files of `runner/src/` that name the language.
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

**The edge.** `scripts/lint-runner-edge.ts` (job `lint runner edge`, `docs/meta/code-layout.md#runner-edge`) checks every import, `new URL(…, import.meta.url)` and count of folders up from `import.meta`; `FORWARDS` names the seven forwarding files. Its `edgeFindings(sources: ReadonlyMap<string, string>, pkg: RunnerPackage): EdgeFinding[]` takes the sources by path, so C6's rule on named paths goes in the loop over `runner/` there. A package that a file of `runner/` imports is in `runner/package.json`, with this repo's version.

- A module of `runner/src/exports/` holds one `export { name } from …` a line, each under its sentence, and nothing else.
- `isReadThrough` (`scripts/lib/git-scene.ts`) lets `verify --changed` find a test through an exported module.
- `projectRules(root = checkoutRoot())` (`runner/src/hooks/project-rules.mjs`) loads `hooks.bash` of the settings; `bashDenial(input, rules = projectRules)` is async and asks them too.
- `worktrees.handBack` is a new setting: the files `fold-run-state --caches` copies back at a merge, which were a list in the runner's code.
- `writeCheckResult(file, result)` (`runner/src/lib/run-queue-world.ts`) writes a scene's check result; `RUNNER_SCRIPTS` and `PAGE_SCRIPTS` are in `runner/src/lib/runner-scripts.ts`.
- Still by path: `hooks/guard-long-read.mjs` starts `scripts/outline.ts`, and `hooks/parser-missing.test.ts` runs this project's two hooks. `hooks/deny-stdin-read.test.ts` and `heavy-lock.test.ts` name parts of this project in sample text only (C6).

**The copied folder.** `npm --prefix runner test` (`runner/src/test.mjs`, `--keep`, `FILE…` from the runner's folder) copies `runner/sample/` to a temporary folder, puts a copy of the runner in it as `runner/`, links the packages, makes a repository, runs `setup` and runs the tests there: about 80 s. `checkoutRoot()` needs no change for it. The same tests run on this project's settings in `npm test`, so a test must pass on both: it takes an area, a hub or a path that both `.runner/project.json` and `runner/sample/.runner/project.json` name (areas `language`, `engine`, `learner`, `workflow`, `tooling`), or makes its own. `npm run full-check -- --check runner-alone` runs it from here.

- On 2026-12-28 the whole folder was copied out of the repo and installed with `npm install`: `npm run typecheck` and `npm run lint` pass, and all but 3 of 2575 tests. The three, for C5: `runner/src/lib/backlog-decisions.test.ts` reads `docs/meta/procedures/decisions.md`, `runner/src/lib/project-settings.test.ts` reads `docs/meta/project-settings.md`, and `runner/src/hooks/bash.test.ts` (*keeps the joined context under the harness's limit*) needs the general pages' tagged sections. Each reads its page from `runner/docs/` then.
- To try the copy again: `git ls-files -co --exclude-standard` in `runner/`, through `tar`, into an empty folder outside the repo, then `npm install`, `npm run typecheck`, `npm run lint` and `npm test` there.

**The pages' folder (C5).** Code that holds it: `GENERAL_DIR` in `runner/src/lib/project-rules.ts:14` (exported by `exports/procedures.ts`), `PAGE_DIRS` in `runner/src/procedure.ts:64` and its help at line 48, `PAGE_SPECS` in `runner/src/lib/meta-docs-pages.ts:22` and in `scripts/lib/meta-docs-pages.ts:22`, `procedureArg` in `runner/src/hooks/guard-long-output.mjs` and its test, `ownerAdvice` in `runner/src/hooks/guard-long-read.mjs` (it passes over `docs/meta/procedures/`), and the file names in `scripts/lib/meta-docs-content.ts:25-44`, `scripts/lib/meta-docs-identifiers.ts:58-59`, `scripts/lib/meta-docs-retired.ts:67` and `scripts/lint-life-writes.ts:18`. The project's own procedure pages stay in `docs/meta/procedures/`, so a page named bare is looked for in both. A general page's link to a page of this project's is refused already (`general-names`), but a link from `docs/meta/` into `runner/docs/` changes its depth.

**The forwarding files** (`scripts/run-queue.ts`, `runner-ui.ts`, `conduct.ts`, `usage-window.ts`, `run-story.ts`, `backlog.ts`, `hooks/launch.mjs`) set `process.argv[1]` to the file in `runner/src/` and import it, so its entry guard holds. They and `checkoutFile`'s fallback go once no process, session or branch from before the move is left: say so in the story `runner-repository` when C7 lands.

**The reload (C7).** The live launcher respawns `process.argv[1]`, `scripts/run-queue.ts`, at every reload until the user launches it again, and the runner's page respawns `scripts/runner-ui.ts` the same way. Between the merge and the reload, the old child still starts `scripts/conduct.ts`, `scripts/usage-window.ts` and `scripts/run-story.ts` in checkouts that may already be on the new `main`. It reads `git show HEAD:scripts/lib/backlog-store-version.json` after the merge; a miss is logged and changes nothing.

**The names** (C6): C4 took this project's facts out of `guard-long-output`, `guard-long-read`, `parser-missing.test.ts`, `story-areas.test.ts` and the scene `unit-worktree`, whose generators are now `sets`, `generate:api`, `rows`, `exceptions`, `unassigned`, `readers` and `catalog`. The list of names is `NAMES` in `scripts/lib/general-names.ts`, which checks the pages and the agents today. Before C4: 861 hits in 106 files, most in tests: `grammar` 300, `engine-diff` 103, `parser` 72, `lexicon` 66, `ageben` 55. `hooks/procedure-at-edit.mjs` (1031 lines) holds this project's own advice for each command, such as `grammar-rows` and `data-files`: that text belongs in a file of the project's that the hook reads: a new setting beside `hooks.bash`, since the hook runs on edits too. `hookSettings(root = checkoutRoot())` (`runner/src/hooks/project-rules.mjs`) gives the settings' `hooks`; `exports/hooks.mjs` now gives `checkCall(input)`, whose `printed` is `{ path, lines }[]`, and `firstForAgent(name, input, dir?)`.

**Left as they were:** paths in `docs/backlog/done/`, `docs/plans/run-state/`, `docs/meta/optimization-ledger.md` and `docs/backlog/follow-ups.md`, which are records.

## Decisions settled

- **The runner's tests run in a copy of a sample project that holds a copy of the runner** (autonomous, code shape), not on a variable that names a project: the copy has the layout a project has, so nothing in the runner knows it is under test.
- **The tests also keep running on this project's settings, in `npm test`** (autonomous, code shape): they are this project's only check that its settings and the runner agree.
- **`hooks.longScripts` and `hooks.wholePages` are new settings, and the stage-page nudge is a rule of this project's** (`scripts/hooks/grammar-prose.mjs`; autonomous, following the design): the epic leaves the hooks about the project to the project.
- **The runner has rules of its own for eslint, `runner/eslint.config.js`** (autonomous, code shape): eslint takes the config nearest a file, so the copy and this repo lint the runner alike.
- **The proof that the runner's tests stand alone is a check of `full-check`, `runner-alone`** (autonomous, code shape): 80 s is too much for each build, and a story that changes the runner can run it.
- **A project reaches the runner by modules made for it, `runner/src/exports/`, not by the runner's own files** (autonomous, code shape): a list of exports that named whole files would promise every function in them.
- **The caches a merge hands back are a setting, `worktrees.handBack`** (autonomous, following the design): the epic leaves the caches of the project's checks to the project.
- **The rule on paths that `runner/` names waits for C6** (autonomous, order of work): most of the 1,843 paths are the pages C5 moves and the names C6 takes out.
- **The layout is `runner/src/`, `runner/docs/`, `runner/agents/`** (autonomous, code shape): the code keeps its relative shape, and the folder is what the later repository's root holds.
- **A file outside reaches the runner by a relative import of a file that `runner/package.json`'s `exports` names** (autonomous, code shape), not by a package name: a worktree links the main checkout's `node_modules`, so a name would resolve to the main checkout's runner and not the worktree's.
- **`verify`, `build`, `npm test` and the other heavy checks import the runner's exported locks and memory guard** (autonomous, following the design): the epic moves the machine's locks to the runner, and a check that takes one of its slots has to do with it.
- **Every merge driver that is not git's own counts as the project's** (autonomous, following the design): the runner cannot know a project's list, and the doctor already stops on a driver that git's config lacks. It names `npm run prepare` as the fix where the project has that script.
- **A forwarding file at each old path that a running process or session names** (autonomous, following the design): the epic wants no story lost at the reload, and each is three lines.
- **`conduct` and `usage-window` run on the code of the worktree they start in, as before** (autonomous, following the design): the main checkout's install comes with the package.
- **`scripts/merge-drivers/` and `outline` stay in this project** (autonomous, following the design): the first reads the lexicon and the sidebar, the second the grammar pages.
