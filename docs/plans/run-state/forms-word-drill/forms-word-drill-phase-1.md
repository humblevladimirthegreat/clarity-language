PARKED
- Incidents: none. C1 fixed the drill's crash on a role-letter trade: `movedFormInventory` takes `also`, `closedWordMoves` in drill-sets.ts, and `forward` carries a number word whole. The urgent follow-up on that crash was removed. After the fix the survey showed the role letters are read and written by letter across the engines: `parser.JOIN_BY_POS` differs on 6991 of 8052 texts, 4893 of them first at realize.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 99 test files; 156s)
- Inefficient: the procedure's own-phase and hook outputs (about 30k tokens) were read in full. The role-letter survey took 90 s and could only be run after the crash fix.
- Same fix again: none
- Resized: forms-word-drill from 4 to 8. The role letters (C4) need about 4 phases, since they are spelled at about 105 `${pos}` sites over about 40 engine files, and C2, C3 and C5 need one phase each. No other story of the epic is like this one.

## Open decisions

1. **The phase cap: split the role letters off, or raise the cap.** The map forecasts 8 phases against the default `phaseCap` of 6. The role letters are read and written by letter across the engines, not in the drill alone, so C4 alone needs about 4 phases.
   - (a) Split: a new story takes C4 (D1a and D2a, the role letters through the engines) and runs after this one. This story keeps C2 (ending constructions), C3 (number markers) and C5 (drill test, docs, baseline), and it lands with every set row-driven except the three role-letter sets, saving the baseline with those three still differing.
   - (b) Raise `phaseCap` to 8 or more and keep the story whole.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Each story then ends where a branch merges, at about 4 phases each. The stories of `design-search.md` that wait on this one can also be told whether they need the role letters, which a single 9-phase branch would hold back.
