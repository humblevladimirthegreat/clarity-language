# hygiene-wrong-findings

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (`npm run -s hygiene` lists none of the findings, and counts the allowed ones): C1, open.
- D2 (a test for a row that matches nothing and one with no reason): C1, open.
- D3 (a test for a test file that failed to load): C1, open.
- D4 (`npm run lint:meta-docs`): C1, open.
- D5 (`npm test`): C1, open.
- D6 (`npm run verify -- --changed`): C1, open.

Clusters, forecast at one phase (`outline --cluster` gives about 55k):

- C1 (D1, D2, D3, D4, D5, D6): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/deps.ts` (`filesOver`, `enclosing`), `scripts/lib/deps.test.ts`, `scripts/lib/test-cost.ts` (`costFindings`), `scripts/lib/test-cost.test.ts`, `scripts/hygiene.ts`, `scripts/hygiene.test.ts`, `scripts/lib/hygiene-linters.ts` (the keys of `smells` and `copies`), `scripts/lib/hygiene-allow.tsv` (new), `docs/meta/hygiene-checks.md`, `docs/meta/code-layout.md` (the ceiling's exemption), `docs/backlog/epics/hygiene.md`. It ends with the landing.

## Open files

None.

## Facts

- All nine findings hold today but the `test-cost` one, which needs a full run whose `scripts/plan.test.ts` failed to load. A run of the times reporter on a test file with a missing import leaves what the story says: one `tests` entry, `<file> :: <file>`.
- Lines moved: `evaluate.ts:554`, `runner-lock.ts:491`, and `sharedOccasions` is now in `src/interpret/read-units.ts` (292).

## Decisions settled

- Autonomous: a row allows one finding, so the two copies between the same two files take two rows. When a key has more findings than rows, all of them are listed: nobody can tell which one was read, and leaving out the wrong one would hide a new finding.
- Autonomous: a `smells` key names the top-level function or class member around the finding, by the `enclosing` that `deps --uses` already has.
- Autonomous: a row with no reason allows nothing, as in `test-cost-allow.tsv`.
