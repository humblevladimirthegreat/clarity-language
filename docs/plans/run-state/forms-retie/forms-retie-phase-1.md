PARKED
- Incidents: none. Leaf C1 included the `form.*` part tables in the map; I settled that as autonomous (handoff, Decisions settled 5). The fragment count (D3) triggers the *Settled by* line of decision 2 of `forms-from-rows.md`, so the story parks before any page is marked.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 129s)
- Inefficient: about 120k of owner context went on loading procedures and AGENTS.md before the first leaf started. Leaf C1 ran two scoped verifies, because it cited an epic anchor in a code header. Leaf C2's first report run failed on a missing `tmp/logs` folder.
- Same fix again: none

## Open decisions

1. **How many fragments take a mark.** There are 9,056 fragment spans on the grammar pages (6,450 in prose, 2,606 in agent summaries). Only 633 resolve by their section's sets, so about 8,400 would take a hand mark. Decision 2 of `forms-from-rows.md` chose (a) before the count was taken. Its *Settled by* line said a count in the thousands would favour (b). Of the 8,423 unresolved, 5,446 spell exactly one form of any set, and 1,644 spell no set member at all (`bl-` 538, `gl-`, `the`).
   - (a) Keep decision 2 (a) as written: widen a section's sets (rows' `endings` and `letters` fields), resolve a fragment that spells one form of any set when its section's sets hold none, and mark every other fragment, `<!-- form: none -->` included. That is about 3,000 marks.
   - (b) Switch to decision 2 (b): every fragment becomes a reference to its set and job, and the site renders the spelling. A script writes the references from the resolution, and a person handles only the fragments it cannot resolve.
   - (c) As (a), but a fragment that spells no set member takes no mark, since no forms retie can move it. That is about 1,300 marks, and the retie's dry run lists each fragment resolved by the any-set fallback as `review`.

   **Class:** blocking, Process.
   **Recommendation (medium):** (c). Pages stay readable in source, as decision 2 wanted, and the build still fails an unmarked fragment that names a form ambiguously. Hand marks drop to the cases where the set is truly in doubt. (b) is safer against staleness but changes how every page that names an ending is written.
