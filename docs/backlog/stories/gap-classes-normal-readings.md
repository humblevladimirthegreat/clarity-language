---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "rulings-realizer-variants-claims-frames",
    "gap-classes-clause-composition"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Moves the spelling merges of equal readings into one pass that the solver, standing and equal all read, as `engine-gap-classes.md#normal-readings` designs it, so an equivalence the pages state holds in every tool once it is written down.

**Why `fable`:** a wrong merge hides a real difference from every check, in the solver as in equal readings.

**Items** (`docs/backlog/follow-ups.md`):

- `src/interpret/equal.ts`: a closed *iff* hinge as a `/ɡ/` predicate (`zerulal gohel blugalal.`) still compares by its own stem, so it differs from `zerulal gewum blugalal.`, which `because-and-iff.md#closed-hinges` calls the same claim; the view gives a predicate word no mark to tell it from a noun the hinge describes (found in `rulings-spans-causation`).
- 2026-12-17 (`rulings-knowing-frames`, phase 7): `Translator.namedAdjectives` (`src/interpret/translate.ts`) writes `isa(Name, Adj)` for an adjective graded by `oda` on `/w/` (`zazozon dalazun wodaxul guzemel vayebel.` would claim Alazun is sleepy under *can't be*), since it skips no detail with a frame but a phase word's; and `detailMatch` (`src/interpret/match.ts`) fits a plain adjective to one under `wodaxam`, both ways. Row 72 guards both for *not yet* and *no longer*; row 61 could do the same for the ability vowel.
- 2026-12-17 (`rulings-knowing-frames`, phase 8): the ability vowel built into a quality before a noun (`zazozon dogozel guzemexal vayebel.`) is left `noRow xFamily:ability`, while `oda` on `/w/` there, which reads the same (`equal.ts`), is row 61's `dt("slot:adj",able(a,"guzemel"))`: `Translator.detail` and `detailAbility` (`src/interpret/translate-ability.ts`) would write the built vowel as that term, with the plain word and the key `slot:adj`.
- 2026-12-17 (`rulings-knowing-frames`, phase 8): standing reads `oda` on `/w/` before a verbless claim's one predicate word as asserted (`zazozon wodaxal gozuyel.`, `zalazun wodaxam gwuzaruyom.`), where the vowel built into the word is now *possible*: `STANDING` (`src/interpret/standing.ts`) has no row for `overlay:ability:w`, and `predicateFrames` takes only `xFamily:ability`.

## Definition of Done

- One pass, `normalize`, rewrites a `Reading` into its normal form, and the solver, standing and equal read its output, as `engine-gap-classes.md#normal-readings` says. Each rewrite cites its grammar sentence.
- Every merge of `Canon` (`src/interpret/equal.ts`) that turns one form into another lives in the pass alone; `Canon` keeps only the comparisons that ignore order.
- `zerulal gohel blugalal.` and `zerulal gewum blugalal.` are `same` by `sameReadings`.
- `zazozon dalazun wodaxul guzemel vayebel.` claims no `isa` of the adjective outright, and `detailMatch` (`src/interpret/match.ts`) no longer fits a plain adjective to one under `wodaxam`, either way.
- `zazozon dogozel guzemexal vayebel.` is translated as `oda` on `/w/` is, by row 61's `dt("slot:adj",able(a,"guzemel"))`, not left `noRow xFamily:ability`.
- Standing reads `zazozon wodaxal gozuyel.` and `zalazun wodaxam gwuzaruyom.` as *possible*, as it reads the vowel built into the word.
- `docs/meta/interpreter.md#equal-readings` says the pass is where an equivalence is stated.
- `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass.
- `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising.
- `npm run verify -- --changed` passes.
