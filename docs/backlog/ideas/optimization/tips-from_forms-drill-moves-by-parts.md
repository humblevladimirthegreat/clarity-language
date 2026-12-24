# Tips from forms-drill-moves-by-parts

**Status:** IDEA, 2026-12-23 (retro of `forms-drill-moves-by-parts.md`).
**Related:** `scripts/run-queue.ts`, `scripts/lib/run-queue-reload.ts`, [queues.md](../../../meta/procedures/queues.md#reload)

Two phases, one phase owner each (P1 `367e31ec`, P2 `5d8c114e`), no subagents: 115 tool calls, 63 API calls, 3.0M weighted, $9.32, 49 min in the phases and 29.7 min between them. The story's effort (`xhigh`) fitted: a move rule that misses a word makes the drill pass on a trade that changes readings, and no other check would show it.

## Problem

Time:

1. **An automatic reload held the story for 29 minutes between its phases** (P1 to P2, 19:50 to 20:19 ET, in `tmp/logs/queue/runner.log`): **about 29 critical-path minutes**, no tokens.
   - `autoReload` was on, and `scripts/lib/run-queue-modes.ts` had changed on `main` (`a7d8d065a`, which only changes how a refused push is logged). At P1's handoff the runner logged *starting again before forms-drill-moves-by-parts phase 2* and held the story. It restarted only once the other slot was free, and `forms-follow-ups-2026-12-23` was partway through a phase: that ran 19 more minutes, then came its retro, merge and optimize.
   - Phase 2 could have started within a minute: the rebase before it took 3 s.
   - It is not a single case: the same day `summaries-data-homes` waited from 18:32 to 18:48 before its phase 2 in the same way, for a change to `backlog-cli.ts` and `backlog-commands.ts`. That time is not counted here.

## Sketch

1. **Do not hold a story between its phases for an automatic reload while another slot is busy.** In `scripts/run-queue.ts`, when the reload comes only from `autoReload` (`codeChanged`) and another slot is under way, start the next phase on the launch code and keep the stale-code note; take the reload before a new story starts, or at a boundary where no other slot is busy. A reload somebody asked for, a story's `"reload": true` and a raised store version keep today's boundaries. Update `queues.md#reload` with it, and add a test with two slots. Confidence: medium.
   **Tier:** `needs-user: the runner's machinery`

## Open questions

1. **When should an automatic reload happen with two slots busy?** (a) Before a new story starts, or at a boundary where no other slot is busy: a story under way never waits, and the runner may run on old code for a few phases more. (b) As today, but the other slot also ends at its next step boundary (after its owner returns): this would have saved about 10 of the 29 minutes. **Recommendation:** (a) (medium confidence): each phase starts its agents and scripts fresh, so only the runner's own loop stays on the old code, and a fix that cannot wait has `--reload`.
