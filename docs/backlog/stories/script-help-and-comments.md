---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make the scripts' `--help` texts, comments, cites and messages agree with the code and the procedure pages.

It runs in 3 parts, in this order (1. help-text-agrees; 2. script-cli-help; 3. script-stale-comments). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: help-text-agrees

Make three scripts' `--help` say what their procedure pages say: `machine-load` gets a `--help`, and `lint:cheat-sheet-print` and `english-helper-eval` stop contradicting `cheat-sheets.md` and `english-helper-eval.md`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run machine-load` has no `--help`, so `queues.md` keeps what `--since` and `--history` mean.
- 2026-12-09 (`meta-docs-procedures.md` P3): `npm run lint:cheat-sheet-print -- --help` says `npx playwright install chromium`, while `cheat-sheets.md` says `--with-deps`; bring them into line.
- 2026-12-09 (`meta-docs-procedures.md` P3): `english-helper-eval --help` says to run the oracle variants with the same `--n` and `--seed`, while `english-helper-eval.md` says to run them with `--only` on a stored plain run's items; bring them into line.

**State at the refill (2026-12-10):** all three hold. `npm run machine-load -- --help` prints `unknown argument: --help` and the usage line, and exits 2.

**The change.**

1. `scripts/machine-load.ts` `parseArgs` (line 28): take `--help` and `-h`; `main` then prints the file's header comment (lines 1 to 15, as plain text without the `*` margins; reuse the helper another script prints its header with, if `grep -rln "header comment" scripts/lib` finds one) and exits 0 before it reads any log. Add `--help` to `USAGE` (line 25).
2. Add `scripts/machine-load.test.ts`: spawn `npx --no-install tsx scripts/machine-load.ts --help` and assert exit 0 and that the output names `--since` and `--history`; spawn it with `--bogus` and assert exit 2.
3. `scripts/lint-cheat-sheet-print.ts` line 82 (the help text) and line 356 (the missing-Playwright error): `npx playwright install --with-deps chromium`, as `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, *Setup*) says, since the lint also needs Chromium's system libraries.
4. `scripts/english-helper-eval.ts` line 45 (header comment, which `--help` prints): *Run each with the same `--n` and `--seed` as a plain run* becomes *Run each with `--only` on the items of a stored plain run, so the plain run is not paid for twice*, as `docs/meta/procedures/english-helper-eval.md` (*Oracle ablations*) says; keep *then `--compare`*.

**Files:** `scripts/machine-load.ts`, `scripts/machine-load.test.ts` (new), `scripts/lint-cheat-sheet-print.ts`, `scripts/english-helper-eval.ts`.


## Part 2: script-cli-help

Give `unit-cap`, `flashcards` and the bundled CLIs a `--help` that prints help and nothing else, make `outline` take paths relative to where it was run, and make `lint:prose` refuse a missing page in one line.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run -s unit-cap -- --help` prints the cap instead of a help text.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/flashcards.ts` has no `--help`; its flags are only in its header comment.
- 2026-12-09 (`meta-docs-procedures.md` P1): `scripts/find.mjs`, `scripts/find-english.mjs` and `scripts/parse.mjs` reach their CLI through `scripts/lib/run-bundled.mjs`, which can rebuild the bundle before `--help` runs; let `--help` / `-h` print from a fresh bundle without the rebuild, or say in the help that the first run builds.
- 2026-12-10 (retro of `code-doc-comments.md`): `scripts/outline.ts` resolves relative file arguments against the repo root (npm's working directory), so `cd src/parse && npm run -s outline -- tokens.ts` prints `No such file or directory` (the check near line 411); resolve them against `process.env.INIT_CWD` when it is set. Several leaves lost their first outline call to this.
- 2026-12-08 (`cli-lint-fixes.md` P1): `npm run lint:prose -- <missing page under docs/grammar/>` dies with an uncaught `ENOENT` stack trace (`scripts/lint-prose-style.ts`); print one line naming the path and exit 2, as the refusal of a non-grammar path does.

**State at the refill (2026-12-11):** every item still holds. `scripts/lib/unit-cap.ts` has its usage in its header comment (line 7) and reads no argument; `scripts/flashcards.ts` has its flags in its header comment (lines 1 to 15) and `parseArgs` (line 32) knows no `--help`; `runBundled` in `scripts/lib/run-bundled.mjs` (line 35) regenerates the word parser and rebuilds the bundle (from line 45) before the CLI sees its arguments; `scripts/outline.ts` checks `existsSync(file)` on the arguments as given (line 411, message at line 413), and npm runs it from the repo root; `scripts/lint-prose-style.ts` resolves path arguments (line 51) and reads each with `readFileSync` (line 66) with no existence check.

**The change.**

1. `scripts/lib/unit-cap.ts`: on `--help` or `-h`, print the header comment's usage (the way `HELP` is built in `scripts/optimization-ledger.ts`, line 657) and exit 0; refuse any other argument with exit 2 and the usage line.
2. `scripts/flashcards.ts` `parseArgs` (line 32): on `--help` or `-h`, print the header comment's text and exit 0 before anything is packaged.
3. `scripts/lib/run-bundled.mjs` `runBundled` (line 35): when the arguments hold `--help` or `-h` and every bundle exists, run the bundle as it is without the regenerate and rebuild steps; when a bundle is missing, build it as now. Help is then never slowed by a rebuild, and a stale bundle's help text differs from the source's only in a run that also changed the CLI.
4. `scripts/outline.ts` (before the check at line 411): resolve each relative file argument against `process.env.INIT_CWD` when it is set, else against `process.cwd()`, so `cd src/parse && npm run -s outline -- tokens.ts` finds the file.
5. `scripts/lint-prose-style.ts` (after line 51): for a path argument that does not exist, print `lint:prose: no such page: <arg>` and exit 2, as the non-grammar refusal at line 54 does.
6. Tests: `scripts/outline.test.ts`, a spawn with `INIT_CWD` set to `src/parse` and a bare file name; a spawn test of `lint:prose` on a missing page (exit 2, one line, no stack trace), in a test file beside `scripts/lint-prose-style.ts` (create `scripts/lint-prose-style.test.ts` if there is none); a spawn test of `unit-cap --help` exiting 0 with the usage text, in `scripts/lib/unit-cap.test.ts` (create it if there is none).

**Files:** `scripts/lib/unit-cap.ts`, `scripts/flashcards.ts`, `scripts/lib/run-bundled.mjs`, `scripts/outline.ts`, `scripts/lint-prose-style.ts`, `scripts/outline.test.ts`, the unit-cap and lint-prose test files.


## Part 3: script-stale-comments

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

- Part 1: `npm test -- scripts/machine-load.test.ts` passes
- Part 1: `npm run -s machine-load -- --help` exits 0 and names `--since` and `--history`
- Part 1: `npm run -s lint:cheat-sheet-print -- --help | grep -c "with-deps"` prints 1
- Part 1: `npm run -s english-helper-eval -- --help | grep -c "same \`--n\`"` prints 0
- Part 2: `npm test -- scripts/outline.test.ts scripts/lint-prose-style.test.ts scripts/lib/unit-cap.test.ts` passes, with the new cases above.
- Part 2: `npm run -s unit-cap -- --help` and `npm run -s flashcards -- --help` print usage text and exit 0.
- Part 2: `node scripts/parse.mjs --help` prints its help after `touch src/parse/index.ts`, with no rebuild line on stderr.
- Part 3: `grep -rn 'docs/examples' scripts/retie-docs.ts scripts/regloss-docs.ts` prints nothing.
- Part 3: `npm run lint:meta-docs` passes.
- Part 3: `npm test -- scripts/grammar-rows.test.ts` passes.
- `npm run verify -- --changed` passes.
