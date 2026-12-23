---
{
  "epic": "knowledge-store.md",
  "after": [
    "store-slice",
    "store-admission"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Identity by hash and the derived results: `knowledge-store.md#hash` and `knowledge-store.md#derived`. Effort is `xhigh` because two meanings that hash the same would make the gate refuse a new entry with no other check failing.

## Definition of Done

- Decisions 3 and 4 of `knowledge-store.md#open-decisions` are built as their User decisions say.
- An entry's hash is of the `canonicalReadings` form with each root's spelling replaced by its row's `concrete` sense. Tests: a root respelled in a scratch lexicon leaves the hash unchanged; two texts `sameReadings` calls `same` hash the same; two it calls `different` hash differently.
- `canonicalReadings` and `sameReadings` are unchanged, and `src/interpret/equal.test.ts` passes untouched.
- The admission gate looks the hash up before any full comparison, and a pair `sameReadings` calls `unsettled` still goes to the full comparison.
- An `@ id` is a label on a hash: in a test a name moves to a new hash and the old entry still resolves by its hash.
- The derived results of `knowledge-store.md#derived` (a goal's slice and its solver rules, an entry's counts of uses and successes read from the episodic logs) are caches keyed by their inputs' hashes; a test shows an unchanged input is not computed again and a changed one is.
- Each search candidate carries its counts (`knowledge-store.md#finding`).
- A changed tool description lists each entry that uses it.
- `docs/meta/knowledge-store.md` owns the hash, names on hashes and the derived results.
- `npm run verify -- --changed` passes.
