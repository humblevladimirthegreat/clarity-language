---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-laws"
  ],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "cloud": true
}
---
Fixes a wrong answer of `solver-testing.md#laws`: the solver drops `-x` on a noun and on a verb. After `zogozel vehohel.` it answers `zogozelx vehohel.` with *yes*, and after `zazozon vozuyel.` it answers `zazozon vozuyelx.` with *yes*, though without `-x` "a word means one person or thing" (`plurality.md#associative`) and `-x` on a verb makes "one shared act" (`collectives.md#verbs-v`).

## Definition of Done

- Reproduction: `zogozel vehohel.` ? `zogozelx vehohel.` is no longer *yes*, with a solver test, and so with `zazozon vozuyel.` ? `zazozon vozuyelx.`
- The mark of this story comes off `KNOWN_BREAKS` (`src/solver-laws/lists.ts`), and `npm run solver-laws -- --jobs 9` passes.
- `npm run verify -- --since origin/main` passes.
