---
{
  "epic": "knowledge-store.md",
  "after": [
    "store-packs"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The slice of `knowledge-store.md#slice`, the candidates of `knowledge-store.md#finding`, the core rules, item 2 of `knowledge-store.md#first-entries`, and the worked example of `knowledge-store.md#worked-example` with a tool where the example has a method, since methods wait on `knowledge-store.md#later`. It is the epic's open risk, so it comes before the gate and the hashes. Effort is `xhigh` because a slice that leaves out a rule the goal needs makes the solver answer wrongly with no other check failing.

## Definition of Done

- A core pack of hand-written rules in morph gloss, a few per root, covers the roots the wizard pack uses (possession, transfer, place, containment, telling), in forms the grammar pages already teach; each entry spells, parses and is typed as a rule.
- Decision 2 of `knowledge-store.md#open-decisions` is built as its User decision says, for the wizard pack against the core pack.
- The store records at build time which rule's result feeds which rule's condition, rebuilt from the text.
- A goal's slice is the closure of `knowledge-store.md#slice` from the goal's roots over that map and the root index, and only the slice goes to the solver's jobs.
- For each goal of a test set over the wizard world, `follows` and `clashes` give the same answer on the slice as on the whole store.
- A search returns every candidate with how specific its match is (exact, or through a compound's head under `widen`), in the passage's order, and the store has no function that ranks or picks one (`knowledge-store.md#finding`); the counts join each candidate in `store-hash`.
- The worked example of `knowledge-store.md#worked-example`, with a tool in place of the method, is a test: the goal's slice holds the tools, the possession and transfer rules and the episodic fact told by Lee, and that fact stays Lee's, never the store's.
- `docs/meta/knowledge-store.md` owns the core pack, the slice and candidates, and records the measure of `knowledge-store.md#slice`: for each goal of the test set, what its slice grounds against the whole store.
- `npm run verify -- --changed` passes.
