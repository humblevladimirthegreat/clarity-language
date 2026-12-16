**Status:** IN PROGRESS, 2026-12-16, phase 1 (preflight)

## Work map

- D1 (before/after outputs equal under `cmp`): C1, C2, C3; before files saved in `tmp/scratch/` (`importers-before.txt`, `page-readers-before.txt`, `md-before.txt`); open.
- D2 (broken registry anchor, same output): C2; before file `tmp/scratch/broken-before.txt` saved (anchor `comparative-arity.md#amount-scale` in `src/grammar/comparatives/arity.ts:75`, broken then restored); open.
- D3 (`page-readers --write` leaves `docs/grammar` clean): C2; open.
- D4 (named tests pass): C1, C3; open.
- D5 (timing faster): C1, C2; before timings in `tmp/scratch/timing-before.txt`; open.
- D6 (`verify --changed`, then full `verify`): all; open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, `importersOf` prefilter: `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts` (D1, D4, D5).
2. C2, page-id memo: `scripts/page-readers.ts` (D1, D2, D3, D5).
3. C3, one parse per source: `scripts/lib/meta-docs-code-cites.ts`, `scripts/lib/meta-docs-retired.ts`, `scripts/lib/meta-docs-code-cites.test.ts` (D1, D4).
4. C4, checks: the after files, `cmp`, timings, `verify --changed` and full `verify` (D1, D2, D3, D5, D6).

## Open files

None.

## Facts

- The story specifies every change; no design is left to settle.

## Decisions settled

None.
