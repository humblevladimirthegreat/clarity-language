PARKED

- Incidents: a Done item can't hold as written: marks in tests can take at most 169 of the 4,059 lines the dry run lists today. Marking is also larger than the story says: 19,633 literals in 428 test files, 16,299 of them read as Ageben whole, and none of the idea's listed cases is one of those. No code changed; the map is in the handoff.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 3 test files; 94s)
- Inefficient: `src/forms/retie-source.ts` and `src/forms/test-spelling.ts` read whole before the count that parks the story was known.
- Same fix again: none
- Approach check: none
- Resized: none (forecast 4 phases, size 3)

## Open decisions

1. **What the count of review lines measures.** The Done item asks that a dry run of the trade of `concrete` and `named` list fewer than the 2,817 lines of 2026-12-26. Tests hold 169 of today's 4,059 lines, so marks in tests leave at least 3,890. The count grew with the records under `docs/backlog/` and `docs/plans/`, which hold 3,043 lines (2,094 then).
   - (a) Count the lines in tests alone: fewer than the 104 of 2026-12-26 (169 today). The records' lines stay in the list.
   - (b) Keep the number, and have the retie leave out finished stories, ideas and run state. The list falls to about 1,130 lines, and those records keep the spelling of their day. It goes against `retie.md#skipped`, which says that proposals and plans are retied.
   - (c) Drop the item.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It measures what this story changes, and a trade's reader gets no unmarked guess from a test. (b) makes the list shorter for that reader too, but an idea or a run state read after a trade would then teach spellings that no longer exist, so it deserves a story of its own.
