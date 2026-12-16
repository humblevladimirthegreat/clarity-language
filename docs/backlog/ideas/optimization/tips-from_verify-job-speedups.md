# Tips from the run of verify-job-speedups

**Status:** IDEA, 2026-12-16.

The run had one phase and no subagents: $1.57, 522k weighted tokens, 10 min, 49 tool calls, no wait on the heavy lock (the baseline `verify` ran 2 min in the background). It had one gap over 2 min, at call 44, while the owner's own before/after timing loop was still running. No cause reaches 50k weighted tokens or 5 critical-path minutes, so there is no finding. Cluster growth averaged 1.22 over 3 clusters, under `CLUSTER_FACTOR` 2.5.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `for f in ...` timing loops and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once (P1, call 3, the start baseline `verify` run in the background); the owner went on with calls 4-10 and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the 6 heredoc calls ran to a timeout
OPT-065: helped, lookup-chain fired once in P1, around call 28 (start of C2); the lookups after it came as parallel reads in one turn (calls 29-30) or as several `sed -n` ranges in one command (call 37)
OPT-071: no effect, its lookup-chain fire was exercised but the trigger was not met: after the fire, no one-lookup chain ran three or more turns (well under 50k weighted)
OPT-092: not exercised, all 3 `verify -- --changed` calls (26, 34, 42) ran with uncommitted edits, before each cluster's commit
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
