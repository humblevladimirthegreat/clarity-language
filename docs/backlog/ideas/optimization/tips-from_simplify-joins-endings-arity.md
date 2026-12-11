# Tips from the simplify-joins-endings-arity run

**Status:** IDEA, 2026-12-11. Written by the retro after the `npm run run-queue` run of `simplify-joins-endings-arity.md` (phases P1 and P2, 2026-12-11 18:35 to 19:32 UTC, $8.08, 2.8M weighted tokens).
**Related:** [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run was lean: two phases of 25 and 26 minutes, one style-editor subagent, and no phase that went near the context threshold. One cause reaches the token bar. No time cause reaches 5 critical-path minutes. Three came close and are left out:
- P2's baseline could not `--reuse` P1's run, because the rebase brought in a two-line change to `conducting.md` and `interactive-implementation.md`. The owner then waited 4.4 min at call 11.
- P1 ran a scoped verify (call 60, 3.5 min) right before the phase's full verify (call 62).
- P1 reran the full verify after a one-file fix (call 69, 3.2 min). `d22777ff4` (*after a failed full verify, a scoped check unless no later step runs a full one*) has fixed this since.

Tokens:

1. **One-lookup chains went on after the once-per-session `lookup-chain` nudge (about 60k weighted tokens avoidable, of 85k flagged).** OPT-065's nudge fired for the P1 owner (`0051a916`) near call 7, at 18:36. It fires only once per session, so it stayed silent for P1's two later chains:
   - calls 24 to 26 (22k): greps on how `src/grammar` finds its files, partly dependent.
   - calls 33 to 35 (38k): call 34 cut its `outline --cluster` output with `tail -3`, so call 35 ran it again.

   The style-editor subagent (`ab74de53`, calls 13 to 16, 25k) checked four join pages one per turn with `sed` and `git diff`. These lookups did not depend on each other, but the hook leaves subagents out. Batched, the three chains would have cost about 25k instead of 85k. The P2 owner's nudge (near call 8, 19:07) was followed by no chain of three.

## Sketch

1. **Re-arm the lookup-chain nudge for a later chain.** In `scripts/hooks/context-threshold.mjs`, `chainDue` would allow up to 2 fires per session, the second only after at least 15 more calls (keep the marker's fire count and call index). Extending it to subagents (drop the `agent_id` gate for `style-editor` and `worker`) is a separate choice; see the open question. One run's 60k is at the bar's edge, and OPT-065 is still in trial with one phase helped and one not. So wait for a second sighting. Confidence: medium.
   **Tier:** `deferred: a later retro finds a phase owner's one-lookup chains of 50k weighted tokens or more after its lookup-chain fire`. A second fire is outside the *Unattended* envelope (*at most once per agent*), so once promoted it goes to the user.
   **Probe:** `hook lookup-chain`

## Open questions

1. Should the re-armed nudge also reach subagents? Options: (a) phase owners only, as now; (b) also `worker` and `style-editor`, once each. Subagents run short with small contexts, so a chain there costs less per turn: the style-editor's 4 turns at 30k to 45k of context cost 25k in all. **Recommendation:** (a) until a retro finds a subagent chain of 50k or more; **medium** confidence.

## Ledger watch

- OPT-065: no effect. The pack's *Hook fires* said none, but the run worktree's `tmp/state/hook-fires.jsonl` logged `lookup-chain` for both owners (P1 18:36:09 near call 7, P2 19:07:10 near call 8). This is the triage gap already listed in `follow-ups.md`. P1 still made chains of 3 turns at calls 24 to 26 and 33 to 35 (60k); P2 made none after its fire.
- OPT-026: not exercised, a queue run with no runner session
- OPT-067: not exercised, no interactive session; the chains were in a queue phase owner and a subagent
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-051: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
