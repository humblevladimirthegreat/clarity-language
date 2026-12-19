---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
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

**State at the refill (2026-12-19):** holds. `waitForParentLock` is `scripts/engine-diff.ts:393-399` (called at 543 and 634) and still blocks on `flock -s` with no timing or log; `2938eab8d` changed heavy-lock logging but not this function. `logHeavyRun` is `scripts/lib/heavy-lock.mjs:923`, not exported. In `scripts/lib/token-report-story.ts`, `readRunLog` is line 373 (it now takes a list of row kinds, default `[undefined, "test"]`), `phaseLines` 646, the lock string 680. `FlockRun` is declared at `scripts/engine-diff.ts:401`.

**Settled choices** (the idea's open questions, settled here so the build needs no ruling):

- **The row's shape:** a log of its own, `tmp/state/parent-waits.jsonl`, built with `tmpPath()`, read only by the token report. Seven files read `heavy-runs.jsonl`; a log of its own changes none of them. (The idea recommended it at medium confidence; `readRunLog`'s new `kinds` parameter makes a `kind: "parent"` row cheaper than it was, but the other six readers would still need teaching.)
- **The `verify --changed` wait:** step 3 checks it; only a wait that blocks gets the same row.

**The change.**

1. In `scripts/lib/heavy-lock.mjs`, beside `logHeavyRun` (line 923), export `logParentWait({ checkout, parent, waitedMs, command })`, which appends one JSON line to `tmp/state/parent-waits.jsonl`.
2. In `scripts/engine-diff.ts`, `waitForParentLock` (lines 393-399) times its blocking `flock` and calls `logParentWait` when it waited at all. A test with the fake `FlockRun` (`scripts/engine-diff.ts:401`) in `scripts/engine-diff.test.ts`.
3. Check whether a scoped check in a unit worktree waits on the parent's baseline in silence (`readUnitBaseline`, `scripts/lib/unit-baseline.ts`, about line 75). If it blocks, time it and log it the same way; if not, say so in the commit message.
4. In `scripts/lib/token-report-story.ts`, read the new log for the run worktree's unit worktrees (as `runCheckout` picks rows, about line 625) and add `parent lock: waited N min over M waits` to the *Phases* line (`phaseLines`, line 646; the lock string at 680). A test in `scripts/lib/token-report-story.test.ts`.

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/lib/unit-baseline.ts` (only if step 3 finds a wait), `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`.

## Definition of Done

- `npm test -- scripts/engine-diff.test.ts scripts/lib/token-report-story.test.ts`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name only `tooling`, but step 4 changes the output format of `token-report --story` (its *Phases* line, and a new log it reads) in `scripts/lib/token-report-story.ts`, which `workflow` owns (`scripts/lib/token-report*` in `scripts/lib/story-areas.ts`), a major change by `backlog.md#areas`; `workflow` is left out.
