# Tips from the run of forms-word-diff

**Status:** IDEA, 2026-12-19.

The run used one phase, $4.73, 1.59M weighted tokens and 25 min, with no subagents and no finding. Its one long gap is the closing full `verify` (call 77, 3.9 min), which was needed. The four scratch probes (calls 26-27, 58-61, about 140k) were measurements the harness's defaults needed. The test reruns at calls 64-66 (about 74k) each came after an edit, once the owner found that peggy merges one-letter literal alternatives into a class. The flagged chain at calls 40-42 (45k) is under 50k. Effort `xhigh` fitted: the owner settled D1-D4, and a weak harness would have passed every check unseen.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout, and the owner ended by handing back its report (call 80)
OPT-051: not exercised, 9 heredoc commands, no `deny-stdin-read` or `diagnose-background` fire, and none ran to its timeout
OPT-065: no effect, `lookup-chain` fired once, near call 10 (20:40), and the owner still made a one-lookup chain at calls 40-42 (3 turns, 45k weighted)
OPT-071: no effect, the one one-lookup chain after the fire (calls 40-42) cost 45k weighted, under the 50k trigger
OPT-109: harm, `size-before-reading` fired at 20:48, after call 40. That was after the map and handoff were committed (calls 34-39, 20:47) in a phase with two clusters and no leaves. The owner never ran `outline --cluster`, so the fire only added context
OPT-114: no effect, `nudge-read-before-edit` fired after the `sed -i` of `src/parse/inspect.ts` (call 47). No later Edit or Write touched the files changed in place (inspect.ts, shape-draw.ts), no edit failed, and no whole-file Read followed
OPT-116: helped, `conducting own-phase` ran in a call of its own (call 2), and its saved print was read in one Read with `limit` (call 4), with no refused Read, slice or rerun. Only a `wc -l` turn (call 3, 6k) came between them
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
