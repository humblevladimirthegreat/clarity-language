---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make the heavy lock and the checks around it exact: a locked script's own exit 75 is no longer taken for a busy lock, `verify --baseline --reuse` says how many paths stopped the reuse, `checkpoint-pack` reads the baseline under the lock, `engine-diff-record.ts`'s header says what it reads, and the `--save --reuse` wait gets a test that fails without it.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`heavy-build-machine-cap.md` P1): "`holdLock` and the new slot loop in `scripts/lib/heavy-lock.mjs` read a locked script's own exit code 75 as a busy lock and run the script again; use a sentinel that the script cannot return, or tell the two apart."
- 2026-12-07 (retro of `who-knows-what.md`): "`verify --baseline --reuse` names only the first changed path when it refuses (`reuseDecision` in `scripts/lib/verify-reuse.ts`, line 33: *`.claude/agents/auditor.md` changed since b09588295f51*), though 550 paths outside the reusable folders had changed; P1's conductor then reported that one agent file had cost the full baseline. Say how many paths changed, such as *`<first>` and 549 more paths changed since `<sha>`*."
- 2026-12-08 (`unit-worktree-skips-baseline-wait.md` P1): "`scripts/checkpoint-pack.mjs` (line 81) reads `tmp/state/verify-baseline.json` with no lock. Now that `unit-worktree add` waits for nothing, a conductor may build a pack while the start baseline still runs and so read an old baseline or none. Take the heavy lock shared first (`holdHeavyLock(root, { shared: true })`), as `scripts/verify.ts` does."
- 2026-12-08 (`unit-worktree-skips-baseline-wait.md` P1): "the header comment of `scripts/lib/engine-diff-record.ts` still calls the module pure, but `unitRecord` / `unitRecordPath` now read the filesystem and git."
- 2026-12-08 (retro of `unit-worktree-skips-baseline-wait.md`): "no test covers the reuse wait of `engine-diff --save --reuse` in a unit with no record of its own (`waitForParentLock`, `scripts/engine-diff.ts` 431 and 490), and the `--diff` wait test in `scripts/engine-diff.test.ts` is a probe on a temp unit that was never seen failing on the old code. Add a test that runs the wait against a held parent lock and fails without it."

**State at the refill (2026-12-08):** `holdLock` (`scripts/lib/heavy-lock.mjs` line 292) and `holdHeavySlot` (line 311, the slot loop at 334) still run the script as `flock -n -E 75` and treat exit 75 as busy (`BUSY`, line 48), so a script that itself exits 75 runs again. `reuseDecision` (`scripts/lib/verify-reuse.ts` lines 28 to 37) still names only the first committed or dirty path. `scripts/checkpoint-pack.mjs` reads the baseline at module load (line 81) with no lock and imports no `heavy-lock`. The header of `scripts/lib/engine-diff-record.ts` (lines 1 to 5) now says *Pure but for `unitRecord`, which looks for the record's file*, but `unitRecord` (line 20) also asks git through `unitOwner` (`heavy-lock.mjs` line 31), and `unitRecordPath` (line 28) calls it; that sentence is the part left. The `--diff` wait test is at `scripts/engine-diff.test.ts` line 374; no test covers line 490's `waitForParentLock` for `--save --reuse`.

**The change.**

1. `scripts/lib/heavy-lock.mjs`: tell a busy lock apart from the script's own exit 75 by whether the script started, since every code from 0 to 255 is one a script may return, so no sentinel is safe. In `runFlock`, have flock run the command through a wrapper that signals it started before it execs it (for example, `sh -c 'printf x >&3; exec "$@"'` with fd 3 a pipe the parent reads, or an env-named marker file the wrapper touches); a 75 with no start signal is busy, a 75 after the signal is the script's exit and is passed through. Use it in `holdLock` and in `holdHeavySlot`'s loop. A test in `scripts/lib/heavy-lock.test.ts`: a script that exits 75 under a free lock runs once and its caller exits 75 (skip without flock, as the other lock tests do).
2. `reuseDecision`: when several paths outside the reusable folders changed, say how many, as *`<first>` and N more paths changed since `<sha>`* (and *have uncommitted changes* for the dirty list); one path keeps today's message. Cases in `scripts/lib/verify-reuse.test.ts`.
3. `scripts/checkpoint-pack.mjs`: take the heavy lock shared before the baseline read (`await holdHeavyLock(ROOT, { shared: true })` at the top of the script, as `scripts/verify.ts` line 426 does), so a pack never reads a baseline a running verify is writing.
4. `scripts/lib/engine-diff-record.ts` header: say the module is pure but for `unitRecord` and `unitRecordPath`, which look for the record's file and ask git (through `unitOwner`) whether the checkout is a unit worktree.
5. `scripts/engine-diff.test.ts`: add a test for the `--save --reuse` wait in a temp unit worktree with no record of its own, the parent's lock held exclusive by a child process that writes the parent's record and then releases: the run must print the waiting line and reuse the record the holder wrote. Show it fails without the wait (comment out line 490's call in a scratch copy, or test `waitForParentLock` extracted to an exported function that the test drives with a lock path) and say in the report how it failed. If the extraction route is taken, have the existing `--diff` probe test drive the same function, so both waits are covered by a test seen failing.

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.test.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/verify-reuse.test.ts`, `scripts/checkpoint-pack.mjs`, `scripts/lib/engine-diff-record.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/heavy-lock.test.ts scripts/lib/verify-reuse.test.ts scripts/engine-diff.test.ts` passes with the new cases; the report says how the new wait test failed with the wait removed; `npm run verify -- --changed` passes.
