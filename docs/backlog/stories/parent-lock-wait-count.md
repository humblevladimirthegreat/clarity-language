---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Counts a unit worktree's waits on its parent checkout's lock in a log of their own and shows them on the *Phases* line of `token-report --story`.

**Ideas:**

- `parent-lock-waits.md`, *Count a unit worktree's waits on its parent's lock*:

  > - 2026-12-18 (retro of `prose-in-step-judge-intermediate-1.md`): the *Phases* line of `token-report --story` (the `heavy` filter near line 651 of `scripts/lib/token-report-story.ts`) gave "heavy lock: waited 1.8 min over 22 runs" for this story, while its leaves' `engine-diff -- --diff` and `verify --changed` calls in unit worktrees printed `waiting for a build or checks in the parent checkout to finish` and C11g's four diffs took 21 minutes for about 3 minutes of running; the count seems to leave out the unit worktrees' waits on the parent's lock.
  >
  > The cause, on 2026-12-18: `phaseLines` (line 637) counts the rows of `tmp/state/heavy-runs.jsonl` whose checkout is the run worktree or one of its unit worktrees (`runCheckout`, line 625), so a unit's own waits on the heavy lock are counted. The wait that prints that line is another one: `waitForParentLock` (`scripts/engine-diff.ts:369`, called at lines 503 and 553) takes the parent checkout's lock shared with a plain `flock` and logs nothing. Only `logHeavyRun` (`heavy-lock.mjs:873`) writes the log, for runs that take the heavy lock.

**State at the refill (2026-12-19), checked again 2026-12-20:** holds. `waitForParentLock` is `scripts/engine-diff.ts:393-399`, now called only at line 543, and still blocks on `flock -s` with no timing or log. `logHeavyRun` is `scripts/lib/heavy-lock.mjs:923`, not exported; it already takes a `kind` and a `file`, and writes `runIdentity` (`checkout`), `asked` and `waitedMs`. In `scripts/lib/token-report-story.ts`, `readRunLog` is line 373 (it takes a file name and a list of row kinds, and throws on a row with no `checkout` or `asked`), `readSharedRuns` 368, `runCheckout` 634, `phaseLines` 646, the lock string 680. `phaseLines` is called from `scripts/lib/token-report-retro.ts:210` with `RetroInput.heavyRuns` only.

**The second wait is logged already.** A unit worktree's `heavyLockPath` is its parent's lock (`unitOwner`, `scripts/lib/heavy-lock.mjs:193-198`), so a `verify --changed` in a unit takes the parent's lock shared at `scripts/verify.ts:816` (`holdHeavyLock(REPO_ROOT, { shared: true })`), and `holdLock` logs that hold, its wait included, as a `kind: "shared"` row of `shared-holds.jsonl` (`scripts/lib/heavy-lock.mjs:628`). Those rows never reach the *Phases* line, because `phaseLines` is given heavy runs only. (`readUnitBaseline`, `scripts/lib/unit-baseline.ts:75`, takes no lock; its doc comment saying it does is stale.)

**Settled choices** (the idea's open questions, settled here so the build needs no ruling):

- **The row's shape:** a log of its own, `parent-waits.jsonl`, read only by the token report. Seven files read `heavy-runs.jsonl`; a log of its own changes none of them. Its rows are `logHeavyRun`'s, `kind: "parent"`, so `readRunLog` reads them unchanged.
- **Where the log lives:** in the heavy-run log's folder, as `shared-holds.jsonl` and `mem-guard.jsonl` do (`sharedHoldLogPath`, `memGuardLogPath`, `scripts/lib/heavy-lock.mjs:294-317`), so every checkout of the clone writes the one file. Not `tmpPath()`: it resolves from `src/tmp-paths.ts`, so in a unit worktree it names the unit's own `tmp/`, which the token report never reads and which goes with the worktree.
- **The `verify --changed` wait:** already logged as a shared hold (above); the build shows it, and adds no log for it.
- **The *Phases* line:** two clauses after the heavy lock's, `parent lock: waited N min over M waits` (the new log) and `shared holds: waited N min over M holds` (`shared-holds.jsonl`), each picked as the heavy rows are: `runCheckout` and `asked` within the phase's launches. `no waits` / `no holds` when there are none.

**The change.**

1. In `scripts/lib/heavy-lock.mjs`, beside `sharedHoldLogPath` (line 294), export `parentWaitLogPath(root, env, run)`: `parent-waits.jsonl` in the heavy-run log's folder, null outside git. Beside `logHeavyRun` (line 923), export `logParentWait(root, { asked, started })`, which calls `logHeavyRun` with `kind: "parent"`, `ended: started`, no `exit`, and `parentWaitLogPath`'s file. Tests in `scripts/lib/heavy-lock.test.ts` (the path, and a row written to a temporary log through `HEAVY_RUN_LOG`).
2. In `scripts/engine-diff.ts`, `waitForParentLock` (lines 393-399) times its blocking `flock` and calls `logParentWait` when it blocked; the free-lock, no-flock and no-lock returns log nothing. It takes the clock and the logger as parameters beside `run`, so the test passes fakes. A test with the fake `FlockRun` (`scripts/engine-diff.ts:401`) in `scripts/engine-diff.test.ts`: one row when it waited, none on the three early returns.
3. In `scripts/lib/token-report-story.ts`, export `readParentWaits(mainRoot)`: `readRunLog(mainRoot, "parent-waits.jsonl", ["parent"])`, with `"parent"` added to `HeavyRun["kind"]`. `phaseLines` takes the parent waits and the shared holds as two more arguments and adds the two clauses of the settled choice. `RetroInput` (`scripts/lib/token-report-retro.ts:201`) gains `parentWaits` and `sharedRuns`, filled where `heavyRuns` is (`scripts/token-report.mjs`), and `[]` in `scripts/lib/git-scenes/token-report-retro.ts:77`. Tests in `scripts/lib/token-report-story.test.ts`: rows of the run worktree's units within a phase counted, rows of another story's checkouts and outside the phase's launches left out, and the `no waits` / `no holds` clauses.
4. Fix `readUnitBaseline`'s doc comment (`scripts/lib/unit-baseline.ts:74`): it reads the baseline and takes no lock; the shared hold is `verify`'s.

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.test.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-retro.ts`, `scripts/token-report.mjs`, `scripts/lib/git-scenes/token-report-retro.ts`, `scripts/lib/unit-baseline.ts` (the comment only).

## Definition of Done

- `npm test -- scripts/lib/heavy-lock.test.ts scripts/engine-diff.test.ts scripts/lib/token-report-story.test.ts scripts/lib/token-report-retro.test.ts`
- `npm test`
- `npm run verify -- --changed`

**Audit:** review: step 3 changes the output of `token-report --story` (its *Phases* line), on the epic's always-review list (`standing-epics.md#kinds`, *a change to any output*); `areas` now names `workflow`, which owns `scripts/lib/token-report*`.
