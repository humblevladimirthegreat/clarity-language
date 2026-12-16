# Tips from the run of parse-hot-memos

**Status:** IDEA, 2026-12-16.

The run had one phase and no subagents: $0.78, 246k weighted tokens, 8 min, 32 tool calls, no wait on the heavy lock (3 runs, 4 min). No gap over 2 min. The start baseline `verify` (call 4) went to the background and the owner did its edits and the scoped test while it ran (calls 6-23). No cause reaches 50k weighted tokens or 5 critical-path minutes, so there is no finding. Cluster growth was 0.30 over 1 cluster, under `CLUSTER_FACTOR` 2.5. Effort `medium` fitted: one cluster, a small design choice (the memo key with a shape check), nothing redone or overturned.

## Ledger watch

OPT-051: helped, diagnose-background fired once (P1, call 4, the start baseline `verify` moved to the background, read from /proc as running); the owner went on with calls 5-23 and did not kill, rerun or poll it; 0 deny-stdin-read fires; the 2 heredoc calls (9, 31) returned at once
OPT-065: no effect, lookup-chain fired once (P1, after the one-lookup turns 17-20, about 28k); after it the checks 24, 25-26, 27 and 28 still ran one turn each (about 34k), though engine-diff, grammar-check, round-trip and `verify --changed` did not depend on each other
OPT-071: no effect, trigger not met: after the P1 fire the one-turn chain (calls 24-28) cost about 34k, under the 50k trigger
OPT-092: not exercised, the one `verify -- --changed` (call 28) ran with uncommitted changes, before the commit at call 29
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
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
