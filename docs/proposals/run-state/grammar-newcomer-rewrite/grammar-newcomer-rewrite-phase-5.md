# grammar-newcomer-rewrite, phase 5

- Outcome: DONE
- Phase: P5, complete (wave B10, B11, A5; tail S5); next is P6
- Commits: 31f7a35 3b8d6ee 0db6438 7148f1f 8c2cbb0 f96d75c 6fc2ff8 676093a 8cc796a
- Decided by agent: none for review later. One autonomous fix: B10's new example `y<Wow>.` hit a realizer gap and failed the round-trip ratchet (`edge:interjection` 0 → 1). It is shown inline in spans.md, as on the old page, so the ratchet was not loosened. The gap is logged in TODO.md.
- Blocking: none
- Gate: `verify: PASS, 0 new, 0 resolved, 0 baseline still open` (second run; the first failed on the ratchet above). Recall gate not due.
- Units: 4 (B10, B11, A5, S5)
- Inefficient: the scoped check inside a worktree skips the round-trip ratchet, so the failure surfaced only in the full verify and cost a second full run; the stage digest now warns about it. S5's brief named a wrong reading order, which cost no edits.
