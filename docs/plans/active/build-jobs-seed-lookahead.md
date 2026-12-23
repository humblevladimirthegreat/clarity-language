# Two build jobs start from the saved lookahead cache

**Status:** IN PROGRESS (2026-12-23, phase 1 preflight)

**Landable cut:** none (C1 is not built yet)

## Work map

- D1 (byte-identical output before, seeded and cold): C1, open.
- D2 (a changed cache file alone reruns neither job): C1, open.
- D3 (user CPU of both scripts, cold and seeded, in a commit message): C1, open.
- D4 (the four test files pass): C1, open.
- D5 (`npm run verify` passes): C1, open.

- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `scripts/grammar-rows.ts` (in `main()`), `scripts/lint-agent-summaries.ts` (before its first parse), `scripts/lib/build-jobs.ts` (the two jobs' `caches`), `scripts/lib/build-job-reads.json` (by `npm run build-job-reads -- --write`), `docs/meta/parser-pipeline.md` (the Opt-in bullet of `#lookahead-cache`).

## Open files

None.

## Facts

- Neither script nor `src/grammar/check.ts` reads ALL(*) ambiguity reports (`grep -n -i ambigu` finds nothing).

## Decisions settled

- The story leaves no decision open. Autonomous: `grammar-rows.ts` opts in inside `main()`, so a module that imports it does not seed its own process.
