---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 4,
  "defer_until": null
}
---
The number markers, letter codes, measures and percent settled on their rows: items 1 to 10 and 20 to 22 of `grammar-rulings.md#numbers` by the rule each names, worked as `grammar-rulings.md#how` says, with decision 2 of `grammar-rulings.md#open-decisions` built as its User decision says. Items 11 to 19, the zero-exponent forms and special values, are `rulings-numbers-special-values`.

**Why `xhigh`:** item 5 gives readings to reserved letter codes or closes them and may meet D-61, and item 9 rewords one page against another.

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
- Item 20 (rule 1): a `bl-` word after an amount on a `/z/`, `/d/` or plain `/b/` unit is rejected.
- Item 21 (rule 1): a `#` number with `%` is rejected, and so is its spoken form.
- Item 22 (rule 1): `g+2e3%` is rejected.
- Decision 2 of `grammar-rulings.md#open-decisions` is built as its User decision says.
- `npm run grammar-rows -- --check` passes for `src/grammar/numbers/` and `src/grammar/numeric-prefixes.ts`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; item 10 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **Item 7: what a letter code with no mark is.** The story's Definition of Done says *a code with a letter and no mark for its ending is rejected*, by rule 1. The sentence it rests on (`number-markers.md#letter-codes`) reads: *A letter at the end of a code is a character, not the ending. A code with a letter always shows its ending by a mark: `z_nl` is `-l`, `z@_nl` is `-n`, `z=_nl` is `-r`.* Its own first example, `z_nl`, has no mark and is `-l`, as the ending-marks table gives *(none)* for `-l`. The parser does what the sentence says: `g_nl` → `g-_nl` (the code *nl*, `-l`), `g@_nl` → `g-_nl.named`, `g_12m` → `g-_12m` (the `m` a character, not `-m`), `g_n` → `g-_n`. So the sentence rules out no spelling the parser accepts, rule 1 has nothing to reject, and the item as written would reject `g_b12`, the section's own taught example and a witness of `number.code` (25 doc examples hold a markless code with a letter).
   - (a) Nothing is rejected. The sentence becomes a cite of `number.code`, with `g_nl`, `g@_nl` and `g_12m` as accept witnesses, and its `pending` verdict goes; the page gains *no mark is `-l`* in that sentence so it cannot be read as *a mark is required*. The Definition of Done item is met as *already in line*.
   - (b) A markless code that ends in `l`, `m`, `n` or `r` is rejected (`g_n`, `g_nl`, `g_12m`), since it looks like a written ending; the page's `z_nl` example goes, and such a code in `-l` has no shorthand and is spelled (`zrenulal`). 3 doc examples change.
   - (c) Every markless code with a letter is rejected, as the item reads word for word; `g_b12` and the section's table go to spelled forms, and 25 doc examples change.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The page's own example makes no mark the `-l` ending, the parser already reads a final letter as a character, and (b) or (c) would take away the shorthand the section exists to teach.

   **User decision (2026-12-16):** (a). The page's own example makes no mark the `-l` ending, the parser already reads a final letter as a character, and (b) or (c) would take away the shorthand the section exists to teach.
