# Tips from the lean-tests-recorded-git build

**Status:** IDEA, 2026-12-13. Retro of `lean-tests-recorded-git` (phase 2, a session build in session `4d8cb877`, 23 leaves, 36.3M weighted tokens, 207 min). The `--land` gate skipped the retro, but the build was unusual: it crashed the container once and was resumed, four leaves needed continuations, and checks that ran late found errors.

**Related:** `scripts/test-times.ts`, `.claude/agents/worker.md`, `scripts/unit-worktree.ts`, `scripts/lint-test-git.ts`, [conducting.md](../../../meta/procedures/conducting.md)

## Problem

1. **Git starts per test file were counted by hand (about 1.1M weighted tokens and 24 critical-path minutes).** The Definition of Done needed git counts before and after, and no tool gives them. The owner wrote a logging `git` wrapper (main calls 44 to 46). To pin each call to a file, it ran a full `npm test -- -- --test-isolation=process` (call 46), which crashed the container: a 23.6-minute gap, then a resume (calls 48 to 50, 163k). The user then banned `npm test`, and the owner added the refusal now in `scripts/test.mjs` (calls 63 to 79, 441k). That refusal is already in place and needs no fix. Later the owner wrote more wrappers (`q2/bin`, `q3/bin`), because the procs test clears `GIT_*` env and broke the first one. Full-run calls logged as `?` (a shard runs many files in one process) then cost about 330k tokens and 6 minutes to trace (calls 345 to 360 and 389 to 396). Almost every leaf (22 of 23) ran its own before-and-after count. Each copied the old file with `git show HEAD:… > X.oldcount.test.ts` and ran both under the wrapper: 2 to 4 calls each, about 50k per leaf (sampled in C6-queue-a calls 70 to 72, C6-report-a calls 53 to 64 and C6-queue-b call 112), or about 1M in all. One flag on an existing script would have made each count a single call, about 15k per leaf, and the crash would not have happened.
2. **Lint and scan errors in new files were found only by the final full run and verify (about 670k weighted tokens and about 10 critical-path minutes).** The owner's shared leaf brief (`tmp/scratch/recorded-git-brief.md`) listed four lint commands and said *No `verify` or `build`*. That was written during the `npm test` ban and kept after the ban was lifted. So no leaf ran `npm run verify -- --changed`. That check runs `lint unused results`, `lint meta docs` (retired terms, size records) and the tests that list a changed folder. The owner never ran it either: it checked each merge with one `npm test -- FILE` at a time. The full run then failed two repo scans (`main-commit-scan`, `backlog-store-scan`), fixed in main calls 361 to 378 (about 290k). The first full verify failed on `lint unused results` in 17 scene files, two retired terms, and `testing.md` over its size records for the second time. The fixes, re-recording 18 modules and a second full verify took calls 403 to 423 (about 380k). Each leaf could have fixed its own scene files during its run, at about 150k in all and off the critical path.
3. **Leaves sized past their context had to be continued (about 400k weighted tokens, estimated).** C6-queue-a was blocked on `run-queue-world.ts`, outside its files, and was continued as C6-world and then C6-merge. C6-cli-d ran out of context on `runner-ui.test.ts` (C6-ui continued it). C6-runstory-c stopped halfway through `run-story-land.test.ts` (C6-runstory-d). C6-queue-b was blocked again on the world (C6-cli-c). Before their first edit, the five continuations spent 116k to 388k each, 1.17M in all, much of it re-reading files their predecessors had read. *Shared reads* gives `run-queue-world.ts` a carry of 262k across 7 agents, `runner-ui.test.ts` 125k and `run-story-land.test.ts` 92k. With leaves sized and ordered so that the shared helper went first, perhaps a third of that would have been spent.
4. **`unit-worktree merge` re-picked a leaf's pre-rebase commits after the story branch was rebased (about 160k weighted tokens and 3 minutes).** `pendingOn` (`scripts/unit-worktree.ts` line 137) picks `rev-list --right-only --cherry-pick HEAD...<branch>`. A story commit whose rebase changed its patch (here `testing.md`) no longer matches its old copy, so it is picked again and conflicts. The owner aborted (main call 307), checked by hand with `git cherry` (calls 309 to 311), cherry-picked by hand after that, and reran a test and test-doc-reads that had run on the half-applied tree. The merge should have cost one call.

## Sketch

1. **`test-times --compare FILE --git`** (`scripts/test-times.ts`). With `--git`, each side's run puts a logging `git` first on `PATH`. The log path comes from an env var outside `GIT_*` (such as `TEST_TIMES_GIT_LOG`), so a test that clears `GIT_*` keeps it. Each side's line gains its git starts, and the output also gives each test's starts when the reporter can attribute them. The old copy already runs alone, so the attribution is exact. A worker that converts a test then counts with one call, and nobody runs a full suite to attribute counts. Confidence: medium. **Tier:** unattended. **Probe:** `bash /GIT_LOG_FILE|QLOG_FILE|oldcount\.test/` or `bash /test-times -- --compare .*--git/`
2. **The worker always ends with the scoped check** (`.claude/agents/worker.md`, line 26). Replace *If it says nothing and you edited files, run `npm run verify -- --changed --allow-generate` … at the end* with: *When you edited files, end with `npm run verify -- --changed --allow-generate` (Bash timeout 270000 ms) even when your prompt lists other checks: they add to it. "No verify" in a prompt means no full verify; skip the scoped check only when the prompt names `--changed` itself.* Confidence: medium. **Tier:** unattended. **Probe:** `worker: bash /lint-test-hooks\.ts|lint-fallbacks\.ts|lint-test-git\.ts/`
3. **Leaves sized past their context.** No small fix fits: sizing a leaf by the tokens of the files it rewrites, and giving a shared helper (here the run-queue world) to its own leaf before the leaves that use it, is a planning rule that needs more than one run's evidence. **Tier:** opportunity: leaf-sized-past-its-context, about 400k weighted tokens per run with a large test-conversion leaf
4. **Merge from the fork point** (`scripts/unit-worktree.ts`, `pendingOn`). Pick `rev-list --reverse --no-merges <fork>..<branch>`, with `<fork>` the `head` in the unit's `tmp/state/unit-fork.json`. Keep the current `HEAD...<branch>` form only when that file is missing. Add a test with a story commit that a rebase changed. Confidence: high. **Tier:** needs-user: it changes which commits the merge tool picks. **Probe:** `bash /cherry-pick --abort/`

## Open questions

- **Should `npm test` itself catch a git start an unmarked test makes?** `lint:test-git` reads imports. It missed a start through a library default (`run-story-fire` → `routineEnv` → `mainEnvFile`) and a repo scan that listed pages through git (`meta-docs-shape`). Only the full run's git log found them, at the end. The options are (a) a preload in `npm test` that wraps `child_process` and fails a test file that spawns `git` without `// test-git: real`, (b) widening the lint to follow imports into library defaults, or (c) neither, relying on sketch 1's counts. **Recommendation:** (a), because it catches every path and needs no wrapper, but it touches every test run, so it is for the user. Confidence: low.
- **Should the owner also run the scoped check after each leaf merge?** [conducting.md](../../../meta/procedures/conducting.md#quiet-verification) already says the owner checks each cluster with `verify --changed`. On a committed merge that means `--since main`, which re-checks the whole branch each time. **Recommendation:** rely on sketch 2, since the leaves' own scoped checks would have caught every late error here. Confidence: medium.
- **Does `verify --changed` run the repo scans for a new file under `scripts/lib/git-scenes/`?** It runs the tests that list a changed file's folder (`scripts/lib/folder-tests.ts`), but whether `main-commit-scan` and `backlog-store-scan` count as listing that folder was not checked. If they do not, sketch 2 still catches the lint errors (most of the cost), but not the two scan failures.

## Ledger watch

- OPT-026: not exercised, a session build has no runner session; its 9 procedure reads were all sections through `npm run procedure`
- OPT-051: harm, 7 `deny-stdin-read` fires on leaves; at least 3 denied an unquoted `$f`/`$T` set earlier in the same command (C6-runstory-d, C6-queue-b, C6-ui), which zsh does not drop, so the command would not have blocked; 9 `diagnose-background` fires (8 in the session, 1 in a leaf)
- OPT-065: no effect, one `lookup-chain` fire in the session near call 15; one-lookup chains still cost 111k later (calls 293 to 298)
- OPT-066: not exercised, the token-report tests ran only in per-file checks (C6-report-a, C6-report-b, the owner), and both full verifies took under 2 min
- OPT-070: not exercised, no `verify --changed` ran in the session or its leaves; the two matches were full `verify -- --since main` runs
- OPT-071: promote, after the session's `lookup-chain` fire its one-lookup chains of three turns cost 111k (calls 293 to 295 at 56k, 296 to 298 at 55k), over the 50k trigger
- OPT-073: not exercised, the leaves' `git show HEAD:… > *.oldcount.test.ts` copies counted git starts, not times, which `--compare` does not cover (sketch 1)
- OPT-076: not exercised, a session build has no handoff gate
- OPT-085: not exercised, trigger not met: across 23 leaves, never more than two ran at once
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-077: not exercised, probe matched nothing
- OPT-078: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
