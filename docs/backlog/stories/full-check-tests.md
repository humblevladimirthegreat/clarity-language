---
{
  "epic": "full-check.md",
  "after": [
    "full-check-age"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "check",
  "audit": "review"
}
---
Leaves a few cases of two slow test files in `npm test`, and runs all of them in `npm run full-check`, as `full-check.md#moves` says.

**The change.**

1. **`src/knowledge/slice.test.ts`** asks each of the six goals of `src/knowledge/fixtures/wizard-goals.txt` of the whole wizard store and of the goal's slice. `npm test` keeps three, one for each verdict: `yes z-{lion} | [in | bl-room]`, `unknown z-{lion} | d-book | v-hold` and `no z-dog | v-go`. The file's other tests stay as they are.
2. **`src/forms/word-diff.test.ts`** compiles the word grammar once for each of 18 ordered choices, each with that choice reversed. It tests the comparison tool, not the language. `npm test` keeps the word grammar against itself, and three choices: the first of `NounEnding`, the first of `WritingNumberStem`, and the one in `plainContent`, which only long words tell apart.
3. The full check runs both files with every case, as its `goal-slices` and `word-diff` entries. One variable that the test files read says to run them all. It is on `CACHE_OFF_ENV` (`scripts/lib/test-cache.ts`), so a run with it neither skips a file nor saves a pass that a normal run would take for its own.
4. Each file's row in `scripts/lib/test-cost-allow.tsv` goes if the file is now within its budget, or says what is left.

The kept cases are written out by name in the test files, with why each is kept, so that a new goal or a new ordered choice is run by the full check without anyone adding it there.

## Definition of Done

- `npm test` runs the kept cases of both files, and the full check's two entries run every case.
- A test shows that a goal added to the fixture is run by the full check with no other edit.
- A test shows that a run with the variable set saves nothing to the result cache.
- The allow rows of both files are gone, or say what the file still covers.
- `docs/meta/testing.md` says how a test file leaves its slow cases to the full check, and when it may.
- `scripts/lib/full-check-passes.json` holds a pass for `goal-slices` and for `word-diff`.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
