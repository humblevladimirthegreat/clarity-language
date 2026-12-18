# Tips from the run of trait-tables-reach-scale

**Status:** IDEA, 2026-12-17.

The queue ran one phase, a lone phase owner (`a829367d`, effort `xhigh`) with no subagents: $4.22, 1.48M weighted tokens, 18 minutes. The critical path was the owner alone, and it waited 0 minutes on the heavy lock over 3 runs. Its two gaps over 2 minutes are its own foreground `verify` runs (calls 79 and 89), not idle time. The extra scoped `verify --changed` that its *Inefficient* line names (call 67 before the blocks were refreshed at call 84) cost about 2 minutes and 40k tokens with calls 68 and 69, under both bars. No cause reaches 50k weighted tokens or 5 critical-path minutes on its own. The one that comes close, one-lookup chains after the `lookup-chain` fire, is OPT-071's trigger and goes in as its `promote` line below. Effort `xhigh` fitted: the Definition of Done maps reach and scope onto one scale across families, a row the effort table names. File closure: one phase. Cluster growth: mean ratio 0.39 over 2 spans in 1 phase.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched 5 heredoc and `$f` commands (call 83 guards its empty `$f`), and none hung
OPT-051: not exercised, 0 `deny-stdin-read` fires; the phase owner's 8 heredoc Bash calls all returned at once; the 2 `diagnose-background` fires were the driver session's own intended `launch-driver wait` background calls (agent null), outside this phase
OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; call 78 ran `lint:meta-docs` on its 2 edited files before verify
OPT-065: no effect, `lookup-chain` fired once at call 15 of P1's owner; its later one-lookup chains still cost 102k (calls 26-28, 29k; calls 34-37, 73k), and only calls 29-31, 49-51 and 53-56 came batched
OPT-071: promote, after the `lookup-chain` fire at call 15, P1's owner ran one-lookup chains of 3 or more turns costing 102k (calls 26-28 at 29k, 34-37 at 73k), over the 50k trigger
OPT-092: not exercised, both `verify --changed` runs (calls 67, 79) ran on an uncommitted tree before the commit at call 80
OPT-105: no effect, mean ratio 0.39 over 2 spans in 1 phase, well under 3.25 (C1 read 353k by `outline --cluster` against 10k growth, owner sliced reads); the owner passed the context threshold (5 fires) and finished the phase without splitting a cluster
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
