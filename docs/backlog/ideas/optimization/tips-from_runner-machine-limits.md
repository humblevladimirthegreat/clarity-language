# Tips from the run of `runner-machine-limits.md`

**Status:** IDEA, 2026-12-28

## Problem

Two phases in three owner sessions, 71 minutes, $12.15, 3.8M weighted tokens, no subagents. Phase 2 parked for a user decision (84 minutes, not counted) and ran a second session after it, called P2b here (`a8aafd57`); its first session is P2a (`a356b861`) and phase 1 is P1 (`a524ee9c`).

Time:

4. **A whole start baseline for a session with only the landing left (about 6.2 critical-path minutes, medium confidence).** P2b had one paragraph of `runner/docs/slots.md`, the handoff's removal and the full `verify` to do. The rebase had brought code from `main`, so `--reuse` found no record, and the baseline built for 373 s after its wait. The owner blocked on it (call 18 to its 600 s timeout, then call 21), and only then ran the full `verify` (call 22, 347 s), which passed with nothing to compare. Run first, against the baseline P2a had left (0 errors), that `verify` would have given the same answer, and a baseline is needed only when it fails.

## Sketch

4. **No start baseline when only the landing is left** (for Problem 4). In `.runner/rules/conducting.md`, *The checks and the baseline*: an owner whose handoff leaves no code edit (docs edits, a user's decision to record, the landing) starts no baseline when the checkout holds one with no errors. It makes its edits and runs the full `verify`, and only when that fails on an error outside the story's lines does it run `npm run verify -- --baseline --reuse` and check again, as a docs-only story does already. Check first that the runner's phase gate accepts a phase whose saved baseline predates the rebase. Confidence: medium.
   - **Tier:** needs-user: it drops a step, the start baseline, for such a session
   - **Probe:** `phase-owner: bash /verify -- --wait/`

## Open questions

1. **Who decides that a session needs no start baseline (sketch 4)?** Either the owner, by a rule on the page, or `verify -- --baseline --reuse`, which could offer the older baseline when it holds no errors. **Recommendation:** the rule, since only the owner knows that no code edit is left. Confidence: medium.
