---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make the scoped `npm run verify -- --changed` check what a change really reaches and show only real findings: type-check the two other TypeScript projects when their files change, stop showing as new two kinds of key that are no finding, refresh the stale doc-reads record, and run a test that reads its folder's files whenever a file in that folder is added or changed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`runner-ui.md` P2): "`npm run verify -- --changed` runs only the root `tsc` (`scripts/lib/changed-scope.ts` 38), not `tsc -p docs/grammar/.vitepress` or `tsc -p scripts/runner-ui`, so an edit to those pages alone is type-checked only by the full build or `npm run typecheck`."
- 2026-12-07 (`mind-map-view.md` P2): "`npm run verify -- --changed` runs only the root `tsc` (`scripts/lib/changed-scope.ts` 38), never `tsc --noEmit -p docs/grammar/.vitepress`, so a unit editing `.vitepress/lib/*.ts` passes its scoped check with type errors that the full verify's `tsc vitepress` job then reports (C1's strict-index errors in `mind-map-layout.ts`)."
- 2026-12-07 (retro of `ending-grades-principle.md`): "when the `grammar rows` job fails, `verify --changed` lists every judged page's summary line (`grammar-rows --prose <page>.md (judged)`) as *new since the baseline*: 126 of the 130 lines T1 got in P1, with 2 real *no verdict* findings among them. T1, W1 and S9 each filtered them with `grep -v`. List only the lines that are findings."
- 2026-12-08 (`exact-optional-property-types.md` P1): "`verify`'s `tsc` keys hold the error's message text, so a widened type that only changes the order `tsc` prints a union's members in (`"b" | "d"` becoming `"d" | "b"`) shows an old error as new in a unit's `verify --changed`: every unit of this phase got 5 to 38 such keys in other units' files and had to check them by hand. Key a `tsc` error on file, code and the first line's position (or normalise union order) instead of the whole message."
- 2026-12-07 (`runner-reload-after-story.md` P1): "the scoped `verify --changed` reported 79 test files with no current doc-reads record (`scripts/lib/test-doc-reads.json`), so each runs for any doc change; run `npm run test-doc-reads -- --write` on main and commit the record alone."
- 2026-12-07 (retro of `realizer-reads-rows.md`): "`npm run verify -- --changed` runs no `src/realize/meaning.test.ts` for a new file under `src/realize/`: its test *realizer files import only the view's inputs, lexicon tables and the spelling path* reads the folder's files and imports none of them, so P1's `rows.ts` (F2) and `prefer-witnesses.ts` (W1) passed their scoped checks and the import rule failed only in the full verify after the merge."

**State at the refill (2026-12-08):** `LINT_JOBS` in `scripts/lib/changed-scope.ts` (line 38) holds one `tsc` job with no `-p`, while `npm run typecheck` (`package.json`) runs `tsc --noEmit`, `tsc --noEmit -p docs/grammar/.vitepress` and `tsc --noEmit -p scripts/runner-ui`. `ROWS_FRAME_KEY` (`changed-scope.ts` line 238) already matches the `grammar-rows --prose <page>.md (judged)` lines, but `regeneratedRowBlockKeys` explains them only when every other key of the job is explained, so a real prose finding brings all of them back as new. `lintKeys` and `pathKey` in `scripts/lib/verify.ts` (lines 107 to 122) key a `tsc` line on the file and the whole message with line numbers dropped. The doc-reads record has been partly rewritten since (last on 2026-12-08, `runner-one-stop` phase 3), but 145 of 396 test files now have no entry whose hash matches their source (`docTests`, `scripts/lib/doc-reads.ts` line 45, hashing as `scripts/verify.ts` line 223 does). `changedScope` (`scripts/lib/changed-scope.ts` line 112) adds, for a changed source, its sibling test, the tests that import it directly (`importerTests`), and the browser-entries test; nothing adds a test that lists the source's folder, as `src/realize/meaning.test.ts` line 336 does (`readdirSync(here)`). Nine test files call `readdirSync` or `globSync`.

**The change.**

1. In the scoped job list, add the `tsc vitepress` and `tsc runner-ui` jobs (same labels and commands as the full build's jobs in `scripts/build.mjs`, so their keys match the baseline's) and run each only when a changed path lies under its project (`docs/grammar/.vitepress/` for the first, `scripts/runner-ui/` for the second), as the root `tsc` runs only when something other than Markdown or plain text changed. Add a test in `scripts/lib/changed-scope.test.ts` that a change under each folder selects its job and a change elsewhere does not.
2. Treat the `grammar rows` job's frame lines (`ROWS_FRAME_KEY`) as never new, whether or not the job's other keys are explained, so only findings show; keep a finding's own key. Test it in `changed-scope.test.ts` with a job that has one real finding and several judged-page lines.
3. In the key of a `tsc` error, normalise the order of a union's members in the message (sort the `|`-separated members of each quoted type), so a reordered union keys the same; keep the file and message otherwise, so an error that really changed still shows as new. Test it in `scripts/lib/verify.test.ts` with two messages that differ only in union order.
4. In `changedScope`, take a new injected lookup beside `importerTests`, `folderTests(dir)`: the test files that list that folder's files. Have `scripts/verify.ts` build it, like the importer index, from one scan of the test files: a test lists a folder when it calls `readdirSync` or `globSync` on its own folder (`here`, `import.meta.dirname`, `dirname(fileURLToPath(import.meta.url))`) or on a literal repo path. Read the nine such files to settle which forms occur, and match those; a test whose argument the scan cannot resolve is left out and named in the report. For each changed source path that exists (a new file included), add `folderTests(dirname(path))`. This is a derived lookup, never a table kept by hand. Do it after steps 1 and 2, which edit the same module (`changedScope`'s scope and the job list).
5. Tests in `scripts/lib/changed-scope.test.ts`: a new file under a folder whose test lists the folder selects that test; a file under another folder does not. A test for the scan on a fixture test file that uses `readdirSync(here)`.
6. Last, after every test edit (editing a test file makes its entry stale), run `npm run test-doc-reads -- --write` (about 4 minutes) and commit `scripts/lib/test-doc-reads.json` alone, so every test file has a current entry.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/verify.ts`, `scripts/lib/test-doc-reads.json`; `docs/meta/procedures/conducting.md` step 5 only if its sentence on which `tsc` the scoped check runs needs a word.

**Definition of Done:** `npm test -- scripts/lib/changed-scope.test.ts scripts/lib/verify.test.ts` passes with the new cases; after step 6, `npm run verify -- --changed` on a change to one doc prints no *with no current doc-reads record* count; with a new empty-export file `src/realize/x.ts` in the tree (removed after), the scoped verify's test list includes `src/realize/meaning.test.ts`; `npm run verify -- --changed` passes.
