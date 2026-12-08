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
  "kind": "other",
  "audit": "review"
}
---
Make a refill's removals from `docs/backlog/follow-ups.md` hold when the `merge=union` rule brings a removed item back: before a follow-ups refill reads the items, remove each one a story already quotes.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (retro of `tooling-scoped-lint-and-token-report.md`): "`docs/backlog/follow-ups.md` lines 31 to 36 hold six items of `word-rejection-ids.md` (P2 and P3) that the refill of 2026-12-06 had removed when it wrote its stories (commit `9fbcfff30`). The landing commit of `blockers-on-main.md` (`c72068eae`) brought them back, with a seventh that the P1 conductor of this plan removed again; the likely cause is the file's `merge=union` rule in `.gitattributes`, which keeps a line that one side deleted. Remove the six that a story or a landed fix covers, and check whether a refill's removals survive the rebase of a plan that was running beside it."

**State at the refill (2026-12-08):** the six `word-rejection-ids.md` items are gone from the file; the check is what is left. The cause is confirmed in a scratch repo: with `f.md merge=union`, main deletes the last two items of `## Items` while a branch appends one after them; both `git merge` and `git rebase main` end with the two deleted items back, before the appended one. The deletion and the append touch adjacent lines, so git makes them one conflict hunk, and `union` resolves a hunk by keeping both sides' lines, the deleted ones included. A deletion with an unchanged line between it and every append merges cleanly and holds. Every refill deletes items and every conductor appends at the end, so the case recurs whenever the refill removes the last items while a run is under way.

**The change.**

Of the options (a trailing sentinel line after `## Items`, another merge driver, or a refill that drops items a story already quotes), take the last:

- A sentinel does not help: appends go just before it, still next to a deletion of the last items, so the hunk and its union are the same.
- A three-way line-set merge driver (keep a line unless one side deleted it) fixes the cause, but a driver lives in `.git/config`, not in the repo; a clone without it (a cloud session, a fresh worktree setup) falls back to git's text merge and leaves conflict markers in the file, worse than `union`.
- The refill's stories quote each item verbatim (the `**Items**` bullets), so a resurrected item is recognisable whatever brought it back; dropping it before the writers read the file stops the one costly outcome, a second story for the same item, with no git config. A resurrected item that a refill dropped as fixed (quoted by no story) is checked again and dropped again by the next refill, which is cheap.

1. Add `npm run backlog -- follow-ups-prune [--write]` in `scripts/backlog.ts`: it reads the `## Items` bullets of the standing epic's **Source:** file and lists each item whose text (the part after `(<where>): `, compared with surrounding quotes and whitespace trimmed) is quoted in the `**Items**` list of any story file under `docs/backlog/stories/` or `docs/backlog/done/`, with the story that quotes it; `--write` removes them and prints the count. Add cases to `scripts/backlog.test.ts`: an item a done story quotes is removed, an item no story quotes stays, and the rest of the file is unchanged byte for byte.
2. Have the runner run it in the run worktree when it starts a refill of an epic with a **Source:** line (`planRefill`, `scripts/lib/run-queue-planning.ts` line 339), committing the removals with the refill's plan, so the writers never see a quoted item; log the count. Cover it in the refill case of `scripts/run-queue.test.ts`.
3. Say it where the follow-ups are described: `docs/meta/procedures/backlog.md#follow-ups` (one sentence: a refill first removes each item a story quotes, since a `union` merge can bring a removed item back), and the comment on the `docs/backlog/follow-ups.md merge=union` line in `.gitattributes` (*the refill drops a line a story already quotes*, beside its *drops a duplicate*).

**Files:** `scripts/backlog.ts`, `scripts/backlog.test.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/run-queue.test.ts`, `docs/meta/procedures/backlog.md`, `.gitattributes`.

**Definition of Done:** `npm test -- scripts/backlog.test.ts scripts/run-queue.test.ts` passes with the new cases; `npm run -s backlog -- follow-ups-prune` on the current tree lists the items a story already quotes (none, or each with its story), and exits 0; a scratch repo under `tmp/scratch/` with the union rule, a deletion of the last items on one branch and an append on another, merged, then pruned, ends with only the appended item new; `npm run verify -- --changed` passes.
