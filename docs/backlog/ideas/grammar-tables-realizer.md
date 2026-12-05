# Grammar tables: the realizer reads the rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`, which decided (user, 2026-12-02) that the realizer keeps its code while the other engines move, and is checked against the fields. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs); the user audits the grammar afterwards.
**Related:** [realizer.md](../../meta/realizer.md) ([canonical choices](../../meta/realizer.md#canonical-choices), [gaps](../../meta/realizer.md#gaps)), `src/realize/`, `src/round-trip/`, `src/grammar/types.ts` (`PREFER_SLOTS`, `preferSlot`); the survey `m4-matcher-realizer.md` under `docs/proposals/run-state/executable-grammar-tables/`; the idea `reading-realizer.md`.
**Decisions:** *audited*

## Problem

The parser, the reader and the solver will read the grammar rows; the realizer, which turns a reading back into a sentence, will not. Its choices (which of several equal forms to write, where an adverb goes, when a member is left out) sit in code and in generated tables of its own. So a row can say a form is allowed while the realizer never writes it, or writes one the rows reject, and only the round trip notices.

## Sketch

The rows already have the fields for the three kinds of preference the design names:

- **the default slot** among those a template allows (`preferSlot`: adverbs right before the verb);
- **a member implied when absent** (the statement act; no holder seam is your own claim);
- **one spelling marked** among those that share a job.

The realizer reads these in place of its own tables. A choice with a condition (a number spelled out or in shorthand) and a rewrite (a role pointer written as a resume) stay named functions that a row lists. Two fields the pilot found missing are added: a realizer gap on a row, and the `(named)` mark. Each field gives a generated witness: the preferred form round-trips to itself, and every other allowed form round-trips to the preferred one.

## Open questions

1. **Whether `*.generated.ts` realizer tables stay.** Options: (a) they are generated from the rows; (b) they go, and the realizer reads the rows at load. **Recommendation: (low)** (b), for one source; what would settle it is whether the site bundle can carry the rows.
2. **When.** Options: (a) after every family has rows; (b) family by family, behind each batch. **Recommendation: (medium)** (a): the realizer's order rules cross families, so half the rows give it half an order.

## Not yet

The trips that still fail are the idea `reading-realizer.md`.
