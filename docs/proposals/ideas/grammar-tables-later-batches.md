# Grammar tables: the later batches

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md` by user decision 2026-12-03: `grammar-tables-first-families.md` covers the new fields, the survey of positions and the first one or two rule families, and ends at a sitting; the families after them are planned from what those cost. The pilot's design and its decisions 1 to 7 stand for every batch.
**Related:** `src/grammar/` (`types.ts`, the row files), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [parser-pipeline.md](../../meta/parser-pipeline.md#word-slots), `src/parse/constructions.ts`, `data/word-slots.csv`; the pilot `executable-grammar-tables.md` and its run-state folder; `grammar-tables-first-families.md`.

## Problem

After `grammar-tables-first-families.md`, the grammar is in two states: a few families live in `src/grammar/` rows that the engines read, and the rest live in parser constants, `constructions.ts`, `word-slots.csv`, the classification table and the translation table. Until every family moves, a language change is a table diff for some pages and a code change for others, and `unassigned-reserved.md` is half generated.

The whole migration cannot be sized now. The pilot found about 1.3 disagreements between page and engine per teaching H3, so about 450 across the stage pages, each a ruling for the user. One plan for all of it would guess at both the row count and the sittings.

## Sketch

One proposal per batch, each a rule family or two (the file division of decision 6): whichever of hooks, joins and the knowing frames `grammar-tables-first-families.md` did not finish; then the rest (pronouns, questions, speech moves, dependents, relations, restrictors, comparatives, predication, causation, sakes, feelings, intention, residue, roles, compounds, spans, numbers). Each batch:

1. writes the family's rows, with witnesses and cites, and moves its unassigned entries into reservation rows;
2. switches the parser, the scope stage, the reader and the solver to read them, with `engine-diff` 0 and `sweep` unchanged;
3. judges each absolute on the family's pages once (*backed*, *missing row*, *noise*) and records the verdict;
4. logs every difference between page and engine for a sitting, and changes no behavior itself;
5. renders the blocks on the family's pages.

The last batch closes the migration: `word-slots.csv` and `constructions.ts` are gone, `interpreter.md` and `solver.md` lose their tables, every one of the 154 rejection ids has a status, an absolute with no verdict fails the build, and a refactor moves the named functions that recur into the tables.

## Open questions

1. **Order of the families.** Options: (a) by how much code a family removes (joins and hooks first, since their sets already live in inventories); (b) in the learner's reading order, so the Beginner pages are checked first; (c) by how many unassigned entries a family holds. **Recommendation: (medium)** (b) once the pilot's three families are done: a wrong rule on a Beginner page reaches every learner, and the 450 differences are found where they matter most.
2. **Where a batch's rulings land.** Options: (a) in the batch, after its sitting, as the pilot did in P5d; (b) in a proposal of their own, as `pilot-ruling-leftovers.md` does. **Recommendation: (medium)** (b): a batch then keeps its one check, that no output changed.
3. **How large a batch is.** No basis yet; the cost per family that `grammar-tables-first-families.md` reports settles it.

## Not yet

The realizer's rows are the idea `grammar-tables-realizer.md`; the word grammar read from rows is `word-grammar-from-rows.md`.
