# Tips from hook-shell-reader

**Status:** IDEA, 2026-12-25 (retro of `hook-shell-reader.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [testing.md](../../../meta/testing.md)

Three phases, 5 `worker` subagents: 6.2M weighted tokens, $20.65, 75 min of phases. The effort (`xhigh`) fitted: a hook that reads a command wrongly loosens a guard while every test passes. "Avoidable" below is an estimate; the costs beside it are measured.

## Problem

Tokens:

3. **A commit went in with a failing test, and the full `verify` found it**: **about 45k avoidable** (medium confidence).
   - P2 call 69 ran `npm test … | tail -4 | cut … && git add … && git commit …`. The pipe hid the failure of `agent-decisions.test.ts`, so a bad ledger id was committed. The full `verify` after it failed, and calls 70 and 71 found and fixed it (about 45k). The `check-then-verify` warning had come earlier in the phase.

No finding is about time alone. Each leaf's scoped check took over 3 minutes, but the checks were needed and ran side by side.

`guard-wait-loop` refused four calls (P2 twice, P3 and C5 once) for text in a heredoc, and each script was sent again. This story's own change ends that once it merges, so it has no sketch.

## Sketch

4. **For finding 3, the hidden failure:** have `scripts/hooks/guard-long-output.mjs` refuse a named `npm test` that is piped and then joined to `git commit`, and name the form that works: `> tmp/scratch/check.log 2>&1 && git commit …`. The warning of OPT-207 covers the case and was not followed, but this is its first exercised run. (medium confidence)
   - **Tier:** deferred: a later retro finds another commit joined to a piped check that had failed
   - **Probe:** `bash /npm test -- [^;&]*(?:2>&1)?[^;&]*\|[^;]*&& git commit/`
