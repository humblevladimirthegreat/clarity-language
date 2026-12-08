---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make the scoped `npm run verify -- --changed` type-check the two other TypeScript projects when their files change, and stop it from showing as new two kinds of key that are no finding.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`runner-ui.md` P2): "`npm run verify -- --changed` runs only the root `tsc` (`scripts/lib/changed-scope.ts` 38), not `tsc -p docs/grammar/.vitepress` or `tsc -p scripts/runner-ui`, so an edit to those pages alone is type-checked only by the full build or `npm run typecheck`."
- 2026-12-07 (`mind-map-view.md` P2): "`npm run verify -- --changed` runs only the root `tsc` (`scripts/lib/changed-scope.ts` 38), never `tsc --noEmit -p docs/grammar/.vitepress`, so a unit editing `.vitepress/lib/*.ts` passes its scoped check with type errors that the full verify's `tsc vitepress` job then reports (C1's strict-index errors in `mind-map-layout.ts`)."
- 2026-12-07 (retro of `ending-grades-principle.md`): "when the `grammar rows` job fails, `verify --changed` lists every judged page's summary line (`grammar-rows --prose <page>.md (judged)`) as *new since the baseline*: 126 of the 130 lines T1 got in P1, with 2 real *no verdict* findings among them. T1, W1 and S9 each filtered them with `grep -v`. List only the lines that are findings."
- 2026-12-08 (`exact-optional-property-types.md` P1): "`verify`'s `tsc` keys hold the error's message text, so a widened type that only changes the order `tsc` prints a union's members in (`"b" | "d"` becoming `"d" | "b"`) shows an old error as new in a unit's `verify --changed`: every unit of this phase got 5 to 38 such keys in other units' files and had to check them by hand. Key a `tsc` error on file, code and the first line's position (or normalise union order) instead of the whole message."

**State at the refill (2026-12-08):** `LINT_JOBS` in `scripts/lib/changed-scope.ts` (line 38) holds one `tsc` job with no `-p`, while `npm run typecheck` (`package.json`) runs `tsc --noEmit`, `tsc --noEmit -p docs/grammar/.vitepress` and `tsc --noEmit -p scripts/runner-ui`. `ROWS_FRAME_KEY` (`changed-scope.ts` line 238) already matches the `grammar-rows --prose <page>.md (judged)` lines, but `regeneratedRowBlockKeys` explains them only when every other key of the job is explained, so a real prose finding brings all of them back as new. `lintKeys` and `pathKey` in `scripts/lib/verify.ts` (lines 107 to 122) key a `tsc` line on the file and the whole message with line numbers dropped.

**Change:**
1. In the scoped job list, add the `tsc vitepress` and `tsc runner-ui` jobs (same labels and commands as the full build's jobs in `scripts/build.mjs`, so their keys match the baseline's) and run each only when a changed path lies under its project (`docs/grammar/.vitepress/` for the first, `scripts/runner-ui/` for the second), as the root `tsc` runs only when something other than Markdown or plain text changed. Add a test in `scripts/lib/changed-scope.test.ts` that a change under each folder selects its job and a change elsewhere does not.
2. Treat the `grammar rows` job's frame lines (`ROWS_FRAME_KEY`) as never new, whether or not the job's other keys are explained, so only findings show; keep a finding's own key. Test it in `changed-scope.test.ts` with a job that has one real finding and several judged-page lines.
3. In the key of a `tsc` error, normalise the order of a union's members in the message (sort the `|`-separated members of each quoted type), so a reordered union keys the same; keep the file and message otherwise, so an error that really changed still shows as new. Test it in `scripts/lib/verify.test.ts` with two messages that differ only in union order.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`; `docs/meta/procedures/conducting.md` step 5 only if its sentence on which `tsc` the scoped check runs needs a word.

**Definition of Done:** `npm test -- scripts/lib/changed-scope.test.ts scripts/lib/verify.test.ts` passes with the new cases; `npm run verify -- --changed` passes.
