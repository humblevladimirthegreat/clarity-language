# Tips from the run of `rulings-lists-before-instead.md`

**Status:** IDEA, 2026-12-26

**Related:** [`procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs)

The run took three phases with no subagents: $14.79, 5.0M weighted tokens, 113 minutes. The effort (`xhigh`) fitted: the story settled open readings and changed the solver and a scope rule. All savings below are estimates.

## Problem

Token finding:

4. **P2 ran the default truth check after its full `verify`: about 80k and 4.5 minutes avoidable** (medium confidence). The verify passed at call 66. The truth check (call 67, 3.3 minutes in the foreground) then found one difference, and the fix took a second truth check and a scoped verify (calls 68 to 71). Started in the background at C2's commit (call 59), it would have reported before the verify began. The `solver-long-checks` warning had come at call 37 and says this. P3 followed it.

## Sketch

4. **Say at a full `verify` that the truth check has not run on this solver.** A nudge, once per session, when a phase owner starts a full `verify` while `tmp/logs/truth-check.txt` is older than the branch's last commit under `src/interpret/` or `src/truth-check/`. Only one of three phases missed the present warning, so wait. Confidence: medium.
   - **Tier:** deferred: a later retro finds another phase owner that ran the full `truth-check` only after its full `verify`, and had to fix what it found
   - **Probe:** `phase-owner: bash /npm run (?:-s )?truth-check(?! -- --(?:rows|sentences))/`
