# One admission queue for builds, checks and test runs

**Status:** REJECTED (2026-12-21). The contention it targets does not occur, and the wait that does occur is not one it can free. Over 2026-12-19 and 20, 214 scoped checks waited 8.7 min in all (median 7 ms, 4 over 10 s), and no long heavy wait overlapped a scoped check in its own checkout. The heavy runs waited 111 min (37 waits over 60 s), 88 min of them behind another heavy run in the one heavy slot. A second slot does not pay: at p90 two heavy runs (full verify 10.2 GB, `engine-diff` 11.0 GB) need about 21 GB against 22.5 GB typically available, under the memory guard's floor, and with more memory the CPU still binds, since one heavy run already holds the load at a median 10.2 on 12 cores, over 12 for 38% of samples (`machine-load.jsonl`). The data also settled question 1 against (a): a scoped check's peak does not track its test files (r² 0.27) but whether a wave is active, about 2.5 GB in one and 5.5 GB (p90 7.1) outside one. Goal it was written for: more checks finished per hour, by cutting lock contention without giving up what the locks keep safe.

**Related:** [`runner/src/lib/heavy-lock.mjs`](../../../../.runner/node_modules/story-runner/src/lib/heavy-lock.mjs) (`holdHeavyLock`, `holdLock`, `holdSlot`, `holdTestSlot`, `waitForMemory`, `memoryCheck`), [`scripts/verify.ts`](../../../../scripts/verify.ts), [`scripts/test.mjs`](../../../../scripts/test.mjs), [`scripts/build.mjs`](../../../../scripts/build.mjs), [`scripts/engine-diff.ts`](../../../../scripts/engine-diff.ts), [`scripts/npm-ci.mjs`](../../../../scripts/npm-ci.mjs), [`runner/src/lib/mem-guard.mjs`](../../../../.runner/node_modules/story-runner/src/lib/mem-guard.mjs), [`scripts/lib/unit-baseline.ts`](../../../../scripts/lib/unit-baseline.ts).

## Problem

A run waits at up to four gates, each with its own rule:

| Gate | Who | Rule |
|------|-----|------|
| Checkout lock (`heavy.lock`, `flock`) | Exclusive: build, full test run, `engine-diff`, `npm ci`. Shared: `verify --changed`, `--since`, `--wait` | Kernel order, no fixed order; new shared holders get in ahead of a waiting exclusive one |
| Heavy slots (1) | Exclusive holders | Tickets, first come, first served; waits for 40% of memory free |
| Memory floor | A scoped check, before its lints and its tests | Polls for the heavy run's floor, 12.4 GB of 31 GB |
| Test slots (2) | `npm test -- FILE`, so a scoped check's test step | Tickets, first come, first served |

This costs throughput in four ways:

- **A full verify can starve.** Scoped checks keep taking the shared lock ahead of it.
- **A check holds its checkout lock while it waits on the machine.** A check queued for a test slot or for memory still holds its checkout's shared lock, so a full verify there waits on work in other checkouts. Taking the slot first doesn't help: the slot would then sit idle while the check waits for its checkout's build.
- **Memory is polled, not budgeted.** Several checks can all see the floor met at once and then all grow. A check that needs a little memory waits for the same 12.4 GB a full build needs. A heavy run checks memory once at its start and doesn't count the checks beside it.
- **No priority, and duplicate work runs twice.** A session the user is waiting on queues behind the runner's leaves. Two full verifies of the same commit both run.

## Sketch

**One ticket queue decides who runs. The locks stay underneath to keep the guarantees.**

- Every lockable run writes one ticket to `admission/` in the common git directory, holding:
  - its checkout lock and mode (shared or exclusive);
  - its cost in MB, from the measured peaks by kind and size;
  - its priority;
  - its pid and when it asked.
- A waiter is admitted when every live ticket ahead of it is compatible with it, and what is running plus its cost fits the budget. "Compatible" means: not the same checkout lock unless both are shared, and nothing exclusive waiting on that lock ahead of it. This gives writer preference, so shared checks still run side by side when nothing exclusive is waiting.
- A ticket whose process is gone is dropped, as the slot tickets are today. There is no daemon: each waiter reads the folder on every poll and decides for itself, so nothing has to be up for a run to start.
- Once admitted, the run takes the real `flock` locks as today, in the same order, so the kernel still releases them when it dies. Admission found them compatible, so these calls should never block. One that blocks means admission has a bug, and it is logged.
- Nothing is held while queued, which removes the cross-checkout blocking. The memory floor and the test slots become cost and budget. The heavy-slot count becomes a cap per kind, if one is still wanted.
- **What stays:** a scoped check still holds its checkout's lock shared while it runs. That hold keeps it away from `npm ci` rewriting `node_modules`, and from a baseline or `engine-diff` record a unit worktree reads from its owner while it is still being written. `--wait` stays a shared hold.

Example: a phase runs four leaves while the main checkout runs a full verify (about 12 GB), with a 25 GB budget. Each leaf's check is a few test files, a measured cost of about 2 GB.
- Today: each check waits for 12.4 GB free. The checks then take turns on two test slots, and each holds its owner's lock while it waits.
- With the queue: all four are admitted at once (12 + 4 × 2 = 20 GB). A fifth waits holding nothing, and the next full verify in a leaf's owner checkout goes ahead of any check that asked after it.

## Open questions

1. **Costs.** One measured point so far: a scoped check of 74 test files and 24 lint jobs peaked at 6.8 GB. Options: (a) cost by kind, with a scoped check's cost a function of its test files, fitted from `mem-guard.jsonl`; (b) a cost per kind only. **Recommendation:** (a) if the peaks track test files, which a few days of runs will show (confidence: medium).
2. **A run over its cost** (the user decides). (a) mem-guard stops it at cost plus a margin; (b) it is only logged, and the fit is redone; (c) a check whose size is past a limit asks for a larger cost up front. **Recommendation:** (c) with (b), since stopping a correct check costs a rerun (confidence: low).
3. **Priority** (the user decides). (a) Strictly first come, first served. (b) A session the user talks to goes ahead of the runner's work, within the compatibility rule. (c) Exclusive runs go first, then first come. **Recommendation:** (b), as long as a waiting run can't be passed forever: a ticket that has waited past some time stops being passed (confidence: medium).
4. **Merging duplicate work** (the user decides whether it is in scope). A full verify of a commit that already has a queued or running full verify waits for that run's result instead of running. **Recommendation:** a later story. It needs the result to be shared across checkouts, which verify's reuse already half does (confidence: medium).
5. **The budget.** (a) A fixed share of total memory; (b) total minus what other processes hold, read at each admission. **Recommendation:** (a), with mem-guard's floor as the backstop: (b) brings back the race of reading free memory (confidence: medium).
6. **Rollout.** Every lock taker moves at once, or kind by kind, with the old gates left for runs not yet moved. Moving kind by kind needs the queue to count the old holders, which is the holder files plus a `flock -n` probe. **Recommendation:** kind by kind, scoped checks first, since they gain the most (confidence: low).
7. **How to tell it worked.** `waitedMs` in `shared-holds.jsonl` and in the heavy-run log for full verifies, and checks finished per hour of runner time, before and after, at the same `parallel`.
