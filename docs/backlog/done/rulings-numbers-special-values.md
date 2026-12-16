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

## Open decisions

1. **A rank with a zero mantissa and an exponent with digits (items 11 and 13).** The story has item 13 reject `g#0e-1` by rule 1, and item 11 allow `g#0e0` with the zero-to-the-ones-place reading. Rule 1 needs a page sentence that rules the form out, and the one the item rests on (*Only amounts take the engineering null `±0e-1`*) left `special-values.md` on 2026-12-09 with the engineering null itself (D-94), so no sentence rules `g#0e-1` out. And on a rank an exponent with digits is a generation, not a place (`generations.md#generation-counting`), so neither form reads as zero to a place: both compose as the zeroth member of generation K, `#0` being *numbered zeroth, still a place in the series*. The parser accepts every `g#0eK`.
   - (a) Every `#0eK` stays accepted with the generation reading: `g#0e0` is the zeroth of the current generation and `g#0e-1` the zeroth of the generation above. Both become accept witnesses of `number.exp.zero`, `special-values.md#zero-exponent` gains a sentence that sends a rank's exponent to generations, the hand entry *Ordinal `#0e0`* goes, and item 13 rejects nothing.
   - (b) Only an amount takes a zero mantissa before an exponent with digits: every `#0eK` (`g#0e0`, `g#0e-1`, `g#0e3`, `x#0e1`) is `closed` under a new design decision and rejected, item 11's `g#0e0` with them.
   - (c) The story's letter: `g#0e0` is `allowed` and `g#0e-1` is rejected, with a rule stated for which exponents a zero rank takes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A learner who knows the generations page and `#0` reads `g#0e-1` with no new rule, and no page gives a cost for the form; (b) and (c) each add an exception the learner must learn, and (c) has no rule behind where it draws the line.
   **Settled by:** whether a zero-numbered member of a generation is wanted at all (a version 0 one level down, a point 0 under the current point); if it is not, (b) is the one consistent rejection.

   **User decision (2026-12-16):** (a). A learner who knows the generations page and `#0` reads `g#0e-1` with no new rule, and no page gives a cost for the form; (b) and (c) each add an exception the learner must learn, and (c) has no rule behind where it draws the line.
