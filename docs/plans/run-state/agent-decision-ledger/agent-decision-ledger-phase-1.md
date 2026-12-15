PARKED
- Incidents: none. The preflight handoff (`docs/plans/active/agent-decision-ledger.md`, commit d69eba3d5) maps D1 to D8 into four clusters: C1 the ledger module, C2 the commands and their callers, C3 moving the entries (a leaf), and C4 the pages (a leaf). Nothing else was edited. While mapping I found that 5 of the 12 commit hashes sampled from `docs/backlog/agent-decisions.md` are not on `main`: they were written during runs, and the runner's rebases rewrote them. That is decision 1. Decision 2 covers the entries whose plan had no story file. The handoff settles the cell spellings, how `review` behaves and the migration rules.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 10 test files; 58s)
- Inefficient: the hooks tagged backlog.md and queues.md sections onto my mapping calls (about 40k characters saved to files, partly read), and pulling the Status-line entries in full cost about 15k characters where counts would have done.

## Open decisions

1. **The `commits` cell after a rebase.** `decisions.md#ledger` has the owner write the decision commit's hash. But the runner rebases the run branch between phases and before its merge, so a hash written during a run no longer names a commit on `main`. Of 12 hashes sampled from the log, the 5 written in runs are not on `main`. For that reason, `conducting.md#settling-a-decision` writes the commit's subject today, never its hash. As designed, a `review --revert` follow-up would name commits that are not there.
   - (a) Hashes, as the design says; they go stale whenever `main` moves before the story merges.
   - (b) A new line names its decision commit by subject (`<id>: decide <topic> (agent, <confidence>)`), as the procedure does now. Lines moved from the log keep their hashes, and a stale one is replaced by the commit on `main` with the same subject. `review` resolves a subject to its hash in the checkout it runs in, and a `--revert` follow-up names both.
   - (c) The owner writes the subject, and the runner's done step, after its last rebase, rewrites each of the story's lines to hashes in the done commit.

   **Class:** blocking, Process.
   **Recommendation (high):** (b). It survives every rebase with no new runner step, the `topic` cell already holds the subject's words, and the reviewer still gets a hash. (c) puts hashes in the file but adds a runner step that rewrites lines a union merge may have copied.

2. **Lines from plans that had no story.** The test checks that `story` names a story in either folder, but three sources of entries had none: the log's section `epic executable-grammar-tables.md` (one entry, from a plan written before stories existed), and the **Status:** lines of the ideas `numeric-prefix-bodies.md` (one entry) and `vocab-flashcards.md` (a list). The log is being deleted, so its entry has to move somewhere.
   - (a) The check takes a story in either folder, or a name in a closed list in code of plans from before stories (`executable-grammar-tables`, `numeric-prefix-bodies`, `vocab-flashcards`); all three sources move.
   - (b) The same list with `executable-grammar-tables` alone; the ideas' entries stay on their Status lines, since the design moves those of an epic or a handoff, not an idea.
   - (c) No list: such a line takes `story` `-` with its epic named, and the check accepts `-`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The Definition of Done moves every entry on a live Status line, and an idea's Status line is live. The list is closed, so no new line can use it: no plan is built without a story now.
