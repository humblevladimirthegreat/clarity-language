# Test process counts

**Status:** IDEA, 2026-12-14. From the user's follow-up while moving the tests' processes to mocks (2026-12-12).
**Related:** `scripts/lib/test-cost.ts` (the time budget and its allow rows), `scripts/lint-test-git.ts`, `scripts/lint-test-children.ts`, [lean tests](../../../meta/testing.md#lean-tests), [test cost](../../../meta/testing.md#test-cost)

## Problem

The move of the tests to mocks and recorded git counted each test file's child processes with a throwaway `--require` preload that logged every `node:child_process` call with the test file and line it came from. Nothing keeps those counts down now: `lint:test-git` bars only an unmarked git start, and the test cost budget sees time, not processes, so a file can spawn again and again while it stays under 5 s on an idle machine, then costs far more on a loaded one.

## Sketch

- `npm run test-processes -- FILE…`: the preload under `scripts/lib/`, run over each named file alone, prints each file's count and the call sites (file and line) of its processes.
- A record of each file's count, written as `test-times.tsv` is (`--write`), and a full `npm test` that warns when a file starts more processes than its row allows, as `scripts/lib/test-cost.ts` does for time.

## Open questions

1. **Where the counts come from on a full run.** (a) The preload on every full run, which costs a hook on each spawn; (b) only `npm run test-processes`, with the warning on that tool's run, not `npm test`'s. **Recommendation:** (a) (low): a warning that only a separate tool gives is seldom seen; measure the preload's cost first.
2. **What a rise is.** (a) Any count above the row; (b) a share above it, as the time budget allows. **Recommendation:** (a) (medium): a count does not vary from run to run as a time does.
3. **What counts.** `spawn`, `exec`, `fork` and their sync forms; a worker thread is not a process. Whether a spawn the test makes through a helper counts against the test file or the helper's own row is open.
