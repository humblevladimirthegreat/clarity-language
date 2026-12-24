HANDOFF

- Incidents: none failed. Review-later decision for the user: ledger line `summaries-data-homes-1` (medium, load-bearing). The story puts readings in `reader`, which also feeds the translation prompt, so the summary sentences sit in a part of it the prompt leaves out. Mismatch: seven test files outside this branch have no doc-reads record.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 231s). engine-diff --diff: 0 differences.
- Inefficient: read all 532 in-scope sentences (about 30k tokens) to sort them; printed `grammar-tables.md` in long slices; two handoff writes failed (missing folder, then ids missing under *Clusters left*).
- Same fix again: none
- Approach check: kept, preflight's several hundred moves of one recipe: the general change is C2's homes, and what is left is content.
- Resized: none; the forecast is 3 phases, the story's size. Like this one: `summaries-sound-lexicon`, which can use the same `home` step.
