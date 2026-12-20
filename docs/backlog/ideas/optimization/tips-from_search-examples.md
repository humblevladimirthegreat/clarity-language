# Tips from the run of search-examples

**Status:** IDEA, 2026-12-20.

The run used one phase, $3.65, 1.26M weighted tokens and 20 min. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was a second full verify (call 77, about 3 min, part of the 1.9 min heavy-lock wait). It ran because the commit at call 66 hit two lint errors that a `verify --changed` after C2 would have caught first. The second-largest was the same corpus collection run again in two probes (about 20 s). The one *Procedure misses* line (`conducting#a-plan-that-lands`, left out of `own-phase`, fetched at call 76 for about 22k) is under the threshold.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner exited right after its report (call 83)
OPT-051: not exercised, 5 heredoc calls by the owner, none hung, no deny-stdin-read or diagnose-background fire
OPT-065: helped, lookup-chain fired after call 13; the owner then batched its reads (calls 14-18 in one turn, 19-20, 21-24 as chained commands); its later one-lookup runs (48-49, 53-55, about 88k) were mostly dependent lookups
OPT-071: not exercised, trigger not met: the only 3-turn chain after the fire (calls 53-55, 51k) was dependent (a grep, the grep its result named, then the read the Edit needed), which a second nudge would not batch
OPT-122: helped, the fire came at call 13 after the opening (procedure, story, baseline), not at call 3
OPT-123: not exercised, trigger not met: past 150k context the owner made at most 3 one-search turns in a row (calls 78-80, about 57k)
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
OPT-121: not exercised, probe matched nothing
