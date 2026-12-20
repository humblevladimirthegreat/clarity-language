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

**Why review:** the retro tiered it *needs-user: a test change outside the unattended kinds; line 64 may be a deliberate tripwire.* **Reviewed (user, 2026-12-20):** keep a tripwire, but on the checkout steps, not on the store's version (option (b)); and make the success case's log checks survive a raise whose store step logs a line.

## The change

All in `scripts/lib/backlog-store-startup.test.ts`, test *runs the epics' move as the checkout step from version 4…* (lines 63-76). The scene `epicsMove` (`scripts/lib/git-scenes/backlog-store-startup.ts`) runs `prepareStore` with the default checkout steps, `CHECKOUT_STEPS` in `scripts/lib/backlog-checkout-steps.ts` (now `{ 4: epicsInOneFolder }`).

1. **Line 64, the tripwire:** replace `assert.equal(STORE_VERSION, 17, …)` with an assertion on the checkout steps themselves, e.g. `assert.deepEqual(Object.keys(CHECKOUT_STEPS), ["4"], "the scene's store starts at 4 because the epics' move is the only checkout step, the one from version 4")`, importing `CHECKOUT_STEPS` from `./backlog-checkout-steps.ts`. It fails when a checkout step is added or moved (when the scene needs a fresh look), and never on a plain raise of the store version.
2. **Line 66:** build the regex from `STORE_VERSION`, as line 74 does (`new RegExp(...)`, escaping the `.` and `/` of the path as the literal does now).
3. **Lines 69-74, the log lines (the gap):** they pin `moved.logged.length` at 6 and each line by index (`logged[1]` to `logged[5]`). Those middle lines come from the store's own upgrade steps from version 4 to the current one, so a raise whose new step logs a line breaks the count and shifts every later index. Instead: the first line is the epics' move (checkout steps run before the store's steps), the last line ends `from version 4 to ${STORE_VERSION}`, and each of the four step lines the test checks now (settings, session build names, retired settings, cut marks) is found among the lines between them, in that order, without pinning the count or the positions. Keep each line's matcher and the settings line's message as they are.
4. **The scene's comment** (`scripts/lib/git-scenes/backlog-store-startup.ts`, above `epicsMove`) says the store's steps run "to version 9": say "to the code's version" instead.
5. Grep the other `scripts/lib/backlog-store*.test.ts` files for a literal of the current version (`grep -rnw 17 scripts/lib/backlog-store*.test.ts`) and treat each hit that pins the current version the same way; a hit that names a past version a migration step starts or ends at stays.

**Files:** `scripts/lib/backlog-store-startup.test.ts`, `scripts/lib/git-scenes/backlog-store-startup.ts` (comment only), and any other store test step 5 finds.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S4.md`, `## store-startup-test-derives-version`. The retro of `size-from-runs` measured about 150k avoidable weighted tokens on one raise (P1, calls 99-107: three test-edit-rerun rounds at 229k-233k context). The raises keep coming: `git log -- scripts/lib/backlog-store-startup.test.ts` shows four commits between the 2026-12-18 and 2026-12-20 refills that only moved this number (versions 14 to 17: `0eb008fa6`, `eb16581aa`, `4df89b070`, `8a4ad38a0`), eight since version 10.

## Definition of Done

- `grep -nE '\b17\b' scripts/lib/backlog-store-startup.test.ts` finds no pin of the current store version.
- The epics-move test asserts on `CHECKOUT_STEPS`, not on `STORE_VERSION`'s value, and checks no log count or log index past the first line.
- `npm test -- scripts/lib/backlog-store-startup.test.ts` passes, and still passes with `backlog-store-version.json` raised by one and a step that logs a line added at the end of the store's steps (a local check, not committed).
- `npm run verify -- --changed` passes.
