# Lean tests: mock clock

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight: work map written, no edit yet). *Decided by agent:* see **Decisions settled**.

Story `lean-tests-mock-clock.md`, epic design `lean-tests.md#clock-mocks`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each module of `lean-tests.md#clock-mocks` tested under mocked timers and a mocked lock or process, injected clock where the source reads the clock or sleeps, one real-process test kept | C1–C7 | open |
| D2 | no test of those modules sleeps or waits on a real timer, but each one's real-process test | C1–C7 | open |
| D3 | `heavy-lock.test.ts`, `verify-snapshot.test.ts`, `engine-diff.test.ts` each under 3 s in a full run; before and after `test-times -- --areas` lines here | C1–C3, C8 | open |
| D4 | full runs with `TEST_BUDGETS=1`; no added or changed test in the per-test warnings | C8 | open |
| D5 | `npm run verify -- --since main` passes | C8 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 heavy-lock** (D1–D3): `scripts/lib/heavy-lock.mjs` (`holdHeavySlot` 414-471 reads `Date.now` and sleeps with `setTimeout`; `runFlock` 214-264 arms the `HEAVY_RUN_TIMEOUT_MS` timers; `slotTaken` 198-202 spawns `flock -n`), `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts` (17 s; real flock holders, `waitFor` polls at 25 ms, a 300 ms sleep at 351), `scripts/lib/test-cost-allow.tsv` (its row).
2. **C2 verify-snapshot** (D1–D3): `scripts/lib/verify-snapshot.ts` (`runSnapshot` 153 spawns `sh`), `scripts/lib/verify-snapshot.test.ts` (spawns the real verify; stub polls with `sleep 0.05`), its allow row.
3. **C3 engine-diff waits** (D1–D3): `scripts/engine-diff.ts` (`waitForParentLock` ~392-400, `flock` by `spawnSync`), `scripts/engine-diff.test.ts:230-470` (flock holders, three real-process waits).
4. **C4 backlog store procs** (D1, D2): `scripts/lib/backlog-store-procs.test.ts` (`waitFor` polls at 10 ms; three tests on two real processes).
5. **C5 run-queue-procs** (D1, D2): `scripts/lib/run-queue-procs.ts` (`runAgent` 141, `pause` 420, `tick` 425), `scripts/lib/run-queue-procs.test.ts:189-285` (stub `claude` with `sleep 0.05`).
6. **C6 unit-baseline** (D1, D2): `scripts/lib/unit-baseline.test.ts:164-236` (real-process wait polling at 25 ms).
7. **C7 runner UI polls** (D1, D2): `scripts/runner-ui.test.ts:844-900` (doctor refresh polled at 100 ms for up to 30 s), `scripts/runner-ui.ts` or `scripts/runner-ui/server.ts` if a seam is needed.
8. **C8 measure and land** (D3–D5): `scripts/lib/test-times.tsv`, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-doc-reads.json`, this handoff.

## Open files

None.

## Facts

- `scripts/lib/verify-reuse.ts` reads no clock, sleeps not, and spawns nothing; `scripts/lib/verify-reuse.test.ts` has no spawn or timer. Nothing to change there (see **Decisions settled**).
- Recorded times (`test-times.tsv`, before): `heavy-lock.test.ts` 17, `verify-snapshot.test.ts` 3, `engine-diff.test.ts` 2, `engine-diff-run.test.ts` 3, `backlog-store-procs.test.ts` 2, `runner-ui.test.ts` 3.

## Decisions settled

1. *Agent, autonomous, high:* `verify-reuse` needs no change: it has no wait, clock or process, so its tests already meet D1 and D2 with no real-process test of their own; its wiring runs in `verify-snapshot`'s real-process test.
