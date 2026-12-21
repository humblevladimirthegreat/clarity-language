# cloud-rebase-between-phases: handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (fetch `origin/main` before each fresh phase and rebase a branch behind it; the test world proves a branch behind and one not): C1, open.
- D2 (a conflict goes to the run merger; one it cannot settle is a stop, recorded and pushed; a test proves the stop): C1, open.
- D3 (done the rebase way: every push after a rebase is `--force-with-lease`, never `--force`; a test proves it): C1, open.
- D4 (`cloud-runs.md#in-the-session` states the rule in place of the no-rebase sentence; `runs.md#rebase-between-phases` names the cloud session): C2, open.

- C1 (D1, D2, D3): not landable (the runner rebases in the cloud while `cloud-runs.md#in-the-session` still says no rebase runs between phases).
- C2 (D4): landable.

Forecast: C1 ~39k, C2 ~3k by `outline --cluster`, one phase; the story's `size` is 1, so no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1, D2, D3), the code and its tests:
   - `scripts/lib/run-queue-modes.ts`: `CloudMode.rebaseBeforePhase` (now a no-op, line 228) and `CloudMode.push` (lines 235-257); the class comment (lines 140-145) and `RunMode.rebaseBeforePhase` (line 91).
   - `scripts/lib/run-queue-phases.ts`: export `mainMoved` (lines 949-952); the comment of `rebaseBeforePhase` (lines 1020-1026).
   - `scripts/lib/run-queue-planning.ts:171` and `scripts/lib/run-queue-park.ts:56`: comments that say a cloud run never rewrites the branch it pushed.
   - `scripts/run-queue-cloud.test.ts`: fake-world tests (a rest fetches nothing; the fetch before each fresh phase) and the scene tests.
   - `scripts/lib/git-scenes/run-queue-cloud.ts`: scenes on real git with an origin: behind then not behind, a lease refused, a conflict the merger cannot settle; root's HEAD detached, as a cloud clone's is never `main`.
   - `scripts/lib/git-answers/run-queue-cloud.json`: re-recorded with `npm run record-git`.
2. C2 (D4), the docs: `docs/meta/procedures/cloud-runs.md:58` (the sentence *No rebase runs between phases …*), `docs/meta/procedures/runs.md:133`.

## Open files

none.

## Facts

- The proxy takes `--force-with-lease` (`cloud-runs.md#what-the-design-rests-on`), so the rebase way is built; the merge way is not.
- The run merger (`.claude/agents/run-merger.md`) rebases onto local `main`, never `origin/main`, and the gate and the phase owner read `--since main`: so the cloud brings the clone's local `main` to `origin/main` first, and the local rebase code runs unchanged.
- In the cloud the store is the branch's record file, a tracked file in the clone: a write since the last push leaves it modified, which would hold the rebase off as a dirty tree.
- Approach check: none called for (one change, not cases of a recipe).

## Decisions settled

- **How main is brought in** (autonomous, code shape): `git fetch origin main:main` in the clone, then the local runner's `rebaseBeforePhase` onto local `main`. Rebasing onto `origin/main` directly would leave local `main` behind, so the gate's `verify --since main`, the phase owner's checks and the run merger (which rebases onto local `main`) would read `main`'s new commits as the story's. The fetch refuses a non-fast-forward and a checked-out `main`, so it never loses a commit.
- **A failed fetch** (autonomous, code shape): logged, and the rebase waits for a later phase, as for a dirty tree; the landing's rebase takes `main` in either way.
- **The run's own files** (autonomous, code shape): when `main` moved, the record and the log are committed before the dirty check, so only the phase's own changes hold the rebase off.
- **The lease** (autonomous, code shape): the explicit `--force-with-lease=run/<id>:<sha>`, `<sha>` being `origin/run/<id>` as the session last pushed or fetched it before the rebase, held until a push goes through; set only when the rebase moved the branch's tip, in a `finally`, so a stop thrown after the rebase pushes with it too.
- **A rebase left in progress at a stop** (autonomous, code shape): aborted before the stop's push, so the record commits on the branch's tip and reaches `origin`.
