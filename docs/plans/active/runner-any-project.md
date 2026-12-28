# runner-any-project: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (three samples run from start to merge with a stand-in, among the runner's tests): C3, C4. Open.
- D2 (the samples cover every case of `separate-runner.md#samples`): C3, C4. Open.
- D3 (no `package.json` outside `.runner/` in the Python and the shell sample): C1 makes it possible, C3 and C4 show it. Open.
- D4 (`init` in an empty repository gives a project whose story the runner builds, tested): C5. Open.
- D5 (`doctor` names each thing missing or wrong, with its command): C5. Open.
- D6 (a settings page section for a new project, which the test follows): C5. Open.
- D7 (`npm run verify -- --changed` passes): each cluster. Open.

Clusters, in order:

- C1 (D3): landable. The runner works from `.runner/node_modules/story-runner/`, where the package will be installed, in a project with no `package.json` and no `node_modules` of its own.
- C2 (D1, D2): landable. The sites the story lists under *Where the code still names this repo's checks*.
- C3 (D1, D2, D3): landable. The harness (a project made from a sample, a stand-in `claude` on the `PATH`) and the shell sample.
- C4 (D1, D2, D3): landable. The Python and the TypeScript sample.
- C5 (D4, D5, D6, D7): landable. `init`, `doctor`, the settings page's section, and the test that follows it.

Forecast: five phases, one a cluster but C2, which shares one, and one for what the samples find wrong in the runner. The size of 5 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D3), about 100k: `runner/src/lib/checkout-root.ts`, `runner/src/lib/tsx-child.ts`, `runner/src/lib/runner-scripts.ts`, `runner/src/lib/runner-setup.ts`, `runner/src/setup.ts`, `runner/src/procedure.ts`, `runner/src/agent-rules.ts`, `runner/src/lib/project-rules.ts`, `runner/src/lib/meta-docs-pages.ts`, `runner/src/lib/plan-paths.ts`, `runner/src/lib/run-queue-procs.ts`, `runner/src/lib/run-queue-reload.ts`, `runner/src/lib/retro-pack.ts`, `runner/src/lib/seed-worktree.ts`, `runner/src/hooks/launch.mjs`, `runner/src/hooks/shell-read.mjs`, `runner/src/hooks/deny-run-queue.mjs`, `runner/src/hooks/nudge-leaf-cap.mjs`, `runner/package.json`.
2. C2 (D1, D2), about 35k: `runner/src/lib/live-activity.ts`, `runner/src/conduct.ts`, `runner/src/lib/run-queue-state.ts`, `runner/src/lib/backlog-standing.ts`, `runner/src/hooks/fail-closed.mjs`, `runner/src/hooks/shell-read.mjs`, `runner/src/lib/push-main.ts`, `runner/src/lib/project-settings.ts`, `runner/docs/project-settings.md`.
3. C3 (D1, D2, D3), about 100k: new files under `runner/samples/` and `runner/src/`, `runner/src/test.mjs`, `docs/meta/code-layout.md`.
4. C4 (D1, D2, D3), about 90k: new files under `runner/samples/` and `runner/src/`.
5. C5 (D4, D5, D6, D7), about 90k: new files under `runner/src/`, `runner/docs/project-settings.md`, `runner/package.json`.

## Open files

None.

## Facts

- `REPO_DRIVERS` and the `AGEBEN_ROUTINE_*` names, which the story lists, are gone from the runner already (`runner-own-folder`): the merge drivers are the project's, and `ROUTINE_ID_ENV` comes from the project's name.
- `checkoutRoot` goes up from its own module's folder. A package that a worktree reaches through a link to the main checkout's install resolves to the main checkout, so an installed runner has to go up from the folder it was started in.
- Node strips no types from a file under `node_modules`, and every hook imports `.ts` files with plain `node`.
- `pushMain` (`runner/src/lib/push-main.ts`) fetches from `origin` first, so a repository without that remote fails there.

## Decisions settled

- **Where the samples keep the runner** (autonomous, following the design): `.runner/node_modules/story-runner/`, with `.runner/package.json` as the pin, since `separate-runner.md#package` says so. A copy at `runner/` would put a `package.json` outside `.runner/`.
- **How a project without npm scripts calls the runner's commands** (autonomous, following the design): `story-runner <command>`, the package's one program, by its path in the project. A project whose `package.json` has the scripts keeps `npm run <command>`. What setup writes and what `procedure` prints use the project's form.
- **Pushing `main`** (autonomous, following the design): a setting whose default is what the runner does today, and no push where the repository has no `origin`.
- **A general change or one site at a time** (autonomous): general for C1, one module that knows where the runner is and how it is called.
