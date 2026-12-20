# hygiene-test-cost-runner-spawns: handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not built yet).

## Work map

Every git spawn of the ten files is one call pair: `guardPackSection` in `scripts/lib/retro-pack.ts` calls `mainCheckoutRoot(cwd)` and `memGuardLogPath(cwd)` of `scripts/lib/heavy-lock.mjs` with their default runner (`cleanGit.git`, real git), not the runner's injected `tr.deps.git`, so each retro pack a test reaches spawns `git rev-parse --path-format=absolute --git-common-dir` twice. Measured with a stack-logging preload over all ten files.

- D1 (`hygiene --check test-cost` lists none of the story's files): C1, open.
- D2 (`npm test` passes): C1, open.
- D3 (`verify --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: route the retro pack's guard section through `tr.deps.git`, answer the call in the fake world where a replayed scene does not, keep every assertion; lower or drop the ten files' rows in `scripts/lib/test-processes.tsv`. Files: `scripts/lib/retro-pack.ts`, `scripts/lib/run-queue-world.ts` (only if a replayed scene needs it), `scripts/lib/test-processes.tsv`, the ten test files only if an assertion needs it. Settles D1, D2, D3.

## Open files

none.

## Facts

- `guardPackSection(cwd, since, now)` in `scripts/lib/retro-pack.ts` has one caller, `retroPack` in the same file; `retroPack` is called by `scripts/lib/run-queue-phases.ts:1115` and `scripts/run-story.ts:310`.
- The fake world's git (`scripts/lib/run-queue-world.ts`, `answer`) returns `{ ok: true, out: "" }` for an unknown call, which `gitPath` of `heavy-lock.mjs` reads as null, so the section keeps its text (`the memory guard stopped no job from … on`).

## Decisions settled

- Fix the call in the runner's code (`retro-pack.ts`, outside the story's **Files**), since it bypasses the deps the fake answers: autonomous (Code shape), no format other code relies on changes.
