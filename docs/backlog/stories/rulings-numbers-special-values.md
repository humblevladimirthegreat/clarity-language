---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-numbers"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 3,
  "defer_until": null
}
---
The zero-exponent forms and special values settled on their rows: items 11 to 19 of `grammar-rulings.md#numbers` by the rule each names, worked as `grammar-rulings.md#how` says. After `rulings-numbers`, which changes the same `src/grammar/numbers/` rows and the hand entries of `unassigned-reserved.md`.

**Why `xhigh`:** seven rule 3 items give readings to reserved spellings or close them, and a reading given wrongly passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 11 (rule 3): `g+0e0` and its kin are `allowed` with the zero-to-the-ones-place reading.
- Item 13 (rule 1): `g#0e-1` is rejected.
- Item 14 (rule 3): `yrumowul.` is `allowed` with its reading or `closed` and rejected.
- Item 15 (rule 3): the `/x/` zero-exponent overlays are `allowed` with their reading or `closed` and rejected.
- Item 16 (rule 3): `yruwal.` and its kin are `allowed` with their reading or `closed` and rejected.
- Item 17 (rule 3): `yrawan.` and `yrawar.` are `allowed` with their reading or `closed` and rejected.
- Item 18 (rule 3): `xrawal` and its kin are `allowed` with their reading or `closed` and rejected.
- Item 19 (rule 3): `xruewal` and `x#_e` are `allowed` with their reading or `closed` and rejected.
- `npm run grammar-rows -- --check` passes for `src/grammar/numbers/` and `src/grammar/numeric-prefixes.ts`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; item 12 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
