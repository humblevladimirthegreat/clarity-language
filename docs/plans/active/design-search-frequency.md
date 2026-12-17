# design-search-frequency: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (landing).

**The full run** (D10): `npm run job-frequency`, model `claude-sonnet-5-5`, 206 keys, 5 passes, 30 calls; the guard's printed estimate $1.21 (cap $100), spent $3.02. A 3-key fixture run before it: estimated $0.04, spent $0.06.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `data/job-frequency.csv`, its columns, read by `parseCsv` with required columns | C1 | open |
| D2 the estimating script: summary, gloss and band per key, five calls, shuffled, median and spread | C2 | open |
| D3 one spending guard: estimate first, the $100 cap as one constant, `--over-cap` | C1 | open |
| D4 the estimate priced from the token-report table; spent printed beside it after a run | C1, C2 | open |
| D5 the dry run calls no model | C2 | open |
| D6 a key with no row takes its band's median, listed as *estimated by band*; nothing fails | C1 | open |
| D7 `--cost` weights speaker and listener cost by the rate; its first line no longer says frequency is missing | C1 | open |
| D8 robust only at every `low` and every `high`; a test shows a flip reported not robust | C1 | open |
| D9 an estimate for a job not in the language, returned, not written | C2 | open |
| D10 the file holds one full run under the cap; this handoff records its estimate and spend | C3 | open |
| D11 `docs/meta/procedures/design-search.md`; `AGENTS.md` rows for the data file and the procedure | C4 | open |
| D12 `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, frequency and the guard** (D1, D3, D4, D6, D7, D8): `scripts/lib/design-search/frequency.ts` (new), `scripts/lib/design-search/frequency.test.ts` (new), `scripts/lib/design-search/spending.ts` (new), `scripts/lib/design-search/spending.test.ts` (new), `scripts/lib/design-search/cost.ts`, `scripts/lib/design-search/cost.test.ts`, `scripts/design-search.ts`, `data/job-frequency.csv` (new, header only until C3).
2. **C2, the estimator** (D2, D4, D5, D9): `scripts/lib/design-search/estimate.ts` (new), `scripts/lib/design-search/estimate.test.ts` (new), `scripts/job-frequency.ts` (new), `package.json`.
3. **C3, the full run** (D10): `data/job-frequency.csv`.
4. **C4, docs** (D11): `docs/meta/procedures/design-search.md` (new), `docs/meta/design-search.md`, `AGENTS.md`.
5. **C5, the phase check** (D12): `npm run verify -- --changed` over every file above.

## Open files

none.

## Facts

- Classification keys: `Object.keys(CLASSES)` (`src/interpret/classes.ts`), 206 keys; each has `anchor` (`page.md#id`, empty only for `lexReading:unknown`). Reader notes: `classNotes()` (`src/interpret/read-rows.ts`). Agent summaries by anchor: `loadSectionSummaries()` (`src/english-helper/load.ts`). Band: `pageSections(page, markdown)` (`src/lint/learning-order.ts`).
- Member to key: expanded rows (`expandFiles(GRAMMAR_FILES, MEMBER_JOBS)`, `MEMBER_JOBS` from `src/interpret/read-rows.ts`) whose slot (or partner or count slot) names the set with the member as root or no root; key is `reads.classKey ?? idKey`. In the tree, 461 members: 254 have no key, 61 one, 146 several.
- Pricing: `INPUT_USD_PER_TOKEN` and `modelFamily` (`scripts/lib/token-report-story.ts`), with output at 5 input tokens (`weight`, `scripts/lib/token-report-parse.ts`). Calls: `claude`, `rng`, `shuffle`, `withRetry` (`scripts/lib/claude-cli.ts`); `CallResult.cost` is the call's dollars.

## Decisions settled

1. **A member's rate** (autonomous, code shape). The largest rate among the keys of the rows that name its set; a member no keyed row names takes the median of every row and `--cost` counts it as *no key*. Keys are coarser than jobs, so the largest use is the one a speaker says most.
2. **The listener weight** (autonomous, code shape). A pair one letter apart weighs the sum of its two members' rates.
3. **The script** (autonomous, code shape). `npm run job-frequency` (`scripts/job-frequency.ts`), apart from `design-search`, whose modes all stay unpaid; each pass shuffles the keys and asks for them in batches, so each of a key's five estimates comes from a separate call.
4. **A key's English gloss** (autonomous, following the design). The key's section title, its reader note, and the jobs of the members it covers.
5. **The full run** is under the cap by the epic's standing answer (`design-search.md#spending`), so it needs no park unless its printed estimate is over $100.
