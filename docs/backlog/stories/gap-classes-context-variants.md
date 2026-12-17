---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "rulings-realizer-variants-claims-frames"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Adds context variants to the variant corpus, as the second paragraph of `engine-gap-classes.md#finders` designs them, so a construction is tried as a question, denied, embedded and as a later list item before a later story finds the gap by chance.

## Definition of Done

- The variant corpus (`src/round-trip/variants.ts`) builds the four context variants of `engine-gap-classes.md#finders` for each statement example, beside its slot variants, deduped and capped as slot variants are.
- A context variant that parses runs in the variant round trip under the variant ratchet, and `npm run round-trip -- --variants --lower --accept KEY … --reason TEXT` records the new keys.
- A rejected context variant is listed with its rejection id in a triage report that a flag of `npm run round-trip` prints, and a rejection with no id is listed apart.
- `docs/meta/realizer.md#variants` describes context variants and the report.
- `npm run round-trip -- --variants --check` passes.
- `npm run verify -- --changed` passes.
