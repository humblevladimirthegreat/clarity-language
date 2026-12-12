---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Give the solver a reading for a set join between clauses (`xel`, `xam` and the other set joins a clause list takes), then let a sequence join (`xan`, `xun`) take a clause island as a member. Split from `engine-small-fixes.md` (its Part 8 step 1) by the user's decision of 2026-12-12.

**Design authority:** `docs/grammar/intermediate/set-joins.md` and `docs/grammar/beginner/joins.md` for what each set join between clauses claims; `docs/grammar/beginner/clause-sequence.md` for the sequence; `docs/meta/solver.md` (*Adding a row*) for the row.

**State (2026-12-12):**

- `unrowed` returns `noRow clauseJoin` for every clause list except a `xan` / `xun` sequence: `zalazun vozumul xel zahelan varal.` and `zazozon vehohel xam zalazun vowurol.` both leave `noRow clauseJoin` in `npm run sweep`.
- `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` parses (`z-Azozon | v-sit | x-and-then | SCOPE[z-Alazun | v-walk | x-or-exactly-one | z-Ahelan | v-run]`), and the reader gives `clauses list xan(clause t:0.0/m0, list xel(clause …, clause …))`, so the nested list reaches the solver; it too is `noRow clauseJoin`.
- `clauseSequence` (`src/grammar/joins/clauses.ts`) takes only clause members. `clause-sequence.md` states no reading for an island member, so an island member reads as its own join's reading, taken as one member of the sequence.

**The change.**

1. Run `npm run sweep -- --save` before the first edit.
2. For each set join a clause list takes, write the solver row per `docs/meta/solver.md` (*Adding a row*), from the reading its owning section gives. A join whose section states no reading for clauses is a blocking decision at preflight.
3. Let `clauseSequence` take a nested clause list as a member, and the solver's translation of the sequence (`src/interpret/translate-links.ts` or `src/interpret/translate.ts`, whichever reads the members) read the list as one member, keeping the island's own join inside it.

**Files:** the solver rows' file (`npm run solve-rows`), `src/grammar/joins/clauses.ts`, `src/interpret/translate-links.ts` or `src/interpret/translate.ts` and its test.

## Definition of Done

- `npm run sweep -- --diff` lists no `noRow clauseJoin` for `zalazun vozumul xel zahelan varal.`, `zazozon vehohel xam zalazun vowurol.` or `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`, and no move but those the rows name.
- The translate test has a case for a set join between clauses and one for an island inside a sequence.
- `npm run verify -- --changed` passes.
