---
{
  "epic": "simplify-feelings-sakes.md",
  "after": [
    "simplify-feelings-sakes-grade-glosses"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Teach bars and comparison sizes once, with no reading change: `simplify-feelings-sakes.md#bars-once` (the bar rule and its owner rule stated on `bars.md#bars`; the channel-bar and sake-bar sections, `vague-amounts` and `stance-bars` keep their vocabulary and cite it; the channel bar's ending table becomes a gloss of the grade principle; the `barKind` and `barCount` rows cite the restated sentences) and `#sizing` (one "sizing a comparison" table on `comparative-arity`, with the D-83 reason once).

Pages: `intermediate/bars.md`, `intermediate/vague-amounts.md`, `advanced/stance-bars.md`, `beginner/comparatives.md`, `intermediate/comparative-arity.md`; `src/grammar/sakes/bars.ts` and `src/grammar/comparatives/` for their cites. Check every new link with `npm run -s lint:forward-links -- --from PAGE --to PAGE` before writing it: `stance-bars` is advanced and must not be the source the intermediate pages cite.

## Definition of Done

- `bars.md#bars` states the bar rule and its owner rule; the channel-bar and sake-bar sections, `vague-amounts` and `stance-bars` keep their vocabulary and cite it.
- The channel bar's ending table is a gloss of the grade principle.
- The `barKind` and `barCount` rows cite the restated sentences.
- `comparative-arity` has one *sizing a comparison* table, with the D-83 reason once.
- No intermediate page cites `stance-bars` as the source of the rule.
- `npm run -s lint:forward-links` passes.
- No parse of any doc example changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
