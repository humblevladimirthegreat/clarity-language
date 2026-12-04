# R7: the holder refit (P5b)

## Rows before and after

`grammar-rows --check src/grammar/holder.ts`: 18 rows before, 25 after (4 reservation rows, 3 new pair exceptions).
`--page holder.md`: 23 of 43 ids named by no row before (all seam-word pairs; the brief's 25 had already dropped to
23), 0 after.

- Pair exceptions in scope order: MAY and a channel as the seam word are now `holder` over
  `{ anyOf: [stance.may | stance.channel], seam: true }` (the scope stage prints `xFamily:holder > overlay:may:th:may
  (wordShape)` for `zalazun thomamazozon vudurul.`). `holder` over `notional` now names the NOTIONAL seam (its cite is
  `notional.md#follow-up-endings-notional`, the family's `holderSeam`). `attitude` over `holder` is unchanged.
  `VIEW_MAY` (translate-rows.ts) still finds `holder` over plain `stance.may`, since `sideString` tells the seam side
  apart (`stance.may (seam)`), so its result is unchanged and the loader needed no edit.
- The 23 seam-word pairs, named by three new rows: a channel seam over polarity, occasion, binder (`data`: `via` beside
  the view); a channel or MAY seam over mirative, sake, intention, ability, phase, residue, notional, `stance.channel`
  (`noRow`); a NOTIONAL seam over the 12 families of the scope stage's seam cases (`noRow`). **Derived, not probed:**
  each value follows from the holder's own pair with the same frame (a seam always comes with its holder), not from a
  solver run per pair. Confidence medium; a P5c probe per row would confirm it.
- `boundaryCells`: the 7 cells of the `holder` column (member, quote, aside block; standInDependent, slotDependent,
  island pass by nesting; grounds by link), anchor-only cites as in boundaries.ts.
- `compare: ["byReferent", "byRoot"]`.
- `frameRefs`: holder, stance, `stance.may`, `stance.channel`, notional. No loader reads it yet (C1, P5c), so no test.
- `trace: "Id"` on the holder's `holds` rules (the twins carry the reading's id, translate.ts `fired(${ctx.id}, …)`);
  none on the choice rule.
- Reservation rows (U1 K1 to K3): `reserved.holderSeamPointer` (`holderSeamW`, `zalazun theyomwuzer vudurul.`),
  `reserved.holderSeamPointer.lateral` (`noWord`, `zalazun howuhethwuzer vudurul.`, fails with `Expected "ae", …`),
  `reserved.holderSeamTag` (`holderSeamW`, `D-56`), `reserved.holderSeamSpeaker` (`holderSeamSpeaker`, `D-68`, both
  `theyomuwen` forms). All witnesses checked with `parse.mjs` and give the id stated.

## Open

- **check.ts does not resolve a D-id.** `decision: "D-56"` and `"D-68"` give `decision design-decisions.md#D-56: no such
  anchor` (2 status findings): `decisionAnchor` (expand.ts) turns a bare id into an anchor, and the D-rows of the
  decisions table have no anchor. The brief puts the D-id in `decision`; check.ts (reserved) needs to accept `D-\d+`
  when a table row of `design-decisions.md` starts with it.
- Page vs engine: the page's D-56 spelling `theyemwar` (and `theyemwuzer`) uses `theyem`, no holder host; it fails as
  `resumeUnbound`. The rows use `theyom…` (as U1 found).

## Fields still missing

- No rules value for *composes through the holder's own pair* (a MAY seam over polarity, occasion, binder): those three
  pairs are named only by the channel row's `data`.

## Trace ids in every-program.ts (R7b)

- `trace` on 12 `holds` rules, the same way as holder.ts (the id the `fired` / `used` twins carry): `widen` (`widen`),
  `place` (`place`), `requires` and `requires.to` (`requires`), the four `bans*` rows (`bans`), the four `against*` rows
  (`against`). The clash rows and `closed` have no twins and no trace.
- `every-program.test.ts`: the twin test now maps each `fired(ID, …)` / `used(ID, …)` line of the generic block to a row
  with `trace === ID`, the same body, and the row's head (less `holds(`) as the twin's second argument; and each traced
  row has a `fired` twin, no untraced row has one.
