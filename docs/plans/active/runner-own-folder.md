# The runner in a folder of its own: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 6 done (C1 to C6, and the first part of C8).

**Landable cut:** C6: D1, D3, D4, D5 and D7 hold through it.

**Files:** `runner/`, `scripts/`, `src/repo-paths.ts`, `src/tmp-paths.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.claude/settings.json`, `.runner/project.json`, `.devcontainer/post-start.sh`, `docs/meta/procedures/`, `docs/meta/run-recordings.md`, `docs/meta/project-settings.md`, `docs/meta/meta-docs.md`, `docs/meta/code-layout.md`, `docs/meta/testing.md`, `docs/meta/agents-md.md`, `AGENTS.md`, `README.md`, `.runner/`, `.claude/agents/`, `.gitattributes`, `.env.example`

## Work map

- D1 (everything that moves is under `runner/`, with tests, pages and a `package.json`): C2 the code, C3 the packages, C5 the pages. Holds.
- D2 (the edge check, both ways): C3 made the imports' half, `lint runner edge`; C9 adds the half on the paths a file of `runner/` names. Open.
- D3 (own copies of the small helpers; no unrelated script imports from `runner/`): C1, C2 and C3. Holds.
- D4 (this repo's scripts use an exported function or a command, each export with its promise): C3. Holds.
- D5 (type check, lint and tests pass in an empty folder): C4 and C5. Holds.
- D6 (no file of `runner/` names the project, and a check keeps it so): C6 the edit hook's advice (done), C8 the names in the code (done), then in the sample text, and the check. Open.
- D7 (the short names work as before): C2, checked again in C7. Holds.
- D8 (a reload takes the runner from the old place to the new, rehearsed on a second clone): C7. Open.
- D9 (`npm run verify -- --changed` passes): every cluster. Open.

Clusters, in order (C8 was split from C6 by its size):

- C1 (D3): landable. Done.
- C2 (D1, D3, D7): landable. Done.
- C3 (D2, D3, D4): landable. Done.
- C4 (D5): landable. Done.
- C5 (D1, D5): landable. Done: the runner's 21 pages are in `runner/docs/`.
- C6 (D6): landable. Done: this project's advice is in `scripts/hooks/`, and `hooks.advice` names it.
- C8 (D6): landable. The first part is done and is landable too: the code takes the project's agents, commands, kinds of file and name from the settings. Left: the names in tests, scenes, comments and a few messages, and the check on names.
- C9 (D2): landable. The paths outside `runner/` that its code and pages name, and the rule on them.
- C7 (D7, D8, D9): landable. The rehearsal on a second clone, and the landing.

Forecast: nine phases (six done; C8; C9; C7), against a size of 3.

## Done items that hold

- D3 and D4: `lint runner edge` passes in the full `verify` (phase 3): no file outside imports past `exports`, and each exported name has its sentence. `scripts/lib/live-process.ts`, `main-env-file.ts` and `models/adapters/claude-cli.ts` are this project's own copies.
- D1: `lint:anchors` and `lint meta docs` pass on the pages in `runner/docs/` (phase 5).
- D5: on 2026-12-28 (phase 5) the folder was copied out of the repo and installed with `npm install`: type check and lint pass, and all 2575 tests. In phase 6, `npm --prefix runner test` passes with 2548 (27 tests moved to `scripts/hooks/`).
- D7: each short name of `package.json` names its file in `runner/src/`, and `lint cli entries` passes on every one (phase 2). C7 tries them again in the second clone.

## Closed files

These hold what C1 to C6 and the first part of C8 made. Nothing in them is open but the names that C8 and C9 take out.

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
- `runner/src/procedure.ts`
- `runner/src/lib/project-rules.ts`
- `runner/src/lib/meta-docs-pages.ts`
- `scripts/lib/meta-docs-pages.ts`
- `scripts/lib/meta-docs-code-cites.ts`
- `scripts/lib/doc-reads.ts`
- `scripts/lib/meta-docs-sizes.json`
- `scripts/lib/meta-docs-task-sizes.json`
- `scripts/lint-anchors.ts`
- `scripts/lint-md-balance.mjs`
- `scripts/page-refs.ts`
- `runner/src/hooks/procedure-at-edit.mjs`
- `runner/src/hooks/procedure-at-edit.test.ts`
- `runner/src/lib/git-scenes/procedure-at-edit.ts`
- `scripts/hooks/edit-advice.mjs`
- `scripts/hooks/edit-advice.test.ts`
- `scripts/hooks/summary-notes.mjs`
- `scripts/hooks/summary-notes.test.ts`
- `runner/src/lib/report-commands.ts`
- `runner/src/lib/report-commands.test.ts`
- `runner/src/lib/git-line-stats.ts`
- `runner/src/lib/git-line-stats.test.ts`
- `runner/src/lib/live-activity.ts`
- `runner/src/lib/run-story-fire.ts`
- `runner/src/hooks/count-calls.mjs`
- `runner/src/hooks/guard-worktree-cd.mjs`
- `runner/src/hooks/deny-generic-agent.mjs`
- `runner/src/runner-ui/done-view.ts`

## Clusters left

- C8 (D6): `scripts/lib/general-names.ts` or a new lint beside `scripts/lint-runner-edge.ts`, with its test, and the files of `runner/` that hold a name in sample text or a comment, respelled by one script. Then the check on every file of `runner/`, a recording's story names excepted.
- C9 (D2): `scripts/lint-runner-edge.ts` and its test, `runner/src/lib/meta-docs-pages.ts`, `runner/src/procedure.ts`, `runner/src/lib/plan-paths.ts`, `runner/src/lib/project-rules.ts`, `runner/src/lib/procedure-sections.ts`, `runner/src/optimization-ledger.ts`, `runner/src/optimize.ts`, `runner/src/hooks/guard-long-output.mjs`, `runner/src/hooks/guard-long-read.mjs`, `runner/src/lib/project-settings.ts`, `runner/docs/project-settings.md`, and each other file that names a path outside.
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

**The edge.** `scripts/lint-runner-edge.ts` (job `lint runner edge`, `docs/meta/code-layout.md#runner-edge`) checks every import, `new URL(…, import.meta.url)` and count of folders up from `import.meta`; `FORWARDS` names the seven forwarding files. Its `edgeFindings(sources: ReadonlyMap<string, string>, pkg: RunnerPackage): EdgeFinding[]` takes the sources by path, so C9's rule on named paths goes in the loop over `runner/` there. A package that a file of `runner/` imports is in `runner/package.json`, with this repo's version.

- A module of `runner/src/exports/` holds one `export { name } from …` a line, each under its sentence, and nothing else.
- `isReadThrough` (`scripts/lib/git-scene.ts`) lets `verify --changed` find a test through an exported module.
- `projectRules(root = checkoutRoot())` (`runner/src/hooks/project-rules.mjs`) loads `hooks.bash` of the settings; `bashDenial(input, rules = projectRules)` is async and asks them too.
- `worktrees.handBack` is a new setting: the files `fold-run-state --caches` copies back at a merge, which were a list in the runner's code.
- `writeCheckResult(file, result)` (`runner/src/lib/run-queue-world.ts`) writes a scene's check result; `RUNNER_SCRIPTS` and `PAGE_SCRIPTS` are in `runner/src/lib/runner-scripts.ts`.

**The copied folder.** `npm --prefix runner test` (`runner/src/test.mjs`, `--keep`, `FILE…` from the runner's folder) copies `runner/sample/` to a temporary folder, puts a copy of the runner in it as `runner/`, links the packages, makes a repository, runs `setup` and runs the tests there: about 80 s. `checkoutRoot()` needs no change for it. The same tests run on this project's settings in `npm test`, so a test must pass on both: it takes an area, a hub or a path that both `.runner/project.json` and `runner/sample/.runner/project.json` name (areas `language`, `engine`, `learner`, `workflow`, `tooling`), or makes its own. `npm run full-check -- --check runner-alone` runs it from here.

- To try the copy again: `git ls-files -co --exclude-standard` in `runner/`, through `tar`, into an empty folder outside the repo, then `npm install`, `npm run typecheck`, `npm run lint` and `npm test` there.

**The pages' folder.** The runner's pages are `runner/docs/<name>.md`, all in one folder; `GENERAL_DIR` (`runner/src/lib/project-rules.ts`, exported) is `"runner/docs"`. The project's own procedures stay in `docs/meta/procedures/`, and `npm run procedure` looks for a bare name in `PAGE_DIRS` (`runner/src/procedure.ts`, with a copy in `guard-long-output.mjs`): `runner/docs`, `docs/meta/procedures`, `docs/meta`. Both `meta-docs-pages.ts` scan the new folder, and so do `lint:anchors`, `lint-md-balance`, `page-refs`, `meta-docs-code-cites` and `isTrackedDoc`. `checks.full.ignores` names it.

- A link in `runner/agents/` and `.runner/agents/` is written as from `.claude/agents/`, two folders deep: `../../runner/docs/x.md`.
- A refill story's quoted items stay as on `main`, word for word, since the runner clears `docs/backlog/follow-ups.md` by the quote: leave the `- 20…` lines of `runner-and-procedure-follow-ups-2026-12-28.md` out of any respell.
- A pattern on `docs/backlog` with no slash after it also finds `runner/docs/backlog.md`.

**The forwarding files** (`scripts/run-queue.ts`, `runner-ui.ts`, `conduct.ts`, `usage-window.ts`, `run-story.ts`, `backlog.ts`, `hooks/launch.mjs`) set `process.argv[1]` to the file in `runner/src/` and import it, so its entry guard holds. They and `checkoutFile`'s fallback go once no process, session or branch from before the move is left: say so in the story `runner-repository` when C7 lands.

**The reload (C7).** The live launcher respawns `process.argv[1]`, `scripts/run-queue.ts`, at every reload until the user launches it again, and the runner's page respawns `scripts/runner-ui.ts` the same way. Between the merge and the reload, the old child still starts `scripts/conduct.ts`, `scripts/usage-window.ts` and `scripts/run-story.ts` in checkouts that may already be on the new `main`. It reads `git show HEAD:scripts/lib/backlog-store-version.json` after the merge; a miss is logged and changes nothing.

**The project's advice (C6).** `hooks.advice` names files that export `WARNINGS`, `notes(call, input)` or both; `projectAdvice(root)` (`runner/src/hooks/project-rules.mjs`) loads them, and `decide` of `procedure-at-edit.mjs` takes it as its last parameter, so a scene passes its own (`ADVICE` in the scene file). `hooks.folders` are the top folders beside `docs` and `runner` in which a Bash call's write counts as an edit (`topFolders`). `runner/src/exports/hooks.mjs` exports what the advice and its test need. The runner keeps the warnings about its own code (`store`, `settings-key`, `runner-git`, `git-scene`, `git-commit`), `script-then-check`, `cut-search`, `timed-pairs` and `npm-through-link`.

**The settings of C8's first part.** `hooks.agents` (the project's agents; `agentTypes(hooks)` in `count-calls.mjs`), and `report`, whose lists `queries`, `probes`, `checks` and `reruns` name commands: an npm script by its name or a script file by its path, with the words that must follow it (`commandPattern(entries: readonly string[]): string`, `runner/src/lib/report-commands.ts`). `report.lineKinds` holds the project's kinds of file; `pathKind(path, kinds?)` and `LINE_KINDS` are in `git-line-stats.ts`, whose `LineKind` is now `string`. The routine's keys are `<NAME>_ROUTINE_ID` and `<NAME>_ROUTINE_TOKEN` from the settings' `name`, so `.env` stays as it is. The page's word *parsing Ageben* is gone: such a call shows as *reading*.

**The names (C8).** `NAMES` in `scripts/lib/general-names.ts` and its `projectNames(text): { line, span }[]` still find 1,262 in 196 files of `runner/` (recorded runs left out), and most are any project's: `npm test`, `npm ci`, `npm run verify`, `npm run build`, `src/a.ts`. So the check on code takes a narrower list than the one on pages. Its true names, by count: `grammar` 87, `engine-diff` 62, `docs/grammar` 36, `doc-style` 27, `lexicon` 25, `TODO.md` 22, `ageben` in either case about 20, `style-editor`, `round-trip`, `solver`, `realizer`, `checkpoint-writer`, `reading.mjs`, and paths under `src/interpret/`, `src/grammar/`, `src/parse/`, `src/realize/`, `src/tts/` and `data/lexicon-*`.

- *Parser* is not one: in `runner/` it is the shell's (`unbash`), a schema's or a command line's. *Grammar* in `ledger-probe.ts` is the probe's own.
- The most: `backlog-clusters-fixture.txt` 128, `ledger-probe.test.ts` 37, `guard-long-output.test.ts` 34, `machine-load-history.test.ts` 34, `run-queue-slots.test.ts` 33, `context-threshold.test.ts` 31, `optimization-ledger.test.ts` 29.
- In code that is no test, all in comments, help or messages: `heavy-lock.mjs`, `mem-guard.mjs`, `full-runs-line.ts`, `tmp-paths.ts`, `run-queue-slots.ts:60`, `define-cli.mjs:9`, `backlog.ts:364`, `plan-paths.ts:64`, `token-report.mjs:29`, `unit-worktree.ts:12`, `done-view.ts:127` and `live-stats-view.ts:112` (*engine-diff* in a title the user sees), `run-queue-world.ts:362` and `run-recording-real.ts:25` (a story's name).
- The sample project's areas name `docs/grammar/`, `src/grammar/`, `src/parse/`, `src/interpret/` and `src/tts/` (`runner/sample/.runner/project.json`), since a test takes an area or a path that both settings name. A respelled test takes a path that both know under another name (`docs/meta/`, `scripts/`, `runner/`), or passes its own settings.
- **The way to work:** respell with one script, record each scene file it changes with `npm --prefix runner run record-git -- NAME`, run the tests on this project's settings, then `npm --prefix runner test` (about 80 s), which shows each test that still leans on this project. In phase 6 that found 11 tests in one run.

**Paths outside (C9).** The runner's code and pages, tests aside, name about 80 paths under `scripts/`, `src/`, `data/` and `docs/meta/`: `docs/meta/optimization-ledger.md` in 13 files (the project's ledger, which the runner's tool keeps: a setting, or a folder that every project has), `docs/meta/model-providers.md` in 7, `docs/meta/testing.md` in 6, `docs/meta/code-layout.md`, `docs/meta/meta-docs.md` and `scripts/npm-ci.mjs` in 5 each, `scripts/test.mjs` in 4; `hooks/guard-long-read.mjs` starts `scripts/outline.ts`, and `hooks/parser-missing.test.ts` runs this project's two hooks.

- `PAGE_DIRS`, `PAGE_SPECS`, `isMetaPage`, `EDITOR_NOTE_ROOTS` and `pathKind` name `docs/meta` as the folder of a project's notes, and `RECORD_FILES` (`runner/src/lib/meta-docs-pages.ts`) lists eight of this project's record files: a setting for the notes' folder and its records settles all of them, `folders.notes` being the natural name.
- `GENERAL_NOTES` in `general-names.ts` lets a page link to the ledger and the model registry.
- The rule on paths goes in the loop over `runner/` in `edgeFindings`.

**Approach check:** past the forecast: kept, since C8, C9 and C7 are three different pieces of work and no cases of one recipe.

**Left as they were:** paths in `docs/backlog/done/`, `docs/plans/run-state/`, `docs/meta/optimization-ledger.md` and `docs/backlog/follow-ups.md`, which are records.

## Decisions settled

- **The runner's tests run in a copy of a sample project that holds a copy of the runner** (autonomous, code shape), not on a variable that names a project: the copy has the layout a project has, so nothing in the runner knows it is under test.
- **The tests also keep running on this project's settings, in `npm test`** (autonomous, code shape): they are this project's only check that its settings and the runner agree.
- **`hooks.longScripts` and `hooks.wholePages` are new settings, and the stage-page nudge is a rule of this project's** (`scripts/hooks/grammar-prose.mjs`; autonomous, following the design): the epic leaves the hooks about the project to the project.
- **The runner has rules of its own for eslint, `runner/eslint.config.js`** (autonomous, code shape): eslint takes the config nearest a file, so the copy and this repo lint the runner alike.
- **The proof that the runner's tests stand alone is a check of `full-check`, `runner-alone`** (autonomous, code shape): 80 s is too much for each build, and a story that changes the runner can run it.
- **A project reaches the runner by modules made for it, `runner/src/exports/`, not by the runner's own files** (autonomous, code shape): a list of exports that named whole files would promise every function in them.
- **The caches a merge hands back are a setting, `worktrees.handBack`** (autonomous, following the design): the epic leaves the caches of the project's checks to the project.
- **The rule on paths that `runner/` names is a cluster of its own, C9** (autonomous, order of work): it needs a setting for the notes' folder, and shares few files with the names in sample text.
- **The project's advice at an edit is files that a setting names, beside the runner's own warnings** (autonomous, following the design): the epic leaves the hooks about the project to the project.
- **What the reports know of the project's commands and kinds of file is the setting `report`, and its agents `hooks.agents`** (autonomous, following the design). An agent of the project's that may read a page whole counts no idle calls, which keeps what `style-editor` and `checkpoint-writer` had.
- **The runner's page shows a call of the project's own query tools as *reading*** (autonomous, following the design), where it said *parsing Ageben*: the words are the runner's, and a setting for one word would have to reach the page.
- **The 21 pages are in one folder, `runner/docs/`** (autonomous, code shape): `project-settings.md` and `run-recordings.md` beside the procedures, so `general-names` now checks them too, and its list of pages is the folder.
- **`model-providers.md` and `optimization-ledger.md` stay in this project** (autonomous, following the design): the first is about `scripts/lib/models/`, and the epic leaves the ledger's entries to the project.
- **The advice of the edit hook is a cluster of its own, C6, apart from the other names, C8** (autonomous, order of work): together they pass the 100k at which a cluster is split.
- **The layout is `runner/src/`, `runner/docs/`, `runner/agents/`** (autonomous, code shape): the code keeps its relative shape, and the folder is what the later repository's root holds.
- **A file outside reaches the runner by a relative import of a file that `runner/package.json`'s `exports` names** (autonomous, code shape), not by a package name: a worktree links the main checkout's `node_modules`, so a name would resolve to the main checkout's runner and not the worktree's.
- **`verify`, `build`, `npm test` and the other heavy checks import the runner's exported locks and memory guard** (autonomous, following the design): the epic moves the machine's locks to the runner, and a check that takes one of its slots has to do with it.
- **Every merge driver that is not git's own counts as the project's** (autonomous, following the design): the runner cannot know a project's list, and the doctor already stops on a driver that git's config lacks. It names `npm run prepare` as the fix where the project has that script.
- **A forwarding file at each old path that a running process or session names** (autonomous, following the design): the epic wants no story lost at the reload, and each is three lines.
- **`conduct` and `usage-window` run on the code of the worktree they start in, as before** (autonomous, following the design): the main checkout's install comes with the package.
- **`scripts/merge-drivers/` and `outline` stay in this project** (autonomous, following the design): the first reads the lexicon and the sidebar, the second the grammar pages.
