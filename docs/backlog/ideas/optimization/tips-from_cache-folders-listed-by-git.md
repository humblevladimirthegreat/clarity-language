# Tips from the run of `cache-folders-listed-by-git.md`

**Status:** IDEA, 2026-12-28

## Problem

One phase of 25 minutes, $2.15, 662k weighted tokens, no subagents. No token cause reached 50k.

1. **`read-records` records every test to answer a question about a few (about 14 critical-path minutes).** Phase 1, calls 23 to 25: `npm run full-check -- --check read-records` took 997 s, and the owner had nothing else to do meanwhile. It ran for two items of the Definition of Done: that the check names no file for `procedure-at-edit.test.ts`, and which other tests list the checkout through `scripts/lib/git-files.ts`. Of the 960 tests with a record, the keys of 22 lead to that module (counted for this retro with `testCovers`), and 5 of those have no key, so they always run. Recording the other 17 should take 1 to 3 minutes. The flag it lacked, `--check read-records --only FILE`, is in place since (`OPT-295`): 21 s for that module's 19 tests. The open story `cache-unread-marks.md` has the same item for one test, so it is set to pay the same again.

## Sketch

2. **Name the narrow run where stories are written** (for Problem 1). Step 3 of *The stories* in `docs/backlog/epics/full-check.md` already asks for "the check's run on the failing cases": add that for `read-records` this is `--check read-records --only FILE`. Change the item of `cache-unread-marks.md` for `src/forms/moved-inventory.test.ts` the same way, if it is still open. Confidence: high.
   - **Tier:** needs-user: it changes an epic's recipe and an open story's Definition of Done
