# Tips from the run of expand-rows-golden-keeps-order

**Status:** IDEA, 2026-12-18.

The run used one phase in one session, $0.45, 136k weighted tokens and 7 min, with no subagents and no flagged calls. No cause reaches 50k weighted tokens or 5 critical-path minutes. About 5 of the 7 minutes were the closing `verify --since main` (call 12), which ran past the Bash timeout and moved to the background; the owner waited on it with one `kill -0` loop and read its saved output once (call 13), so the timeout itself cost no extra time. The lock wait was 0. Cluster growth was 5.55 against `CLUSTER_FACTOR` 3.25 over one span of 5 calls (1k of file tokens read, too small a base to judge the factor by). Effort low fitted: one mechanical cluster.

## Ledger watch

OPT-051: helped, diagnose-background fired once (P1, call 12, the closing `verify --since main` moved to the background at the timeout); the owner then made one wait-and-read call (13) with no `ps`, kill or rerun; 0 deny-stdin-read fires; the two heredoc calls (5, 14) ran at once
OPT-113: no effect, P1 call 11 ran `verify --changed` and call 12 the full `verify --since main` with no edit between (the scoped run under 2 min, no stale-block failure in either)
OPT-011: not exercised, the probe matched only `$G` variables and the `kill -0` wait loop; no Bash call ran to its timeout on an empty file variable, and the owner had no leftover background task at its report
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
