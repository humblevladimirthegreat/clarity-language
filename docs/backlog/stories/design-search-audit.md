---
{
  "epic": "design-search.md",
  "after": [
    "design-search-moves",
    "design-search-backtest"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The audit, as designed in `design-search.md#audit`: one command, with no input, that reads the grammar as it stands and recommends changes. It is the helper's main mode, and it puts the parts the earlier stories built into one ranking. It also builds the gap list (`design-search.md#gaps`) and the structural pass (`design-search.md#structural`).

The exceptions pass is the new work (`design-search.md#audit-exceptions`): for each exception the cost counts, try moving it, allowing it and dropping it, and report each change the oracle's check before a build does not refuse. An exception whose row is `closed` is reported with its decision and is never a recommendation.

The audit is unpaid and repeatable: the same tree and the same frequency file give the same report. Only `--structural` calls a model, through the spending guard of `design-search.md#spending`; build and test it against a recorded reply, and make no real run in this story. A structural proposal that was not built is marked *unverified* wherever it is printed.

## Definition of Done

- `npm run design-search -- --audit` takes no input and runs the slots, exceptions, holes and gaps passes of `design-search.md#audit` over every searchable family.
- For each exception the cost counts, the exceptions pass tries the three changes of `design-search.md#audit-exceptions` and reports each one the oracle's check does not refuse.
- An exception whose row is `closed` is reported with its decision and what it costs, and is never a recommendation.
- The report opens with one ranking over every family in the order of `design-search.md#cost`: improvements, then trades, then moves that are not robust, then what a pin or a closed cell blocked.
- Each recommendation names the pass it came from and has an id.
- The report's first line gives the backtest's agreement.
- The report ranks the families by each learner term.
- The audit saves its recommendations, and a later run marks each one the last run did not make.
- `--audit FAMILY…` audits only those families, and a full audit names each family it skipped as *not searchable* with the reason.
- Two runs on the same tree and frequency file give the same report.
- `npm run design-search -- --gaps` lists jobs from the four sources of `design-search.md#gaps`, each line naming its source.
- With `--structural`, the audit asks a model for structural moves on the families that cost most, and prints each as *unverified* until it is built; the default run calls no model, and the call goes through the spending guard.
- `docs/meta/procedures/design-search.md` states how to run an audit and read its report, and `AGENTS.md` names the command.
- `npm run verify -- --changed` passes.
