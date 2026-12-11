---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Give the realizer a rule for the stance numbers `+-0e` and `_-0e` on `/th/`, so that `zodozel thruamowal vowurol.` and `zodozel thruemowal vowurol.` trip.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`realizer-tidy-order.md` P1): `stanceLabel` (`src/realize/frames-number.ts`, line 43) has no rule for a stance number `+-0e` / `_-0e` (`zodozel thruamowal vowurol.`, `zodozel thruemowal vowurol.`, variants of `special-values.md:616`), a `gap:noRule slot:newMember`.

**State at the refill (2026-12-11):** it holds. `npm run -s realize -- view "zodozel thruamowal vowurol." "zodozel thruemowal vowurol."` gives `gap:noRule slot:newMember: a stance number +-0e` (and `_-0e`), at `stanceLabel (frames-number.ts:43)`. The parser glosses the two as `z-dog | th-+--0e | v-walk` and `z-dog | th-_--0e | v-walk`. `npm run -s realize -- spell "z-dog | th-+--0e | v-walk"` already spells `zodozel thruamowal vowurol.`, so only the view-to-gloss step is missing.

**The change.**

1. `src/realize/frames-number.ts`, `STANCE_DIGITLESS` (line 17) labels a digitless stance number *as the glosser labels it*. No page gives `+-0e` or `_-0e` a reading on `/th/`, and the glosser writes the bare body, so add `"+-0e": "+--0e"` and `"_-0e": "_--0e"`, the labels the parser glosses today. A reading the pages do not give is not invented here. Before writing them, check with `node scripts/parse.mjs` that the glosser's labels are exactly `+--0e` and `_--0e`. If the glosser has a general rule for a digitless marker with an exponent (`src/parse/morph-gloss-labels.ts`, the fallback after line 430), make `stanceLabel` (line 39) follow that rule instead of two table entries, so that `+-1e` and the like trip too. Pick whichever matches the glosser for every such body.
2. Add a case to `src/realize/frames-number.test.ts` for each sentence, asserting the gloss and that the trip holds.

**Files:** `src/realize/frames-number.ts`, `src/realize/frames-number.test.ts`.

## Definition of Done

- `npm run -s realize -- view "zodozel thruamowal vowurol." "zodozel thruemowal vowurol."` shows no `gap:` line for either sentence, and each trip holds.
- `npm test -- src/realize/frames-number.test.ts` passes with the new cases.
- `npm run -s engine-diff -- --diff` shows only these trips gained.
- `npm run verify -- --changed` passes.
