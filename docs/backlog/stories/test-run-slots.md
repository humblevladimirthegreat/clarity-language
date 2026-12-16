---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "test-leaf-cap-serializes-waves"
}
---
Hold test runs, not test-running leaves, to two at a time: give named-file `npm test` runs machine-wide slots, so a phase starts its leaves up to the leaf cap and only their test runs queue. Fixes the ledger opportunity `test-leaf-cap-serializes-waves`.

**Effort:** `xhigh`, since the slot is a lock shared by every checkout of the clone, and a deadlock or a leaked slot would pass the tests and stall every run.

## Evidence

- The ledger (`docs/meta/optimization-ledger.md`, opportunity `test-leaf-cap-serializes-waves`) gives about 25 to 30 critical-path minutes per run for a phase of seven or more test-running leaves, over 2 retros, about 55 minutes in total.
- The rule, in `planning.md#the-unit-cap` ("Leaves that run tests start two at a time") and `conducting.md#running-with-subagents` rule 1 ("and at most two whose work is running tests"), bounds memory by counting leaves, but test runs hold the memory, and a test-running leaf spends most of its life outside them. A probe over the worker transcripts of two runs measured the share of leaf time spent in test calls: `lean-tests-trim-language` 22.3 of 99.1 leaf-minutes (22%), leaves spanning 54 minutes; `lean-tests-trim-engine` 31.4 of 87.1 (36%), spanning 62 minutes. With leaves started up to the cap (`npm run -s unit-cap` prints 8 on the user's machine) and two test slots, the span falls to about 20 to 28 minutes.
- Two test slots keep today's memory bound: two leaves each running one test run is two test runs.
- What exists: a scoped `verify` waits for the free-memory floor before its test step but takes no slot (`scripts/verify.ts`, `waitForMemory` in `scripts/lib/heavy-lock.mjs`); a named-file `npm test` takes no lock (`scripts/test.mjs`); the scoped verify's test step is itself a named-file `npm test` (`scripts/lib/changed-scope.ts`). The machine-wide heavy slots (`heavySlotCount`, `heavySlotsDir`, the first-come ticket wait of `holdHeavySlot` in `scripts/lib/heavy-lock.mjs`) are the pattern to reuse. The advisory hook `scripts/hooks/nudge-leaf-cap.mjs` (OPT-085, status trial) nudges at a third background worker.

## The change

1. **A test slot.** In `scripts/lib/heavy-lock.mjs`, add `holdTestSlot(root, …)` beside `holdHeavyLock`: `TEST_SLOTS` (a whole number of at least 1, default 2) slot files in a `test-slots/` folder of the clone's common git directory, beside `heavy-slots/`, with the heavy slots' first-come ticket wait, wait lines on stderr (at once and every `WAIT_REPORT_MS`, saying `waiting for a test slot`) and cleanup of a dead holder's ticket. Share the slot helpers with the heavy slots through a parameter for the folder and the count, never a copy. Declare it in `scripts/lib/heavy-lock.d.mts`.
2. **Who takes it.** `scripts/test.mjs` takes a test slot before its first shard when it runs named files and `HEAVY_LOCK_HELD` is unset (a full run or a build's test job holds a heavy slot and takes none), holds it until the last shard exits, and frees it on every exit path. The scoped `verify`'s test step takes it through `test.mjs`, after its `waitForMemory`; `scripts/verify.ts` changes only if the owner finds the lint steps need bounding too, in which case `verify --changed` holds the slot for the whole run and passes `TEST_SLOT_HELD=1` to its child.
3. **No deadlock.** A test-slot waiter holds nothing else machine-wide: it may hold its checkout's heavy lock shared (a scoped verify), and a heavy run waiting for that lock holds no test slot. Say so in the file's header comment, beside the heavy lock's deadlock note.
4. **The rule.** In `docs/meta/procedures/planning.md#the-unit-cap`, replace the two-at-a-time rule ("Leaves that run tests start two at a time … So start at most two, the next when one reports, each running one test file per `npm test`") with: leaves start up to the leaf cap whatever their work; their test runs share `TEST_SLOTS` (default 2) machine-wide, so a third leaf's `npm test -- FILE` or `verify --changed` waits for a slot and says so; lowering `TEST_SLOTS` is the lever when test runs crowd memory. Keep the crash history and the `find .git/objects -type f -empty` recovery. In `docs/meta/procedures/conducting.md#running-with-subagents` rule 1, drop "and at most two whose work is running tests" and name the test slot.
5. **The worker.** In `.claude/agents/worker.md`, where it says a first scoped check may wait for the phase's baseline, add that a check may wait for a test slot (`waiting for a test slot`), under the same rule: do not start it again, wait for its result line.
6. **The nudge.** Retarget `scripts/hooks/nudge-leaf-cap.mjs` to fire at a background `worker` launch past `npm run -s unit-cap`, with its test case in `scripts/hooks/nudge-leaf-cap.test.ts`, rather than retiring it, so no check is removed; record the change on OPT-085 with `npm run -s optimization-ledger -- --set`.
7. **Tests.** In `scripts/lib/heavy-lock.test.ts`, with its fake clock and slot folder: a third test-slot holder waits until one of two frees; a dead holder's ticket is dropped; `TEST_SLOTS` parses as `HEAVY_SLOTS` does.

**Output.** No test result, parse, page or generated file changes. `npm test -- FILE` prints the same stdout; a run that waits adds only stderr wait lines.

**Risk the reviewer weighs.** The two-at-a-time rule came from crashes (seven leaves on a 32 GB machine, `planning.md#the-unit-cap`; eight leaves and a long outage, OPT-085). The slot keeps two test runs, but up to the leaf cap's leaves now do their non-test work (reads, `tsx` probes, the scoped verify's lint steps) side by side. If that is in doubt, step 2's fallback bounds the lint steps too.

## Files

`scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts`, `scripts/test.mjs`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`, `.claude/agents/worker.md`, `scripts/hooks/nudge-leaf-cap.mjs` and its test, possibly `scripts/verify.ts` (step 2's fallback).

## Definition of Done

- `npm test -- scripts/lib/heavy-lock.test.ts scripts/hooks/nudge-leaf-cap.test.ts scripts/lib/verify.test.ts` passes, with the new test-slot cases.
- Output unchanged: `npm test -- scripts/lib/test-shards.test.ts` saved before the change and after it, both with times masked (`sed -E 's/\([0-9.]+(ms|s)\)//g'`), shows no difference under `diff`.
- The slot holds: three `TEST_SLOTS=2 npm test -- scripts/lib/test-shards.test.ts` runs started at once; the third prints `waiting for a test slot` on stderr and starts when one of the first two ends; all three pass.
- OPT-085 reads its new state and `npm run -s optimization-ledger -- --check` passes.
- `npm run verify -- --changed` passes, then the full `npm run verify`.
