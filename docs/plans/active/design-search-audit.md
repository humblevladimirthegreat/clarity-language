# design-search-audit handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

Story `design-search-audit.md`, epic `design-search.md#audit`. Forecast: 2 phases (phase 1: C2 and C3 as leaves, C1 by the owner; phase 2: C4, C5 and the landing), which matches the story's `size` of 2.

## Work map

- D1 (`--audit` takes no input, runs slots, exceptions, holes and gaps passes over every searchable family): C4.
- D2 (the exceptions pass tries move, allow and drop for each exception the cost counts, reports each the check does not refuse): C1, wired in C4.
- D3 (a `closed` exception is reported with its decision and cost, never a recommendation): C1, printed in C4.
- D4 (one ranking: improvements, trades, not robust, blocked): C4.
- D5 (each recommendation names its pass and has an id): C4.
- D6 (first line: the backtest's agreement): C4.
- D7 (families ranked by each learner term): C4.
- D8 (recommendations saved; a later run marks those the last run did not make): C4.
- D9 (`--audit FAMILY…`; a full audit names each family skipped as *not searchable* with its reason): C4.
- D10 (two runs on the same tree and frequency file give the same report): C4.
- D11 (`--gaps` lists jobs from the four sources, each line naming its source): C2, wired in C4.
- D12 (`--structural` asks a model, prints *unverified*, default calls none, through the spending guard): C3, wired in C4.
- D13 (`docs/meta/procedures/design-search.md` states how to run an audit and read its report; `AGENTS.md` names the command): C5.
- D14 (`npm run verify -- --changed` passes): every cluster, last at C5.

- C2 (D11): landable (a library module with its tests; no mode wired yet).
- C3 (D12): landable (a library module with its tests; no mode wired yet).
- C1 (D2, D3): landable (a library module with its tests; no mode wired yet).
- C4 (D1, D3 to D12): landable (the modes wired, with tests).
- C5 (D13, D14): landable (docs only).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C2, gaps (leaf), settles D11 (its library), D14.** New `scripts/lib/design-search/gaps.ts`, `scripts/lib/design-search/gaps.test.ts`. Reads `src/grammar/types.ts` (`RealizerGap`, row `gap`), `scripts/round-trip.ts:380-441` (its saved `tmp/state/round-trip-gaps.json`), `scripts/english-helper-eval.ts:420-525` (its reports under `tmp/state/english-helper-eval/`), `docs/grammar/say-*.md` (the recipe tables), `scripts/unassigned-rows.ts` (open reservation rows).
2. **C3, structural (leaf), settles D12 (its library), D14.** New `scripts/lib/design-search/structural.ts`, `scripts/lib/design-search/structural.test.ts`, a recorded reply under `scripts/lib/design-search/fixtures/`. Reads `scripts/lib/claude-cli.ts`, `scripts/lib/design-search/spending.ts`, `scripts/lib/design-search/estimate.ts`, `scripts/job-frequency.ts`.
3. **C1, exceptions pass (owner), settles D2, D3 (their library), D14.** New `scripts/lib/design-search/exceptions.ts`, `scripts/lib/design-search/exceptions.test.ts`; edits `scripts/lib/design-search/cost.ts` (export the items behind `traitDiffs`, `unpredictedCells` and the listed count, so the pass enumerates what the cost counts) and `scripts/lib/design-search/cost.test.ts`. Reads `scripts/lib/design-search/dimensions.ts` (`departures`), `scripts/lib/design-search/program.ts` (`checkCandidate`), `scripts/grammar-exceptions.ts` (`GrammarException`), `scripts/lib/design-search/moves.ts` (`searchMoves`, `Found`).
4. **C4, the audit (owner), settles D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D14.** New `scripts/lib/design-search/audit.ts`, `scripts/lib/design-search/audit.test.ts`; edits `scripts/design-search.ts` (modes `--audit [FAMILY…]`, `--gaps`, flag `--structural`, `--over-cap`). Reads `scripts/lib/design-search/backtest.ts`, `scripts/lib/design-search/holes.ts`, `scripts/lib/design-search/moves.ts`.
5. **C5, docs (owner), settles D13, D14.** `docs/meta/procedures/design-search.md` (a section on running an audit and reading its report, `--gaps`, `--structural`), `docs/meta/design-search.md` (the exceptions pass's three changes, the gap sources, the saved run), `AGENTS.md` (the *Design search* bullet names `--audit`).

## Open files

None.

## Facts

- Searchable families today (`--facts`): causation, dependents, hooks, knowing, plurality, relations, residue. Every other family is listed *not searchable* with a reason by `familyDimensions(design)` (`FamilyDimensions.notSearchable`).
- `--moves knowing` runs in about 3 s; the slots pass can run `searchMoves` family by family.
- The cost's exceptions term is `listed` (entries of `grammarExceptions(files)`, `GrammarException = { kind, row, what, site, file }`, deduplicated by kind, site, file, row, what) plus, for a searchable family, `traitDiffs + unpredicted + departures` (`cost.ts` `designCost`).
- A word-rule exception carries `status` `open` or `closed`, a closed one a `decision` (`RuleException`, `src/grammar/types.ts`).
- Paid calls: `claude(cwd, model, system, prompt, schema?)` returns `CallResult = { text, structured?, models, cost, tokens }` (`scripts/lib/claude-cli.ts`); the guard is `guardSpend(step, estimateUsd, overCap, log)` and `spentLine(step, estimate, spent)`, cap `SPENDING_CAP_USD` (`spending.ts`); price with `priceUsd(model, input, output)`.
- Gap sources on disk: `tmp/state/round-trip-gaps.json` (written by `npm run round-trip -- … --json`), `tmp/state/english-helper-eval/report-*.md` and `.json`.

## Decisions settled

1. **What a hole needs to be recommended** (autonomous, code shape): a hole is recommended when its rate is at least the rate table's median (`RateTable.fallback`), the rate a key with no row takes; below it the hole is left out and counted in a note.
2. **Where holes and gaps sit in the report** (autonomous, code shape): they lower no cost term, so they are not ranked among improvements; they follow the one ranking as their own lists, each line with its pass and id.
3. **What the saved run compares against** (autonomous, code shape): the audit saves its ids under `tmp/state/design-search/audit.json` with the ids of the run before it; a run whose ids equal the saved ones compares against that earlier set, so two runs on the same tree print the same report (D10).
4. **Structural families** (autonomous, code shape): `--structural` asks about the three searchable-or-not families that cost most, by the ranked terms in order.
