---
{
  "status": "finishing",
  "epic": "meta-docs-by-task.md",
  "priority": 3,
  "after": [
    "meta-docs-task-resolver"
  ],
  "related": [],
  "size": 3,
  "defer_until": null
}
---
Part 3 (meta-docs-by-task.md#part-3-the-procedures-and-sessions): a task table and tags on every procedure under `docs/meta/procedures/`, within the scope rule of part 1 (meta-docs-by-task.md#part-1-the-reads-report); the read-in-full rule in `AGENTS.md` replaced by the resolver calls, and its *Procedures* rows shortened; the long-read hook's message. Its proofs are the part's **Proof** line.

## Open decisions

1. **The tags of *Leak index*, *Review* and *Related meta* in `docs/meta/procedures/drill-generation.md`.** The Notes cell of the `span-nesting.md` Advanced row under *Intermediate then Advanced* holds the remnant `` ]`) ``, with an unpaired backtick (commit `071b1424b` escaped a pipe in the cell before it and left the tail of the old text). The lint blanks code spans across line breaks, so from that row on it sees no heading: it counts `## Leak index`, `## Review` and `## Related meta` inside *Intermediate then Advanced*, a listed stretch exactly at its record of 10,004 tokens (the table itself is about 7,528). A tag line on any of the three therefore fails `section-size`, and repairing the row uncovers *Leak index* as a stretch of about 1,557 tokens, over the 1,500 cap with no record; `--record` never adds a `sections` entry. The resolver sees the three headings, so today they are untagged and load for every task: the core is 2,786 tokens, `edit-allowlist` loads 74% of the page and `write-level-review` 18%. With the three tags the core measured 310, `edit-allowlist` 61% and `write-level-review` 10%; `write-checkpoint` is 39% either way. The page is committed and green as it stands. Options:
   - a. Repair the row (the Notes cell becomes `—`), add the three tags, and write by hand in `scripts/lib/meta-docs-sizes.json` a `sections` entry `"## Leak index"` at its measured size (about 1,570); `--record` then lowers *Intermediate then Advanced* to about 7,530. The lint sees every heading, and the recorded allowance for that part of the page falls from 10,004 to about 9,100. It is still a hand-written entry in the lint's list of oversized sections, which the plan forbids a conductor.
   - b. Repair the row, add the three tags, and cut the *Leak index* table in two under a level-3 heading, with the header rows repeated; no entry is written. The table is ordered by topic and has no seam, so the cut is arbitrary, in a table a checkpoint writer scans whole.
   - c. Keep the row, raise the record of *Intermediate then Advanced* to 10,053 by hand, and add the three tags. The lint stays blind to the three headings.
   - d. Leave the page as it is, with the three sections in the core, and take the row and the lint's blanking as follow-ups (the blanking is already in `docs/backlog/follow-ups.md`).

   **Recommendation:** (high) a. It is the only option after which the lint and the resolver see the same headings and nothing in the page is cut for the lint's sake, and the entry it writes covers text the 10,004 record already allows, at a lower total. Option b damages a lookup table, c keeps the blindness and raises a record, and d costs `edit-allowlist` and `write-level-review` about 2,500 and 1,550 tokens on every load. The plan's unit T3-B carries out whichever is chosen; on d the conductor deletes it.

   **User decision (2026-12-09):** a, as recommended. The hand-written `"## Leak index"` entry in `scripts/lib/meta-docs-sizes.json` is allowed for this unit.
