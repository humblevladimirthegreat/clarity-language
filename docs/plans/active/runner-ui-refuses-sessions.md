# The runner UI refuses a session's writing start: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (C1 is not built yet)

## Work map

- D1 (`npm test -- scripts/runner-ui-process.test.ts` from a session, with the two new tests): C1, open.
- D2 (`npm test`): C1, open; the phase's full `verify` runs the suite.
- D3 (`npm run verify -- --changed`): C1, open.

Clusters:

- C1 (D1, D2, D3): landable. The refusal in `main()`, its spec, its tests, and the docs that state it.

Forecast: one phase, as the story's `size` says (about 21k by `outline --cluster`).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `scripts/runner-ui.ts` (the `cli` spec and `main()`), `scripts/runner-ui-process.test.ts`, `docs/meta/procedures/queues.md` (*The runner UI*), `scripts/hooks/deny-run-queue.mjs` (its header comment only).

## Open files

None.

## Facts

- `settingsWriter(env)` in `scripts/lib/runner-settings-store.ts` returns `agent` when `CLAUDECODE` is set; the runner's `launchRefusal` asks it too.
- `grantEnv` (`scripts/lib/run-queue-grant.ts`) drops `CLAUDECODE`, so a command the user granted is not refused.
- Only `scripts/runner-ui-process.test.ts` starts the UI's `main()` in a test.

## Decisions settled

- Both of the story's decisions are the user's, settled (a) on 2026-12-23: the UI refuses as the runner does, and the hook keeps its rules and takes no new spelling. Nothing else is open.
