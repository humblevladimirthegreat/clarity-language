---
{
  "epic": "agent-ideas.md",
  "after": [
    "full-check-refill-2027-01-02"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Makes one full check that finds and runs every test file that leaves cases out of `npm test`, in place of a check written by hand for each.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `one-every-case-check.md`, *One full check for every test file that leaves cases out*:

  > **Problem.**
  >
  > A slow test file may run a few of its cases in `npm test` and leave the rest to the full check. Each such file takes an entry of its own in `CHECKS`, an entry in `scripts/lib/full-check-passes.json`, and a table row and a name in `full-check.md`. The same four edits were made for each of:
  >
  > - `goal-slices` and `word-diff` (`full-check-tests` C1, commit `e774e288e`);
  > - `trial-copies` (`hygiene-test-cost-plan-game` C1, commit `7ac825bf0`);
  > - `act-descriptions` (`hygiene-test-cost-plan-game` C3, commit `2ed6eff8a`).
  >
  > Nothing fails when the edits are forgotten. `src/game/descriptions.test.ts` read `TEST_EVERY_CASE` before it had an entry, so no check ran the solver questions that `npm test` left out.

  > **The general change.**
  >
  > One check, `every-case`, finds the test files that leave cases out (those that import `every-case.ts` and are no test of it) and runs each with `TEST_EVERY_CASE=1`, one file after another. A failure names its file, so `--blame` and `--only` go by file. What a file leaves out is said in the file, beside `casesToRun`, and `full-check.md` has one row for them all.
  >
  > `npm run full-check` should then run the same four files as now, and a fifth with no edit to the full check.

**Fixes so far:** `goal-slices`, `word-diff`, `trial-copies` and `act-descriptions`, four edits each. **Cases still open:** each slow test file to come. Nothing fails when its edits are forgotten, and one file was forgotten.

It waits on `full-check-refill-2027-01-02`, which writes the passes that this story's entries stand among.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or case by case.**
   - (a) One check that finds the files. One phase, once.
   - (b) Go on as before: four edits for each file, and no word when they are missing.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). It makes the full check stronger: a file that reads `TEST_EVERY_CASE` can no longer go unrun.
2. **The passes of the four checks it replaces.**
   - (a) Their entries go, and the new check has no pass until a full check on `main` gives it one.
   - (b) It takes over the oldest of the four.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). A pass says which commit the check ran on, and the new check has run on none. Two of the four have no pass to take over.
3. **How one file is run again.**
   - (a) A flag names the file, for a run and for `--blame`.
   - (b) The whole check runs again each time.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). Somebody who fixes one file does not wait for the others.

**The change.** As the idea has it. No case that the full check runs now is left out.

**Files:** `scripts/full-check.ts`, `scripts/lib/every-case.ts`, `scripts/lib/full-check-passes.json`, `docs/meta/full-check.md`, `docs/meta/testing.md`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- The check runs the four files it replaces with every case, and a fifth in a test with no edit to the full check.
- A failure names its file, and that file can be run and blamed alone.
- `full-check.md` has one row for the check, and `testing.md#full-check-cases` says all that a new file needs.
- `npm run full-check -- --check every-case` ran once, and the handoff has its verdict.
- `npm test` passes.
- `npm run verify -- --changed` passes.
