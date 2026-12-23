# hygiene-small-smells-2: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (no `smells` finding on the story's files): C1, open. The check also lists `scripts/lib/spelling-boundary.ts:182`, `cognitive-complexity` 53 of 50, which the story does not name; measured again after the merge at line 201, which lowers it.
- D2 (`engine-diff` saved before the first edit, no change after the last): C1, open. The start baseline's `--harness` is the save.
- D3 (`round-trip -- --check`): C1, open.
- D4 (`npm test`): C1, open.
- D5 (`verify -- --changed`, once, last): C1, open.

- C1 (D1, D2, D3, D4, D5): landable. The five conditions, about 4k; forecast one phase, as the story's `size`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/parse/slot-match.ts`, `scripts/lib/calculated-points.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/spelling-boundary.ts`, and `scripts/lib/live-stats.test.ts` if a sample with an unreadable time has no test.

## Open files

None.

## Facts

- `npm run hygiene` prints only the first few findings; grep `tmp/logs/hygiene.txt` for the rest.
- Approach check: five cases of two lint rules, one condition each: kept, every case is a single edit in one file with no shared code to generalise.

## Decisions settled

- Autonomous: should the complexity finding outlast the merge, C1 settles it too, since D1 asks for none of the story's files.
