---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-20 refill (scout S4, tips `tips-from_size-from-runs.md` sketch 2, carried from the 2026-12-18 refill's `## Left out`): make the store-startup test take the store version from `STORE_VERSION`, so that a raise of the store version no longer fails it. Output is unchanged: only a test file changes.

**Why review:** the retro tiered it *needs-user: a test change outside the unattended kinds; line 64 may be a deliberate tripwire.* **For the reviewer:** line 64's pin. (a) Drop it, and let the assertion's message say what the test relies on: the epics' move is the checkout step from version 4, whatever the current version (recommended, medium: the test's other assertions already fail if the move stops being the version-4 step, and every raise so far bumped it with no other change). (b) Keep a tripwire, but on what a raise must check: assert that the checkout step's start version is 4, not that the store is at 17.

## The change

`scripts/lib/backlog-store-startup.test.ts:64` reads `assert.equal(STORE_VERSION, 17, "the move is the checkout step from version 4")`, and line 66 pins `this code is at version 17` in its regex; lines 69 and 74 already read `STORE_VERSION` (line 74 as `new RegExp(... ${STORE_VERSION}$)`).

1. Line 66: build the regex from `STORE_VERSION`, as line 74 does.
2. Line 64: as the reviewer picks, (a) or (b) above.
3. Grep the other `scripts/lib/backlog-store*.test.ts` files for a literal of the current version (`grep -rnw 17 scripts/lib/backlog-store*.test.ts`) and treat each hit that pins the current version the same way; a hit that names a past version a migration step starts or ends at stays.

**Files:** `scripts/lib/backlog-store-startup.test.ts` (and any other store test step 3 finds).

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S4.md`, `## store-startup-test-derives-version`. The retro of `size-from-runs` measured about 150k avoidable weighted tokens on one raise (P1, calls 99-107: three test-edit-rerun rounds at 229k-233k context). The raises keep coming: `git log -- scripts/lib/backlog-store-startup.test.ts` shows four commits between the 2026-12-18 and 2026-12-20 refills that only moved this number (versions 14 to 17: `0eb008fa6`, `eb16581aa`, `4df89b070`, `8a4ad38a0`), eight since version 10.

## Definition of Done

- `grep -nE '\b17\b' scripts/lib/backlog-store-startup.test.ts` finds no pin of the current store version.
- `npm test -- scripts/lib/backlog-store-startup.test.ts` passes.
- `npm run verify -- --changed` passes.
