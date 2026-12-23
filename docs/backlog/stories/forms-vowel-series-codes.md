---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-opaque-codes"
  ],
  "related": [
    "forms-composed-members"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22, split from `forms-composed-members`, which needs the vowel series to be a set with codes before its join series, hooks and range vowels can name the series as their part. It builds the follow-up of 2026-12-22 from phase 3 of `forms-opaque-codes`, and toward `forms-from-rows.md#drill`.

## Problem

**The vowel series is no set with codes.** `form.vowelSeries` (`src/grammar/forms/vowel-series.ts`) has no row in the code table, is not in `src/grammar/sets.generated.ts`, and the drill trades it in no inventory. The word tree holds the seam vowels it spells as letters: `stanceVowel`, `reachVowel`, `locus`, `pointerVowel`, a tag's `vowels`, a say word's `reach` and `answer` (`src/parse/types.ts`). About 220 sites, the grammar rows (`pointerVowel: ["a"]`) and the construction ids (`scope.vowel.a`) name them by letter. No trade moves them today, but once `forms-composed-members` makes the join series and the hooks name the vowel series, a trade of the join series moves the vowel series too, and every one of those sites then reads a traded vowel by its old letter.

## The change

`form.vowelSeries` gets a code table row and is traded by the drill. Each seam vowel the word tree holds is the series member's job, as the endings and the series are (`grammar-tables.md#code-table`), and the rows and construction ids that name one by letter name its job.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** a site that still compares a seam vowel's letter passes every check under the default inventory, and shows only under a trade of the series.

## Definition of Done

- `form.vowelSeries` has a row in the code table, is in `src/grammar/sets.generated.ts`, and the drill trades it.
- The word tree's seam vowels (`stanceVowel`, `reachVowel`, `locus`, `pointerVowel`, a tag's `vowels`, a say word's `reach` and `answer`) are typed as `form.vowelSeries` jobs, and no code outside the boundary of `forms-opaque-codes` compares one with a letter.
- The grammar rows and construction ids that name a seam vowel by letter name its job, and each row's witnesses still read as before.
- The follow-up of 2026-12-22 that asks for this is deleted from `docs/backlog/follow-ups.md`.
- `npm run forms -- --drill form.vowelSeries` reports the set row-driven.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only by the new set's line.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
