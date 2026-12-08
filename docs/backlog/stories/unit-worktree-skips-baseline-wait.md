---
{
  "status": "merging",
  "epic": null,
  "priority": 0.25,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "opportunity": "heavy-slot-wait"
}
---
Let a phase's workers start while the phase's start baseline is still waiting for the machine's heavy-build slot. `unit-worktree add` makes the worktrees at once, and each unit reads its parent checkout's baseline when its first check needs it, instead of a copy that `add` waits for.

**Design authority:** none. This is tooling only and changes no output. [conducting.md](../../meta/procedures/conducting.md) and `.claude/agents/conductor.md` change in the same commit as the code (see **Docs**).

## Why

Stories run at once share one heavy-build slot (`HEAVY_SLOTS` 1, `scripts/lib/heavy-lock.mjs`). A phase's start baseline (`npm run verify -- --baseline --reuse`) and its `engine-diff --save --reuse` often wait minutes for that slot. Today `unit-worktree add` takes the checkout's heavy lock shared before it makes any worktree (`main` in `scripts/unit-worktree.ts`, the `add` branch), so it waits for the baseline's whole slot wait and run. The conductor's agent file also tells it to read the baseline's `BASELINE` line before it launches the workers. So the workers start only after the baseline ends, though their first check comes minutes after they start.

Measured from `tmp/state/heavy-runs.jsonl` by the retros of 2026-12-07 (ledger opportunity `heavy-slot-wait`):

- `who-knows-what`: `add` waited 399 s in P1 and 112 s in P2, 8.5 minutes in all.
- `word-shape-leftovers`: `add` waited 534 s of its 600 s timeout, and the workers started 13.6 minutes into the phase.
- `bounded-evaluator`: `add` waited 10.6 minutes over P1 and P2.
- `vowel-series-principle`: the baseline waited 5.9 minutes and ran 2.8, and the workers started after it.

A second slot doesn't fit on this machine: one heavy run takes about 8–10 GB at its peak (`tmp/state/machine-load.jsonl`), and two at once ran 31 GB out of memory on 2026-12-07. This change takes the wait off the critical path at any number of slots, and weakens no check: each unit still compares against the same baseline.

## The change

1. **`add` does not wait.** `unit-worktree add` no longer takes the heavy lock shared. It makes the worktrees, links and copies as now, writes `unit-fork.json` and `unit-owner.json`, and prints the paths straight away. It no longer copies `tmp/state/verify-baseline.json` or `tmp/state/engine-diff.json` (the start baseline and the start `engine-diff` save may still be running). Its `baselineWarning` and `engineDiffWarning` move to where the unit reads those files (below). Every other `tmp/state/*.json` and `tmp/cache/` is copied as now; a cache copied before the baseline ends is only a cache.
2. **A unit reads its parent's records when it needs them.** In a unit worktree (one with `unit-owner.json`, `unitOwner()` in `scripts/lib/heavy-lock.mjs`):
   - `npm run verify -- --changed` (and `--since`) reads the baseline from the parent checkout's `tmp/state/verify-baseline.json`. It already takes the parent's checkout lock shared, so it waits for a running baseline and reads the finished file. It warns as `baselineWarning` does now when the baseline's `head` is not the unit's fork commit (`unit-fork.json`).
   - `npm run engine-diff -- --diff` reads the parent's `tmp/state/engine-diff.json`, after waiting for a running save in the parent (it takes the parent's checkout lock, as now). It warns as `engineDiffWarning` does now when that record's tree is not the fork's.
   - When the unit's own `tmp/state/` holds one of these files (written by a run in the unit), the unit's own file wins, as now.
3. **The conductor launches without waiting.** `.claude/agents/conductor.md` (the item on running a phase's units at once) and `docs/meta/procedures/conducting.md` steps 5 and 9: start the baseline in the background, run `add`, and launch the workers; do not wait for the `BASELINE` line first. Read it before the merge, as the phase's full verify needs it. Drop "rerun `add` if it timed out while waiting", and lower `add`'s Bash timeout to the default.
4. **Workers wait for a long first check.** In `.claude/agents/worker.md`, where it gives the scoped verify's Bash timeout: say that the first check may wait several minutes for the phase's baseline or `engine-diff` save. When the call moves to the background, the check is still running: do not start it again, and wait for its `verify: (PASS|FAIL)` line in calls of at most 270 s. This is sketch 1 of `tips-from_bounded-evaluator.md`. Skip it if that sketch is already in `worker.md` by the time this runs.

**Out of scope.** The number of heavy slots, the order of the slot and the checkout lock in `heavy-lock.mjs` (`tips-from_bounded-evaluator.md` (g)), `parallel`, and which units run `engine-diff --diff`.

## Docs

- `docs/meta/procedures/conducting.md` steps 5 and 9, as in change 3.
- The header comment of `scripts/unit-worktree.ts` (what `add` copies and waits for), and of `scripts/lib/heavy-lock.mjs` where it says what a unit worktree shares.
- `AGENTS.md` **Unit worktrees** bullet only if it states the wait; it does not today.

**Definition of Done:** `npm test -- scripts/unit-worktree.test.ts`, `npm test -- scripts/lib/heavy-lock.test.ts` and the tests of `scripts/verify.ts` and `scripts/engine-diff.ts` that cover a unit worktree pass, including new tests that: `add` returns while another process holds the checkout's heavy lock exclusive (use the test lock paths, `HEAVY_LOCK_PATH` / `HEAVY_SLOTS_DIR`); a unit's `verify --changed` with no baseline of its own reads the parent's, and waits for an exclusive holder of the parent's lock before reading it; a unit's own baseline wins over the parent's; `engine-diff --diff` in a unit reads the parent's record the same way. Then `npm run verify -- --changed`.
