**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight

## Work map

- D1 (`--help` byte for byte, `cmp`): C1, open. Saved before the move at the phase owner's scratchpad.
- D2 (`deps --check-move` prints nothing): C1, open.
- D3 (`typecheck`, `lint:load-order`): C1, open.
- D4 (`hygiene --check soft-target` lists no file of this story): C1, open.
- D5 (`npm test`): C1, open.
- D6 (`verify --changed`): C1, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, the move (D1, D2, D3, D4, D5, D6): `scripts/backlog.ts:57-104`, `scripts/backlog.ts:108-708` to new `scripts/lib/backlog-cli.ts`; `scripts/backlog.test.ts` (the `parseArgs` import line only).

## Open files

None.

## Facts

- `npm run -s deps -- --split scripts/backlog.ts "scripts/lib/backlog-cli.ts:57-104,108-708"` re-run at preflight: no cycles, no load-time reads; `scripts/backlog.ts -> scripts/lib/backlog-cli.ts: backlogArgs, cli, parseArgs; type BacklogArgs, Key, Subject`.
- Lines 105-107 (`FOLLOW_UPS_EPIC` and its comment) stay in `scripts/backlog.ts`.
- Moved by the fallback copy script (`move-decl` refuses: `src/define-cli.d.mts` beside `src/define-cli.mjs`); `defineCli`, `CliRefusal` as a value import of `../../src/define-cli.mjs`, `Parsed` as a type import.

## Decisions settled

None.
