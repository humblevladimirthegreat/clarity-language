# Test cost: the env lookup starts no git

**Status:** IN PROGRESS, 2026-12-25, phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (after a full `npm test`, `npm run -s hygiene -- --check test-cost` has no `started … process(es)` finding for a file of the story): C1, open.
- D2 (`npm run test-processes -- scripts/run-queue-parallel.test.ts` counts 0): C1, open.
- D3 (`npm test` passes): C1, open.
- D4 (`npm run verify -- --changed` passes, run once, last): C1, open.

Clusters:

- C1 (D1, D2, D3, D4): landable.

Forecast: one phase (C1 is about 19k by `outline --cluster`), as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): `scripts/lib/unit-cap.ts`, `scripts/lib/unit-cap.test.ts`, `scripts/lib/git-scenes/unit-cap.ts`, `scripts/lib/git-answers/unit-cap.json`, `scripts/lib/test-processes.tsv`.

## Open files

None.

## Facts

- A replay (`scripts/lib/git-replay.ts`) keeps a scene's working tree but not what `.git` holds, so a scene that reads git's own files writes the stand-in itself, as `scripts/lib/git-scenes/run-queue-procs.ts` does.

## Decisions settled

- **No cache** (autonomous): the lookup reads at most two small files a call, so the main checkout's path is not cached either, and no test needs to reset one.
- **`cwd` is resolved to its real path before the walk** (autonomous): git answers from the real folder, so a link into another checkout names the same `.env` as today.
- **No `.git` found up to the root asks git** (autonomous): the story's step 1 says so for a read that finds none of the shapes, and it keeps the `noRepo` scene's recorded refusal.
