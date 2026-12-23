# Handoff: conversation-follow-ups-2026-12-23

**Status:** `IN PROGRESS` (2026-12-23, phase 1)

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`run-ask.test.ts`: a reply reaches the step that asked, whatever follows it): C3, open.
- D2 (`reply.test.ts`: *I* and *you* swapped in the kept words): C3, open.
- D3 (`run.test.ts`: two new nouns run): C2, open.
- D4 (`src/generic-ui/loop.test.ts`: *is the book at the house?* calls the query): C2, open.
- D5 (`two-applications`, `described`, `engine` and `standing` tests pass with no edit): C3, open.
- D6 (`engine-diff -- --diff` shows no difference; `round-trip -- --check`): C3, open.
- D7 (`log`, `solve-rounds`, `cli`, `ask` and `run` tests): C1, open.
- D8 (Part 2's `engine-diff -- --diff`): C3, open.
- D9 (Part 2's `round-trip -- --check`): C3, open.
- D10 (`verify -- --changed`): C3, open.

Clusters:

- C1 (D7): landable. Part 2, the links of a question and who asks it.
- C2 (D3, D4): landable. Part 1 step 5, two new nouns.
- C3 (D1, D2, D5, D6, D8, D9, D10): landable. Part 1 steps 1 to 4, 6 and 7, and the story's checks.

Forecast: 1 phase, as `size` says (C1 about 50k, C2 and C3 about 168k with shared files, under the 300k threshold).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D7): `src/interpret/log.ts`, `src/interpret/cli.ts`, `src/interpret/cli-args.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.test.ts`.
2. C2 (D3, D4): `src/interpret/host.ts`, `src/interpret/run.test.ts`, `src/generic-ui/loop.test.ts` (new).
3. C3 (D1, D2, D5, D6, D8, D9, D10): `src/interpret/run.ts`, `src/interpret/reply.ts`, `src/interpret/run-ask.test.ts`, `src/interpret/reply.test.ts`, `src/interpret/run.test.ts`, `src/generic-ui/loop.test.ts`, `docs/meta/interpreter-hosts.md`.

## Open files

None.

## Facts

- The story's **State at the refill** and **The change** hold the design; nothing in it is left open.

## Decisions settled

None yet. The story leaves no decision open.
