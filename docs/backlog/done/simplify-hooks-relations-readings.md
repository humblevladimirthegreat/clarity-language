---
{
  "epic": "simplify-hooks-relations.md",
  "after": [
    "simplify-hooks-relations-merges",
    "simplify-hooks-relations-landmarks"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
The time and carry readings, `simplify-hooks-relations.md#readings`, as settled in `simplify-hooks-relations.md#od-hook-time`, `#od-asof-carry` and `#od-likeness-l`: hook + `blarl` time readings and the reworded *Hooked joins* time bullet; as-of resumes carried like every other resume (decided (b)): the latest pair of their letter across sentences until a new pair or a goodbye, with an antecedent check in the parser that rejects a resume with no earlier pair; likeness (decided (b)): *exactly like* taught as `wuhuram` + `hewem` / `gewem` / `wewem`, and `-l` on `hewel` / `gewel` / `wewel` read as closed, a cell with no sensible closed reading reserved instead. Each parser change lands with the grammar-doc edit that teaches it.

Pages: hooks#since, hooked-joins#hooked-joins-time, as-of#as-of, relations#likeness; code in `src/parse/` and `src/grammar/hooks/`, `src/grammar/relations/` as each decision needs; outside the cluster, `docs/meta/design-decisions.md` and `docs/meta/unassigned-reserved.md`, batched at the story's end.

## Definition of Done

- `hooks#since` and `hooked-joins#hooked-joins-time` teach the hook + `blarl` time readings, with the *Hooked joins* time bullet reworded.
- As-of resumes carry like every other resume: the latest pair of their letter across sentences until a new pair or a goodbye.
- The parser rejects an as-of resume with no earlier pair.
- `relations#likeness` teaches *exactly like* as `wuhuram` + `hewem` / `gewem` / `wewem`, and `-l` on `hewel` / `gewel` / `wewel` reads as closed, with a cell that has no sensible closed reading reserved.
- Each parser change lands with the grammar-doc edit that teaches it.
- `design-decisions.md` and `unassigned-reserved.md` record each change.
- `npm run round-trip` shows no new failure.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
