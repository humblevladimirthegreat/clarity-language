# hygiene-dedupe-tooling: handoff

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight). *Decided by agent:* the new finding `scripts/peel-band.ts:33` ↔ `scripts/peel-headings.ts:35-44` is folded into C4 (the Definition of Done lists none of the story's files).

## Work map

- D1 (`hygiene --check copies` lists none of the story's files): clusters C1–C5.
  - C1: `scripts/lib/build-job-cache.ts`, `scripts/lib/test-cache.ts` (shared `readJson`/`writeJson`). Open.
  - C2: `scripts/lib/git-scenes/heavy-lock.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`, a new shared module under `scripts/lib/git-scenes/` (`logged`/`thrown`). Open.
  - C3: `scripts/lib/git-scenes/run-story-land.ts`, `scripts/lib/git-scenes/run-story-watch.ts` (export `pushTips`). Open.
  - C4: `scripts/lib/heading-clusters.ts`, `scripts/lib/peel-band.ts`, `scripts/peel-band.ts`, `scripts/peel-headings.ts`, a new shared module under `scripts/lib/` (`idsInRange`; `normalizePage`, sidebar step, link rewrite, error exit, and the lines at `peel-band.ts:33`). Open.
  - C5: `scripts/move-decl.ts` (one generator of the import declarations resolving to a file). Open.
- D2 (`npm test` passes): the phase's full verify. Open.
- D3 (`npm run verify -- --changed` passes, run once, last). Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/lib/build-job-cache.ts`, `scripts/lib/test-cache.ts`; tests `scripts/lib/build-job-cache.test.ts`, `scripts/lib/test-cache.test.ts`. Settles D1 part.
2. C2: `scripts/lib/git-scenes/heavy-lock.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`; tests `scripts/lib/heavy-lock.test.ts`, `scripts/lib/verify-snapshot.test.ts`.
3. C3: `scripts/lib/git-scenes/run-story-land.ts`, `scripts/lib/git-scenes/run-story-watch.ts`; tests `scripts/lib/run-story-land.test.ts`, `scripts/lib/run-story-watch.test.ts`.
4. C4: `scripts/lib/heading-clusters.ts`, `scripts/lib/peel-band.ts`, `scripts/peel-band.ts`, `scripts/peel-headings.ts`; tests `scripts/lib/peel-band.test.ts`, `scripts/lib/peel-headings.test.ts`.
5. C5: `scripts/move-decl.ts`; test `scripts/move-decl.test.ts`.
6. C6: no files; the full verify (D2) and `npm run verify -- --changed` last (D3).

## Open files

None yet.

## Facts

- The baseline ran at the phase start (`verify --baseline --reuse --snapshot`).

## Decisions settled

- Fold the new copies finding `scripts/peel-band.ts:33` ↔ `scripts/peel-headings.ts:35-44` into C4 (class: agent's; it lies in the story's own files and D1 needs it gone).
