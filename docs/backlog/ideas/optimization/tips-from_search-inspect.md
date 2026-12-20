# Tips from the run of search-inspect

**Status:** IDEA, 2026-12-20.

The run used one phase, $4.75, 1.69M weighted tokens and 20 min (critical path 20 min, 2.2 min of it waiting on the heavy lock). No new cause reaches 50k weighted tokens or 5 critical-path minutes. The two gaps over 2 min are the C2 commit with its site build (call 93, 3.0 min) and the phase's full verify after a `src/` change (call 105, 3.6 min). The task needed both. The built-site check ran twice (calls 95-96) because Playwright's role locator for **Search** also matched the DocSearch button. That cost under a minute. The largest avoidable cost is the one OPT-071 watches: after the `lookup-chain` fire at call 24, the owner kept making one lookup call per turn at about 100k context. Calls 27-31 cost about 83k weighted over 5 turns, and 27, 28, 29 and 31 were independent. Calls 38-41 cost about 60k over 4 turns. Batching them would have saved about 100k. That cost is recorded as the OPT-071 promote below, not as a new finding.

## Ledger watch

OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-011: not exercised, the probe matched only the owner's Playwright heredoc (call 95), which finished well inside its timeout; no Bash call ran to a timeout and the owner exited within its 20 min step
OPT-051: not exercised, no deny-stdin-read or diagnose-background fire; the owner's 5 heredoc calls (36, 37, 43, 95, the follow-up append) all returned without a timeout
OPT-065: no effect, lookup-chain fired once for the P1 owner at call 24 (about 95k context); afterward it still made one-call lookup turns: 27-31 (5 turns, about 83k weighted) and 38-41 (4 turns, about 60k), most of them independent
OPT-071: promote, after the P1 owner's lookup-chain fire at call 24 its one-lookup chains of three or more turns cost about 143k weighted (calls 27-31 about 83k, 38-41 about 60k), past the 50k trigger
OPT-122: helped, lookup-chain fired at call 24, after the owner's opening (procedure, story, epic, baseline at calls 1-8), not at call 3; its later chains still cost about 143k (see OPT-065)
OPT-123: no effect, the trigger was not met: past 150k context the P1 owner made 4 lookup turns (calls 94, 97-99, about 85k weighted), under 10 turns and 200k
