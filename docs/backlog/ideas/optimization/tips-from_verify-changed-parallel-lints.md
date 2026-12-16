# Tips from the run of verify-changed-parallel-lints

**Status:** IDEA, 2026-12-16.

The run had one phase and no subagents: $2.37, 777k weighted tokens, 22 min, 57 tool calls, no wait on the heavy lock (the full `verify` at call 53 ran 2 min). Its three gaps over 2 min (calls 17, 44 and 51, 4.2, 3.4 and 2.6 min) were the owner's own before/after and cap-sweep `verify --changed` timings, which the story's Definition of Done asked for (D1 to D4). The first "before" run took 236 s on a busy machine, not because of the owner's start baseline: that baseline finished at 23:17:07, before call 17 started. The repeat pair at call 51 cost about 2.5 min, under the 5-minute bar. No cause reaches 50k weighted tokens or 5 critical-path minutes, so there is no finding. Cluster growth was 1.16 over 1 cluster, under `CLUSTER_FACTOR` 2.5. Effort `high` fitted: the owner chose the lint cap (a recorded agent decision) and nothing was redone.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `f=...` and `for f in ...` variables set in the same command; the start baseline (call 3, background) finished and was reported before the owner went on to measure
OPT-051: helped, diagnose-background fired once (P1, call 3, the start baseline `verify` moved to the background); the owner went on with calls 4-16 and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the 5 heredoc calls ran to a timeout
OPT-083: not exercised, no `mem-guard: stopped` line; the guard let all 8 scoped verifies and the full verify finish (peaks at most 5.0 GB of 18.7 GB); its matches were `MEM_GUARD_PEAKS=1` measurement runs
OPT-092: not exercised, every `verify -- --changed` call (17, 18, 44, 49, 51, 52) ran with probe edits or uncommitted changes in the tree, never on a clean one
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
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
