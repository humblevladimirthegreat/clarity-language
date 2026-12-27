# runner-recordings: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight)
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (one schema; a page that explains the format; no TypeScript name in a recording): C1 the schema and its generated JSON Schema, C4 the page. Open.
- D2 (the test world writes a recording; a replay names the first act that differs): C1. Open.
- D3 (scenes for each step of the loop, each stop and park, cut, pause, abort, reload, restart; the page lists the gaps): C2 the scenes, C4 the list. Open.
- D4 (real runs from the store, with a test that each holds nothing private): C3. Open.
- D5 (every recording replays; a known fault is marked): C2 and C3. Open.
- D6 (in `npm test`, within the per-test budget, no process): C1 to C3. Open.
- D7 (`npm run verify -- --changed` passes): each cluster. Open.

- C1 (D2, D6): landable. The format, the recorder over the test world, the replay, one scene.
- C2 (D3, D5): landable. The scene catalog and its recordings.
- C3 (D4, D5): landable. Real runs from the store.
- C4 (D1, D7): landable. The page, its row in `AGENTS.md`, the gaps; the landing.

Forecast: 2 phases, as the story's size says (C1 and C2 in phase 1, C3 and C4 in phase 2). The cost is in the scenes, not in the files read.

## Done items that hold

- none

## Closed files

- none

## Clusters left

1. C1 (D2, D6): `scripts/lib/run-recording-schema.ts`, `scripts/lib/run-recorder.ts`, `scripts/lib/run-replay.ts`, `scripts/lib/run-replay.test.ts`, `scripts/record-runs.ts`, `scripts/lib/run-queue-world.ts`, `package.json`.
2. C2 (D3, D5): `scripts/lib/run-recording-scenes.ts`, `scripts/lib/run-recordings/scenes/`.
3. C3 (D4, D5): `scripts/lib/run-recording-real.ts`, `scripts/lib/run-recordings/real/`.
4. C4 (D1, D7): `docs/meta/run-recordings.md`, `AGENTS.md`, `docs/meta/procedures/queues.md`.

## Open files

- none

## Facts

- The seam is the runner's dependency object (`Deps`, `scripts/run-queue.ts`) plus the backlog store: the test world (`world()`, `scripts/lib/run-queue-world.ts`) fakes the first, and the store's `apply(command, by)` carries every change of a story's record.
- One quiet story runs through the test world in about 80 ms.
- Real runs to choose from, by `npm run backlog -- state-log`: parked `claims-intermediate-first`, stopped and resumed `runner-pause-now` and `prose-in-step-judge-intermediate-1`, refill `hygiene-refill-2026-12-25`, conflict at the merge `summaries-owned-text` (its run merger's result file is in the main checkout's `tmp/logs/queue/`).

## Decisions settled

- The shape of a line (autonomous): an **event** is what the runner met, an **act** what it did, one JSON object a line, after a header line and the start (settings, records, files). A replay compares only the fields an act's line holds, so a real run can leave out what is private.
- Git (autonomous): git's writes are acts, by their arguments. Its answers to questions are events, written once and again only when the answer changes, so a runner may ask in another order.
- Files (autonomous): what an agent, a check or the user wrote is part of its event, as path and text, since the runner's real input is those files.
- A known fault (autonomous): a line before the acts holds why and the lines a fixed runner would give, and the replay runs either way.
- Prompts and log wording are never acts (autonomous).
