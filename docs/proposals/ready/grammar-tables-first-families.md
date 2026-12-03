# Grammar tables: positions and the first families

**Status:** IDEA, 2026-12-03. The first step after the pilot of the grammar tables. The pilot's record is `executable-grammar-tables.md` (kept as it stood when the pilot ended, not extended): its Design and its decisions 1 to 7 stand here, and so do the decisions of its second sitting, 2026-12-03 (user), none carried out yet: the row types gain a closed vocabulary of positions and a clause-wide scope; reservation rows gain an advice field; the rows check `word.peggy` and do not drive it; no field points from a row to the sheets and tests it touches; the prose check stays, with sticky verdicts; scope is only work that leaves every engine's output unchanged.
**Related:** `src/grammar/` (`types.ts`, `expand.ts`, `render.ts`, `render-reserved.ts`, the row files), `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/lint/grammar-absolutes.ts`, `scripts/grammar-rows.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [hooks.md](../../grammar/beginner/hooks.md), [joins.md](../../grammar/beginner/joins.md); the pilot's evidence under `docs/proposals/run-state/executable-grammar-tables/` (`p5-gate.md`, `p5b-rows.md`, `l1-prose.md`, `u2-unassigned.md`, the surveys `m1-parser.md` to `m4-matcher-realizer.md`).

## Problem

The pilot put four page families into rows (168 rows in 8 files) that the parser, the scope stage, the reader and the solver read. It answered its questions: composition holds, most rules fit a row, and the rows can state rules inside a word. One answer was *partly*: only two of eight rulings landed as a table diff alone.

- **No field says where a slot rule runs.** The left edge, after a join, after a linker and the end of a clause are each written as engine code, and nothing reads across a clause. So the same rule is enforced at one position and missed at the next: a `-r` hook with a noun is rejected at the front and accepted after a join.
- **The prose check cannot gate.** Of 42 absolutes on four pages, 25 were noise and 8 were real (2 disagreements, 6 missing rows).
- **Generated unassigned entries lose the advice** the hand entries gave (*Resume the person instead*).
- **The cost of a family is unknown.** The pilot's pages were chosen to stress the fields, not to be typical, so the rest of the migration cannot be sized.

## Sketch

Four parts, in order. Every part is checked the same way: `engine-diff` 0 and `sweep` unchanged.

1. **Survey the positions.** List every place the parser's enforce rules test (and where the reader and solver branch on one), with `file:line`, as the pilot's surveys did. The closed list comes from the code, not from a guess. The pilot already named ten slots for *where a form prefers to sit* (`PREFER_SLOTS`); the survey says whether the two lists are one.
2. **Fields.**
   - a position on a slot rule, from the closed list, and a clause-wide scope for a partner or a count (*at most one holder in a clause*);
   - an advice field on reservation rows, rendered in `unassigned-reserved.md`;
   - the fields `p5b-rows.md` still lists as missing: a slot for an act word, `reads.to` per member, a site for a reservation row that has only a note, a `{member}` template that names a second member;
   - a verdict on a page sentence (below).
3. **Refit the pilot rows** to the new fields, and delete the engine lines they replace: the per-position loops of `enforceHookSlot`, the `clauseCoord` case, `enforceHolderClause`. This is the test of the field: how many of the six rulings that needed engine code are now rows alone.
4. **The first families.** Finish the families the pilot started, in family files (the pilot's decision 6): `discourse-hooks.ts` joins the rest of the hooks in `hooks.ts`, and `join-relations.ts` joins the joins. Per family: rows with witnesses and cites; its unassigned entries as reservation rows; a status on each of its rejection ids; the four engines switched to read them; blocks on its pages; each absolute on its pages judged once; every difference between page and engine logged for the sitting, and none acted on.

**Sticky verdicts.** `npm run grammar-rows -- --prose` runs the lexicon check, so a form that parses only as an unlisted compound does not count as accepted (two of the pilot's findings were that). Each sentence with an absolute gets one verdict: *backed* (a row cites it), *missing row* (a row is written), or *noise* (recorded). Once a family's pages are judged, the build fails on an absolute with no verdict, that is, a new or reworded sentence.

**Small items that change no output**, carried from the pilot:

- stale text fixed to the engine: `solver.md:137` (`a` becomes `A`), the sentences listed under its decision 3 and *What P2 built*, the `hookDiscourseStack` message;
- the docs the tables make stale (its decision 7): the `AGENTS.md` rule *parser changes ship with grammar changes*, the drill guard, the *How to use* table of `unassigned-reserved.md`;
- unreachable code: the realizer's holder-on-notional path goes; the reader's no-row fallback for a hook becomes a thrown error;
- `holderHostForms` and `holderGrades` guard every `/th/` overlay form;
- the `/th/` → `joinRelationH` path goes; the four `boundJoinTail` ids move to the page that teaches them; D-56's spelling uses a real holder host; `zwazuduyexual` gets a row; `src/interpret/read.test.ts` is split.

**It ends at a sitting** with three numbers: the share of the eight rulings that are now a table diff, the rows and agent time per family, and the differences per teaching H3. They size `grammar-tables-later-batches.md`.

## Open questions

1. **Which families first.** Options: (a) hooks and joins, the families the pilot started; (b) hooks, joins and the knowing frames, all three pilot families; (c) the Beginner pages in reading order. **Recommendation: (medium)** (a). Their sets already live in inventories, half their rows exist, and they are where position rules are densest, so they test the new field hardest. The knowing frames are mostly pair rows, which the pilot already measured.
2. **Where a verdict lives.** Options: (a) in the row files: *backed* is a row's cite, and each family file lists its *noise* quotes; (b) a new file in `data/`; (c) a marker in the page. **Recommendation: (medium)** (a). A verdict then breaks with the same cite check when its sentence is reworded, pages stay free of markers, and no new data format appears.
3. **One position list or two.** Whether *where a rule runs* and *where a form prefers to sit* share a vocabulary. No basis to choose before the survey.
4. **The class keys.** Where the rows and `constructionKey` disagree (`hookJob:discourse` / `unit:hook`; `edge:hook` / `wordFamily:hook`) the pilot's decision 3 says the rows win. That renames keys in `sweep` and the classification table without changing a reading. Options: (a) here, as a rename that lands alone with its `sweep` diff; (b) in `pilot-ruling-leftovers.md`. **Recommendation: (medium)** (a): it is a rename, and later families should start from the right keys.
5. **`uor`.** The engine raises `stackedHookResume`; the page's rule is `hookDiscourseStack`. Options: (a) the row and page take the engine's id; (b) the engine raises the page's. **Recommendation: (low)** (a), since the form is rejected either way; what would settle it is which message tells the learner more.

## Not yet

- Any change to what a sentence parses as or answers: `pilot-ruling-leftovers.md` and `numeric-prefix-bodies.md`.
- The other families: `grammar-tables-later-batches.md`. The realizer: `grammar-tables-realizer.md`. Words: `word-grammar-from-rows.md`.
