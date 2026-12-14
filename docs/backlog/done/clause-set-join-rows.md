---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Give the solver a reading for a set join between clauses (`xel`, `xam` and the other set joins a clause list takes), then let a sequence join (`xan`, `xun`) take a clause island as a member. Split from `engine-small-fixes.md` (its Part 8 step 1) by the user's decision of 2026-12-12.

**Design authority:** `docs/grammar/intermediate/set-joins.md` and `docs/grammar/beginner/joins.md` for what each set join between clauses claims; `docs/grammar/beginner/clause-sequence.md` for the sequence; `scope-islands.md#clause-groups` for an island as one item of the outer join; `docs/meta/solver.md` (*Adding a row*) for the row.

**State (2026-12-12):**

- `unrowed` returns `noRow clauseJoin` for every clause list except a `xan` / `xun` sequence: `zalazun vozumul xel zahelan varal.` and `zazozon vehohel xam zalazun vowurol.` both leave `noRow clauseJoin` in `npm run sweep`.
- `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` parses (`z-Azozon | v-sit | x-and-then | SCOPE[z-Alazun | v-walk | x-or-exactly-one | z-Ahelan | v-run]`), and the reader gives `clauses list xan(clause t:0.0/m0, list xel(clause …, clause …))`, so the nested list reaches the solver; it too is `noRow clauseJoin`.
- `clauseSequence` (`src/grammar/joins/clauses.ts`) takes only clause members. `scope-islands.md#clause-groups` states the island's reading: the island's join "joins only the clauses inside", and the outer join takes the island as one item (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` = *Azozon sits, and then either Alazun walks or Ahelan runs*). A group on the left needs no braces: `zalazun vowurol xel zahelan veruvol xan zazozon vehohel.` reads `xan(list xel(…), clause)`, the same nesting on the other side.
- The parser takes every vowel of `parser.JOIN_SERIES` between two clauses (probe of 2026-12-14): `xal` `xam` `xel` `xem` `xael` `xaem` `xul` `xum` `xual` `xuel` `xar` `xer` `xur` `xol` `xaol` `xoel` all parse. The solver's *or* list (`orBounds`, `src/interpret/translate-conditions.ts`, R3-1 row 8) already encodes `e` / `ae` with `-l` / `-m` over items that each have one term; row 2 encodes `u`.
- `npm run sweep -- --texts clauseJoin` (2026-12-14): 53 texts, 67 readings. Of the set joins: 18 `xam`, 15 `xel`, 6 `xal`, 1 `xual` (`xual ul zazozon vowurol.`, a stand-in with a hook, not a list). The rest are `xen` (10), `xan` / `xun` in commands, questions or `?` forms, and rank joins `xoel` / `xuol` / `xol`, which this story leaves.
- Tests that assert the current gap and flip with the rows: `src/interpret/translate-clauses.test.ts` (*`xen` and `xam` stay left*: `xam` moves, `xen` stays).

**The change.**

1. Run `npm run sweep -- --save` before the first edit.
2. For each set join a clause list takes, write the solver row per `docs/meta/solver.md` (*Adding a row*), from the reading its owning section gives. A join whose section states no reading for clauses is a blocking decision at preflight.
3. Let `clauseSequence` take a nested clause list as a member, and the solver's translation of the sequence (`src/interpret/translate-links.ts` or `src/interpret/translate.ts`, whichever reads the members) read the list as one member, keeping the island's own join inside it.

Each member, and the outer reading, take the limits row 50 takes: a member with a frame other than first mentions and a statement act word, a command (`yol vehohel xam vowurol.`), a question or a `?` form stays left, as it does for the sequence.

## Open decisions

1. **Which set joins between clauses get a row.** Step 2 makes any join whose section states no reading for clauses a blocking decision at preflight. Stated: `a` (`joins.md#clause-joins`: "Each clause in a join is a claim of its own") and `e` (`xel` = exactly one). The other vowels are stated only through the phrase tables, which `joins.md#unspecified-member-r-phrase` carries to `/x/` ("The same vowels and endings work under /d/, /b/, /v/, /ɡ/ and /x/"): `ae` at least one, `em` at most one, `u` neither. Nothing states `ua` / `ue` with clause items (`A xual B`, *everything but these happened*?), and `clauseSequence`'s `sequenceSeries` note already says they "have no clause job". The solver has no row for `-r` with items on any list (`A xar B`).
   - (a) Rows for `a`, `e`, `ae` and `u`, each with `-l` and `-m`: `a` writes each member's rules (`-l` and `-m` alike, as a phrase and-list adds no closure), `e` / `ae` reuse `orBounds`, `u` reuses row 2's denial on each member. `ua` / `ue` with items and `-r` with items stay left, each in `src/interpret/accounting.test.ts`; a follow-up asks whether `A xual B` and `A xuel B` should be reserved in the parser.
   - (b) As (a), and this story reserves `A xual B` and `A xuel B` (a parser rejection, `unassigned-reserved.md`, a grammar sentence), as the parser-with-grammar rule asks.

   **Recommendation:** (a) (high). Every row in (a) repeats an existing row's pattern for a stated reading, so it is autonomous under `solver.md` *Adding a row*; the reservation is a grammar change with its own wording and belongs in a story whose area is language.

   **User decision (2026-12-14):** (a), as recommended.

2. **A group as an item of an *or* or a denial.** `orBounds` and row 2 need one term per item (`fits(i(Id,K),P)`). An and-group or a sequence as an item of `xel` has none, and the docs teach exactly that: `zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.` (`scope-islands.md#clause-groups`), `zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.` (`joins.md#clause-joins`), `zazozon vehohel xan zalazun vowurol xel zahelan veruvol.` (*(A and then B) or C*).
   - (a) An `a` join or a sequence takes any member (a group writes its own rules, recursively). An `e`, `ae` or `u` join takes members that are clauses or `e` / `ae` groups (which flatten into a wider *or* only when they share the join, so in practice clauses). Any other group as an item stays left, in `accounting.test.ts`.
   - (b) Give a group item a term: a new predicate (for instance `grp(Id,K)`, held when every member of the group holds) that `orBounds` joins on. This adds to `RESERVED` and changes the encoding, so it is blocking under *Adding a row* and needs its own ruling.

   **Recommendation:** (a) (medium). It clears every DoD sentence and the most frequent corpus texts; (b) is a separate encoding decision, worth a follow-up story once (a) shows how often the gap appears.

   **User decision (2026-12-14):** (a), as recommended.

3. **`then` toward an island.** Row 50 writes `then(E1, E2)` over two member claims. An island has no one claim, yet the page states the order: "`xan` puts the whole choice after Azozon's sitting".
   - (a) For each island member P, `holds(then(E1, P)) :- fits(i(Id,K),P), holds(P), on(Id).`, and the mirror for a group on the left (`then(P, E2)`). An `a` island writes it with no condition, since each member holds. This uses only `then/2`, and *yes* answers `zazozon vehohel xan zalazun vowurol.` in a world where Alazun walks.
   - (b) No `then` for a step that touches an island: the members are claimed and the order is dropped.

   **Recommendation:** (a) (medium). It keeps the stated order with the existing predicate. It adds a conditional inference, so under *Adding a row* it is a review-later row: a commit of its own with a *Decided by agent* entry.

   **User decision (2026-12-14):** (a), as recommended.

**Files:** the solver rows' file (`npm run solve-rows`), `src/grammar/joins/clauses.ts`, `src/interpret/translate-links.ts` or `src/interpret/translate.ts` and its test.

## Definition of Done

- `npm run sweep -- --diff` lists no `noRow clauseJoin` for `zalazun vozumul xel zahelan varal.`, `zazozon vehohel xam zalazun vowurol.` or `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`, and no move but those the rows name.
- The translate test has a case for a set join between clauses and one for an island inside a sequence.
- `npm run verify -- --changed` passes.
