# Checks follow-ups, 2026-12-29

**Status:** IN PROGRESS, 2026-12-29, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (Part 1: every item fixed): C1, open. Both items hold: `scanImports` reads no `createRequire` call, and `scripts/test-doc-reads.ts` line 38 sets no `STORY_RUNNER_MACHINE`. The one `createRequire` site is in the installed runner now.
- D2 (Part 1: a test for each fix): C1, open.
- D3 (Part 1: `test-imports.test.ts` passes): C1, open.
- D4 (Part 2: every item fixed): C2 and C3, open. All four items hold.
- D5 (Part 2: `npm run solver-laws` exits 0): C2, open.
- D6 (Part 2: the baseline under the guard's limit of a 16 GB machine): C3, open.
- D7 (Part 3: every item fixed): C4, open. The item holds at every line it names.
- D8 (Part 3: no role letter by hand, output unchanged): C4, open.
- D9 (Part 3: its three test files pass): C4, open.
- D10 (`npm run build` and `npm test` pass): C4, open.
- D11 (`npm run verify -- --changed`): C4, open.

- C1 (D1, D2, D3): landable. The import scan and the tests' environment.
- C2 (D4, D5): landable. The laws' two entries, the word-diff pass's `finds`, the citation.
- C3 (D4, D6): landable. The build keeps its jobs under the memory guard's limit by itself.
- C4 (D7, D8, D9, D10, D11): landable. Role letters by their jobs, then the phase's full check.

Forecast: one phase, as the story's size says (about 83k by `outline --cluster`).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/lib/test-imports.ts`, `scripts/lib/test-imports.test.ts`, `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/test.mjs`, `scripts/test-doc-reads.ts`, `scripts/lib/test-doc-reads.json`
2. C2 (D4, D5): `src/solver-laws/lists.ts`, `scripts/full-check.ts`, `src/truth-check/pairs.ts`
3. C3 (D4, D6): `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `scripts/build.mjs`
4. C4 (D7, D8, D9, D10, D11): `scripts/cheat-sheet-blocks.ts`, `src/lint/template-trace.ts`, `src/lint/ageben-docs.ts`, `src/forms/respell.ts`, `docs/grammar/.vitepress/components/NameRespell.vue`

## Open files

None.

## Facts

None yet.

## Decisions settled

- The baseline on a 16 GB machine (autonomous, code shape): the build picks how many jobs run at once from the memory guard's limit when `BUILD_JOBS_AT_ONCE` is unset, rather than a line of help that asks each person to set it. OPT-293 of the optimization ledger names this as its next step.
