# Lean tests: mock clock

**Status:** IN PROGRESS, 2026-12-12, phase 1 done (C1). *Decided by agent:* see **Decisions settled**.

Story `lean-tests-mock-clock.md`, epic design `lean-tests.md#clock-mocks`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each module of `lean-tests.md#clock-mocks` tested under mocked timers and a mocked lock or process, injected clock where the source reads the clock or sleeps, one real-process test kept | C1–C7 | C1 done; C2–C7 open |
| D2 | no test of those modules sleeps or waits on a real timer, but each one's real-process test | C1–C7 | C1 done; C2–C7 open |
| D3 | `heavy-lock.test.ts`, `verify-snapshot.test.ts`, `engine-diff.test.ts` each under 3 s in a full run; before and after `test-times -- --areas` lines here | C1–C3, C8 | heavy-lock done (0.8 s alone); rest open |
| D4 | full runs with `TEST_BUDGETS=1`; no added or changed test in the per-test warnings | C8 | open (phase 1's verify ran with it) |
| D5 | `npm run verify -- --since main` passes | C8 | open |

## Done items that hold

- D1, D2 for `heavy-lock` (phase 1, C1, `ce5829ff2`): `scripts/lib/heavy-lock.test.ts` runs 20 tests in 0.8 s alone; one real-process test (npm-ci plus a waiting heavy run).

## Closed files

- `scripts/lib/heavy-lock.mjs`
- `scripts/lib/heavy-lock.d.mts`
- `scripts/lib/heavy-lock.test.ts`

## Clusters left

1. **C2 verify-snapshot** (D1–D3): `scripts/lib/verify-snapshot.ts` (`runSnapshot` 153 spawns `sh`), `scripts/lib/verify-snapshot.test.ts` (283 lines; six tests spawn the real verify, 5.4 s in the before run; stub polls with `sleep 0.05` at 119), its row in `scripts/lib/test-cost-allow.tsv`.
2. **C3 engine-diff waits** (D1–D3): `scripts/engine-diff.ts` (`waitForParentLock` ~392-400, `flock` by `spawnSync`), `scripts/engine-diff.test.ts:230-470` (flock holders; `--wait` blocks 3.3 s, two parent-lock waits 1.2 and 1.7 s in the before run).
3. **C4 backlog store procs** (D1, D2): `scripts/lib/backlog-store-procs.test.ts` (`waitFor` polls at 10 ms, line 56; three tests on two real processes).
4. **C5 run-queue-procs** (D1, D2): `scripts/lib/run-queue-procs.ts` (`runAgent` 141, `pause` 420, `tick` 425), `scripts/lib/run-queue-procs.test.ts:189-285` (stub `claude` with `sleep 0.05` at 210).
5. **C6 unit-baseline** (D1, D2): `scripts/lib/unit-baseline.test.ts:164-236` (real-process wait polling at 25 ms, line 200).
6. **C7 runner UI polls** (D1, D2): `scripts/runner-ui.test.ts:844-900` (doctor refresh polled at 100 ms for up to 30 s, line 854); `scripts/runner-ui.ts` or `scripts/runner-ui/server.ts` only if a seam is needed.
7. **C8 measure and land** (D3, D4, D5): `scripts/lib/test-times.tsv` (`npm run test-times -- --write` after the full run), `scripts/lib/test-cost-allow.tsv` (drop a row whose file is now well under the budget), this handoff.

## Open files

- `scripts/lib/test-cost-allow.tsv`: C1 rewrote the heavy-lock test row's reason; C2 rewrites or drops the `scripts/lib/verify-snapshot.test.ts` row, C3 the `scripts/engine-diff-run.test.ts` row only if C3 touches that file.
- `scripts/lib/test-doc-reads.json`: each cluster records its changed test files with `npm run test-doc-reads -- --write FILE…`.

## Facts

- **heavy-lock API now:** `holdHeavyLock(root, { shared?, env?, sys? })` and `holdRecallLock(root, { shared?, env?, sys? })` (types `HoldOptions`, `HeavyLockSys` in `scripts/lib/heavy-lock.d.mts`). `env` defaults to `process.env` and is what the functions read and pass on; `sys: Partial<HeavyLockSys>` swaps any of `now`, `sleep(ms)`, `spawn`, `spawnSync`, `kill(pid, signal)`, `exit(code)` (defaults: `REAL_SYS` in the module). `holdHarnessLock` and `waitHarnessRun` are unchanged (real flock, `process.env`).
- **Pattern to reuse** (in `heavy-lock.test.ts`): `fakeFlock()` returns `{ runs, kills, exits, sys, hold(lock, shared?), spawned() }`; a fake flock child is an `EventEmitter` with `pid` and `stdio[3]`, started by emitting `data` on fd 3, ended by `close(code, signal)`. Tests call `t.mock.timers.enable({ apis: ["setTimeout", "Date"], now })` and settle promises with ten `setImmediate` turns (not mocked); `advance(t, ms, step)` ticks in steps, settling after each, so a sleep the code sets on waking fires too.
- **TS narrowing trap:** `assert.deepEqual(arr, [])` narrows `arr` to `never[]` for later lines; use `assert.equal(arr.length, 0)`.
- `scripts/lib/verify-reuse.ts` reads no clock, sleeps not, and spawns nothing; `scripts/lib/verify-reuse.test.ts` has no spawn or timer. Nothing to change there.
- **Before** (`npm run test-times -- --areas` over main's last full run, 2026-12-11, the epic's 457 s measure; the phase-1 baseline ran in a snapshot checkout whose logs were removed):

```
area      files  tests  seconds  over 0.5 s
workflow    154   1982    166.3        67.0
tooling     110   1401     83.5        63.0
total       539   8290    457.2       266.0
```

  Files in that run: `heavy-lock.test.ts` 10.2 s, `engine-diff.test.ts` 7.9 s (7.4 s of it a round-trip test since moved to `engine-diff-run.test.ts`), `verify-snapshot.test.ts` 5.4 s.

- **After phase 1** (its full verify with `TEST_BUDGETS=1`, 2026-12-12; the suite total moves with the machine's load): workflow 158 files, 1983 tests, 69.5 s (24.5 s over 0.5 s); tooling 116, 1355, 31.1 s (17.7); total 554, 8289, 236.1 s (122.1). Files: `heavy-lock.test.ts` 2.9 s (tight against D3's 3 s: its one real-process test is most of it), `verify-snapshot.test.ts` 3.3 s, `engine-diff.test.ts` 1.8 s. No `heavy-lock` test is in the per-test warnings.

## Decisions settled

1. *Agent, autonomous, high:* `verify-reuse` needs no change: it has no wait, clock or process, so its tests already meet D1 and D2 with no real-process test of their own; its wiring runs in `verify-snapshot`'s real-process test.
2. *Agent, test layout, high:* `heavy-lock`'s one real-process test is the npm-ci run (npm-ci.mjs as a heavy run with a second heavy run waiting on its lock, npm's exit code and the run log), since it shows the re-run under flock, the checkout lock and a slot at once; the killed-holder test, whose signal forwarding is now an in-process test of `kill(-pid, "SIGTERM")`, and the "outside git runs unlocked" test (covered by the path tests' outside-git case and the no-flock case) are dropped.
3. *Agent, code shape, high:* the injected clock is a `sys` option of the hold functions, not a module-level setter, so tests in one shard process cannot leak a fake into another file.
