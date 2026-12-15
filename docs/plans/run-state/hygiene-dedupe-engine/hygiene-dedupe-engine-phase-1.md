PARKED
- Incidents: The story's item 6 assumes the realizer can import from the parser's tables. `src/realize/meaning.test.ts:334` (`REALIZE_IMPORTS`) rejects `../parse/morph-gloss-tables.js`. C3 was committed, then reverted in its own commit. C1 and C2 are done and committed, and the `copies` check now passes for their six files. engine-diff showed 0 differences and round-trip passed while C3 was in.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 65s)
- Inefficient: one full verify was spent finding the allowlist failure. Checking `meaning.test.ts` before C3 would have caught it.

## Open decisions

1. **The realizer's import of the parser's extra-noun table.** Item 6 has `src/realize/details.ts` import the extra-noun labels from `src/parse/morph-gloss-tables.ts`. The realizer's import allowlist (`REALIZE_IMPORTS` in `src/realize/meaning.test.ts`, `docs/meta/realizer.md#meaning-view`) does not name that file, and adding to an allowlist is the user's call.
   - (a) Add `"src/parse/morph-gloss-tables.ts": { names: ["EXTRA_NOUN"] }` to `REALIZE_IMPORTS`, and say on `realizer.md` that the realizer reads the parser's hook labels.
   - (b) Re-export `EXTRA_NOUN` from `src/parse/gloss-inverse.ts`, which the allowlist already lets the realizer import whole; no allowlist change.
   - (c) Keep the realizer's own copy with a test that holds the two equal (the keep-a-copy rule of `realizer.md`), and leave this pair out of the hygiene item.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). One table of hook labels, and the entry names only that table, so the allowlist still keeps readings out; (b) widens nothing on paper but routes around the rule.
