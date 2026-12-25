# The `lint ageben` job seeds its parser from the lookahead cache

**Status:** IN PROGRESS, 2026-12-25, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (output byte-identical, before, seeded and with the file moved aside): C1, open.
- D2 (a changed `tmp/cache/lookahead.json` keeps the page cache): C1, open.
- D3 (a changed `tmp/cache/lookahead.json` keeps the job cached): C1, open.
- D4 (user CPU, cold and seeded, in the commit message): C1, open.
- D5 (the four named test files pass): C1, open.
- D6 (`npm run verify` passes): the phase's end, open.

- C1 (D1, D2, D3, D4, D5, D6): landable. The seed call and the covered path, the job's `caches` and its read record, the doc sentence.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): `scripts/lint-ageben-docs.ts` (imports, `main`), `scripts/lib/build-jobs.ts` (the `lint ageben` row), `scripts/lib/build-job-reads.json` (written by `npm run build-job-reads -- --write "lint ageben"`), `docs/meta/parser-pipeline.md` (the *Opt-in* bullet).

## Open files

None.

## Facts

- `useLookaheadCache(undefined, { save: false })` and `LOOKAHEAD_CACHE_FILE` come from `src/parse/lookahead-cache.ts`; `scripts/lint-agent-summaries.ts` seeds the same way.
- `ambiguityReports` is read only by `src/parse/sentence-grammar.ts`, `src/parse/sentence-shapes.ts` and `scripts/grammar-check.ts`, none of them the lint's own check.
- Forecast: one phase, as the story's `size` says.

## Decisions settled

None: the story leaves no decision open.
