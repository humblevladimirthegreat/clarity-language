---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `auto`), from the 2026-12-23 refill (scout S1): read the letter cheat sheets once per process in the design search, not once per design scored. Every command's output is unchanged.

## The change

`letterSheetForms()` (`scripts/lib/design-search/cost.ts:148`) calls `loadParadigmBlocks()`, which reads every grammar page for its anchors and parses every cheat sheet's tables, and keeps only the forms of the two letter sheets. `designCost` (line 232) calls it each time it scores a design, and `moves.ts:100` calls it too. It takes no argument, and nothing it reads depends on the design scored: the pages, and the alphabet of the default inventory (`treeAlphabet`, `scripts/lib/design-search/letters.ts:47`).

1. In `scripts/lib/design-search/cost.ts`, keep the set in a module variable the first time it is asked for, and return it on later calls. Type the function's result `ReadonlySet<string>`, so no caller can change what the others read; `setTerms` (line 211) and the `taught` field (`moves.ts:39`) take that type already.
2. Say in its doc comment that the set is read once per process.

No process of the design search writes a page and scores a design after it: the files its modules write are its own records, state and programs (`audit.ts`, `build-record.ts`, `build-run.ts`, `dossier.ts`, `scripts/design-search.ts`), a searched candidate is built in memory, and a structural one in a unit worktree (checked 2026-12-23 with `grep -rn "writeFileSync" scripts/lib/design-search scripts/design-search.ts`).

**Files:** `scripts/lib/design-search/cost.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23/S1.md`, `## letter-sheet-forms-memo`. Timed on a copy of the module with a switch for the memo, stdout identical by `cmp` in each row:

| Command | Calls | User CPU today, in this function | With the memo |
|---|---|---|---|
| `design-search --audit` | 130 | 120.7 s, 24.4 s | 73.9 s, 2.2 s |
| `design-search --backtest` | 10 | 9.5 s | 7.2 s |
| `design-search --moves knowing` | 3 | 9.2 s | 8.7 s |

The function accounts for 22 s of that difference and the load of a shared machine for the rest; the refill's auditor, timing the function alone in three pairs, found 12 to 16 s saved an audit. `scripts/lib/design-search/audit.test.ts` is one of the four slowest test files (11 s in `scripts/lib/test-times.tsv`): on the copy it went from 21.9 to 9.0 s of process CPU, so each full `npm test` gains too.

## Definition of Done

- The stdout of `npm run -s design-search -- --cost`, `-- --backtest`, `-- --moves knowing` and `-- --audit` is byte-identical before and after. The audit marks what is new since its last run and saves its state, so `tmp/state/design-search/` is put back from one copy before each audit, and at the end.
- `npm test -- scripts/lib/design-search/audit.test.ts scripts/lib/design-search/moves.test.ts scripts/lib/design-search/cost.test.ts --times` passes, and the times before and after are named in the merge commit.
- `npm run verify -- --changed` passes.
