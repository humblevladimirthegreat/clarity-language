# Run queues: this project

## The grant launcher in the dev container
<a id="grant-launcher-here"></a>
<!-- when: adds=granted-commands -->

- **Where it runs.** The launcher `npm run run-queue-grants` runs in the dev container, started by `.devcontainer/post-start.sh`.

## The setup of a checkout
<a id="setup-here"></a>
<!-- when: adds=dependency-sync -->

- **What it means.** A checkout is set up when its `node_modules` match its own `package-lock.json`.
- **The setup** (`checks.setup`) is `scripts/npm-ci.mjs`, a heavy run ([slots](../node_modules/story-runner/docs/slots.md#slots)), install scripts included.
- **The hooks' own package.** The hooks read commands with an npm package. While it is missing, the one Bash call they let through is a lone command that installs it, the setup or `npm ci` ([the shell reader](../../docs/meta/code-layout.md#shell-reader)).

## What a session's command at reload may not do
<a id="reload-denials-here"></a>
<!-- when: adds=commands-at-reload -->

- **A release.** `run-queue` refuses a session's command at reload that makes a release, as this project's hook denies it ([releases](../../docs/meta/releases.md)).

## What may be edited in the main checkout
<a id="main-checkout-edits-here"></a>
<!-- when: adds=beside-the-runner -->

- **The notes** that may be changed in the main checkout while the runner runs are the files under `docs/` outside `docs/grammar/`, and those under `.runner/node_modules/story-runner/docs/`: editor notes, the runner's pages, story files and the rest of the backlog.

## WSL and the dev container
<a id="wsl-and-dev-container"></a>
<!-- when: adds=two-machines -->

- **The two machines** that share the clone are WSL and the dev container. From WSL, a command in the container runs as its user `node`: `docker exec -u node -w <worktree> <container> …`.

## The lint of a story's life
<a id="life-writes-here"></a>
<!-- when: adds=places -->

- **The lint** that fails on code that changes a story's life any other way than by the table is `npm run lint:life-writes`.

## The checks at the merge
<a id="merge-checks-here"></a>
<!-- when: adds=the-merge -->

- **The whole check** (`checks.full`) is the full `npm run verify`.
- **The narrower check** of a later round (`checks.full.since`) is `npm run verify -- --since <main's commit it took in>`.
- **Extra checks** (`checks.extra`): there are none.

## Pushing main
<a id="pushing-main-here"></a>
<!-- when: adds=what-the-merge-records-and-pushes -->

- **Pushing `main` deploys nothing** ([releases](../../docs/meta/releases.md)).

## The gate's commands
<a id="gate-commands-here"></a>
<!-- when: adds=the-gate -->

- **The commands** of `checks.full.gate` are `npm run verify -- --since main --reuse`, whose new errors count against the baseline the owner took at the phase's start, and then the full `npm test`.
- **A reused run.** `verify` gives the verdict of the owner's last full `verify` instead of building when only the backlog, plan and `tmp/` folders changed since, and each test file the branch changed has a current [doc-reads record](../../docs/meta/test-caches.md#result-cache) (its `--help` says how). When that run had no failed test either, its result says that it stands for the whole check, and the runner skips `npm test`.
- **Errors by file.** A changed test file with no current doc-reads record fails the gate whoever owns the file (`always`). The failed tests of `verify` are left to `npm test` (`later`).
- **Failed tests.** `npm test` writes no result, so the runner asks `checks.failures` what failed in it.

## The tags the edit-time hook reads
<a id="section-tags-here"></a>
<!-- when: adds=the-edit-time-hook -->

- **The tags** of a section, `edits=` and `runs=` among them, are described in [sections by task](../../docs/meta/meta-docs.md#sections-by-task).
