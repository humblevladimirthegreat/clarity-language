# Tips from the run of `hygiene-split-conducting-backlog-tables.md`

**Status:** IDEA (2026-12-25), a retro's findings; nothing applied yet.

One phase, one owner (`a4e2b5eb`), no subagents: 47 minutes, 1.31M weighted tokens, $4.07. No cause reached 50k weighted tokens. Two time causes cost about 12.8 of the 47 minutes.

## Problem

### 1. A scoped check after the full `verify`, on a tree that only lost its handoff: about 7.5 critical-path minutes

- **Where:** P1 call 52, 16:16:01 to 16:23:30. The full `verify` had passed at 16:15:56 (call 51). The owner then deleted the handoff and ran `verify -- --changed`: 3 test files, 437 s, over 5 minutes of it waiting for memory (15.3 GB free, 15.6 GB needed) while `solver-truth-rest` ran a check of its own.
- **Should have cost:** nothing. `.claude/agents/phase-owner.md` (*Check a cluster scoped*) says the last commit only deletes the handoff and needs no further verify.
- **Why:** the story's Definition of Done asks for it: "`npm run verify -- --changed` passes, run once, last." This is the open opportunity `done-item-repeats-full-build` again (high confidence).

### 2. The full `verify` sent in the same message as the check of the git recordings: about 5.3 critical-path minutes, 30k weighted tokens

- **Where:** P1 calls 47 and 48. Call 47 ran `record-git -- --all --check 2>&1 | tail -5` and at 16:02:05 reported `1 module differs: backlog-refine`. Call 48, the full `verify`, was already queued behind it, so it started on a tree with a stale recording and ran until the memory guard stopped it at 16:07:21. Calls 49 and 50 recorded the module and committed it, and call 51 ran the full `verify` again (488 s, passed).
- **Should have cost:** nothing beyond call 51. With the check's result read first, `backlog-refine` is recorded in seconds, then one full `verify` runs.
- **Why:** two calls of one message run whatever the first one finds, and the pipe to `tail` hid the check's exit code 1. The memory stop is not the root cause: without it the `verify` would very likely have failed on the stale recording (medium confidence, since it never got that far).
- **What made the stop likelier:** shards of a `truth-check --jobs` run in `solver-truth-rest` outlived their parent, which failed at about 16:05:58. Four of them still held about 2.8 GB at 16:07:38. That is a bug, so it is an item in `docs/backlog/follow-ups.md`.

## Sketch

### 1. Name no `verify -- --changed` in the Definition of Done of a story that ends with the full `verify`

The open opportunity already holds the fix, a sentence in `docs/meta/procedures/planning.md#what-a-plan-holds`. This run adds that the item also costs time after the full `verify`, not only before it. The stories already written with "run once, last" (`hygiene-dead-exports-2.md` and `hygiene-reword-queue-pages.md` are open) need the item cut when the sentence is added. Confidence: high.

**Tier:** opportunity: done-item-repeats-full-build, about 7.5 critical-path minutes

### 2. Have the `runner-git` warning say to chain the full `verify` after the check

In `scripts/hooks/procedure-at-edit.mjs`, add to the text of the `runner-git` warning: read the check's result before a full `verify`, or chain them as `npm run record-git -- --all --check && npm run verify` with no pipe between, never as two calls of one message. The warning fired in this run at call 39, eight calls before the mistake, so its text would have reached the owner. This refines OPT-202. `phase-owner.md` already gives the same rule for a cluster's tests and its scoped check, so no agent file changes. Confidence: medium.

**Tier:** unattended

**Probe:** `phase-owner: bash /record-git -- --all --check/`

## Open questions

- **Should sketch 2 also fire on `record-git -- --all --check` itself?** The warning now fires only on a call that names modules, so an owner who goes straight to `--all` never sees it. Options: leave the trigger as it is, or add a second warning for an `--all --check` call that is piped. **Recommendation:** leave it, and widen it only if a later retro finds an owner who made the mistake without having seen the warning (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 12 heredoc calls, none hung
OPT-110: not exercised, the store version was not raised; the `record-git -- --all --check` of call 47 followed a changed ledger header
OPT-152: not exercised, no *Machine stops* section, and `machine-load.jsonl` has a sample about every 33 s through the run's waits
OPT-154: no effect, C1 edited docs and ran no `--lints` round, and its scoped check (call 30, 147 s, 85 test files) failed only on `lint anchors`
OPT-161: not exercised, trigger not met: the recording steps (calls 30, 36 and 46) named no failing test, and no full `verify` failed on one
OPT-195: not exercised, trigger not met: the scratch scripts split and compared meta pages; no list of examples was sorted
OPT-202: no effect, the warning fired at call 39 and the owner ran `--all --check` only at call 47, after the scoped checks; it found `backlog-refine`, which the picks by hand had missed, but the full `verify` sent beside it ran on the stale recording (5.3 min)
OPT-215: not exercised, the 7 `context-threshold` fires were the size note after a commit, none a warning (255k at most, under the 300k threshold)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-210: not exercised, probe matched nothing
OPT-211: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
