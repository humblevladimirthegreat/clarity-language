# Tips from the run of hygiene-meta-doc-engine-pages

**Status:** IDEA, 2026-12-20.

The run used one phase in one session, $0.80, 243k weighted tokens and 4 min, with no subagents, no heavy-lock waits and no gap over 2 min. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was the saved output of `procedure -- conducting own-phase` read back (calls 3-4, about 29k carry). Cluster growth was 2.9 against `CLUSTER_FACTOR` 3.25 over one span. Effort medium fitted: each Definition of Done item named its exact rewording and a check decided it.

## Ledger watch

OPT-065: helped, lookup-chain fired once (P1, after the one-lookup turns at calls 5-7); its later lookups came in one turn (calls 11-14, four slice Reads in parallel) and its edits in batched turns (calls 15-20); no later one-lookup chain (0k)
OPT-071: no effect, no one-lookup chain of three turns after the fire (0k), under the 50k trigger
OPT-122: helped, the fire came after the owner's opening (after call 7, not at call 3 on the prompt Read, `procedure` call and `wc -l`), and no one-lookup chain followed it
OPT-123: not exercised, the owner's context peaked at 71k, under 150k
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
