---
{
  "epic": "lean-tests.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
Count each test file's child processes, keep a record of the counts, and warn when a file starts more than its record allows, as the time budget does for seconds. From the idea `test-process-counts.md` (2026-12-14), the user's follow-up while moving the tests' processes to mocks (2026-12-12).

**Related:** `scripts/lib/test-cost.ts` (the time budget and its allow rows), `scripts/lint-test-git.ts`, `scripts/lint-test-children.ts`, `docs/meta/testing.md#lean-tests`, `docs/meta/testing.md#test-cost`, `lean-tests.md#budgets`.

## Problem

The move of the tests to mocks and recorded git counted each test file's child processes with a throwaway `--require` preload that logged every `node:child_process` call with the test file and line it came from. Nothing keeps those counts down now: `lint:test-git` bars only an unmarked git start, and the test cost budget sees time, not processes, so a file can spawn again and again while it stays under 5 s on an idle machine, then costs far more on a loaded one.

## Design

- **A tool.** `npm run test-processes -- FILE…`: the preload under `scripts/lib/`, run over each named file alone, prints each file's count and the call sites (file and line) of its processes.
- **A record.** Each file's count is kept as `test-times.tsv`'s rows are, written by `--write`.
- **Where the counts come from on a full run** (the idea's recommendation a, low): the preload runs on every full run, since a warning that only a separate tool gives is seldom seen. The preload's cost is measured first and recorded in the handoff. As every budget warning of this epic, the warning prints only with `npm test -- --budgets` (or `TEST_BUDGETS=1`), and is a hygiene finding otherwise (`lean-tests.md#budgets`).
- **What a rise is** (recommendation a, medium): any count above the file's row, since a count does not vary from run to run as a time does.
- **What counts.** `spawn`, `exec`, `fork` and their sync forms; a worker thread is not a process. Whether a spawn made through a helper counts against the test file or the helper's own row was left open with no recommendation; the owner settles it (autonomous, code shape) and records it in the handoff.

## Definition of Done

- The handoff records the preload's cost on a full run, before and after.
- `npm run test-processes -- FILE…` prints each named file's process count and the file and line of each spawn.
- Each test file's count is recorded by `--write`, beside the time rows.
- A full `npm test -- --budgets` warns on a file that starts more processes than its row allows, and `npm run hygiene` reports the same as a finding; without `--budgets` a full run prints no such line.
- A test of the count and the warning runs on a fixture file, with no real process past the one the fixture's spawn makes, of a kind that cannot multiply (`testing.md#lean-tests`).
- `npm run verify -- --changed` passes.
