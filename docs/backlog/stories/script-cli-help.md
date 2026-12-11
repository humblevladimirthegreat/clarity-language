---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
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

## Definition of Done

- `npm test -- scripts/outline.test.ts scripts/lint-prose-style.test.ts scripts/lib/unit-cap.test.ts` passes, with the new cases above.
- `npm run -s unit-cap -- --help` and `npm run -s flashcards -- --help` print usage text and exit 0.
- `node scripts/parse.mjs --help` prints its help after `touch src/parse/index.ts`, with no rebuild line on stderr.
- `npm run verify -- --changed` passes.
