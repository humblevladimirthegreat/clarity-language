# Tips from the run of translate-split

**Status:** IDEA, 2026-12-17.

The run used one phase in one session, $0.92, 288k weighted tokens and 6 min of owner time, with no subagents, no gap over 2 minutes and no wait on the heavy lock. No cause reaches 50k weighted tokens or 5 critical-path minutes: the largest avoidable cost was a one-lookup chain at calls 5-7 (22k). Cluster growth was 1.87 against `CLUSTER_FACTOR` 2.5 over one span. Effort medium fitted: a mechanical split done by `move-decl`, with tests and `deps --check-move` deciding it.

## Ledger watch

OPT-051: helped, diagnose-background fired once (P1, call 3, the start baseline `verify` moved to the background); the owner went on with calls 4-18 and did not kill, rerun or poll it; 0 deny-stdin-read fires; the 4 heredoc calls (8, 13, 14, 25) ran clean
OPT-065: helped, lookup-chain fired once (P1, after call 7); the owner's later lookups came chained in one command (calls 12, 17, 18) or in parallel (calls 21-22), no one-lookup chain after the fire
OPT-071: no effect, trigger not met: 0 tokens of one-lookup chains after P1's fire
OPT-092: not exercised, the one `verify -- --changed` (P1 call 19) ran on uncommitted edits before the commit at call 20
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
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
