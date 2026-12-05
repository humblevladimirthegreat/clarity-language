# Grammar tables: the realizer reads the rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`, which decided (user, 2026-12-02) that the realizer keeps its code while the other engines move, and is checked against the fields. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/conducting.md#audited-runs); the user audits the grammar afterwards. 2026-12-05: the open questions were measured and rewritten, and the user accepted the recommendations of all three, each recorded under its question.
**Related:** [realizer.md](../../meta/realizer.md) ([canonical choices](../../meta/realizer.md#canonical-choices), [code](../../meta/realizer.md#code), [gaps](../../meta/realizer.md#gaps)), `src/realize/` (`body-order.ts`: `BODY_POSITIONS`, `STATEMENT_ORDER`), `src/round-trip/`, `src/grammar/types.ts` (`PREFER_SLOTS`, `Preference`); the survey `m4-matcher-realizer.md` under `docs/plans/run-state/executable-grammar-tables/`; the idea `reading-realizer.md`.
**Decisions:** *audited*

## Problem

The parser, the reader and the solver will read the grammar rows; the realizer, which turns a reading back into a sentence, will not. It imports nothing from `src/grammar/`. Its choices (which of several equal forms to write, where an adverb goes, when a member is left out) sit in its code: the 131 canonical choices of [realizer.md](../../meta/realizer.md#canonical-choices), and the clause order in `body-order.ts`. So a row can say a form is allowed while the realizer never writes it, or writes one the rows reject, and only the round trip notices.

## Sketch

The rows already have the fields for the three kinds of preference the design names:

- **the default slot** among those a template allows (`preferSlot`: adverbs right before the verb);
- **a member implied when absent** (the statement act; no holder seam is your own claim);
- **one spelling marked** among those that share a job.

The fields exist (`Preference` in `types.ts`), but on 2026-12-05 only 3 rows set them (`joins/relations.ts`, `knowing/holder.ts`, `hooks/discourse.ts`), and nothing outside `src/grammar/` reads them. The realizer reads them from the rows at load, as the parser does, in place of the choices in its code. Most of the 131 canonical choices place a word, about 40 write a part as a label or a rewrite, and under ten leave a member out. A choice with a condition (a number spelled out or in shorthand) and a rewrite (a role pointer written as a resume) stay named functions that a row lists (`realize`). The generated tables stay as they are (decision 1). `preferSlot` names the positions of `body-order.ts` in place of `PREFER_SLOTS` (decision 3). Two fields the pilot found missing are added: a realizer gap on a row, and the `(named)` mark; neither is in `types.ts` yet. Each field gives a generated witness: the preferred form round-trips to itself, and every other allowed form round-trips to the preferred one.

## Open questions

1. **Whether the `*.generated.ts` realizer tables stay.** `src/realize/tables.generated.ts` and `src/parse/gloss-leaf-tables.generated.ts` are not grammar: they list the realizer's code entries (which function writes which reading key), found by scanning `export const X = frameEntry(…)` lines ([the realizer's code](../../meta/realizer.md#code)). A grammar file holds literals only, so the rows can neither generate the entries nor stand in for them. Options: (a) the tables stay as the list of code entries, and the realizer reads its preferences from the rows at load; (b) the tables are generated from the rows; (c) the tables go. **Recommendation: (high)** (a). The bundle is no constraint: the parser, interpreter and English helper browser entries already bundle all 79 grammar files (about 1.2 MB of source), and no browser entry bundles the realizer (the interpreter's reaches one 20 KiB file of it).
   - **Decided 2026-12-05 (user): (a).**
2. **When.** Options: (a) after every family has rows, so after `grammar-tables-close-tables`; (b) family by family, behind each batch. **Recommendation: (high)** (a). The clause order is one list over families (`STATEMENT_ORDER`, 23 positions), and many choices place a word by another family's: *placed as MAY or a channel is*, *first in the body when it covers a noun that brings in a new member*, and one choice that spans say words, zones, stance joins, hinges, restrictors, MAY and joins. Family by family would leave half the order in code and still need the whole list at the end. With 3 rows setting a preference today, each batch would also have to add them as it went.
   - **Decided 2026-12-05 (user): (a).**
3. **Who owns the clause order.** `PREFER_SLOTS` has 10 coarse places (`beforeVerb`, `afterRoles`, `last`, …) and cannot state the order between hinges, say words, zones and the stance list, which `body-order.ts` does. Options: (a) the order moves into a grammar file that the realizer reads, and `preferSlot` names its positions; (b) `body-order.ts` keeps the order, `preferSlot` names its `BODY_POSITIONS` in place of `PREFER_SLOTS`, and the generated witnesses check that the realizer writes each row's form where the row places it. **Recommendation: (medium)** (b). The gain the idea is after, rows and realizer unable to disagree unseen, comes from the shared names and the witnesses. The order already cites an anchor per position, and a new position is a deliberate one-unit hand edit ([the realizer's code](../../meta/realizer.md#code)). A row shape over families for a list that rarely changes buys little.
   - **Decided 2026-12-05 (user): (b).**

## Not yet

The trips that still fail are the idea `reading-realizer.md`.
