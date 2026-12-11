---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "meta-doc",
  "audit": "review"
}
---
Make five backlog files agree with the pages and the process as they now stand: two epics' sentence on a planner that no longer exists, a third epic's description of tables the interpreter page dropped, an old-style page cite, and two ideas' wording of rows and examples that changed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`done-sections.md` P1): the epic-wide text of `follow-ups.md` and `optimization.md` (epics) still says "A story's proof commands are its Definition of Done: the planner copies them into its plan's checks"; there is no planner, and a phase owner reads the story's `## Definition of Done` list itself. Reword both.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): `docs/backlog/epics/ready/optimization.md`, unit Y item (3) of the Refill section, still names `docs/meta/procedures/backlog.md` (*Stories*) in the old way beside an agent line that now cites `backlog#stories`.
- 2026-12-09 (`meta-docs-engine-interpreter.md` P1): `docs/backlog/epics/ready/trait-tables.md` lines 7 and 61 describe tables of `docs/meta/interpreter.md` that the trim deleted (the family profiles, and the boundary overrides *as tables*); the two `#family-profiles` links now point at `#pair-table` so the build passes, but the sentences should name `src/parse/scope-profiles.ts` and `src/parse/boundaries.ts` as where the tables are.
- 2026-12-08 (`simplify-numbers-prefix-rule.md` P3): `docs/backlog/ideas/grammar-tables-numbers-rulings.md` lines 37–38 still call `numeric.reserved.zeroAtMagnitude` and `numeric.reserved.wipeAtScale` *the kind twin*; the row notes now word them as gaps the one prefix rule names (`src/grammar/numeric-prefixes.ts`). Reword the idea's two lines to match.
- 2026-12-09 (`meta-docs-engine-solver-realizer.md` P1): `docs/backlog/ideas/realizer-reads-rows-rulings.md` line 26, option (b), speaks of dropping *the choice's example from `realizer.md`*; the canonical choices index and its examples are gone from `docs/meta/realizer.md`, so the option should drop those words.

**State at the refill (2026-12-10):** every item holds. The trait-tables sentences are now at lines 6 and 60.

**The change.**

1. `docs/backlog/epics/ready/follow-ups.md` line 37 and `docs/backlog/epics/ready/optimization.md` line 39 (each under *Kinds*): the sentence becomes *A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`.*, the wording of step 4 of `follow-ups.md`'s *The writers*.
2. `docs/backlog/epics/ready/optimization.md` line 90 (*Refill*, step 3): *the `cloud` field's rule in `docs/meta/procedures/backlog.md` (*Stories*)* becomes *the `cloud` field's rule (`backlog#stories`)*, the form line 86 uses.
3. `docs/backlog/epics/ready/trait-tables.md` line 6 (**Related:**): the *family profiles* link names `src/parse/scope-profiles.ts` as where the family profiles are, in place of the `interpreter.md#pair-table` link. Line 60 (*Test*): *lists only the overrides as tables* becomes *the overrides are in `src/parse/boundaries.ts`*, and *[family profiles](…#pair-table) says which properties are derived* names `src/parse/scope-profiles.ts` instead. Read both source files' header comments first, so each sentence says only what the file holds.
4. `docs/backlog/ideas/grammar-tables-numbers-rulings.md` lines 37 and 38: replace *The kind twin `numeric.reserved.…`* with the wording of each row's note in `src/grammar/numeric-prefixes.ts` (grep the two ids), a gap the one prefix rule names.
5. `docs/backlog/ideas/realizer-reads-rows-rulings.md` line 26, option (b): drop *and the choice's example from `realizer.md`*. Lines 3 and 4 link `realizer.md#canonical-choices`; if that anchor is gone, retarget the two links to the closest section that remains (`grep -n "^#" docs/meta/realizer.md`), since the build's link check would otherwise fail.

**Files:** `docs/backlog/epics/ready/follow-ups.md`, `docs/backlog/epics/ready/optimization.md`, `docs/backlog/epics/ready/trait-tables.md`, `docs/backlog/ideas/grammar-tables-numbers-rulings.md`, `docs/backlog/ideas/realizer-reads-rows-rulings.md`.

## Definition of Done

- `grep -n "planner copies\|kind twin\|choice's example\|lists only the overrides as tables" docs/backlog/epics/ready/follow-ups.md docs/backlog/epics/ready/optimization.md docs/backlog/epics/ready/trait-tables.md docs/backlog/ideas/grammar-tables-numbers-rulings.md docs/backlog/ideas/realizer-reads-rows-rulings.md` prints nothing
- `npm test -- scripts/backlog.test.ts` passes
- `npm run verify -- --changed` passes

**Audit:** moved to review: step 4 does not reproduce: row `numeric.reserved.wipeAtScale` is gone from `src/grammar/` (it became a reading in `simplify-numbers-magnitude-and-spelling`, commit `70fec39b8`), so there is no row note to copy, and item 12 of `grammar-tables-numbers-rulings.md` may now be settled rather than reworded, which is a judgment for the user.
