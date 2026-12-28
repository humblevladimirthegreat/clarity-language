# The runner in a folder of its own: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 done (C1).

**Landable cut:** C1: no Done item holds through it alone.

**Files:** `runner/`, `scripts/`, `src/repo-paths.ts`, `src/tmp-paths.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.claude/settings.json`, `.runner/project.json`, `.devcontainer/post-start.sh`, `docs/meta/procedures/`, `docs/meta/run-recordings.md`, `docs/meta/project-settings.md`, `docs/meta/meta-docs.md`, `docs/meta/code-layout.md`, `docs/meta/testing.md`, `AGENTS.md`

## Work map

- D1 (everything that moves is under `runner/`, with tests, pages and a `package.json`): C2 the code and its tests, C4 the `package.json`, C5 the pages. Open.
- D2 (the edge check, both ways): C3. Open.
- D3 (own copies of the small helpers; no unrelated script imports from `runner/`): C1, C2 and C3. Open.
- D4 (this repo's scripts use an exported function or a command, each export with its promise): C3. Open.
- D5 (type check, lint and tests pass in an empty folder): C4. Open.
- D6 (no file of `runner/` names the project, and a check keeps it so): C6. Open.
- D7 (the short names work as before): C2, checked again in C7. Open.
- D8 (a reload takes the runner from the old place to the new, rehearsed on a second clone): C7. Open.
- D9 (`npm run verify -- --changed` passes): every cluster. Open.

Clusters, in order:

- C1 (D3): landable. Done: the runner's code imports none of this project's own, but for shared helpers.
- C2 (D1, D3, D7): landable. One script moves the code and its tests to `runner/src/`, copies the shared helpers, and rewrites the imports, the paths and the short names.
- C3 (D2, D3, D4): landable. The exports, and the lint of the edge both ways.
- C4 (D5): landable. The package, and the tests that read this project moved out of it or put on scenes of their own.
- C5 (D1): landable. The runner's pages to `runner/docs/`.
- C6 (D6): landable. The names of this project out of the code and the tests, and the lint that keeps them out.
- C7 (D7, D8, D9): landable. The rehearsal on a second clone, and the landing.

Forecast: four phases of about 300k (C1 and C2; C3 and C4; C5 and C6; C7 and what is left over), against a size of 3, so no resize.

## Done items that hold

None yet.

## Closed files

These hold what C1 made or cut. C2 moves them; nothing else in them is open but the respell of C5 and C6.

- `scripts/lib/page-headings.ts`
- `scripts/lib/snapshot-worktree.ts`
- `scripts/lib/git-attributes.ts`
- `scripts/lib/clip.ts`

## Clusters left

- C2 (D1, D3, D7, D9): the move, by one script. Files: `scripts/`, `runner/src/`, `package.json`, `tsconfig.json`, `eslint.config.js`, `.claude/settings.json`, `runner/hooks.json`, `.runner/project.json`, `.gitattributes`, `.devcontainer/post-start.sh`.
- C3 (D2, D3, D4): `runner/package.json` with its `exports`, the edge lint, and the scripts that import from the runner (under *Facts*).
- C4 (D1, D5): `runner/`'s settings for TypeScript and ESLint, its test command, and the tests that read this project.
- C5 (D1): the general pages of `docs/meta/procedures/` (`GENERAL_PAGES` in `scripts/lib/general-names.ts`), `docs/meta/run-recordings.md` and `docs/meta/project-settings.md`, to `runner/docs/`, with every link and cite.
- C6 (D6): `scripts/lib/general-names.ts` and `scripts/lib/runner-script-names.test.ts`, and the 106 moved files that name the language.
- C7 (D7, D8, D9): the rehearsal on a second clone, and the landing.

## Open files

None.

## Facts

**What moves.** `node tmp/scratch/set.mjs` in this worktree exports `MOVE` (570 files, tests and scenes included), `tmp/scratch/a5.mjs` `COPY` and `RUN`, and `tmp/scratch/graph.mjs` the import graph (`g`, `rev`); git ignores the folder. The rule, if they are gone: the import closure of these commands, with the tests and git scenes of what it holds:

- `scripts/`: `run-queue`, `conduct`, `backlog`, `land`, `run-story`, `runner-ui`, `launch-driver`, `run-queue-grants`, `unit-worktree`, `fold-run-state`, `usage-window`, `run-stats`, `machine-load`, `token-report`, `optimize`, `optimization-ledger`, `setup`, `procedure`, `agent-rules`, `record-runs`; `scripts/lib/`: `unit-cap`, `handoff-check`; `scripts/runner-ui/`; every hook but `deny-prettier`, `deny-release` and `check-new-skills`.
- Take `scripts/merge-drivers/` out of `MOVE` (the set still lists it): it reads this project's data, and nothing in the runner imports it now.
- Data beside the code that moves too: `scripts/lib/backlog-store-version.json`, `scripts/lib/backlog-clusters-fixture.txt`, `scripts/lib/run-recordings/`, `scripts/lib/run-story-routine.md`, `scripts/lib/models/models.json` (a copy), and the `scripts/lib/git-answers/` file of each scene that moves.
- `outline` stays: it reads grammar pages. The general pages name it (`RUNNER_SCRIPTS` in `general-names.ts`).

**The shared helpers.** By who imports them now:

- Only the runner, so they move whole: `git-line-stats`, `temp-checkout`, `main-commit` (with its scene and test), `models/adapters/claude-cli`.
- Both sides, so the runner takes a copy: `src/assert.ts`, `src/fs-required.ts`, `src/define-cli.mjs` (and its `.d.mts`), `src/repo-paths.ts`, `src/tmp-paths.ts`; in `scripts/lib/`: `git-run`, `checkouts`, `git-files`, `git-status`, `jsonl`, `write-atomic`, `load-env`, `closed-pipe`, `cluster-size`, `markdown-outline`, `lock-drift`, `clip`, `models/registry`, `models/provider`, `models/names`, `models/adapters/openai-compatible`, `meta-docs-types`, `meta-docs-pages`.
- For the tests, both sides: `git-scene`, `git-replay`, `git-mock`, `git-record`, `test-repo`, `test-git`, and `scripts/record-git.ts`. `git-scene.ts` fixes `SCENES_DIR` and `ANSWERS_DIR` under `scripts/lib/`.
- The copies' ties to look at: the runner's `repo-paths` needs no `pageRelPath` (`grammarFile` goes), and its `REPO_ROOT` is the nearest folder above with a `package.json`, which `runner/package.json` would now answer: take the root as `checkoutRoot()` in `scripts/lib/this-project.ts` does. This project's `cluster-size` reads `FOLLOW_UPS_FILE` from `plan-paths`, and its `models/registry` reads `mainEnvFile` from `unit-cap`.

**Who here has to do with the runner,** and so imports an export:

- Its locks, memory guard and `wave-active`: `build.mjs`, `test.mjs`, `verify.ts`, `engine-diff.ts`, `sweep.ts`, `forms.ts`, `full-check.ts`, `checkpoint-pack.mjs`, `english-helper-recall.ts`, `run-heavy.mjs`, `npm-ci.mjs` (runs before there is a `node_modules`, on plain `node`), `test-times.ts`, `lib/unit-baseline.ts`, `lib/plan-record-file.ts`, `lib/test-tmpdir.ts`, `lib/engine-diff-record.ts`, `lib/verify-snapshot.ts`, `lib/full-check-run.ts`.
- The snapshot worktree: `lib/verify-snapshot.ts`, `lib/sweep-base.ts`, `lib/full-check-blame.ts`, `verify.ts`.
- The backlog's folders and checks (`plan-paths`, `backlog-standing`, `backlog-decisions`, `story-areas`, `check-passes`): the `retie` and `lint` scripts, `page-refs.ts`, `release.ts`, `lib/backlog-decision-check.ts`, `lib/test-cost.ts`, `lib/verify-reuse.ts`, `lib/full-check-passes.ts`, `backlog-data.test.ts`.
- The rest: `lib/verify-result.ts` (`checkResultSchema`), `lib/meta-docs-tasks.ts` and `lint-meta-docs.ts` (procedures), `lib/design-search/spending.ts` (token prices), `lib/design-search/build-run.ts` (`addUnits`).

**What looks for code by path** and must learn `runner/`: `tsconfig.json` and `eslint.config.js` (`codeFiles`), `TEST_PATTERNS` (`scripts/lib/test-files.ts`), `TEST_ROOTS` (`changed-scope.ts`), `deps.ts` (two lists), `hygiene.ts`, `hygiene-linters.ts`, `link-rewrite.ts`, `meta-docs-code-cites.ts`, `meta-docs-identifiers.ts` (`SOURCE_DIRS`), `meta-docs-paths.ts`, `meta-docs-retired.ts` (paths of scenes), `meta-docs-content.ts`, `retie-inputs.ts`, `lint-fallbacks.ts` (`JS_DIRS`, `PROJECTS`), `lint-form-literals.ts`, `lint-unused-results.ts`, `lint-workarounds.ts`, `lint-life-writes.ts`, `lint-test-children.ts`, `lint-test-git.ts`, `test-git.ts`, `page-readers.ts`, `build-jobs.ts` (`tsc runner-ui`, eslint's folders), the `typecheck` script; and the path-keyed files `test-doc-reads.json`, `test-times.tsv`, `test-processes.tsv`, `test-cost-allow.tsv`, `hygiene-allow.tsv`.

**Where the runner finds itself by path:** `run-queue-procs.ts` (`scripts/conduct.ts`, `scripts/usage-window.ts`), `run-story-launch.ts` (`scripts/run-story.ts`), `backlog-priority-grant.ts` (`scripts/backlog.ts`), `runner-ui.ts` (`backlog-doctor.ts`), `nudge-leaf-cap.mjs`, `run-queue-reload.ts` (`runnerCode`'s `entry`, `STORE_VERSION_FILE`), `run-recording-world.ts` and `run-queue-world.ts` (two sample paths), `runner-setup.ts` (`runner/agents`, `runner/hooks.json`), `agent-rules.ts` (`RULE_FILES`), `project-rules.ts` (`GENERAL_DIR`), `launch.mjs` (its compile cache, `../../tmp`). `ownScript` uses the npm short names and needs no change.

**The reload (C2, C7).** The live launcher respawns `process.argv[1]`, which is `scripts/run-queue.ts`, at every reload until the user launches it again, and the runner's page respawns `scripts/runner-ui.ts` the same way. Between the merge and the reload, the old child still starts `scripts/conduct.ts`, `scripts/usage-window.ts` and `scripts/run-story.ts` in checkouts that may already be on the new `main`. So C2 leaves a forwarding file at each of these, at `scripts/backlog.ts`, and at `scripts/hooks/launch.mjs`, which sessions started before the merge still name: a missing hook file exits 1, and that lets the call through. The entry guards compare `import.meta.url` with `argv[1]`, so a forwarding file has to call an exported `main`. The old child reads `git show HEAD:scripts/lib/backlog-store-version.json` after the merge; a miss is logged and changes nothing.

**Hooks.** `launch.mjs` finds a hook only beside itself, and `.claude/settings.json` runs `check-new-skills`, a hook of this project's, through it. `.runner/project.json` (`hooks.bash`) names `deny-prettier` and `deny-release` by path.

**The tests that read this project** (C4): `agent-rules`, `hooks/bash`, `hooks/launch`, `hooks/procedure-at-edit` (every meta page), `hooks/guard-long-read`, `hooks/guard-long-output`, `runner-setup`, `story-areas`, `backlog-decisions`, `agent-decisions`, `backlog-files`, `optimization-ledger`, `run-queue-reload`, and 26 that read `.runner/project.json`. `fold-run-state.test.ts` imports `build-job-cache` and `test-cache`, `run-queue.test.ts` and the `cli-run-queue` scene `verify-result`, two hook tests `test-imports`, and `project-rules.test.ts` `meta-docs-tasks`.

**The names** (C6): 861 hits in 106 moved files, most in tests: `grammar` 300, `engine-diff` 103, `parser` 72, `lexicon` 66, `ageben` 55. `hooks/procedure-at-edit.mjs` (1031 lines) holds this project's own advice for each command, such as `grammar-rows` and `data-files`: that text belongs in a file of the project's that the hook reads.

**From C1.** Declarations:

- `page-headings.ts`: `headingText(raw: string): string`, `githubSlug(title: string): string`
- `clip.ts`: `LINE_WIDTH`, `clip(line: string): string`, `clipTo(line: string, width: number): string`
- `snapshot-worktree.ts`: `snapshotPath(root, git?, suffix?): string`, `removeSnapshot(root, git?, suffix?): void`, `makeSnapshot(root, head, git?, suffix?): string`
- `git-attributes.ts`: `isOwnDriver(merge: string): boolean`, `mergeAttributes(attributes: string)`, `gitAttributeDrivers(attributes: string): string[]`
- Deleted: `scripts/merge-drivers/attributes.ts`.

## Decisions settled

- **The layout is `runner/src/`, `runner/docs/`, `runner/agents/`** (autonomous, code shape): the code keeps its relative shape, and the folder is what the later repository's root holds.
- **A file outside reaches the runner by a relative import of a file that `runner/package.json`'s `exports` names** (autonomous, code shape), not by a package name: a worktree links the main checkout's `node_modules`, so a name would resolve to the main checkout's runner and not the worktree's.
- **`verify`, `build`, `npm test` and the other heavy checks import the runner's exported locks and memory guard** (autonomous, following the design): the epic moves the machine's locks to the runner, and a check that takes one of its slots has to do with it.
- **Every merge driver that is not git's own counts as the project's** (autonomous, following the design): the runner cannot know a project's list, and the doctor already stops on a driver that git's config lacks. It names `npm run prepare` as the fix where the project has that script.
- **`scripts/merge-drivers/` and `outline` stay in this project** (autonomous, following the design): the first reads the lexicon and the sidebar, the second the grammar pages.
