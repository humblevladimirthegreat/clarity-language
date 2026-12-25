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
Fixes five wrong answers of `solver-testing.md#laws`, each a reading the solver writes as another one.

## Definition of Done

- A date and a time: `h_9 zazozon vowurol.` ? `h_#9 zazozon vowurol.` is no longer *yes* (`digit-strings.md#time`), with a solver test.
- *Does the same with Azozon* and *does too*: after `zazozon vehohel. zalazun vehoher.`, `zalazun vazozor.` is no longer *yes* (`resume-sense.md#resuming-in-a-different-role`), with a solver test.
- One thing a title names and the title: `zalazun d@<iPhone> vayebel.` ? `zalazun d^@<iPhone> vayebel.` is no longer *yes* (`spans-as-words.md#one-of-a-title`), with a solver test.
- *From X to Y* as one unit: `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` is no longer *yes* (`digit-strings.md#time`), with a solver test.
- How long a sake lasts: `zanal guwathal.` ? `zanal guwathar.` is no longer *yes* (`sakes.md#time-horizon-endings-on-met`), with a solver test, and so with `guwathur` and `guwathul`.
- The marks of this story come off `KNOWN_BREAKS` (`src/solver-laws/lists.ts`), and `npm run solver-laws -- --jobs 9` passes.
- `npm run verify -- --since origin/main` passes.
