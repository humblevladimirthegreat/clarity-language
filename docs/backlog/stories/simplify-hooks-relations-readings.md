---
{
  "status": "todo",
  "epic": "simplify-hooks-relations.md",
  "priority": null,
  "after": [
    "simplify-hooks-relations-merges",
    "simplify-hooks-relations-landmarks"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The time and carry readings, `simplify-hooks-relations.md#readings`, as settled in `simplify-hooks-relations.md#od-hook-time`, `#od-asof-carry` and `#od-likeness-l`: hook + `blarl` time readings and the reworded *Hooked joins* time bullet; the as-of resume window, its antecedent check in the parser and its recorded reason; likeness (decided (b)): *exactly like* taught as `wuhuram` + `hewem` / `gewem` / `wewem`, and `-l` on `hewel` / `gewel` / `wewel` read as closed, a cell with no sensible closed reading reserved instead. Each parser change lands with the grammar-doc edit that teaches it.

Pages: hooks#since, hooked-joins#hooked-joins-time, as-of#as-of, relations#likeness; code in `src/parse/` and `src/grammar/hooks/`, `src/grammar/relations/` as each decision needs; outside the cluster, `docs/meta/design-decisions.md` and `docs/meta/unassigned-reserved.md`, batched at the story's end.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run round-trip` shows no new failure; `npm run build` clean.
