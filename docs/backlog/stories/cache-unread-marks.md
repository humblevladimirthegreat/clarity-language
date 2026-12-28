---
{
  "epic": "full-check.md",
  "after": [],
  "related": [
    "cache-folders-listed-by-git"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "cache",
  "audit": "review"
}
---
The result cache of `npm test` leaves a file out of a test's key when the test's code named the file at its last recording without reading it, and reads it now: a change to that file then skips the test.

**Cases:** `npm run full-check -- --check read-records`:

```
src/forms/moved-inventory.test.ts reads data/lexicon-compounds.csv, which its record lacks (…)
src/forms/moved-inventory.test.ts reads data/lexicon-published.csv, which its record lacks (…)
```

These two are all of this cause. A shorter run is `npm run test-doc-reads -- --write src/forms/moved-inventory.test.ts`, whose diff of `scripts/lib/test-doc-reads.json` adds the two files to `reads`.

**The cause.** The record keeps a mark (`unread`) for each file the code named and the run did not read, and `namedSince` (`scripts/lib/test-cache.ts`) takes a marked file out of the key until the test is recorded again. Both lexicon files are marked there. The marks were true when they were written, on 2026-12-25. Commit `883743f08`, a day later, gave `src/forms/drill-sets.ts` a step (`withEndingMoves`) that calls `stemMoves` (`src/forms/moved-stems.ts`), which loads the default tables and with them both files. The name was in the code before and after, so nothing about it is new, and only what calls it changed.

**Since:** no pass of `read-records` is recorded, so `--blame` has no range to search. The commit above came in with the merge `fefc4d16a` (`forms-trade-oracle-compounds`), after `cache-records-fresh` had made the records whole. The build and the tests with no cache passed on 2026-12-28, so no skipped run hid a failure.

**What the page says:** "What may skip a check runs it when in doubt. A cache, a scope or a reuse that meets a state it does not know runs the check, never takes the state as unchanged." (`code-layout.md#fail-loudly`). `test-caches.md#result-cache` promises less: "A file the code has come to name since, at the end of a call or a statement (`readData("x.csv")`), is in the key, read or not, until the test is recorded again."

**The change.** A mark holds only while the code it was made from is the same. The owner chooses how the key learns that it is not, by what each way costs: how many more tests a full `npm test` runs after an ordinary change under `src/`. Two ways to weigh:

- The record keeps a hash of the test's import closure beside the marks, and the marks count only while it is the same.
- The key holds every named file, marked or not, and the marks go.

## Definition of Done

- A test in `scripts/lib/test-cache.test.ts` shows that a file a test's code named at its recording, and did not read, is in the test's key once a module that the test imports has changed to read it
- `docs/meta/test-caches.md#result-cache` says when a mark counts
- `src/forms/moved-inventory.test.ts` is recorded again, and `npm run full-check -- --check read-records` names no file for it
- How many test files a full `npm test` runs after a one-line change to `src/forms/drill-sets.ts`, before and after, is in the story's last commit
- `npm test`
- `npm run verify -- --since origin/main`
