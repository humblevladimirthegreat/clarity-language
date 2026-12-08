# Tips from the runner-no-auto-reload-parallel run

**Status:** IDEA, 2026-12-08. Written by the retro after a session run of `runner-no-auto-reload-parallel.md` (lone story; the runner session wrote the plan, 02:18 to 02:25 UTC on 2026-12-08, then P1, 02:25 to 02:38 in two conductors, and P2, 02:39 to 02:46), merged as `b929d9ea8`.
**Related:** [runs.md](../../../meta/procedures/runs.md), [queues.md](../../../meta/procedures/queues.md), [planner.md](../../../../.claude/agents/planner.md), [conduct.ts](../../../../scripts/conduct.ts)

## Problem

The run cost about 2.6M weighted tokens: the runner session 1.08M, the three conductors 0.75M (P1 0.3M, P1 `--rest` 0.2M, P2 0.2M), and the four workers 0.72M (R1 273k, S2 176k, M1 147k, D2 123k). The workers and conductors spent about what their tasks needed. The runner spent more than all three conductors together: it planned the story in its own context and then ran the phases on top of that context.

1. **The runner wrote the plan in its own context and carried that context through the whole run (about 350k weighted tokens avoidable; it should have cost about 0.6M, not 1.08M).** Runner `5af96c6b` calls 9 to 29 wrote the plan: `planning.md` read whole (9k), then about 15 direct reads and greps of runner code to pin line numbers. Its context grew from 92k to 158k, and the 21 planning calls cost about 500k. A planner starting from about 15k, with its research in `Explore` units as `planner.md` asks, would have spent about 200k to 250k. Then the 17 calls that launched, watched and merged the phases (calls 30 to 47) each ran at 159k to 173k of context and cost about 20k each, about 340k in all. At the runner's lean size of about 70k they would have cost about 8k each, about 140k. `runs.md` says the runner "stays lean so that it can last the whole run" and never edits the plan, but it never says what a session run does with a story that has no plan. So the runner planned it itself.
2. **The runner read `queues.md` whole to find out what to do with a story that has no plan (about 105k weighted tokens avoidable).** Call 4 read the 244-line page (67k characters, 19k tokens) at 61k of context. The runner carried it through 43 more calls, about 119k of carry. Of the page, only *The planner* (lines 162 to 171, about 0.6k tokens) touched its question, and it then planned in the session anyway. An outline and that slice would have cost about 15k.
3. **The P1 conductor died with the runner's session, and a `--rest` conductor redid its setup (about 90k weighted tokens and about 2 critical-path minutes).** Conductor `cfa45e8e` ran as a background Bash task of the runner's process. When that session ended at 02:34:37, the task was killed (exit 143), 37 s into the phase's full verify. Conductor `d387f6d7` (`--rest`) started at 02:35:15. It spent calls 1 to 12, about 90k, re-reading `conducting.md`, the plan, the logs and the tree's state, and it restarted the verify at 02:36:07, about 2.1 minutes after the first one had started. The workers' reports were lost with the first conductor, so P1 recorded no follow-ups. Below the time threshold on its own; it qualifies on tokens.

No time finding: P1's two workers finished within 2 minutes of each other, P2's within 1 minute, and no command hit its timeout. The runner's 9.9-minute gap was a wait on a running background conductor. P1's first conductor ran a bare `npm test` before its full verify (about 1 minute), following the stale line 38 of `conductor.md`. `follow-ups.md` already lists that line.

## Sketch

1. **A session runner hands planning to the `planner` agent.** In `docs/meta/procedures/runs.md`, add to the *stays lean* list in *Roles*: when the story has no plan, the runner starts the `planner` agent as a subagent in the run worktree. Its prompt gives the task `plan`, the story's id, its epic and part (or *lone story*), the budget in phases from the window, the unit cap (`npm run -s unit-cap`), and a result path under `tmp/`. The runner reads only the plan's outline and the result, then runs `npm run -s plan-check` itself. In `.claude/agents/planner.md`, widen the description and first paragraph so a session runner may start it too. A subagent's prompt cache lasts five minutes, not an hour, but the planner's calls come close together. Confidence: medium.
   **Tier:** needs-user: it changes who writes the plan in a session run, and `planner.md`'s *not for other work*, beyond a sentence naming a failure
2. **Read only the slice of another procedure page.** In `docs/meta/procedures/runs.md`, *Roles*, add a sentence to the *stays lean* list: the runner reads another procedure page only by its outline and the section it needs (`npm run -s outline -- <page>`, then that range), and never reads `queues.md` whole. For a story with no plan, that is *The planner*. Confidence: high.
   **Tier:** unattended
3. **A conductor that outlives its runner session.** Start the conductor process from `scripts/conduct.ts` detached from the runner's process group (`setsid`/`detached: true`), so an ended session does not kill it. Have `npm run conduct` wait on the report file or the launch log line, so the runner's background Bash call still exits when the phase ends. Confidence: low, since this is the first run to show it and the user ended the session.
   **Tier:** deferred: a later retro finds another conductor killed (exit 143 or 130) by the end of the session that launched it

## Open questions

- **What runs the planner for a session run?** (a) The `planner` subagent, as in sketch 1; (b) a `claude -p` planner through a `npm run plan-story` script that the queue runner's planning code would share, with a one-hour cache like the conductors; (c) tell the user to plan with `npm run run-queue` and start the session run only after that. **Recommendation:** (a) first, as the smallest change; (b) if a later session run's planner pays for cache expiry. Confidence: medium.

## Ledger watch

- OPT-003: not exercised, no rows unit
- OPT-011: not exercised, no Bash call ran to its timeout; the two conductors that finished exited 7 s and 9 s after their last call
- OPT-016: not exercised, no `engine-diff` and no continuation
- OPT-017: not exercised, no unit moved a declaration or corrected an anchor
- OPT-018: not exercised, no planner agent (the runner planned in-session) and no applied trial
- OPT-020: not exercised, no grammar page changed
- OPT-021: not exercised, no planner and no research units
- OPT-022: helped, all 11 `npm test -- FILE` calls of the 3 workers that ran tests (R1, M1, S2) ran under `timeout 90` or `timeout 120`, and none hung
- OPT-023: not exercised, no `brief --phase` printed *no units to brief*
- OPT-024: not exercised, no worker edited `data/`
- OPT-025: not exercised, no `grammar rows` failure
