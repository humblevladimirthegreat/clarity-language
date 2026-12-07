---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": 5,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make `npm run verify -- --changed` count the stale generated blocks a unit's `src/` change explains as expected, so workers in a unit worktree stop filtering dozens of `page readers` and `grammar rows --prose … (judged)` lines by hand. Labeled `review`: kind `other`, and it changes which keys a check counts as expected (a check's verdict, on the always-review list).

**The change.** In `scripts/lib/changed-scope.ts`:

1. In `regeneratedBlockKeys` / `regeneratedRowBlockKeys`, explain `page readers | … | docs/grammar/X.md: read-by block stale` when the change touches `src/` and not X.md itself.
2. Once every block key is explained, add the `grammar-rows --prose … (judged)` summary lines to the frame keys (beside `ROWS_FRAME_KEY`, line 197, which covers `--check` / `--rulings`). A real prose finding keeps its own key and still fails.
3. Then drop the OPT-006 sentence (*workers know the stale-block noise in a scoped verify*) from `.claude/agents/worker.md`, and set that ledger entry's status with `npm run -s optimization-ledger -- --set OPT-006 <status>`.

**Evidence.** `tips-from_grammar-tables-speech-dependents.md` (under `docs/backlog/ideas/optimization/`; finding line 12, sketch 1 lines 23-24): in that run nine workers got `FAIL, 47–55 new` from stale `page readers` read-by blocks and the `grammar rows` job's `--prose … (judged)` lines, and spent 454k on it, about **350k** avoidable. OPT-006 (a worker sentence, `kept`) cut it to one or two calls per failing unit but did not remove it: the ledger's OPT-006 **Runs:** lines record `grammar-tables-spans-causation` (*R2 and R5 … each spent 2 log calls, about 17k, filtering the `(judged)` lines*) and `grammar-tables-predication-questions` (5 rows units each ran a filter). That leaves about 17k per failing unit, or about 85k to 150k per grammar-tables run. Still open: `changed-scope.ts` explains page-readers keys only through its job-input map (line 55), and `ROWS_FRAME_KEY` does not cover `--prose … (judged)`.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `.claude/agents/worker.md`, `docs/meta/optimization-ledger.md` (OPT-006's status, through `--set`).

**Open decisions:**

1. **The verdict:** accept that a scoped verify counts these keys as expected, with the blocks refreshed after the merge (as the conductor already does). This changes `verify --changed`'s output for a tree with stale blocks; whether that is inside the charter's *output never changes* is the user's call.

   **User decision (2026-12-07):** accepted: a scoped verify counts these keys as expected, with the blocks refreshed after the merge.

2. **OPT-006:** retire its worker sentence in the same story, or keep it as a belt. No recommendation from the scout.

   **User decision (2026-12-07):** retire OPT-006's worker sentence in this story, as **The change** step 3 says, and set its ledger status.

**Definition of Done:** `npm test -- scripts/lib/changed-scope.test.ts` passes, with a case shaped like R6 call 43 of the speech-dependents run (the tips file's finding 1, line 12, names the shapes; the run's transcript is not in git): a `src/grammar/` change, a `page readers | … | docs/grammar/X.md: read-by block stale` key and a `grammar-rows blocks are stale` key for pages it did not change, and about 45 `grammar-rows --prose … (judged)` summary lines, all explained; plus a case where X.md itself changed (not explained); `npm run -s optimization-ledger -- --check` passes; `npm run verify -- --changed` passes with no new errors.
