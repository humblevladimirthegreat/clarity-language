# Session builds: this project

## The worktree's packages
<a id="worktree-packages"></a>
<!-- when: adds=worktree -->

- **The `setup` check** syncs the worktree's packages with its `package-lock.json` ([dependency sync](../node_modules/story-runner/docs/queues.md#dependency-sync)).

## The baseline
<a id="baseline"></a>
<!-- when: adds=building -->

- **The baseline.** Start `npm run verify -- --baseline --reuse --snapshot` once, at the start, in the worktree, with `--harness` when the Definition of Done names `npm run engine-diff -- --diff` ([quiet verification](../node_modules/story-runner/docs/conducting.md#quiet-verification)), unless the story is [docs-only](conducting.md#docs-only). Edit at once: the first scoped check waits for the baseline.

## The check before landing
<a id="check-before-landing"></a>
<!-- when: adds=landing -->

- **The `full` check** is the full `npm run verify`, started in the background with the same Bash timeout as [the baseline](../node_modules/story-runner/docs/conducting.md#quiet-verification).
- **A [docs-only](conducting.md#docs-only) story** runs `npm run verify -- --since main` instead.

## The check before a stop
<a id="check-before-a-stop"></a>
<!-- when: adds=stopping -->

- **The `full` check** before the handoff is the full `npm run verify`.
