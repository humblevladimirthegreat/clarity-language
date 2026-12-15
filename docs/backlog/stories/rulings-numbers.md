---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 7,
  "defer_until": null
}
---
The numbers settled on their rows: each item of `grammar-rulings.md#numbers` by the rule it names, worked as `grammar-rulings.md#how` says, with decision 2 of `grammar-rulings.md#decisions` built as settled.

**Why `xhigh`:** eight rule 3 items give readings to reserved spellings or close them, item 5 may meet D-61, and item 9 rewords one page against another.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (Page): `number-markers.md#number-endings` states that a number `-r` with nothing earlier to resume is no word, and `numberResumeUnbound` cites it.
- Item 3 (rule 1): `g+l` is rejected.
- Item 4 (rule 4): `number-markers.md#writing-style` is a further cite of `numeric.spelledBody`.
- Item 5 (rule 3): the letter codes `_e`, `_1e` and `_5e3` are `allowed` with their reading or `closed` and rejected, in line with D-61 or parked.
- Item 6 (rule 1): `g_b,12` is rejected.
- Item 7 (rule 1): a code with a letter and no mark for its ending is rejected.
- Item 8 (rule 4): `w#N` outside the `zol` / `zuol` frame is a reject witness of `degreePlaceShape`, and `number-roles.md#number-as-degree` a further cite.
- Item 9 (rule 8): `g#-2e3` is an accept witness, and `stacked-markers.md` no longer says the end-relative number takes no exponent.
- Item 11 (rule 3): `g+0e0` and its kin are `allowed` with the zero-to-the-ones-place reading.
- Item 13 (rule 1): `g#0e-1` is rejected.
- Item 14 (rule 3): `yrumowul.` is `allowed` with its reading or `closed` and rejected.
- Item 15 (rule 3): the `/x/` zero-exponent overlays are `allowed` with their reading or `closed` and rejected.
- Item 16 (rule 3): `yruwal.` and its kin are `allowed` with their reading or `closed` and rejected.
- Item 17 (rule 3): `yrawan.` and `yrawar.` are `allowed` with their reading or `closed` and rejected.
- Item 18 (rule 3): `xrawal` and its kin are `allowed` with their reading or `closed` and rejected.
- Item 19 (rule 3): `xruewal` and `x#_e` are `allowed` with their reading or `closed` and rejected.
- Item 20 (rule 1): a `bl-` word after an amount on a `/z/`, `/d/` or plain `/b/` unit is rejected.
- Item 21 (rule 1): a `#` number with `%` is rejected, and so is its spoken form.
- Item 22 (rule 1): `g+2e3%` is rejected.
- Decision 2 (`grammar-rulings.md#decisions`) is built: `d=_8` after `d_7` is rejected.
- `npm run grammar-rows -- --check` passes for `src/grammar/numbers/` and `src/grammar/numeric-prefixes.ts`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; items 10 and 12 are confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
