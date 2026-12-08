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

**Time**

2. **The five engine units' `engine-diff` runs queued on the conductor's lock (about 6.4 of P1's 20 critical-path minutes).** The plan's digest had U1 to U5 each run `engine-diff -- --save --reuse` before the first edit and `engine-diff -- --diff` after the scoped verify. Inside a unit worktree each run of the engines takes the parent checkout's heavy lock exclusive, so the runs go one at a time and every scoped verify, which takes that lock shared, waits for them. U4 was the slowest worker (13.1 minutes), so its waits were the phase's:
   - **The start save was not reusable (1.3 minutes).** The conductor started the baseline and `engine-diff -- --save` in one message (calls 11 and 12). The baseline's build ran first and rewrote `src/generated/word-parser.js` (the installed Peggy is 5.1.1, the committed file is from 5.1.0). The save started 3 s later on that dirty tree, so its record says `clean: false` and was not filed in the shared store. U2's `--save --reuse` (call 2) therefore ran the engines for 71 s under the parent's lock, and U1, U3, U4 and U5 (call 2 each) waited 77 s for it before their first `tsc`.
   - **The diffs ran in series (5.1 minutes).** The heavy-run log shows five runs of 66 to 78 s: U1 at 06:46:19, U2 at 06:47:38, U3 at 06:48:45, U5 at 06:51:22, U4 at 06:52:29. U4's `verify --changed` (call 64) took 247 s and U5's (call 51) 242 s, where the other six took 73 to 98 s: both waited about 2.7 minutes for the first three diffs. U4's own diff (call 69) then waited 56 s for U5's and ran 67 s.

   After the merge the conductor ran the same diff on the merged tree (72 s, 0 differences), which covers all five units' changes. Every per-unit diff also gave 0. Without the per-unit runs U4 would have ended at about 06:47:45, not 06:54:07. With them but with a reusable record, the phase would have been 1.3 minutes shorter.

**Not findings**

- The planner changed two units' file lists after its own `brief --phase` check named shared files (calls 28 to 51, about 180k weighted tokens, 1.4 minutes). The check did its job before the commit, and the plan passed `plan-check` the first time.
- After the merge the full verify (82 s) and the conductor's diff (72 s) ran one after the other on the heavy lock, by design.
- All eight workers committed in their worktrees, as the plan's digest told them to. It cost one conductor call; the phase report filed the follow-up.

## Sketch

1. **Key a `tsc` error without its message's type text** (finding 1). In `jobKeys` of `scripts/lib/verify.ts`, a `tsc` key would hold the file, the error code and the position, or the message with each union's members sorted. The phase report already filed this in `follow-ups.md`. Confidence: medium, since other code reads the keys of a saved baseline, and a key by position moves when lines above it change.
   **Tier:** needs-user: it changes what a check counts as the same error, and the keys of saved baselines.

2. **The conductor saves the start record on a clean tree** (finding 2, the start save). A sentence in `.claude/agents/conductor.md`, beside the start-of-phase save: run the save after the baseline has ended, and first check `git status --short`; restore a generated file the build rewrote (`git checkout -- <file>`). A save on a tree with a tracked change is marked not clean, no unit can reuse it, and the first unit's `--save --reuse` then runs the engines for about 70 s under the conductor's lock while the other units wait. Regenerating the parser, which `follow-ups.md` asks for five times, removes this run's instance but not the failure. Confidence: medium.
   **Tier:** unattended

3. **One diff after the merge when every unit must give 0 differences** (finding 2, the queue). For a phase whose engine units change no behavior (a type-only change or a refactor) and number three or more, the plan's digest would leave `engine-diff` out of the units' checks, and the conductor's diff after the merge would be the check. On a difference the conductor runs the diff on each unit's commit to find the unit. This touches the digest rule in `docs/meta/procedures/planning.md` and `.claude/agents/planner.md`. Confidence: medium: this run shows the cost, but a difference found after the merge costs up to five more runs of 66 s.
   **Tier:** opportunity: unit-engine-diff-queue, 5.1 critical-path minutes

## Open questions

1. **Should `engine-diff --save` itself say when its record is not reusable?** Options: (a) the conductor sentence of sketch 2 only; (b) also a line on stderr from `scripts/engine-diff.ts` when a save writes `clean: false`, naming the changed files and that no unit can reuse the record. **Recommendation:** (b) once the user agrees, since the tool then names the failure wherever it happens and the agent file needs no rule; (a) meanwhile. Confidence: medium.
2. **How should the unit diffs stop queuing?** Options: (a) sketch 3, a plan rule; (b) let unit diffs of one parent run two at a time, which the machine's memory rules out today (one heavy run takes 8 to 10 GB at its peak); (c) keep the per-unit diffs and accept the queue, for the attribution they give. **Recommendation:** (a), for phases that expect 0 differences only. Confidence: medium.

## Ledger watch

- OPT-003: not exercised, no rows unit
- OPT-011: not exercised, no conductor call ran to its timeout, and the conductor's process ended 1 s after its report
- OPT-016: not exercised, no continuation
- OPT-017: not exercised, no unit moved a declaration or used a research table's anchors
- OPT-018: not exercised, the planner set only the flag line to list the errors (call 7, 9k) and restored it; no worker or conductor call went on a wrong count
- OPT-020: not exercised, no grammar page changed
- OPT-023: not exercised, `brief --phase` briefed 8 units
- OPT-024: not exercised, no unit edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` job failed
- OPT-026: not exercised, the queue ran with no runner session
- OPT-027: not exercised, the conductor exited 0
- OPT-028: helped, 8 fires in 8 workers (one each), 0 Edits refused with *has not been read yet*, and no whole-file Read after a fire (peak context 31k to 80k)
- OPT-029: not exercised, no `[large]` tag on the planner's 8 brief lines and no continuation
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole (largest worker result 6k tokens)
