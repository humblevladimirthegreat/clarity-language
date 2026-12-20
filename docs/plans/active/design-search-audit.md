# design-search-audit handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 done (C2, C3, C1).
**Landable cut:** C1: no Done item holds through it yet (C1, C2 and C3 built the libraries; the modes are wired in C4).

Story `design-search-audit.md`, epic `design-search.md#audit`. Forecast: 2 phases; phase 2 takes C4, C5 and the landing.

## Work map

- D1 (`--audit` takes no input, runs slots, exceptions, holes and gaps passes over every searchable family): C4.
- D2 (the exceptions pass tries move, allow and drop for each exception the cost counts): library built in C1; wired in C4.
- D3 (a `closed` exception is reported with its decision and cost, never a recommendation): library built in C1; printed in C4.
- D4 (one ranking: improvements, trades, not robust, blocked): C4.
- D5 (each recommendation names its pass and has an id): C4.
- D6 (first line: the backtest's agreement): C4.
- D7 (families ranked by each learner term): C4.
- D8 (recommendations saved; a later run marks those the last run did not make): C4.
- D9 (`--audit FAMILY…`; a full audit names each family skipped as *not searchable* with its reason): C4.
- D10 (two runs on the same tree and frequency file give the same report): C4.
- D11 (`--gaps` lists jobs from the four sources): library built in C2; wired in C4.
- D12 (`--structural`, *unverified*, the spending guard): library built in C3; wired in C4.
- D13 (the procedure page states how to run an audit and read its report; `AGENTS.md` names the command): C5.
- D14 (`npm run verify -- --changed` passes): held at phase 1's end (full verify PASS); checked again in C5.

- C2 (D11): landable (a library module with its tests; done).
- C3 (D12): landable (a library module with its tests; done).
- C1 (D2, D3): landable (a library module with its tests; done).
- C4 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12): landable (the modes wired, with tests).
- C5 (D13, D14): landable (docs and cites).

## Done items that hold

None in full yet; D14 held at phase 1's end (full `verify` PASS, 0 new).

## Closed files

- `scripts/lib/design-search/gaps.ts`
- `scripts/lib/design-search/gaps.test.ts`
- `scripts/lib/design-search/structural.test.ts`
- `scripts/lib/design-search/structural-reply.json`
- `scripts/lib/design-search/exceptions.test.ts`
- `scripts/lib/design-search/cost.ts`
- `src/page-contracts.ts`

## Clusters left

1. **C4, the audit, settles D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12.** New `scripts/lib/design-search/audit.ts`, `scripts/lib/design-search/audit.test.ts`; edits `scripts/design-search.ts` (modes `--audit [FAMILY…]` and `--gaps`, flags `--structural` and `--over-cap`, its header comment and `summary`; the mode list at line 252-253). Reads `scripts/lib/design-search/backtest.ts` (`readBacktest`, `scoreBacktest`, as `backtestReport` in `scripts/design-search.ts:131-140` does), `scripts/lib/design-search/holes.ts` (`findHoles`, `Hole`), `scripts/lib/design-search/moves.ts:386-521` (`familyInput`, `searchMoves`, `treeJudge`, `MovesRefusal`, as `movesReport` at `scripts/design-search.ts:234-248` does). Put the report's building and lines in `audit.ts`, so `scripts/design-search.ts` (278 lines) stays small.
2. **C5, docs, settles D13, D14.** `docs/meta/procedures/design-search.md` (23 lines today, only the frequency run: add a section on running an audit and reading its report, `--gaps`, `--structural`; retitle the page from *frequency run* to the design search), `docs/meta/design-search.md` (add an `## The audit` section with ids `#audit`, `#audit-exceptions` (the three changes as C1 built them, the closed rows kept), `#gaps` (the four sources and the rules of Facts), `#structural`; add the saved run), `AGENTS.md` (the *Design search* bullet under *Tools and commands* names `npm run design-search -- --audit`; its row for `docs/meta/design-search.md` gains the audit, and the procedures row "Run the paid frequency estimates of the design search" gains *run an audit*). Then retarget the code cites: `scripts/lib/design-search/exceptions.ts:2` cites `docs/meta/design-search.md#cost` until `#audit-exceptions` exists; `scripts/lib/design-search/structural.ts` cites `#moves` until `#structural` exists. Full `verify` at the end, then the landing.

## Open files

- `scripts/lib/design-search/exceptions.ts`: only its line-2 cite, to `docs/meta/design-search.md#audit-exceptions`, in C5.
- `scripts/lib/design-search/structural.ts`: only its header cite, to `docs/meta/design-search.md#structural`, in C5.

## Facts

- **Exceptions pass** (`exceptions.ts`): `EXCEPTION_KINDS = ["listed", "trait", "cell", "departure"]`, `CHANGES = ["move", "allow", "drop"]`. `CountedException = { family, alsoIn?, kind, key, what, site?, closed?: { row, decision } }`; `countedExceptions(design, dims)` lists each exception the whole language's exceptions term counts, once (its length equals `designCost(tree).whole.terms.exceptions`, 99 today: 68 listed, 4 trait, 9 cell, 18 departure); a paradigm several families name is under the first, the rest in `alsoIn`. `exceptionsPass(design, dims, { table, check, moves?, families?, base? }): Promise<ExceptionsResult>`, `ExceptionsResult = { changes: ExceptionChange[]; kept: CountedException[]; refused: string[]; unchanged: CountedException[] }`, `ExceptionChange = { exception, change, text, before: Terms, after: Terms, candidate?, move?, blocked?: string[] }`. Every change lowers the exceptions term, so it is an improvement and robust (the exceptions term reads no rate). A change with `blocked` was refused only by a pin or a closed cell (C4 ranks it under *blocked*); a change refused by any other hard constraint is dropped and named in `refused`. Pass `check = (c) => checkCandidate(design, c, resolvePins(design, readPins()), { table })` and, for *move it*, the slots pass's `Found[]` as `moves`. Lines: `changeLine(c)`, `keptLine(k)`. On the tree today: 76 changes (all *allow*: 63 listed, 4 trait, 9 cell), 5 kept by a closed row (D-76, D-100, …), 18 departures unchanged (their jobs, such as `becauseFault`, are named by no tuple of their paradigm), in about 1.5 s.
- **Gaps** (`gaps.ts`): `GAP_SOURCES = ["realizer", "english-helper", "recipe", "open-row"]`; `Gap = { source, key, job, detail, family?, anchor? }`; `treeGaps(state = tmpPath("state")): { gaps; notes }` sorted by source then key (`sortGaps` throws on a repeated `${source}:${key}`, so that pair is a stable id); `gapLine(g)` starts with the source; `gapsLines(r)` is the whole `--gaps` report. Settled: `partly` is no failure; the eval report read is `report.md`, else the latest dated `report-YYYY-MM-DD.md`; a recipe is long at twice the English syllables and 4 more (`RECIPE_RATIO`, `RECIPE_MARGIN`); the page list is the `recipeTables` contract in `src/page-contracts.ts`. A missing round-trip table or eval report is a note, not an error. On the main checkout's `tmp/state`: realizer 34, english-helper 2, recipe 69, open-row 123; a worktree with no `tmp/state` reports gives notes and 0 for those two sources.
- **Structural** (`structural.ts`): `STRUCTURAL_MODEL = "claude-sonnet-5-5"`, `STRUCTURAL_FAMILIES = 3`; `familyBrief(design, cost): FamilyBrief`; `costliestFamilies(families: Cost[], n?)`; `structuralProposals(briefs, { call, model?, overCap, log? }): Promise<{ proposals: Proposal[]; estimate; spent }>` logs the estimate and runs `guardSpend` before any call (`OverCapError` with no call made); `claudeCall(model?)` is the real caller; `proposalLine(p)` says *unverified*; `Proposal = { family, title, move, why, lowers: RankedTerm[] }`. The recorded reply is `scripts/lib/design-search/structural-reply.json`; tests use a fake `call`. Step name `design-search --audit --structural`. The tree's costliest three are knowing, hooks and hinge, estimate $0.09; hinge has no construction rows (13 exceptions only), so C4 should pick the costliest families that have rows.
- **Ids** (settled for C4): a recommendation's id is a short stable hash of its pass and key (`exceptions:<change>:<key>`, `slots:<move>`, `holes:<spelling>:<set>`, `gaps:<source>:<key>`), printed in each line, so the same tree gives the same ids.
- **Tests outside `npm test`:** `TEST_PATTERNS` (`scripts/lib/test-files.ts:5`) has no `scripts/lib/design-search/*.test.ts`, so a full `npm test` and the gate run none of this library's tests, and `test-doc-reads --write` records them only when named; run them by name (`npm test -- scripts/lib/design-search/<file>.test.ts`). Logged as a follow-up.
- Searchable families today: causation, dependents, hooks, knowing, plurality, relations, residue; every other family has `FamilyDimensions.notSearchable` with its reason. `--moves knowing` runs in about 3 s.

## Decisions settled

1. **What a hole needs to be recommended** (autonomous, code shape): a hole is recommended when its rate is at least the rate table's median (`RateTable.fallback`), the rate a key with no row takes; below it the hole is left out and counted in a note.
2. **Where holes and gaps sit in the report** (autonomous, code shape): they lower no cost term, so they are not ranked among improvements; they follow the one ranking as their own lists, each line with its pass and id.
3. **What the saved run compares against** (autonomous, code shape): the audit saves its ids under `tmp/state/design-search/audit.json` with the ids of the run before it; a run whose ids equal the saved ones compares against that earlier set, so two runs on the same tree print the same report (D10).
4. **Structural families** (autonomous, code shape): `--structural` asks about the three families that cost most by the ranked terms in order, among those with construction rows.
5. **The three changes per kind** (autonomous, following the epic's design): *move* applies to a departing cell (respell to the spelling its paradigm predicts, a swap when that spelling is live, or a slot move the search found after which the paradigm predicts it); *allow* applies to a listed exception (remove it so the rule holds), a member trait (take the family's), and a written-out set member (read as the set row predicts), each scored as the exceptions term less one (and the rules term less one for a member with a row of its own); *drop* applies to a departing cell when another set of the family holds the same job and its paradigm predicts it. *Allow* on a departing cell would evict its job, which is the slots pass's eviction, so the pass does not try it.
