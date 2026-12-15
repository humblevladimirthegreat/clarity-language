---
{
  "epic": "decisions.md",
  "after": [],
  "related": [
    "decision-records"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
One ledger, with a review command, for the decisions an agent settles for the user's later review: `decisions.md#ledger`, and the ledger half of `decisions.md#pages`.

**Why `xhigh`:** `close-epic` and the runner's leftover-handoff path move the entries, and an entry dropped or split wrong on the way, or in the move of the old log, passes every check unseen.

It shares only procedure pages with `decision-records`, so it may run before or after it.

## Definition of Done

- `docs/backlog/agent-decisions.tsv` exists with the cells of `decisions.md#ledger`, one constant in code with each cell's meaning on its type, and a `merge=union` line in `.gitattributes`.
- `npm test` checks the file: each line has every cell, ids are unique, `story` names a story in either folder, and `confidence`, `class`, `marks` and `verdict` hold allowed values, with a test for each.
- Every entry of `docs/backlog/agent-decisions.md` and every *Decided by agent* entry on a live Status line is a ledger line, unreviewed, the phase report lists any entry moved by hand, and the `.md` log is deleted.
- `backlog review`, `review <id> --ok` and `review <id> --revert` work as `decisions.md#ledger` says, with tests; `--revert` writes a follow-up and runs no `git revert`.
- `close-epic`, the runner's leftover-handoff path and the refinement report no longer read or write *Decided by agent* prose or the `.md` log; refinement counts the unreviewed lines and lists those an agent marked reviewed.
- The pages the ledger half of `decisions.md#pages` names say so, no page or agent file under `.claude/agents/` still tells anyone to write a *Decided by agent* entry, and `npm run page-refs` shows no link left to the removed `#agent-decisions` content that now says something else.
- `npm run -s lint:meta-docs` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **The `commits` cell after a rebase.** `decisions.md#ledger` has the owner write the decision commit's hash. But the runner rebases the run branch between phases and before its merge, so a hash written during a run no longer names a commit on `main`. Of 12 hashes sampled from the log, the 5 written in runs are not on `main`. For that reason, `conducting.md#settling-a-decision` writes the commit's subject today, never its hash. As designed, a `review --revert` follow-up would name commits that are not there.
   - (a) Hashes, as the design says; they go stale whenever `main` moves before the story merges.
   - (b) A new line names its decision commit by subject (`<id>: decide <topic> (agent, <confidence>)`), as the procedure does now. Lines moved from the log keep their hashes, and a stale one is replaced by the commit on `main` with the same subject. `review` resolves a subject to its hash in the checkout it runs in, and a `--revert` follow-up names both.
   - (c) The owner writes the subject, and the runner's done step, after its last rebase, rewrites each of the story's lines to hashes in the done commit.

   **Class:** blocking, Process.
   **Recommendation (high):** (b). It survives every rebase with no new runner step, the `topic` cell already holds the subject's words, and the reviewer still gets a hash. (c) puts hashes in the file but adds a runner step that rewrites lines a union merge may have copied.

   **User decision (2026-12-15):** (b). It survives every rebase with no new runner step, the `topic` cell already holds the subject's words, and the reviewer still gets a hash. (c) puts hashes in the file but adds a runner step that rewrites lines a union merge may have copied.

2. **Lines from plans that had no story.** The test checks that `story` names a story in either folder, but three sources of entries had none: the log's section `epic executable-grammar-tables.md` (one entry, from a plan written before stories existed), and the **Status:** lines of the ideas `numeric-prefix-bodies.md` (one entry) and `vocab-flashcards.md` (a list). The log is being deleted, so its entry has to move somewhere.
   - (a) The check takes a story in either folder, or a name in a closed list in code of plans from before stories (`executable-grammar-tables`, `numeric-prefix-bodies`, `vocab-flashcards`); all three sources move.
   - (b) The same list with `executable-grammar-tables` alone; the ideas' entries stay on their Status lines, since the design moves those of an epic or a handoff, not an idea.
   - (c) No list: such a line takes `story` `-` with its epic named, and the check accepts `-`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The Definition of Done moves every entry on a live Status line, and an idea's Status line is live. The list is closed, so no new line can use it: no plan is built without a story now.

   **User decision (2026-12-15):** (d), new: drop the check that `story` names a story file, and check only that it is a well-formed story id (lowercase kebab-case). Every entry moves, the two ideas' included, under its plan's own name (`executable-grammar-tables`, `numeric-prefix-bodies`, `vocab-flashcards`), with no list of old names in code. No command reads `story` for more than grouping and the id, so a name with no file breaks nothing, and an existence check would fail on a legitimate move: a story cut back to `ideas/` or rejected leaves both story folders while its ledger lines stay. The Definition of Done item "`story` names a story in either folder" reads "`story` is a well-formed story id".
