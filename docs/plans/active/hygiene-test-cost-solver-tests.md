# Cheaper solver tests: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (after a full `npm test`, hygiene's `test-cost` lists none of the five files): C1, C2, C3; open.
- D2 (`npm test` passes): C3; open.
- D3 (the report says for each changed test which bug it caught and what catches it now): C1, C2, C3; open.
- D4 (`verify -- --changed` passes, run once, last): C3; open.

Clusters:

- C1 (D1, D3): landable. The path spellings: `src/generic-ui/filesystem.test.ts`.
- C2 (D1, D3): landable. The laws and the truth rules: `src/solver-laws/laws.test.ts`, `src/truth-check/truth-rules.test.ts`, and where a row is the answer `scripts/lib/test-cost-allow.tsv`.
- C3 (D1, D2, D3, D4): landable. The packs: `src/knowledge/stored-hashes.test.ts`, `src/knowledge/core-pack.test.ts`, `scripts/lib/test-cost-allow.tsv`, then the full run and `scripts/lib/test-times.tsv`.

Forecast: one phase. The three clusters come to about 43k by `outline --cluster`, the story's size of 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, C2, C3, each with its files above.

## Open files

None.

## Facts

- An allow row covers both budgets of its file, and turns stale once the file is under 3 s with no test over 0.3 s (`STALE_SHARE`, `scripts/lib/test-cost.ts`).
- The filesystem adapter gives `spellings(path)`, so every spelling can be tried on it with no session.

## Decisions settled

None yet. Open, all autonomous (test design): for `truth-rules.test.ts` and `laws.test.ts`, fewer cases or an allow row, settled by timing the parts.
