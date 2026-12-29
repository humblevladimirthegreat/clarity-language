# Variant ratchet: the every-day examples

**Status:** IN PROGRESS, 2026-12-28, phase 1
**Landable cut:** none (C1 has no commits yet)

## Work map

- D1 (`round-trip -- --variants --check` passes): C1, open
- D2 (only the variants' ratchet, ok list and notes change, no other key rises): C1, open
- D3 (`full-check -- --check round-trip-variants` passes, no fall counted): C1, open
- D4 (`npm test`): C1, open

- C1 (D1, D2, D3, D4): landable

Forecast: 1 phase, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv`, all written by the story's one `--lower --accept` command

## Open files

None.

## Facts

- `--check` names the three rises the story lists, with the same counts and the same trips behind them. The falls have grown since the story was written.

## Decisions settled

None.
