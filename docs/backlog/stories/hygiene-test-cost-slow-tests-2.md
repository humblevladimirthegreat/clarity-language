---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Make the slow tests of five files cheaper, keeping every bug each catches, or give a file an allow row that says what a cheaper test could not cover.

**Findings:**

- `test-cost: scripts/lib/design-search/sweep.test.ts:1: test "places the sets a swap of each row-driven set moves, a form.* set among them" 7.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/lib/design-search/moves.test.ts:1: test "counts each searchable family's current assignment as --cost does" 3.3 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/retie/tokens.test.ts:1: test "finds the same code spans on every Markdown page under docs/" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/knowledge/hash.test.ts:1: test "tells the entries of the packs apart as their canonical forms do" 1.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/lib/design-search/moves.test.ts:1: test "counts the members the engines move with a swap as --cost does" 1.3 s, over the 0.5 s test budget (its file recorded 3 s)`
- ``test-cost: scripts/launch-driver.test.ts:1: test "counts idle waits in a row under `session`, ends the session at the third, and counts afresh after it" 0.8 s, over the 0.5 s test budget (its file recorded 5 s)``
- `test-cost: scripts/launch-driver.test.ts:1: test "a request or a cancel sets the count back to 0" 0.8 s, over the 0.5 s test budget (its file recorded 5 s)`
- ``test-cost: scripts/launch-driver.test.ts:1: test "prints the runner not running at the deadline when none was alive all along, or one ran under `process`" 0.8 s, over the 0.5 s test budget (its file recorded 5 s)``
- `test-cost: scripts/launch-driver.test.ts:1: test "a wait that sees a story in a slot, even once, is busy and sets the count back to 0" 0.7 s, over the 0.5 s test budget (its file recorded 5 s)`
- `test-cost: src/knowledge/hash.test.ts:1: test "stays when a root is respelled, wherever the reading keeps the root" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/launch-driver.test.ts:1: test "a wait begun with the heartbeat quiet, a new driver session, counts from 0" 0.6 s, over the 0.5 s test budget (its file recorded 5 s)`
- `test-cost: scripts/launch-driver.test.ts:1: test "a gap open at the deadline is waited out: the runner back, or gone for 2 minutes" 0.5 s, over the 0.5 s test budget (its file recorded 5 s)`

The full run behind these times shared the machine with other checks. Timed alone on the same commit with nothing beside them, every one is still over half a second: `sweep.test.ts` 4.8 s, `moves.test.ts` 3.2 and 0.8 s, `hash.test.ts` 2.4 and 1.5 s, `tokens.test.ts` 1.6 s, and the `launch-driver.test.ts` tests 0.57 to 0.78 s, except *a gap open at the deadline*, which stayed under half a second alone.

**The change.** Read [lean tests](../../meta/testing.md#lean-tests) first. Time each test before and after with `npm run test-times -- --compare FILE`.

1. `scripts/launch-driver.test.ts`, the block *the driver's wait* (225 on): each `wait()` runs the loop of `driverWait` over a faked 50 minutes in steps of `POLL_MS` (2 s), about 1500 polls that each read the launch folder. Shorten the block's `WAIT` (line 227) to a few minutes, longer than `RUNNER_GONE_MS` (2 minutes), and move the times inside the views (`10 * MIN` at line 268, and those of the gap tests after it) in proportion. No assertion rests on 50 minutes but the ones of `turnText`, which take their minutes as an argument.
2. `scripts/lib/design-search/sweep.test.ts:37-44`: the test applies a swap for every row-driven set, and asserts on two, `parser.JOIN_JOB_STANDALONE` and `form.roleLetter`. Apply only those two. If running the rest without a throw is a bug the test is meant to catch, find whether `src/forms/drill.test.ts`, which trades the same sets, already catches it, and say so in the commit.
3. `src/knowledge/hash.test.ts:62-74`: the test hashes and writes the canonical text of every entry of four packs. `src/knowledge/stored-hashes.test.ts` hashes every entry too, against the stored hashes. Keep what only this test shows, that equal hashes and equal canonical forms go together, on fewer entries: all of the smaller packs, or a fixed sample with the entries most alike.
4. `src/knowledge/hash.test.ts:33-43`: five glosses, each spelled, read and hashed under two lexicons. Move the traded lexicon's build, paid once, to a top-level `before` if that is most of the time ([test hooks](../../meta/testing.md#test-hooks)); otherwise merge glosses that cover the same place of a root.
5. `scripts/lib/design-search/moves.test.ts:63-87`: one Clingo run per searchable family, then one more. Check whether the start of the solver or the tree's design is charged to the first test, and move it to a `before`. When the runs themselves are the cost, add the file's allow row (`scripts/lib/test-cost-allow.tsv`): that the program and `--cost` count alike is only shown family by family.
6. `src/retie/tokens.test.ts:298-306`: compares two walks over every Markdown page under `docs/`, the backlog and its done stories included. Read the published pages and `docs/meta/` only, or a fixed sample, if a fixture test already holds each markup shape (the test after it does for the listed shapes); lower its floor of 400 files to match.

**Files:** `scripts/launch-driver.test.ts`, `scripts/lib/design-search/sweep.test.ts`, `src/knowledge/hash.test.ts`, `scripts/lib/design-search/moves.test.ts`, `src/retie/tokens.test.ts`, `scripts/lib/test-times.tsv`, and `scripts/lib/test-cost-allow.tsv` for step 5 only

## Definition of Done

- After a full `npm test`, `npm run -s hygiene -- --check test-cost` lists none of the story's five test files.
- `npm test` passes.
- The report says, for each test changed, which bug it caught before and what catches it now.
- `npm run verify -- --changed` passes, run once, last.
