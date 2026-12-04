# Grammar tables: the later batches

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md` by user decision 2026-12-03: `grammar-tables-first-families.md` covers the new fields, the survey of positions and the first one or two rule families, and ends at a sitting; the families after them are planned from what those cost. The pilot's design and its decisions 1 to 7 stand for every batch. 2026-12-04: `grammar-tables-first-families.md` finished (the hooks and the joins in rows, the position field; [grammar tables](../../meta/grammar-tables.md) owns what shipped) and was deleted; what it left for a later batch, and its cost per family, are below. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs); the user audits the grammar afterwards.
**Related:** `src/grammar/` (`types.ts`, the row files), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [parser-pipeline.md](../../meta/parser-pipeline.md#word-slots), `src/parse/constructions.ts`, `data/word-slots.csv`; the pilot `executable-grammar-tables.md` and its run-state folder; `grammar-tables-first-families.md`.
**Decisions:** *audited*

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

The last batch closes the migration: `word-slots.csv` and `constructions.ts` are gone, `interpreter.md` and `solver.md` lose their tables, every rejection id (160 on 2026-12-04) has a status or is ruled, every page is judged (the build already fails on a judged page's absolute with no verdict), and a refactor moves the named functions that recur into the tables.

**Left by the first families** (hooks and joins), each still in code or unnamed, with engine output unchanged:

- **Three joins rows give another result than the code**, so a row change comes first: `stackedJoinResume` (its slots list `/th/`, but the code accepts `yel thaer zazozon vowurol.`, the row's own accept witness); `clauseSingleItem` (its slot is the join, while `at: afterListJoin` names what follows it); `unpickedJoin` (its partner slot's `endings: ["m"]` would raise `unpickedJoin` where the code raises `unpickedEnding`).
- **Fields the joins engines need:** a predicate kind over a list or tree, for the 7 structural predicates kept (`enforceLeadingFence`, `enforceOnePerRole`, `enforceRespectively`, `enforceShared`, `enforceFenceTag`, `enforceBindings`, `doubledVerbSlot`), after which `afterListJoin` and `listFirst` get sites; a `count` and a reach dispatcher (`joinlessRun`, `verbSharedOwn`, `tagBoundExpired`, `tagBoundRebind`); per-member `reads` on a set row (a `{member}` form for `classKey`), a cite anchor per member, a slot for plural `-x`, a count of a list part's items, a position *between two clauses*, and a per-form short-reply drop for polarity.
- **Keys whose row anchor differs from the hand entry's** (`unit:gCoord`, `lexReading:join`, `slot:adj`, `joinSeries:oe`, `anaphor:tag`): a row's first cite takes the hand anchor, or the classification table takes the row's. Keys with no family row: the 9 `joinSeries:*:standalone` stance keys (no `stance` row), `joinSeries:ua`, `:uo`, `:u:kind`, `slot:newMember` and the pair `binder×binder` (no `binder` row; its `textCites` would name the pair).
- **Hooks rules left in code:** `rangeEndpointKind` (`enforceSpanEnds`; the row already has `skip: ["w"]`, so the move is one `enforceSidesRow("rangeEndpointKind", …)` call at the span site and deleting `enforceSpanEnds`); `stackedHookResume` (`enforceStackedHookR`: the code skips `/w/` only before the hook, and no field gives `skip` per side); `hookStandIn` (the `ul` + series-`a` exception has no field); `stackedPointBackBeforeVerb` (no `beforeVerb` site, no field for *the unit before is not a hook or linker*); `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` (`seam: "x"` means a holder to the parser, so they need their own seam spelling such as `"lx"` or a slot `kind`, and their partner sites `word`, `join`, `hUnit` are not built); the token-level `HookHosting` retype (no field); the three hooks class keys E7 kept for their anchors. `hookJob`'s first-match order stays a predicate, and `STACKED_R_EXEMPT_VOWELS` stays in `series.ts`.
- **Numeric and class keys:** the reservations `seamNxRx`, `oneVowelStem`, `nesting` and `joinAfterSeam` of `numeric-prefixes.ts` need advice (the hand entries gave no replacement form); `word.xFamily.numeric` has row key `lexReading:number` while `constructionKey` gives `xFamily:numeric`.
- **Unprobed:** [interpreter.md](../../meta/interpreter.md) says the point-back hook carries its vowels as `series`, its `ending` and its landmark job's `gloss`; that matches `read-context.ts` but was not probed.

## Open questions

1. **Order of the families.** Options: (a) by how much code a family removes (joins and hooks first, since their sets already live in inventories); (b) in the learner's reading order, so the Beginner pages are checked first; (c) by how many unassigned entries a family holds. **Recommendation: (medium)** (b) once the pilot's three families are done: a wrong rule on a Beginner page reaches every learner, and the 450 differences are found where they matter most.
2. **Where a batch's rulings land.** Options: (a) in the batch, after its sitting, as the pilot did in P5d; (b) in a proposal of their own, as `pilot-ruling-leftovers.md` does. **Recommendation: (medium)** (b): a batch then keeps its one check, that no output changed.
3. **How large a batch is.** The first families' cost (2026-12-03): the hooks, 70 rows written (84 expanded) over 9 pages, about 350 API calls and 4.5M weighted tokens for rows and engines; the joins, 129 rows written (147 expanded) over 11 pages, about 5.4M (six row units of 7 to 11 minutes each, the survey, and the parser and reader units). Of the pilot's 8 rulings, 5 are a table diff alone. 28 differences between page and engine turned up (hooks 9 over 6 H3s, joins 19 over 12). Two families per batch matched one plan of eight phases.
4. **Which way a word row's slots read.** The hooks word rows name what the word may be, the joins rows the words they reject, and the call site picks `enforceWordRow` or `enforceWordRejects`. Options: (a) a field on the row that says which; (b) keep the choice at the call site. **Recommendation: (medium)** (a): the row then states its whole rule (E9's recommendation).

## Not yet

The realizer's rows are the idea `grammar-tables-realizer.md`; the word grammar read from rows is `word-grammar-from-rows.md`.
