**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight)
**Landable cut:** none (C1 not yet committed)

## Work map

- D1 (no pin of version 17 in the startup test): C1, open.
- D2 (the epics-move test asserts on `CHECKOUT_STEPS`, no log count or index past the first line): C1, open.
- D3 (the startup test passes, also with the version raised by one and a logging step added; local check): C1, open.
- D4 (`npm run verify -- --changed` passes): C1, open.
- C1 (D1, D2, D3, D4): landable.

Forecast: one phase (C1 is two files, a test and a scene comment, well under 100k), matching `size` 1. Step 5's grep (`grep -rnw 17 scripts/lib/backlog-store*.test.ts`) finds only lines 64 and 66 of the startup test, so no other store test changes.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1: `scripts/lib/backlog-store-startup.test.ts` (lines 1-8 imports, 63-77 the epics-move test), `scripts/lib/git-scenes/backlog-store-startup.ts` (line 160, the comment above `epicsMove`). Settles D1 to D4.

## Open files

none

## Facts

- `CHECKOUT_STEPS` is exported from `scripts/lib/backlog-checkout-steps.ts`, now `{ 4: epicsInOneFolder }`.
- `STORE_VERSION` comes from `scripts/lib/backlog-store.ts`; its value is in `scripts/lib/backlog-store-version.json` (`{ "version": 17 }`).

## Decisions settled

- The tripwire's design: on the checkout steps, not the store version (option (b)); reviewed by the user on 2026-12-20, as the story states.
