# Tips from the run of solver-taught-rows

**Status:** IDEA, 2026-12-20

The run (2 phases, no subagents, 3.5M weighted, 49 min) had no finding of its own over the thresholds. Its lookup chains after each owner's `lookup-chain` fire meet OPT-071's trigger; the rest is the watch below.

Below the thresholds, for a later retro: phase 1 ran `verify --since main` twice as its per-cluster check (269 s, 138 s, calls 82 and 110), because each cluster went in as several commits (code, `grammar-rows --render`, `--confirm`, golden) and `verify --changed` finds nothing on a clean tree. Each run found only the expand-rows golden or `TABLE_ROWS` to regenerate, which phase 2 did up front (calls 62, 70) with no per-cluster verify. The share a `--changed` scope would have saved is not measurable from this run.

## Ledger watch

OPT-011: not exercised, 6 commands with a file variable, none ran to its timeout; both owners exited on their final report
OPT-051: not exercised, no deny-stdin-read or diagnose-background fire in either owner, and none of about 12 heredoc calls ran to its timeout
OPT-065: no effect, after the fire (P1 call 17, P2 call 22) one-lookup chains still cost 182k weighted in P1 (calls 32-34, 45-47, 48-50, 51-54, 83-85) and 58k in P2 (calls 39-41)
OPT-071: promote, P1's one-lookup chains after its fire at call 17 cost 182k weighted (5 chains, the largest 53k at calls 51-54) and P2's after its fire at call 22 cost 58k (calls 39-41), both over the 50k trigger
OPT-107: not exercised, no leaves; each owner raised `TABLE_ROWS` once (89 to 91 in P1, 91 to 92 in P2)
OPT-122: helped, the hook fired on a real chain after the opening, at P1 call 17 and P2 call 22, not at call 3; the cost of later chains is OPT-071's
OPT-123: not exercised, past 150k context P1 made at most 3 one-search turns in a row (calls 83-85, 35k) and P2 none of 10 or more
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
