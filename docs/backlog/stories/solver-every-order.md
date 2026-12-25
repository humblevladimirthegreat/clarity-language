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
Fixes a wrong answer of `solver-testing.md#laws`: the solver does not tell which of two phrases covers the other, an *every* phrase or a channel and a noun mentioned for the first time, though "you choose which covers which by moving one of them to the front" (`word-reach.md#earlier-covers-later`).

## Definition of Done

- Reproduction: `zual godozel dogozel vayebel.` ? `dogozel zual godozel vayebel.` is no longer *yes*, with a solver test. The other two pairs of the row `slot.newMember`, with MEMORY and a new noun, are fixed too or get an exception with a quote.
- The mark of this story comes off `KNOWN_BREAKS` (`src/solver-laws/lists.ts`), and `npm run solver-laws -- --jobs 9` passes.
- `npm run verify -- --since origin/main` passes.
