# cheat-sheet-print-breaks: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (`lint:cheat-sheet-print -- --only linking-clauses`): cluster C2, open.
- D2 (`lint:cheat-sheet-print -- --only to-english`): cluster C1, open.
- D3 (`cheat-sheet-blocks`): cluster C1, open.
- D4 (`verify -- --changed`): clusters C1 and C2, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `docs/grammar/cheat-sheets/to-english.md` (split the `pos=g skip=22` overlays block into `skip=22 take=22` and a new `#g-words-3` slice with `skip=44`, then `npm run cheat-sheet-blocks -- --write`). Settles D2, D3, D4.
2. C2: `docs/grammar/cheat-sheets/linking-clauses.md` (move or add `<PageBreak />` markers so slices 1, 5 and 7 fit). Settles D1, D4.

## Open files

None.

## Facts

- Print rules: `docs/meta/procedures/cheat-sheets.md#print-rules`; never shrink type or add a CSS break.

## Decisions settled

None yet; the story names no open decision.
