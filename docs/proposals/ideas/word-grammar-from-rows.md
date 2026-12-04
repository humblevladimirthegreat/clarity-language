# Word grammar from the rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`. User decision 2026-12-03 (its second sitting): through `grammar-tables-first-families.md` and the batches after it, the rows check `word.peggy` and do not drive it. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs); the user audits the grammar afterwards.
**Related:** `src/parse/word.peggy`, `src/grammar/numeric-prefixes.ts`, `src/parse/numeric-rows.test.ts`, [parser-pipeline.md](../../meta/parser-pipeline.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md); the survey `m5-numeric-prefixes.md` under `docs/proposals/run-state/executable-grammar-tables/`.
**Decisions:** *audited*

## Problem

Above the word, a row is the rule: the engine reads it, and a rejected sentence names the row's rejection id. Inside the word, the rule is still the hand-written grammar `word.peggy`. The rows only test it: each accepted witness must parse and each rejected one must fail.

- **A change is two edits.** A new word shape is a row and a grammar edit, and nothing but the witnesses ties them.
- **A rejected word says nothing.** The word grammar raises no rejection id, so a learner who types a reserved shape gets *not a word*, with no reason and no pointer to what to say instead. Many unassigned entries live here (*Parser: no word*).
- **Some shapes have no field:** bodies that differ only by digit value, or put digits after the tail.

## Sketch

Two steps, the first useful alone:

1. **Rejection ids for words.** After the word grammar fails, a second pass matches the string against the reservation rows' shapes and reports the row: its id, its note or decision, and its advice. No generated grammar; the rows gain what they need to state a shape (`NumberBody.digit`, an exponent part with its own digits).
2. **The grammar generated from the rows.** `word.peggy` becomes a generated file, as the realizer tables are, written by a script and never by hand. The harness that compares every engine's output before and after makes the switch checkable.

## Open questions

1. **Whether step 2 is worth it.** Options: (a) stop after step 1; (b) do both. **Recommendation: (medium)** (a) first, then decide. Step 1 gives the learner the reason, which is the visible gain. Step 2 removes the double edit but generates a grammar, where a mistake breaks every word; it is the one part of the tables work an agent might get wrong.
2. **Speed.** The word grammar runs on every word of every build. A generated one must not be slower; no measurement yet.
