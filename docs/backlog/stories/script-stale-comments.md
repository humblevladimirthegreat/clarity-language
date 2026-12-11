---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make comments, cites and messages under `scripts/` agree with the code and pages as they stand, and drop the leftover `docs/examples` paths and lint exemptions.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-lint-references.md` P1): `scripts/retie-docs.ts` (lines 54 and 127) and `scripts/regloss-docs.ts` (line 16) still name the deleted folder *docs/examples* as a default path; drop it from both.
- 2026-12-09 (`meta-docs-notes.md` P1): the `Class.member` and `Class.name` entries of `scripts/lib/meta-docs-identifiers.ts` (lines 60-61) cover text no longer on `code-layout.md`; remove them.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/flashcards-package.py` line 79 cites `flashcards.md#letters` for how a long letter line wraps on the card, a detail the page no longer states; cut the cite back.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/plan-units.ts` line 64 cites `learning-levels.md#units`, principle 3, for the unit size bounds, which the page now leaves to what `plan-units` prints; name the constant.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `scripts/cheat-sheet-blocks.ts` (line 1) and `scripts/lint-cheat-sheets.ts` (line 2) cite a *Cheat sheets* section of `docs/meta/grammar-docs.md` that the page does not have; name the section or the page that holds the rule (`docs/meta/procedures/cheat-sheets.md`).
- 2026-12-09 (`backlog-store-core.md` P1): the comment above `firstCommit` (`scripts/lib/backlog.ts` line 736) says *a story file never moves*, but a done story moves to `docs/backlog/done/`; say that an open story's file does not move.
- 2026-12-10 (`backlog-store-switch.md` P2): comments still describe `scripts/token-report.mjs` as plain `node` loading TypeScript with `tsImport` (`scripts/lib/token-report-retro.ts` lines 4-5, `scripts/lib/full-runs-line.ts` line 4, `scripts/lib/session-agents.ts` line 3); it registers `tsx` itself now and imports the modules directly.
- 2026-12-10 (`backlog-store-switch.md` P2): stale comments after the CLI and the views moved onto the store: the header of `scripts/lib/backlog-store-backup.ts` (line 5) says `No CLI.` though `npm run backlog -- backup` and `restore` call it; the doc of `BacklogStoryView.cloud` in `scripts/lib/run-queue-status.ts` says *not the state file's*; the comment on `aiCommit` in `scripts/lib/backlog-refine.ts` describes it by the report's commits, and its only user is the migration's reader.
- 2026-12-09 (`trait-badges-followups.md` P1): the messages that name `BADGE_SKIP` as the place to list a heading (`scripts/grammar-rows.ts` line 422, the comment at `scripts/page-readers.ts` line 113) do not name `BADGE_OMIT` (`src/grammar/trait-badge.ts`), the new per-heading list of trait keys a badge leaves out; name it beside `BADGE_SKIP` where a reader looking for why a badge lacks a trait would look.

**State at the refill (2026-12-11):** each holds, some in part. `scripts/retie-docs.ts` names `docs/examples/` only in its help text now (line 122); `scripts/regloss-docs.ts` line 16 still lists `"docs/examples"`. `scripts/lib/meta-docs-identifiers.ts` lines 60 and 61 still hold `Class.member` and `Class.name`, which `docs/meta/code-layout.md` no longer has. `scripts/flashcards-package.py` line 79 still cites `flashcards.md#letters`. `scripts/plan-units.ts` line 64 cites `learning-levels.md#units`, principle 3; the bounds are `MIN_SIZE_K` and `MAX_SIZE_K` (lines 65 and 66). `scripts/cheat-sheet-blocks.ts` line 1 and `scripts/lint-cheat-sheets.ts` line 3 cite a *Cheat sheets* section of `docs/meta/grammar-docs.md`; the rules are in `docs/meta/procedures/cheat-sheets.md#cheat-sheets`. The comment above `firstCommit` is at `scripts/lib/backlog.ts` line 466. Of the `tsImport` comments only `scripts/lib/token-report-retro.ts` lines 4 to 5 is left. Of the stale store comments, `run-queue-status.ts`'s is fixed; `scripts/lib/backlog-store-backup.ts` line 5 (`No CLI.`) and the comment on `aiCommit` (`scripts/lib/backlog-refine.ts` lines 79 to 83, used only by `scripts/lib/backlog-legacy.ts` line 92) are left. `BADGE_SKIP` is named without `BADGE_OMIT` at `scripts/grammar-rows.ts` line 418 and `scripts/page-readers.ts` line 106.

**The change.**

1. `scripts/regloss-docs.ts` line 16: drop `"docs/examples"` from `roots`; `scripts/retie-docs.ts` line 122: drop `docs/examples/,` from the help text.
2. `scripts/lib/meta-docs-identifiers.ts` lines 60 and 61: remove the `Class.member` and `Class.name` entries; `npm run lint:meta-docs` must still pass without them.
3. `scripts/flashcards-package.py` line 79: cut the `(flashcards.md#letters)` cite from the wrapping sentence, keeping the one at line 136.
4. `scripts/plan-units.ts` line 64: say the bounds are these constants, printed by `plan-units`, and drop the principle cite.
5. `scripts/cheat-sheet-blocks.ts` line 1 and `scripts/lint-cheat-sheets.ts` line 3: cite `docs/meta/procedures/cheat-sheets.md#cheat-sheets` in place of the *Cheat sheets* section of `grammar-docs.md`.
6. `scripts/lib/backlog.ts` line 466: say an open story's file does not move (a done one moves to `docs/backlog/done/`).
7. `scripts/lib/token-report-retro.ts` lines 4 to 5: say `token-report.mjs` registers `tsx` and imports this module directly.
8. `scripts/lib/backlog-store-backup.ts` line 5: replace `No CLI.` with the commands that call it (`npm run backlog -- backup` and `restore`). `scripts/lib/backlog-refine.ts` lines 79 to 83: describe `aiCommit` by what its one caller, the migration's reader (`backlog-legacy.ts`), uses it for.
9. `scripts/grammar-rows.ts` line 418: name `BADGE_OMIT` (`src/grammar/trait-badge.ts`) beside `BADGE_SKIP` as the list of trait keys a heading's badge leaves out; the same in the comment at `scripts/page-readers.ts` line 106.

**Files:** `scripts/regloss-docs.ts`, `scripts/retie-docs.ts`, `scripts/lib/meta-docs-identifiers.ts`, `scripts/flashcards-package.py`, `scripts/plan-units.ts`, `scripts/cheat-sheet-blocks.ts`, `scripts/lint-cheat-sheets.ts`, `scripts/lib/backlog.ts`, `scripts/lib/token-report-retro.ts`, `scripts/lib/backlog-store-backup.ts`, `scripts/lib/backlog-refine.ts`, `scripts/grammar-rows.ts`, `scripts/page-readers.ts`.

## Definition of Done

- `grep -rn 'docs/examples' scripts/retie-docs.ts scripts/regloss-docs.ts` prints nothing.
- `npm run lint:meta-docs` passes.
- `npm test -- scripts/grammar-rows.test.ts` passes.
- `npm run verify -- --changed` passes.
