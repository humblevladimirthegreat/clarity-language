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
  "kind": "lookup",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-20 refill (scout S2): memoize, per drilled set, the engine values of a respelled corpus text in the forms drill, so a text the corpus holds several times runs through the engines once per set. The drill's report, its log and `src/forms/drill-baseline.json` stay byte-identical.

## The change

`drillSet` (`src/forms/drill.ts:334`) walks the whole corpus (`ctx.corpus`, 8,401 texts, only 5,015 distinct; `formsCorpus`, `src/forms/corpus.ts:53`, keeps a witness once per row that holds it). For each text that passes the filters at `:346`, `firstDifference` (`:313`) runs every engine stage on the respelled text, `stageValue(stage, respelled, tables)` at `:325`. The original's values are cached by text in `ctx.defaults` (`:320`, `:324`); the respelled text's are not.

1. In `drillSet`, create a `Map<string, string>` before the corpus loop (`:344`), keyed by the stage and the respelled text joined by `\u0000`, its value the respelled text's stage value.
2. Pass the map to `firstDifference` as a new parameter. In place of the bare call at `:325`, look the key up and call `stageValue` only on a miss, storing the result.
3. The map lives for one set's drill only, since another set has other traded `tables`. Leave `ctx.defaults` as it is.
4. Everything else stays: `result.texts` and `result.differ` still count every corpus item, and each item still gets its own `forward(before, item.text, trade, to)` and its own early return on `reject` (`:328`), so a repeated text that differs is still listed once per source.
5. In `src/forms/drill.test.ts`, add a case to the `forms drill` describe (near `:85`): a corpus holding the same text twice, once as `doc` and once as `accept`, counts 2 texts, and their `first` entries keep both sources.

The memo is built from its source at run time: the stage values themselves, computed in the same run.

**Files:** `src/forms/drill.ts`, `src/forms/drill.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S2.md`, `## drill-respelled-values-memo`. Over all 86 sets of `GRAMMAR_SETS` (56 trade), 74,480 texts reach the engines; in 30,727 of them (41 %) the respelled text repeats one already run in the same set (`parser.WORD_PLURAL_CONSTRUCTIONS`: 8,145 texts, 3,348 repeats; `parser.JOIN_SERIES`: 2,543 and 987). On `parser.JOIN_SERIES`, after a warm-up that fills `ctx.defaults`, `drillSet` took 13.7 s as it is and 9.8 s with a per-set memo (−28 %), with equal `SetResult` objects and `resultLines`. A full `npm run forms -- --drill` takes about 8.5 minutes (`docs/meta/optimization-ledger.md:4614`), and a named-set drill runs whenever a story moves a form set (`docs/meta/grammar-tables.md:232`).

## Definition of Done

- Before the change, `npm run -s forms -- --drill parser.JOIN_SERIES parser.KIND_SERIES parser.ENDINGS --all > tmp/scratch/drill-before.txt` and `cp tmp/logs/forms-drill.log tmp/scratch/drill-log-before.txt` are saved; after it, the same command gives files that `cmp` finds byte-identical to both (`parser.ENDINGS` differs on 592 texts, so the differing path is covered).
- `npm run -s forms -- --drill parser.JOIN_SERIES parser.KIND_SERIES parser.ENDINGS --compare` exits 0.
- The same three-set drill is timed before and after, and the times are named in the merge commit.
- `npm test -- src/forms/drill.test.ts src/forms/inventory-isolation.test.ts` passes, with the new case.
- `npm run verify -- --changed` passes.
