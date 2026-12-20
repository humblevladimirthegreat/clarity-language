# Tips from the run of hygiene-trim-tool-pages

**Status:** IDEA, 2026-12-20.

The run took one phase in one session: $0.91, 278k weighted tokens, 5 min of owner time, with no subagents and no heavy-lock runs. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were the opening's saved output of `conducting own-phase` read back (calls 3-4, about 30k carry), three trim-and-measure rounds on `flashcards.md` (calls 10-22, each round's edits batched with its `outline` measure, about 43k across the three API calls), and a check sequence one per turn after the commit (calls 24-26, about 30k). The one gap over 2 minutes (2.3 min, after call 26) was the `verify --since main` run itself. Cluster growth was 11.0 against `CLUSTER_FACTOR` 3.25 over one span; the file read was only 2k, so the ratio mostly reflects procedure pages loaded during the span. Effort `medium` fitted the mechanical trim.

## Ledger watch

OPT-011: not exercised, the probe matched a `for p in ...` loop that set `$p` in the same command (P1 call 23); no Bash call ran to its timeout, and the owner exited right after its report
OPT-065: helped, lookup-chain fired once (P1 after call 26, on the hygiene check, commit and `verify` sequence); after it the owner made no one-lookup chain of three turns (calls 27-30: one procedure call, then landing and the report)
OPT-071: no effect, no one-lookup chain of three or more turns after the fire (0k), under the 50k trigger
OPT-122: helped, the hook stayed quiet through the opening chain (calls 2-5: procedure, saved-output `wc` and Read, story) and fired only at call 26, after the opening
OPT-123: not exercised, the owner's context peaked at 77k, never past 150k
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
