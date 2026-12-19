PARKED
- Incidents: I ran C7's search (a `researcher` leaf, opus, medium effort) before C6, though the handoff listed C6 first. Its finding parks the story, so C6 was never started and stays for the rest of phase 4. The handoff keeps C6 first, then C7's record, then the landing. No leaf failed, no closed file was reopened, and the handoff needed no fix.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 71 test files; 43s)
- Inefficient: one of the researcher's `jq` calls printed a 43 KB command body, which was saved to a file. The researcher's Agent call blocked, as it does under the driver, so C6 could not run beside it.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **How D4's check under `session` is made.** D4 asks for a by-hand check that no leaf of an ended phase runs on under `session`, where the transport cannot be faked. No past cancel under `session` had a leaf running. The one on record, `forms-role-letters-phase-owner-p1-3c9ce684` (2026-12-19 13:02 UTC), stopped an owner that had made no Agent call. The eleven `proposal-worker` agents stopped on 2026-12-03 had no leaf either. So no record shows whether the driver's TaskStop on a phase owner also stops a leaf the owner is waiting on, and no agent in a run can stage the test: an owner under `session` has no TaskStop, and its Agent calls block. The sweep (C3) already ends every process whose cwd lies in the run or unit worktrees under both transports. What stays unchecked is a leaf's own agent loop, whose Read, Edit and Write calls run inside the driver's process.
   - (a) The user stages the check in a Claude Code session of their own. Start a background agent and tell it to start one foreground leaf. Every 5 seconds for 3 minutes, the leaf appends the time to a scratch file in a new Bash call. Once the file has a few lines, stop the outer agent with TaskStop, note the time, and look at the file a minute later. A line stamped more than 10 seconds after the stop means the leaf ran on. Answer with the result. The next phase records it as D4's check, and if the leaf ran on, it raises how to stop the leaf before C6.
   - (b) Land without the check: the next phase moves D4's session check to a follow-up with this finding, and D4 holds on the sweep and its faked test alone.

   **Class:** blocking, Scope.
   It is blocking on scope: (b) drops the check D4 names, and (a) needs the user's hands.
   **Recommendation (medium):** (a). The story runs at `xhigh` because a kill that leaves a leaf running would pass every check unseen, and this check is the only place that would show it. It costs a few minutes, while (b) leaves that risk unmeasured on runner machinery that is on the always-review list.
