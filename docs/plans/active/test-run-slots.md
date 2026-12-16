# test-run-slots: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1 (preflight: the work map, before the first edit)

Story: `test-run-slots.md` (epic `optimization.md`). The start baseline is saved (0 error keys). The story's *before* output for D2 is in `tmp/scratch/test-run-slots/before.txt` (times masked), saved before the first edit.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `npm test -- scripts/lib/heavy-lock.test.ts scripts/hooks/nudge-leaf-cap.test.ts scripts/lib/verify.test.ts` passes, with the new test-slot cases | C1, C2 | open |
| D2 | Output unchanged: `npm test -- scripts/lib/test-shards.test.ts` before and after, times masked, no `diff` | C1 | open |
| D3 | The slot holds: three `TEST_SLOTS=2` runs at once, the third waits and says so, all pass | C1 | open |
| D4 | A scoped check takes a slot: `verify --changed` prints `waiting for a test slot` and ends once the `flock` ends | C1 | open |
| D5 | OPT-085 reads its new state; `npm run -s optimization-ledger -- --check` passes | C2 | open |
| D6 | `npm run verify -- --changed` passes, then the full `npm run verify` | C3, then the phase's end | open |

The story's steps by cluster: steps 1, 2, 3 and 7 are C1; step 6 is C2; steps 4 and 5 are C3.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the slot and who takes it** (D1, D2, D3, D4; about 75k by `outline --cluster`): `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts`, `scripts/test.mjs`, `scripts/verify.ts` (only the scoped test step, see **Decisions settled** 2).
2. **C2, the nudge** (D1, D5; about 6k): `scripts/hooks/nudge-leaf-cap.mjs`, `scripts/hooks/nudge-leaf-cap.test.ts`, `docs/meta/optimization-ledger.md` (OPT-085, through `npm run -s optimization-ledger -- --set`).
3. **C3, the rule** (D6; about 8k): `docs/meta/procedures/planning.md` (`#the-unit-cap`), `docs/meta/procedures/conducting.md` (`#running-with-subagents` rule 1, and the sentence of `#quiet-verification` that says a scoped check takes no slot), `.claude/agents/worker.md`.

No leaf: C1 is one cluster, and C2 and C3 are smaller than a leaf's brief.

## Open files

None: no file is edited yet.

## Facts

- `holdHeavySlot` (`scripts/lib/heavy-lock.mjs`) holds the slot wait: tickets, wait lines, the time cap through `runFlock`'s `timeoutMs`, the memory floor and the heavy-run log. C1 turns it into one function with parameters for both kinds of slot.
- The scoped `verify`'s test step is `npm test --silent -- FILES` (`scopedJobs` in `scripts/lib/changed-scope.ts`), run by `runJobs` in `scripts/verify.ts` through `sh`, a `spawnSync` with `2>&1`: its stderr is captured into the job's log text and never printed while it runs.
- Tests start `scripts/verify.ts` (`scripts/verify.test.ts`) with `HEAVY_LOCK_PATH` at a temp file and `process.env` spread in, so a run under a test slot passes `TEST_SLOT_HELD=1` on to them.
- `scripts/lib/verify-snapshot.ts` sets `HEAVY_LOCK_HELD=1` itself for its snapshot build, so `test.mjs` must set `TEST_SLOT_HELD=1` for its shards on its own, whoever holds the slot.
- `unitCap()` (`scripts/lib/unit-cap.ts`) gives the leaf cap the nudge needs.
- `.claude/agents/phase-owner.md` (*Choosing your work*: "When more leaves run tests than may run at once") still reads as the old rule did. The story names no change to it, so it goes to `docs/backlog/follow-ups.md` at the phase's end, not into C3.

## Decisions settled

1. **The lint steps stay unbounded** (autonomous, Code shape: the story hands the choice to the owner). `verify --changed` takes no slot for its whole run: the story measures test runs as what holds the memory, a scoped check runs its lints one at a time, and `verify-changed-parallel-lints` measures the lint load against the leaf cap. Bounding the lints would queue every scoped check two at a time, most of the gain the story is for.
2. **The scoped test step's stderr prints as it is written** (autonomous, Code shape). D4 needs `verify --changed` to print `waiting for a test slot`, and the worker must see the wait, but `runJobs` captures the step's stderr. So `scripts/verify.ts` runs the test step with its stderr both printed and kept in the log; nothing else of `verify` changes, and step 2's fallback is not taken.
3. **The slot wait's poll and kill grace reuse the heavy slots' settings** (autonomous, Code shape): `HEAVY_SLOT_POLL_MS` and `HEAVY_RUN_KILL_GRACE_MS`, which only tests set. `TEST_SLOTS`, `TEST_SLOTS_DIR` and `TEST_RUN_TIMEOUT_MS` are the test slots' own, as the story names them.
4. **The nudge fires when the launch would pass the cap** (autonomous, Code shape): a background `worker` launch while `unitCap()` others still run, once per agent as now.
