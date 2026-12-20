# Tips from the run of hygiene-split-translate

**Status:** IDEA, 2026-12-20.

The run used one phase in one session: $1.31, 426k weighted tokens and 8 min of owner time, with no subagents. Nothing waited on the heavy lock. The one gap over 2 minutes (3.0 min, calls 30-31) was the landing `npm run verify`, which ran in the foreground for 177 s. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was the opening procedure output, saved and then read back through a 180-line Read (call 5, 9k result, about 38k carry). There was one procedure miss: `conducting.md#a-plan-that-lands` is left out of `land-story --no-core` and was fetched at call 29 (about 16k). The miss is the same as in `tips-from_backlog-cli-split.md`, and it is still under the threshold. Cluster growth was 10.1 against `CLUSTER_FACTOR` 3.25 over one span. The span read only 2k of files by `outline --cluster`, and the growth came from `move-decl` dry runs and caller greps that the tool's refusal of `finish` made necessary. Effort high fitted: the owner chose which methods to move and where to cut.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched a `for m in …` grep loop (call 12) that sets `$m` itself, and the owner exited right after its report (call 33)
OPT-065: helped, lookup-chain fired once (after call 11, the outline slice); the later lookups came as multi-lookup commands (calls 12-13, a grep loop over 11 methods, and `ls` with a repo-wide grep), and there were no one-lookup chains after it (0k)
OPT-071: no effect, no one-lookup chain of three or more turns came after the fire (0k), under the 50k trigger
OPT-122: helped, the fire came on the chain at calls 8-11 after the opening (calls 1-5 were the launch prompt, the procedure, the story and the saved output), not at call 3; no one-lookup chains after it (0k)
OPT-123: not exercised, the owner's context peaked at 98k, under 150k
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
