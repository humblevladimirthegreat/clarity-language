# Rulings for what the first families left

**Status:** IDEA, 2026-12-04. The differences that `grammar-tables-first-leftovers.md` logged and left alone, gathered for the proposal that rules them, as `knowing-frames-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-first-leftovers/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-first-leftovers`), `grammar-tables-later-batches.md` (*Left by the first families*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md).

## Problem

The batch moved rules from code onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Its 18 units logged two differences, neither between a page and an engine: one in what an error prints, one in what the dispatcher can read. Each waits for a ruling before a row or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error).

## Items

1. **The detail of `stackedHookResume`'s error** (`ranges.md#ranges`). Since the token walk runs the row as a sides row (E7), a stacked range hook whose two side words do not match names the side words in its error, as every sides row does; the rejection key and summary are unchanged, and with no word on a side the detail is still the hook alone. `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` printed `ERROR oer: stacked range hook -r …` before E7 and prints `ERROR zazozon oer wemem: stacked range hook -r (oer / uar / uor) needs same-role words on both sides — ranges.md#ranges` now; likewise `zazozon oer vezuvel.` → `ERROR zazozon oer vezuvel: …`. The question: should a sides row's error name the hook alone, as the code did, or the span, as `hookSameRole` and `rangeEndpointKind` do? Source: `E7.md`.
2. **`clauseSingleItem` with no `at`** (`joins.md#clause-joins`). With `at: ["afterListJoin"]` dropped, the row's partner (`scope: "clause"`) is read over the sited `clause` scope, where the parser reads a partner only as forbidden, on both sides, not adjacent, and every parse fails (`npm run grammar-rows -- --check joins/verbs.ts joins/clauses.ts` gave 121 findings, such as `` `zalazun dogozel vayebel.` does not parse: grammar row clauseSingleItem: over a scope the parser reads a partner only as forbidden, on both sides, not adjacent ``). The row keeps its `at` and stays dormant; the code still raises the rule: `node scripts/parse.mjs 'zazozon vowurol xul.'` → `ERROR xul: a clause join goes between two clauses …`, from the `clauseCoord` case of `enforce-structure.ts`. The question is the field, not the reading: a required adjacent partner after the word over a scope, or an `afterListJoin` site. Source: `R3.md` (Open decision 2, settled (b)).

## Open questions

- Whether the first item is a ruling at all or a choice of how errors print, for every sides row at once.
