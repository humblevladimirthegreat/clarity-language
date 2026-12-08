# Tips from the exact-optional-property-types run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `exact-optional-property-types.md` (planning 06:31 to 06:38 UTC, phase P1 06:38 to 06:58 UTC, 2026-12-08).
**Related:** [engine-diff.ts](../../../../scripts/engine-diff.ts), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [lib/verify.ts](../../../../scripts/lib/verify.ts), [conductor.md](../../../../.claude/agents/conductor.md), [planning.md, the rule digest](../../../meta/procedures/planning.md)

## Problem

The run cost about 3.9M weighted tokens: the planner 0.8M, the conductor 0.6M, and the eight workers 2.5M. Planning took 7.4 minutes and P1 20.0. The plan needed no revision, and no worker needed a continuation.

**Tokens**

1. **Every unit's `verify --changed` listed old `tsc` errors as new, and the workers checked them by hand (about 195k weighted tokens, all avoidable).** The phase's baseline held the flag's 839 `tsc` keys. A key holds the error's message text, and a widened type changes the order in which `tsc` prints a union's members, so an untouched error in another unit's file got a new key. Each scoped verify then failed with 5 to 38 "new" keys. Seven of the eight workers spent 23 calls telling these from real errors, by comparing their own `tsc` files before and after:
   - U5, calls 52 to 57: about 64k
   - U4, calls 65 to 68: about 41k
   - U3, calls 50 to 52, 54 and 55: about 33k
   - U2, calls 24 and 25: about 20k
   - U1, calls 39 and 40: about 17k
   - U8, calls 13 to 15: about 13k
   - U6, call 57: about 8k

   This should have cost nothing: with stable keys each verify passes. It added under half a minute to the critical path. The cause comes back only when a baseline holds `tsc` errors while units run at once, which is any story that turns on a strictness flag.

**Not findings**

- The planner changed two units' file lists after its own `brief --phase` check named shared files (calls 28 to 51, about 180k weighted tokens, 1.4 minutes). The check did its job before the commit, and the plan passed `plan-check` the first time.
- After the merge the full verify (82 s) and the conductor's diff (72 s) ran one after the other on the heavy lock, by design.
- All eight workers committed in their worktrees, as the plan's digest told them to. It cost one conductor call; the phase report filed the follow-up.

## Sketch

1. **Key a `tsc` error without its message's type text** (finding 1). In `jobKeys` of `scripts/lib/verify.ts`, a `tsc` key would hold the file, the error code and the position, or the message with each union's members sorted. The phase report already filed this in `follow-ups.md`. Confidence: medium, since other code reads the keys of a saved baseline, and a key by position moves when lines above it change.
   **Tier:** needs-user: it changes what a check counts as the same error, and the keys of saved baselines.
