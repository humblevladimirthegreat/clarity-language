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
