# full-check-tests

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`npm test` runs the kept cases, the full check's entries run every case): C1, open.
- D2 (a goal added to the fixture is run by the full check with no other edit): C1, open.
- D3 (a run with the variable set saves nothing to the result cache): C1, open.
- D4 (the allow rows are gone or say what is left): C1, open.
- D5 (`testing.md` says how and when a test file leaves cases to the full check): C2, open.
- D6 (a pass for `goal-slices` and `word-diff`): C1, open.
- D7 (`npm test` passes): C2, open.
- D8 (`npm run verify -- --since origin/main` passes): C2, open.

- C1 (D1, D2, D3, D4, D6): landable. The variable and its helper, the two test files, the full check's two entries.
- C2 (D5, D7, D8): landable. The pages, then the landing.

Forecast: one phase, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/every-case.ts` (new) with its test, `scripts/lib/test-cache.ts` and its test, `scripts/test.mjs` (help), `src/knowledge/slice.test.ts`, `src/forms/word-diff.test.ts`, `scripts/full-check.ts`, `scripts/lib/full-check-output.ts` and its test, `scripts/lib/full-check-passes.json`, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-doc-reads.json`.
- C2: `docs/meta/testing.md`, `docs/meta/full-check.md`, `docs/meta/test-caches.md`, `docs/meta/knowledge-store.md`, `docs/meta/form-tables.md`.

## Open files

None.

## Facts

- On `1338dcd113d0dea4fc24bd9b828067e1061568c1`, the commit of `main` the branch forks from, with no edit made, `npm test -- src/knowledge/slice.test.ts src/forms/word-diff.test.ts` passed 31 of 31 tests: all six goals and all 18 reversed choices.
- Times there, beside the baseline's build: a goal 5 to 9 s, a reversed choice 0.5 to 2 s.

## Decisions settled

- **The first passes** (autonomous). `--save-passes` refuses a branch that has changed code, and `main` has no such checks yet. At the fork both files still ran every case, so the run under Facts asks what the two checks ask, and its commit is the pass recorded for each.
- **The variable** (autonomous, code shape): `TEST_EVERY_CASE`, read through one helper, `scripts/lib/every-case.ts`.

## Decisions for the user

None.
