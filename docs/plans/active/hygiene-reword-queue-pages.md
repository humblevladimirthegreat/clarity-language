# Handoff: hygiene-reword-queue-pages

**Status:** IN PROGRESS (2026-12-25), phase 1.
**Landable cut:** none (C1 not committed yet).

## Work map

- D1 (`hygiene --check meta-content` lists none of the six pages): C1, open. Every finding of the story still holds, some at later lines, and `queues.md` has one more, `30 minutes` (`at-reload`).
- D2 (`lint:meta-docs`): C1, open.
- D3 (`meta-docs-content.test.ts`): C1, open.
- D4 (`verify -- --changed`): C1, open.

- C1 (D1, D2, D3, D4): landable. Steps 1 to 4 of the story on `docs/meta/procedures/queues.md`, `docs/meta/procedures/driver-session.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/slots.md`, `docs/meta/procedures/runner-ui.md`, `docs/meta/procedures/cloud-runs.md`, and the driver table's lines in `CONTENT_ALLOW` (`scripts/lib/meta-docs-content.ts`).

Forecast: 1 phase, as the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, all of it.

## Open files

None.

## Facts

None.

## Decisions settled

- Autonomous: the new `30 minutes` finding in `queues.md` is fixed with the rest, since D1 counts it.
