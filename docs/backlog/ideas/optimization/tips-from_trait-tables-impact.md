# Tips from the run of trait-tables-impact

**Status:** IDEA, 2026-12-18.

The run used one phase in one session, no subagents, $3.81, 1.28M weighted tokens and 18 min of owner time, 1.2 min of it waiting on the heavy lock. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were the whole reads of `src/grammar/traits.ts` and `src/parse/boundaries.ts` (calls 16-17, about 40k carry) to settle the box-table premise that the family probe (call 22) settled anyway, the one-lookup chain at calls 9-13 (30k), and a `verify -- --changed` (call 59, 1.9 min) right before the full `verify` (call 62) with only a commit between. Cluster growth was 1.39 against `CLUSTER_FACTOR` 3.25 over one span. Effort high fitted: the design was settled and the owner chose how to build it, and nothing was redone.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and nothing was killed; the probe matched `f=` variables and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once on the owner (about call 4, the start baseline `verify` moved to the background and still using CPU); the owner went on with its lookups and did not kill, rerun or poll it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: helped, lookup-chain fired once on the owner at about call 13; after it the owner batched its reads (calls 16-17, 19-20, 23-25), and the flags show no later chain; only calls 14-15 were still one lookup a turn, about 20k
OPT-071: no effect, trigger not met: the one-lookup turns after the fire (calls 14-15) cost about 20k, under the 50k trigger
OPT-109: no effect, size-before-reading fired once on the owner (call 22); it read five more code slices (calls 23-26 and 29, about 40k carry) before its `outline -- --cluster` (call 30); it kept the one cluster and started no leaves, so no harm
OPT-113: no effect, the owner ran `page-readers --write` and `test-doc-reads --write` (call 58) before `verify -- --changed` (call 59, passed, 1.9 min), but then ran the full `verify` (call 62, 2.4 min) with only a commit between, so the scoped run was spent anyway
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
