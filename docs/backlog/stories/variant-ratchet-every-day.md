---
{
  "epic": "full-check.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "baseline",
  "audit": "review"
}
---
The variants' stored ratchet is behind the doc examples: three of its counts rose with new examples of `every-day-and-per-day`, and ten fell that nothing has locked in.

**Cases:** `npm run round-trip -- --variants --check`:

```
rose or new:
  overlay:former_climate:adverb 7 → 8
  lexReading:restrictor 20 → 24
  shared:ordinary 52 → 55
```

The eight trips behind the rise are the denied variants of examples that no page held before that merge:

- `overlay:former_climate:adverb`: `zazozon hual blazurom vowurol vul helam.` (`say-tense.md`), which also counts under `lexReading:restrictor`
- `lexReading:restrictor`: `zazozon hal blolerom grobal vowurol vul.` and `zazozon huam blazurom vowurol vul.` (`say-amounts.md`), and `zazozon vowurol vul herulal hual blazurom.` (`restrictors.md`), which also counts under `shared:ordinary`
- `shared:ordinary`: `zazozon vowurol vul hual blazurom.` and `zazozon vowurol vul huam blazurom.` (`restrictors.md`)

Each has the gap that the denied variant of a sentence with a bare restrictor (`zazozon hual vowurol vul.`) had already. No listed trip stopped coming back.

What fell: `edge:force` 28 to 26, `lexReading:sake` 7 to 5, `anaphor:pointer`, `joinSeries:everythingBut`, `overlay:clause_hinge:*:while` and `shared:kind` to 0, `overlay:evidential:stance` 10 to 9, `slot:newMember` 25 to 24, `unit:adverb` 4 to 3 and `xFamily:holder` 3 to 2. 122 trips are new on the ok list, and 9 have left the corpus.

**Since:** `3a64efa27`, the merge of `every-day-and-per-day`, for all three rises. That story meant to add the examples: "[Restrictors] teaches a time after a restrictor in a section of its own", and *How often* "gives *every day*, *daily*, *weekly* … with a restrictor and a time". It lowered the ratchet of the doc examples and not the variants', since the variants had left the build that morning.

**What the page says:** the variants' "corpus gains texts the docs do not hold, so it accepts a key at 0 when no listed trip failed, since the rise then comes from texts new to the corpus" (`round-trip.md`, the ratchet's rule 6), and a rise is recorded with `--accept` and its reason (rule 5).

**The change.** One command, whose output is committed alone:

```
npm run round-trip -- --variants --lower --accept lexReading:restrictor overlay:former_climate:adverb shared:ordinary --reason "coverage: the denied variants of the every-day examples (every-day-and-per-day)"
```

When `--check` names another key by then, or a listed trip that no longer comes back, the owner finds its cause first and accepts only a rise that comes from new examples.

## Definition of Done

- `npm run round-trip -- --variants --check` passes
- The story's diff changes only the variants' ratchet, its ok list and its notes, and no key but the three above rises in it
- `npm run full-check -- --check round-trip-variants` passes, and its note counts no fall
- `npm test`
