# Tips from the run of standing-epic-notes-fixes

**Status:** IDEA, 2026-12-16.

The run had one phase and no subagents: $1.51, 504k weighted tokens, 7 min, 41 tool calls, one wait of 1.0 min on the heavy lock. That wait came before the final `verify`, which ran 2 min, and the two make up the run's only gap over 2 min (2.9 min, between calls 39 and 40). The start baseline `verify` (call 5) ran in the background while the owner read. The one flagged chain (calls 16-18) cost 21k, and the one procedure miss (`conducting.md#decision-classes`, ~1.5k) was small. No cause reaches 50k weighted tokens or 5 critical-path minutes, so there is no finding. Cluster growth was 8.75 over 1 cluster (31k of growth against 4k of files read, mostly `git log` and `git show` searches through history for the units decisions). That is above `CLUSTER_FACTOR` 2.5 but small in absolute terms. Effort `medium` fitted: three small clusters and one judgment call (the `dead-code` default effort, recorded as a review-later agent decision), with nothing redone or overturned.

## Ledger watch

OPT-011: not exercised, the probe matched three `for` loops over commit hashes (calls 9, 18, 19), none with an empty file variable or a timeout; the owner's report (call 41) ended the session at once
OPT-051: helped, diagnose-background fired once (P1, call 5, the start baseline `verify` moved to the background); the owner went on with reads and edits and did not kill, rerun or poll it; 0 deny-stdin-read fires; the 4 heredoc calls (scripted edits and the handoff removal at call 40) returned at once
OPT-065: helped, lookup-chain fired once (P1, after the one-lookup turns 16-18, about 21k); after it the lookups came batched (calls 20-21, 31-32) and no further chain was flagged
OPT-071: no effect, trigger not met: after the P1 fire no one-lookup chain of three or more turns was flagged (0k, under the 50k trigger)
OPT-101: not exercised, no parked handoff was written; the matched `git log -S` (call 15) searched history for the units decisions, not for an earlier handoff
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
OPT-092: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
