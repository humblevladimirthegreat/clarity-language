PARKED

Phase 3 built C2: item 5 (rule 4, `joinlessRun` carries the `darl` witness and cite), item 6 (rule 6, encoding by rule 7: a name is *although*'s obstacle), item 7 (rule 4, `reserved.sameRolePurpose`), item 9 (rule 3, `reserved.firmLinker`, `noSpelling`), item 18 (rule 8: the reading was already one; two comments reworded). Item 3 is left: its premise is gone, and the choice is the user's. After the answer: C3 only on (b), then the Close and the landing.

- Incidents: none. No ledger line: every decision settled was autonomous (the handoff's Decisions settled). Two follow-ups appended to `docs/backlog/follow-ups.md`.
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 69s)`; `engine-diff --diff` shows only the items' changes; `find.mjs --from REV --count` 0; `sweep --diff` only `noRow` cleared.
- Inefficient: several single-lookup turns while mapping C2; `verify --wait` used to wait on a full verify, which it does not track.

## Open decisions

1. **Item 3: the `?` after two stacked act words.** No page calls `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` the same any more (the sentence was cut on 2026-12-11 by `7c4e82a78`, before the epic was written from the older rulings idea), so rule 5 has no sentence to rest on, while the Definition of Done still asks for the `same` pair. The reader gives the second sentence a tone frame, as it gives `yel ? zazozon vowurol.`, an accept witness of `tone.mark.unsure`.
   - (a) Record item 3 as settled by the tree: no page and engine disagree, the tone frame is the raised voice the mark shows (as on `yel ? zazozon vowurol.`), and nothing is built.
   - (b) Build it as written: `more-turn-words.md#stacked-acts` gains the sentence again, the row `sentence.leftEdge.ForceStack` gets the `same` pair, and the reader drops a free-standing `?` after a stack that holds a question word; a plain `yel ? …` then still reads its tone frame, unless the questions family follows.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The frame is how every tone mark reads, and (b) makes the stack differ from the plain question it was said to follow.
