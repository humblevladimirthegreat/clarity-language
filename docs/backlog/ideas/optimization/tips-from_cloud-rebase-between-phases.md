# Tips from the run of cloud-rebase-between-phases

**Status:** IDEA, 2026-12-21.

The run had one phase and no subagents: $5.99, 2.03M weighted tokens, 22 min, 96 tool calls, at `xhigh`, which fits (runner machinery and a force-with-lease push, on the always-review list). No time on the heavy lock; its two gaps over 2 min were the owner designing the lease before call 36 and the phase's one full `verify` (184 s) at call 91. The scratch probe and two extra `record-git` runs the phase report names (calls 58-59, 70) cost about 80k, most of it the redesign the first recording revealed, which the task needed; a trace flag on `record-git` would have saved at most the probe's ~30k. No cause reaches 50k avoidable weighted tokens or 5 critical-path minutes, so there is no finding. Cluster growth was 0.88 over 1 span, under `CLUSTER_FACTOR` 3.25.

## Ledger watch

OPT-011: not exercised, no phase-owner Bash call ran to its timeout; the probe matched a heredoc probe script and `timeout 300 record-git` calls that finished
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; neither heredoc call (59, 93) ran to a timeout
OPT-065: no effect, `lookup-chain` fired in P1 at 18:56 (about call 12) and 19:00; the owner chained several greps into one command but still made one-call turns in a row: calls 13-19 (about 118k), 26-30 (159k), 33-37 (222k), 60-64 (124k)
OPT-071: no effect, after the re-armed second fire (19:00, about calls 31-34), one-lookup chains of three or more turns still cost about 200k (calls 33-37 past it, 60-64 124k)
OPT-118: helped, the npm-test-file warning came at the first edit of `scripts/run-queue-cloud.test.ts`; the new fixtures used the fake world's `alpha`, neither scoped verify failed the cite-backlog lint or `epic-folders.test.ts`, and no rename ran
OPT-120: not exercised, the owner ran one runner test file once (call 75), which passed well before its timeout
OPT-123: not exercised, trigger not met: past 150k context (call 37 on) the owner's longest run of one-search lookup turns was 4 (calls 60-64, about 124k), under 10 turns and 200k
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
