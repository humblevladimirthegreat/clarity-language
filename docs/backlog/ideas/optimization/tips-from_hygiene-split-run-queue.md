# Tips from the run of hygiene-split-run-queue

**Status:** IDEA, 2026-12-20

The run took one phase: $1.59, 529k weighted tokens and 8 minutes, with no subagents. The owner's 3-minute heavy-lock hold was the closing `npm run verify` (call 37), with no wait on the lock. No cause reaches the threshold. The refused first `move-decl` dry run that the phase report names (call 9, about 13k) and the re-runs of the dry run after it (calls 22-24, about 50k cost in all, most of it needed to settle which seven methods could move) stay under 50k avoidable. The procedure miss (`conducting.md#a-plan-that-lands`, cut by the owner's own `head -60` at call 35 and pulled again at call 36) cost about 16k. Cluster growth: ratio 1.66 over one span, under `CLUSTER_FACTOR` 3.25.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner exited right after its report (call 43); the probe matched only `$(grep -c …)` substitutions in call 25
OPT-051: not exercised, the owner's one heredoc (call 39) ran in seconds; no `deny-stdin-read` or `diagnose-background` fire
OPT-065: helped, P1's one `lookup-chain` fire (15:55:24, near call 36) was followed by batched lookups (call 38 joins three) and no one-lookup chain of three or more turns, 0k after the fire
OPT-071: no effect, P1's one-lookup chains after its 15:55:24 fire cost 0k, far under the 50k trigger
OPT-120: not exercised, the owner's one multi-file runner test run (call 33) carried no `--test-timeout` but finished at once; no warning fired and no run sat to its timeout
OPT-122: helped, P1's fire came near call 36, after the opening (calls 1-5), not at call 3; 0k of one-lookup chains after it
OPT-123: not exercised, P1's context peaked at 105k, under 150k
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
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
