---
{
  "status": "running",
  "epic": "vowel-series.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
All of `vowel-series.md`: state the size, join and order series, the `u` = undo rule, the stack rule and the pitch cue (`vowel-series.md#the-series`) where decision 1 (b) places them: each series where its first family is taught, phonology keeping only `u` = undo and the pitch; name the misfits with their bridges (`vowel-series.md#misfits`): the pointer vowels relabeled onto the join series (decision 2 (a), no form changes), the extra-noun vowels bridged from the join series and their six stacks taught as compositional (decision 3 (a), English kept as the primary cue); rebuild the vowels cheat sheet's scales and tree as the series table plus the misfit list, moving the pointer row (`vowels.md:32`) to the join series and correcting the extra-noun stacks note (`vowels.md:188`).

Pages: `docs/grammar/beginner/phonology.md` (the vowel section), the first page of each series (one short paragraph each: label-seams or can-and-cant for size, joins for join), `docs/grammar/cheat-sheets/vowels.md`, and the data or script behind its generated blocks. The pointer, extra-noun and range pages keep their tables here; the reference and hooks-relations epics restate them afterwards.

**Definition of Done:** the series are stated once and every misfit is named; the cheat sheet is regenerated with `npm run cheat-sheet-blocks -- --write`; `npm run -s lint:forward-links` reports nothing new; `npm run verify -- --changed` passes; `npm run build` is clean.
