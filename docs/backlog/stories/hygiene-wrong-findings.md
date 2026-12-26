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
  "kind": "other",
  "audit": "review"
}
---
Stop `npm run hygiene` from reporting findings that are none, so that a refill no longer reads the same code again each time: two checks get a fix, and a finding somebody has read and turned down gets a row with its reason.

It is `other`, and `review`, because each part leaves a finding out of a check.

**Findings:**

- `source-size: src/grammar/sets.generated.ts:1501: 1914 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `test-cost: scripts/plan.test.ts:1: 0.0 s with no test near the budget: remove its row from scripts/lib/test-cost-allow.tsv`
- `dead-exports: src/parse/allstar/atn.ts:39: ATN_INVALID_TYPE is exported but nothing imports or uses it`
- `dead-exports: src/parse/allstar/atn.ts:45: ATN_TOKEN_START is exported but nothing imports or uses it`
- `smells: src/interpret/evaluate.ts:540: no-extra-arguments: This function expects no arguments, but 1 was provided.`
- `smells: src/interpret/read.ts:324: no-invariant-returns: Refactor this function to not always return the same value.`
- `copies: scripts/lib/git-scenes/run-story-launch.ts:22: 12 lines repeated at scripts/lib/run-story-watch-fakes.ts:24-35`
- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`
- `copies: scripts/lib/runner-lock.ts:482: 27 lines repeated at scripts/run-queue.ts:184-204`

Two refills before this one read the two `smells`, the three `copies` and the generated file and left them for the same reasons (`docs/plans/run-state/hygiene-refill-2026-12-23/S.md` and `hygiene-refill-2026-12-23-2/S.md`).

**The change.**

1. **Generated files.** `filesOver` (`scripts/lib/deps.ts:895`) promises hand-written files and leaves out `src/generated/`, but not `*.generated.ts`. Leave those out too, as `EXPORTING_FILE` in `scripts/hygiene.ts` does, with a test. It serves `soft-target` as well.
2. **A test file that did not run.** `scripts/plan.test.ts` failed to load in this refill's full run, since the main checkout's packages lacked `xstate`, so it left 0.0 s, and the check asks to remove its allow row. In `costFindings` (`scripts/lib/test-cost.ts`), give no *remove its row* finding for a file the run shows no passed test of. The times log holds such a file with one entry under its own name, `scripts/plan.test.ts :: scripts/plan.test.ts`, and none of its tests. Test it with such a run.
3. **Findings turned down.** Add `scripts/lib/hygiene-allow.tsv`, one row a finding: the check, the file, a key, and why it is no finding. The key is the part of the message that stays when lines move: the export's name for `dead-exports`, the rule and the function's name for `smells`, the other file for `copies`. `npm run hygiene` leaves an allowed finding out and counts it in the check's summary line. A row that matches nothing is a finding itself, so that a row goes when its code does, and a row with no reason is one too.
4. Its first rows, each read by this refill or an earlier one:
   - `ATN_INVALID_TYPE` and `ATN_TOKEN_START` are in a file vendored unchanged from `chevrotain-allstar`, as its header says, so nobody edits it.
   - `evaluate.ts:540` passes its question to `signal`, whose first value is a placeholder that throws and takes none.
   - `sharedOccasions` in `read.ts` returns the verb it was given, whose details it fills, so that its caller reads as one expression. `hygiene-split-translate-read` moves it to `read-units.ts`: name the file it is in when you write the row.
   - `runner-lock.ts` and `run-queue.ts`: two interfaces with the same method names, the lock's hooks and the runner's deps, each documented for its own side.
   - `git-scenes/run-story-launch.ts` and `run-story-watch-fakes.ts`, twice: a scene file holds its fixtures on purpose, since a recording is stale when the scene file's text changes, and the two `put`s differ already.
5. Say in `docs/meta/hygiene-checks.md` what the allow file is for: a finding somebody read and found to be none, never one that is only not worth its fix now. In `hygiene.md`, the refill step that drops a `copies` finding whose copies only look alike then says that such a finding gets its row from a story of the `other` kind.

**Files:** `scripts/hygiene.ts`, `scripts/hygiene.test.ts`, `scripts/lib/hygiene-allow.tsv` (new), `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/lib/test-cost.ts`, `scripts/lib/test-cost.test.ts`, `docs/meta/hygiene-checks.md`, `docs/backlog/epics/hygiene.md`

## Definition of Done

- `npm run -s hygiene` lists none of the findings above, and its summary counts the allowed ones.
- A test shows that a row that matches nothing, and a row with no reason, are findings.
- A test shows that a test file that failed to load gives no *remove its row* finding.
- `npm run lint:meta-docs` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
