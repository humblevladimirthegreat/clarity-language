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
Fixes a wrong answer of `solver-testing.md#laws`: the solver writes a noun on `-m` as the same noun on `-l`, though `-m` "gives its abstract sense" (`extra-noun-hooks.md#abstract-landmarks`).

## Definition of Done

- Reproduction: `zalazun vavobol oel blabowul.` ? `zalazun vavobol oel blabowum.` is no longer *yes*, with a solver test, and so with a role word (`zwuzuvuvul` and `zwuzuvuvum`) and a resume (`dodozer` and `dodozerl` after both).
- The marks of this story come off `KNOWN_BREAKS` (`src/solver-laws/lists.ts`), and `npm run solver-laws -- --jobs 9` passes.
- `npm run verify -- --since origin/main` passes.
