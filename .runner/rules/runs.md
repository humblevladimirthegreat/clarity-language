# Runs: this project

## The specialists
<a id="project-specialists"></a>
<!-- when: adds=roles -->

- **The specialists here** are `checkpoint-writer` and `style-editor`.

## A run worktree's packages and builds
<a id="worktree-packages-and-builds"></a>
<!-- when: adds=running-in-a-worktree -->

- **Not under `tmp/worktrees/`.** Heavy builds refuse to start in a unit worktree, and a run worktree made there counts as one.
- **What to link.** `node_modules`, `.runner/node_modules` and `.venv`, to the main checkout's. When the worktree's `package-lock.json` needs packages of its own, remove the `node_modules` link and run `npm ci` in the worktree ([dependency sync](../node_modules/story-runner/docs/queues.md#dependency-sync)).
- **What to copy.** `tmp/cache/` and `tmp/state/`.
- **The heavy-build lock.** The run worktree has a lock of its own, shared with its unit worktrees, so its builds never wait on the lock of the main checkout or of another run. Each of several runs at once runs its own full build.

## The check before the merge
<a id="check-before-the-merge"></a>
<!-- when: adds=merging-the-run-branch -->

- **The `full` check** is the full `npm run verify`, run in the run worktree.
- **What it doesn't read:** `docs/meta/`, `.runner/node_modules/story-runner/docs/`, `docs/backlog/`, `docs/plans/` and root Markdown. When `main`'s new commits change only these, the merge needs no verify.

## The report's checks line
<a id="report-checks-line"></a>
<!-- when: adds=phase-report -->

- **`- Checks:`** holds the phase's final verify line, with its `verify:`, as in `- Checks: verify: PASS …`.

## Dirty paths and the gate
<a id="dirty-paths-and-gate"></a>
<!-- when: adds=after-each-phase -->

- **Dirty paths the run goes on with.** Of the paths that `checks.full.ignores` names, only Markdown under `docs/meta/`, `.runner/node_modules/story-runner/docs/`, `docs/backlog/` or `docs/plans/` is let through. The build doesn't read it (`npm run build` is skipped for it, per `AGENTS.md`). Any other dirty path stops the run, a grammar page and root Markdown included.
- **The gate's commands** are `npm run verify -- --since main --reuse` and the full `npm test`.
