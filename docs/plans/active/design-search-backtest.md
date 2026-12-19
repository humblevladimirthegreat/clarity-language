# design-search-backtest: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (a data file tags each *Rejected alternatives* entry; a test fails an entry with no tag): C1, open.
- D2 (each tag a line of the agent decisions ledger): C1, open.
- D3 (each `measurable` entry has its chosen and rejected design as candidates): C1, open.
- D4 (`--backtest` scores each pair, says whether the chosen costs no more, prints the agreement): C2, open.
- D5 (each miss printed with both lists of terms): C2, open.
- D6 (no term, weight or tag changed to make a miss agree; the report lists each miss): C2 and the phase report, open.
- D7 (`docs/meta/design-search.md` states the tags and what a miss means): C3, open.
- D8 (`npm run verify -- --changed` passes): every cluster, open.

- C1 (D1, D2, D3): not landable (its data file is read by nothing until C2's loader and test).
- C2 (D4, D5, D6): landable.
- C3 (D7): landable.

Forecast: C1 ~40k (the entries are read; each `measurable` candidate needs its rows found in `src/grammar/`), C2 ~30k (`outline --cluster` of the CLI, its test and `cost.ts`: ~28k), C3 ~10k. About one phase of work against `size` 2: no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1, D2, D3): `data/design-search-backtest.json` (new: one entry per H3 under `## Rejected alternatives` of `docs/meta/design-decisions.md`, lines 101-499, its tag, why, and for a `measurable` entry its `chosen` and `rejected` candidates); `docs/backlog/agent-decisions.tsv` (one line per entry, appended). Its test sits in C2's `backtest.test.ts`.
2. **C2** (D4, D5, D6): `scripts/lib/design-search/backtest.ts` and `backtest.test.ts` (new: read and check the data file against the page's H3s, score each pair with `applyCandidate`, `designCost`, `verdictOf` of `cost.ts`); `scripts/design-search.ts` (the `--backtest` mode; `cli` at 23-37, `run` at 137-161) and `scripts/design-search.test.ts`.
3. **C3** (D7, D8; D8 is each cluster's `verify --changed`, last checked here): `docs/meta/design-search.md` (the modes list at 3-10, a new `## Backtest` section after `## The oracle`, before `## Spending`); `AGENTS.md` (the data table's row for the new file, after line 74, and the `design-search.md` row at 105).

## Open files

None.

## Facts

- `cost.ts` exports `treeDesign()`, `applyCandidate(base, candidate)`, `designCost(design).whole.terms`, `verdictOf(before, after)` (`improvement`, `trade`, `worse`, `same`), `RANKED_TERMS`, `REPORTED_TERMS`, and the type `Candidate` (`name`, `trade`, `rows.remove`, `rows.add`, `declare`); `readCandidate(path)` checks a file.
- A candidate can respell a member a set already has (`trade`) and remove or add written rows (`rows`); it cannot add or remove an inventory member.

## Decisions settled

- **An entry is an H3.** Each `###` heading under `## Rejected alternatives` is one entry with one tag, keyed by its heading text; the test fails a heading with no tag and a tag naming no heading. Autonomous (Code shape), high: the story's *one tag per entry*, and the headings are what the page groups its rejections by.
- **The chosen design is the tree.** Each `measurable` entry's `chosen` candidate is the tree as it stands (a candidate with no change, or with the rows the tree's design needs restated), and its `rejected` candidate states the alternative turned down. Autonomous (Following the grammar), high: `design-search.md#backtest` scores the past choice the tree holds.
- **Agreement.** The backtest agrees when the rejected design is no improvement on the chosen one by `verdictOf(chosen, rejected)` (*worse*, *trade* or *same*): by the order of `design-search.md#cost` the first ranked term that differs decides, so a trade costs the rejected side more. Autonomous (Following the grammar), high.
- **No new candidate keys.** The candidate format stays as `engine-diff --forms` and `--check` read it; an alternative that only an added or removed inventory member could state is `not encodable`, and the phase report names that limit as a finding. Autonomous (Code shape), high: the format is one other code relies on.
- **The tags** are review later, one ledger line per entry, in their own commit (C1).

## Decisions for the user

None.
