# Tips from the run of section-examples-once

**Status:** IDEA, 2026-12-18.

The run used one phase in one session, $0.76, 238k weighted tokens and 10 min, with no subagents and no flagged calls. No cause reaches 50k weighted tokens or 5 critical-path minutes. Of the 10 minutes, 7 were the three heavy runs (the start baseline `verify` in the background beside calls 6-22, a scoped `npm test`, and the closing full `verify`, call 23, the 4-minute gap before call 24), each one the procedure asks for; the lock wait was 0. Cluster growth was 2.39 against `CLUSTER_FACTOR` 3.25 over one span. Effort medium fitted.

## Ledger watch

OPT-051: helped, diagnose-background fired once (P1, the start baseline `verify`, call 5, moved to the background); the owner went on with calls 6-22 and did not kill, rerun or poll it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: helped, lookup-chain fired once in P1 (around the exploration calls 7-10); the owner then batched its lookups (calls 12, 19-21 each chain several commands) and made no later one-lookup chain, though 16 calls is thin evidence
OPT-071: no effect, trigger not met: 0 tokens of one-lookup chains after P1's single fire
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-113: not exercised, probe matched nothing
