# The runner in a folder of its own: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1, preflight.

**Landable cut:** none (no cluster is built yet).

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

- C1 (D3): landable. The runner's imports of this project's own code are cut while it still sits in `scripts/`.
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

None yet.

## Clusters left

- C1 (D3): the files under *Facts* that import this project's code.
- C2 (D1, D3, D7, D9): `scripts/` and `runner/src/`, `package.json`, `.claude/settings.json`, `runner/hooks.json`, `.runner/project.json`.
- C3 (D2, D3, D4): `runner/package.json` and the exports, the edge lint, and the scripts that import from the runner.
- C4 (D1, D5): `runner/`'s settings for TypeScript and ESLint, and the tests that read this project.
- C5 (D1): the general pages of `docs/meta/procedures/`, `docs/meta/run-recordings.md` and `docs/meta/project-settings.md`, and every link to them.
- C6 (D6): `scripts/lib/general-names.ts` and the 106 moved files that name the language.
- C7 (D7, D8, D9): the rehearsal, and the landing.

By the import graph, 259 source files and about 300 tests, scenes and helpers move (`scripts/` commands, `scripts/lib/`, `scripts/hooks/` but for `deny-prettier`, `deny-release` and `check-new-skills`, and `scripts/runner-ui/`). `scripts/merge-drivers/` stays: it is about this project's data.

## Open files

None.

## Facts

- The layout keeps the shape of `scripts/`, so a relative import between two moved files does not change: `scripts/X` to `runner/src/X`, `scripts/lib/X` to `runner/src/lib/X`.
- The runner's code imports this project's own code in eight places only: `procedure-sections.ts`, `page-section.ts` and `old-plans.ts` (`headingText`, `githubSlug`), `run-queue-phases.ts` (`makeSnapshot`, `removeSnapshot`), `backlog-standing.ts` (`readPasses`), `run-queue-reload.ts` (`importsOf`), `src/repo-paths.ts` (`pageRelPath`), `build-output.ts` (`crashedShards`, `issueLines`, `stripAnsi`), and `backlog-doctor.ts` (the merge drivers' install).

## Decisions settled

- **The layout is `runner/src/`, `runner/docs/`, `runner/agents/`** (autonomous, code shape): the code keeps its relative shape, and the folder is what the later repository's root holds.
- **A file outside reaches the runner by a relative import of a file that `runner/package.json`'s `exports` names** (autonomous, code shape), not by a package name: a worktree links the main checkout's `node_modules`, so a name would resolve to the main checkout's runner and not the worktree's.
- **`verify`, `build`, `npm test` and the other heavy checks import the runner's exported locks and memory guard** (autonomous, following the design): the epic moves the machine's locks to the runner, and a check that takes one of its slots has to do with it.
