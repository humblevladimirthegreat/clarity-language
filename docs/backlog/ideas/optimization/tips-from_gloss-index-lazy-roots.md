# Tips from the run of gloss-index-lazy-roots

**Status:** IDEA, 2026-12-19.

The session build (54224016) used one session, $9.24 recorded, 3.6M weighted tokens and 49 min, with no subagents but the retro. It ran up to 308k context, so every turn after call 60 cost about 26k to 40k weighted. Its four gaps over 2 min (calls 63, 89, 105, and 118 waiting on the user) all had a background run going, so no time cause reaches 5 critical-path minutes. C1 was reopened because it was committed (call 64) while the drill-wide comparison of it was still running in the background (call 57). That cost one extra fix commit (call 80, about 30k), which is under the bar. The one-lookup turns after the `lookup-chain` fire (calls 85-89, 149k weighted, three of them issued "while I wait" for that comparison) meet OPT-071's trigger. They show up as its `promote` line below, not as a separate finding.

## Problem

1. **The closing full verify was started with a Bash timeout too short for it, then stopped and started again.** Call 102 started `npm run verify` in the background with the default 10-minute timeout. Calls 103 and 104 (ToolSearch for TaskStop, TaskStop) stopped it, and call 105 started it again with an hour. That took three turns at about 268k context, about 85k weighted, where one turn (about 28k) would have done, so about 57k was avoidable. The minutes lost were few, since the restart came at once. *Landing* step 1 of `docs/meta/procedures/session-builds.md` says to run the full verify once in the worktree, but not how to start it. Only the baseline's line in `conducting.md#quiet-verification` gives `run_in_background` and a 3600000 ms timeout, and a session build does not load that section at landing.

## Sketch

1. In `docs/meta/procedures/session-builds.md`, *Landing* step 1, change "run the full `npm run verify` once in the worktree" to "run the full `npm run verify` once in the worktree, with `run_in_background` and a Bash timeout of 3600000 ms, as for the baseline". This is a clause in a sentence already there (high confidence).
   **Tier:** unattended
   **Probe:** `session-build: bash /^(sleep [0-9]+; )?pgrep -af "scripts\/verify/` or `session-build: bash /^npm run verify 2>&1/`

## Open questions

None.

## Ledger watch

OPT-065: no effect, the one fire (session build, about call 15) was followed by a 5-turn one-lookup chain at 245-250k context (calls 85-89, 149k weighted)
OPT-071: promote, one-lookup chain of 149k weighted after the fire (calls 85-89), over its 50k trigger
OPT-095: no effect, past 150k the session still made one lookup per turn (calls 85-89, 149k) and started no `Explore` subagent
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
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
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-114: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-116: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
