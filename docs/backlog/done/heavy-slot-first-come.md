---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "heavy-slot-wait-order"
}
---
Make the heavy-slot wait first come, first served, so that a heavy run that asked for the slot later can no longer overtake an earlier waiter. This fixes ledger opportunity `heavy-slot-wait-order`. No script, build, parse or page output changes: only the order in which waiting heavy runs start.

**Design authority:** none (code and tooling only; output unchanged)

## Evidence

- Ledger: `docs/meta/optimization-ledger.md` section `heavy-slot-wait-order` (about lines 112-119), about 28 critical-path minutes and 80k weighted tokens per run, from the `cli-spec-lint` retro. That story's start baseline asked for the slot at 20:14:30. A `build.mjs` in another worktree asked 77 s later, took the slot when it freed, and held it for 1688 s, while the baseline held its checkout lock and blocked that checkout's scoped verifies and leaf polls.
- Cause: `holdHeavySlot` in `scripts/lib/heavy-lock.mjs` (about lines 460-527). Each waiter loops alone: `slotTaken` (a `flock -n` per slot file, about line 235), takes the first free slot it sees (about line 486), else sleeps `poll` (3000 ms by default, `slotPollMs`, about line 615). Nothing records who asked first, so whichever waiter polls first after a release wins. The header comment (about lines 14-20) says so.
- Recurrence: over the main checkout's `tmp/state/heavy-runs.jsonl` (860 one-slot runs, 2026-12-07 to 2026-12-14), 27 waiters were overtaken by a run that asked more than one poll later, on every day with slot contention (12-07: 14, 12-08: 2, 12-11: 9, 12-12: 2). Five waiters were set back over 5 min each (28.1, 9.2, 5.4, 5.2, 5.0 min). With one slot, order does not cut total waiting; the gain is on the critical path of a waiter that holds its checkout lock (a start baseline, a `verify --snapshot`). The 110.5 min the overtakers ran ahead of earlier waiters is an upper bound.

## The change

In `scripts/lib/heavy-lock.mjs`:

1. When `holdHeavySlot` starts, before its first round, it writes a ticket file to the slots directory (`heavySlotsDir`): name `wait-<asked ms>-<pid>.json`, content `{ pid, asked, checkout, command }` from `runIdentity`.
2. Each round, it lists the `wait-*.json` tickets, drops any whose pid is no longer alive (checked through `sys` with `process.kill(pid, 0)`, so tests can fake it), and deletes that stale file.
3. It takes a free slot only when fewer live tickets sort before its own (by `asked`, then pid) than there are free slots. So with N slots, N waiters can start together when N slots free.
4. It removes its own ticket once `runFlock` has started its run (in `onStart`, beside `writeHolder`), and on every exit path: the `LOW_MEMORY` give-up, SIGINT and SIGTERM, and a thrown error (a `finally`).
5. If its try still loses the race (`code === BUSY && !ran`, as now), it keeps its ticket and polls on.
6. While a waiter is behind an earlier ticket, the `WAIT_REPORT_MS` wait report names the ticket it waits behind, as it names slot holders now.

Keep the rest as it is: the memory floor (a waiter at the head that is short of memory still blocks those behind it, as a busy slot would), the run timeout, the holder file, the log line (an optional `queued` count only if it costs nothing), and the checkout lock order. Update the header comment to say the slot wait is first come, first served by ticket. Out of scope: a second slot, and any baseline-first priority.

## Files

- `scripts/lib/heavy-lock.mjs`
- `scripts/lib/heavy-lock.test.ts` (the `machine slots` describe holds the slot tests)
- `scripts/lib/heavy-lock-fake.ts`, if the fake `sys` needs a pid-liveness hook
- `scripts/lib/heavy-lock.d.mts`, only if an exported signature changes

## Definition of Done

- `npm test -- scripts/lib/heavy-lock.test.ts` passes, with new tests that a later waiter does not take a freed slot while an earlier live ticket waits, that a dead waiter's ticket is ignored and removed, that the ticket is gone after a run, after `LOW_MEMORY` and after a signal, and (when `hasFlock()`) that with a long run holding the slot, waiter A started before waiter B starts first.
- `npm test -- scripts/lib/unit-baseline.test.ts scripts/lib/verify-snapshot.test.ts scripts/lib/changed-scope.test.ts scripts/lib/token-report-story.test.ts` passes (the other files that import `heavy-lock`).
- `git diff --stat main -- src/ data/ docs/grammar/` is empty.
- `npm run engine-diff -- --save --reuse` before and `npm run engine-diff -- --diff` after report no difference.
- `npm run verify -- --changed` passes.
