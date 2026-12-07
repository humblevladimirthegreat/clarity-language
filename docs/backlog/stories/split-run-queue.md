---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "blockers-on-main"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "move",
  "audit": "review"
}
---
Split `scripts/run-queue.ts` below the 800-line soft target of `docs/meta/code-layout.md`, as a pure move. Labeled `review` although `move` is an `auto` kind: the file is the runner's machinery, on the always-review list. It waits on `blockers-on-main`, which is changing the same file (`QueueRun.settled`, the `BLOCKED` path); split what that story leaves.

## Items

- 2026-12-05 (`standing-epics.md` P2): `scripts/run-queue.ts` is 1384 lines, past the 800-line soft limit of `docs/meta/code-layout.md`.

## Change

`scripts/run-queue.ts` is 1402 lines at the time of writing. `npm run -s deps -- scripts/run-queue.ts` shows three banner groups: *Dependencies* (lines 143 to 209), *The loop* (the `QueueRun` class, lines 210 to 1106, about 900 lines) and *Command line* (`main` and its argument parsing, lines 1107 to 1402). The class alone is past the soft target, so moving the command line out is not enough: also hand a coherent group of `QueueRun` methods to functions in a new `scripts/lib/run-queue-*.ts` file with `move-decl --method` (for example the planning steps, `planned`, `checked`, `planCheck`, `accept`, `capIssues`, or the git steps, `gitMain`, `rebaseOntoMain`), beside the existing `run-queue-procs.ts`, `run-queue-prompts.ts`, `run-queue-state.ts` and the rest. Choose the seams from `deps` once `blockers-on-main` has landed. Follow `docs/meta/code-layout.md#splitting-a-file` steps 1 to 6: measure, check the mapping with `deps --split` (no load-time read across a cycle), move with `npm run move-decl` (never by hand), and check with `deps --check-move`. `scripts/run-queue.ts` keeps its path as the entry point; importers (`scripts/run-queue.test.ts` and any other) change only their import lines. Behavior is unchanged.

## Files

`scripts/run-queue.ts`, one or two new `scripts/lib/run-queue-*.ts` files, and the import lines of the files that import what moves (`npm run -s deps -- --importers scripts/run-queue.ts`).

**Definition of Done:** `npm run -s deps -- --check-move <rev>:scripts/run-queue.ts scripts/run-queue.ts <new files>` prints nothing; `wc -l scripts/run-queue.ts` and each new file are under about 800; `npm test -- scripts/run-queue.test.ts` and the `scripts/lib/run-queue-*.test.ts` files pass; `npm run verify -- --changed` passes with no new errors.
