# Tips from the run of grammar-rows-impact

**Status:** IDEA, 2026-12-18.

The run used one phase in one session, $6.46, 2.3M weighted tokens and 22 min (critical path 22 min: owner 20 min plus a 2-min foreground Explore, call 20, which call 21 queued behind). No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were one-lookup chains (calls 15-17, independent outlines, about 30k; calls 69-71 and 73-75, dependent git-history retries for the comparisons, 84k) and a second full `verify` (calls 92, 95, about 23k and 1.5 min): `verify --changed` leaves `lint cli entries` out of `LINT_JOBS` (`scripts/lib/changed-scope.ts`), so the failure showed only in the full verify; that gap is a follow-up. The five `--impact` runs at about 16 s each cost under 2 min. File closure: one phase. Shared reads: 3 calls, 15k carry, all first read by the owner. Cluster growth: mean 4.18 over 2 spans in 1 phase, against `CLUSTER_FACTOR` 3.25 (C2 3.1, C1 5.3 on a 1k read). Effort high fitted: a new report mode with tests and a settled design, no phase redone.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner's last transcript line (02:36:01) came 2 s before its run line's end; the probe matched `$f` and heredoc edit scripts that set their variables in the same command
OPT-051: no effect, 1 `diagnose-background` fire (P1, call 4) on the start baseline `verify --baseline --reuse --snapshot`, run in the background on purpose; the owner went on mapping and did not rerun or poll it; 0 `deny-stdin-read` fires; none of the heredoc edit scripts ran to a timeout
OPT-065: helped, `lookup-chain` fired once in P1 (02:15:22, after calls 15-17); calls 18-43 issued several lookups a turn, and the later 3-turn chains (calls 69-71, 41k; 73-75, 43k) each retried a lookup whose earlier result came back empty or wrong, so they were dependent
OPT-071: no effect, trigger not met: the one-lookup chains after the fire (P1 calls 69-71, 41k; 73-75, 43k) were dependent retries in git history, not independent lookups a second nudge could batch
OPT-092: not exercised, all four `verify -- --changed` runs (P1 calls 56, 59, 62, 87) ran on a dirty tree before their commits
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
OPT-105: not exercised, probe matched nothing
