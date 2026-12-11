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
Fix two script CLI faults that cost agents a call each (`outline` reading paths from the wrong folder, `lint:prose` crashing on a missing page) and make five comments and messages under `scripts/` agree with the code and pages.

It runs in 2 parts, in this order (1. script-cli-faults; 2. script-stale-comments). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met. The `--help` items these parts once held wait for the idea `cli-spec.md`; the comment items a lint can find moved to `drift-guards.md`.

## Part 1: script-cli-faults

Make `outline` take paths relative to where it was run, and make `lint:prose` refuse a missing page in one line.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (retro of `code-doc-comments.md`): `scripts/outline.ts` resolves relative file arguments against the repo root (npm's working directory), so `cd src/parse && npm run -s outline -- tokens.ts` prints `No such file or directory` (the check near line 411); resolve them against `process.env.INIT_CWD` when it is set. Several leaves lost their first outline call to this.
- 2026-12-08 (`cli-lint-fixes.md` P1): `npm run lint:prose -- <missing page under docs/grammar/>` dies with an uncaught `ENOENT` stack trace (`scripts/lint-prose-style.ts`); print one line naming the path and exit 2, as the refusal of a non-grammar path does.

**State at the refill (2026-12-11):** `scripts/outline.ts` checks `existsSync(file)` on the arguments as given (line 411, message at line 413), and npm runs it from the repo root; `scripts/lint-prose-style.ts` resolves path arguments (line 51) and reads each with `readFileSync` (line 66) with no existence check.

**The change.**

1. `scripts/outline.ts` (before the check at line 411): resolve each relative file argument against `process.env.INIT_CWD` when it is set, else against `process.cwd()`, so `cd src/parse && npm run -s outline -- tokens.ts` finds the file.
2. `scripts/lint-prose-style.ts` (after line 51): for a path argument that does not exist, print `lint:prose: no such page: <arg>` and exit 2, as the non-grammar refusal at line 54 does.
3. Tests: `scripts/outline.test.ts`, a spawn with `INIT_CWD` set to `src/parse` and a bare file name; a spawn test of `lint:prose` on a missing page (exit 2, one line, no stack trace), in a test file beside `scripts/lint-prose-style.ts` (create `scripts/lint-prose-style.test.ts` if there is none).

**Files:** `scripts/outline.ts`, `scripts/lint-prose-style.ts`, `scripts/outline.test.ts`, `scripts/lint-prose-style.test.ts`.


## Part 2: script-stale-comments

Make comments, cites and messages under `scripts/` agree with the code and pages as they stand.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/flashcards-package.py` line 79 cites `flashcards.md#letters` for how a long letter line wraps on the card, a detail the page no longer states; cut the cite back.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `scripts/cheat-sheet-blocks.ts` (line 1) and `scripts/lint-cheat-sheets.ts` (line 2) cite a *Cheat sheets* section of `docs/meta/grammar-docs.md` that the page does not have; name the section or the page that holds the rule (`docs/meta/procedures/cheat-sheets.md`).
- 2026-12-09 (`backlog-store-core.md` P1): the comment above `firstCommit` (`scripts/lib/backlog.ts` line 736) says *a story file never moves*, but a done story moves to `docs/backlog/done/`; say that an open story's file does not move.
- 2026-12-10 (`backlog-store-switch.md` P2): stale comments after the CLI and the views moved onto the store: the header of `scripts/lib/backlog-store-backup.ts` (line 5) says `No CLI.` though `npm run backlog -- backup` and `restore` call it; the doc of `BacklogStoryView.cloud` in `scripts/lib/run-queue-status.ts` says *not the state file's*; the comment on `aiCommit` in `scripts/lib/backlog-refine.ts` describes it by the report's commits, and its only user is the migration's reader.
- 2026-12-09 (`trait-badges-followups.md` P1): the messages that name `BADGE_SKIP` as the place to list a heading (`scripts/grammar-rows.ts` line 422, the comment at `scripts/page-readers.ts` line 113) do not name `BADGE_OMIT` (`src/grammar/trait-badge.ts`), the new per-heading list of trait keys a badge leaves out; name it beside `BADGE_SKIP` where a reader looking for why a badge lacks a trait would look.

**State at the refill (2026-12-11):** `scripts/flashcards-package.py` line 79 still cites `flashcards.md#letters`. `scripts/cheat-sheet-blocks.ts` line 1 and `scripts/lint-cheat-sheets.ts` line 3 cite a *Cheat sheets* section of `docs/meta/grammar-docs.md`; the rules are in `docs/meta/procedures/cheat-sheets.md#cheat-sheets`. The comment above `firstCommit` is at `scripts/lib/backlog.ts` line 466. Of the stale store comments, `run-queue-status.ts`'s is fixed; `scripts/lib/backlog-store-backup.ts` line 5 (`No CLI.`) and the comment on `aiCommit` (`scripts/lib/backlog-refine.ts` lines 79 to 83, used only by `scripts/lib/backlog-legacy.ts` line 92) are left. `BADGE_SKIP` is named without `BADGE_OMIT` at `scripts/grammar-rows.ts` line 418 and `scripts/page-readers.ts` line 106.

**The change.**

1. `scripts/flashcards-package.py` line 79: cut the `(flashcards.md#letters)` cite from the wrapping sentence, keeping the one at line 136.
2. `scripts/cheat-sheet-blocks.ts` line 1 and `scripts/lint-cheat-sheets.ts` line 3: cite `docs/meta/procedures/cheat-sheets.md#cheat-sheets` in place of the *Cheat sheets* section of `grammar-docs.md`.
3. `scripts/lib/backlog.ts` line 466: say an open story's file does not move (a done one moves to `docs/backlog/done/`).
4. `scripts/lib/backlog-store-backup.ts` line 5: replace `No CLI.` with the commands that call it (`npm run backlog -- backup` and `restore`). `scripts/lib/backlog-refine.ts` lines 79 to 83: describe `aiCommit` by what its one caller, the migration's reader (`backlog-legacy.ts`), uses it for.
5. `scripts/grammar-rows.ts` line 418: name `BADGE_OMIT` (`src/grammar/trait-badge.ts`) beside `BADGE_SKIP` as the list of trait keys a heading's badge leaves out; the same in the comment at `scripts/page-readers.ts` line 106.

**Files:** `scripts/flashcards-package.py`, `scripts/cheat-sheet-blocks.ts`, `scripts/lint-cheat-sheets.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-store-backup.ts`, `scripts/lib/backlog-refine.ts`, `scripts/grammar-rows.ts`, `scripts/page-readers.ts`.


## Definition of Done

- Part 1: `npm test -- scripts/outline.test.ts scripts/lint-prose-style.test.ts` passes, with the new cases above.
- Part 1: `cd src/parse && npm run -s outline -- tokens.ts` prints the outline.
- Part 2: `npm run lint:meta-docs` passes.
- Part 2: `npm test -- scripts/grammar-rows.test.ts` passes.
- `npm run verify -- --changed` passes.
