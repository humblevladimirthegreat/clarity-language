# Tips from the run of gap-classes-member-claims

**Status:** IDEA, 2026-12-17.

The run used one phase in one session: $7.23, 1.26M weighted tokens, 23 min of owner time (fable, effort high), 0.0 min waiting on the heavy lock over 3 runs (9 min running: the start baseline 5.2 min in the background, `engine-diff --diff` 2.0 min and the landing `verify` 1.5 min, both needed). No cause reaches 50k weighted tokens or 5 critical-path minutes. The owner's *Inefficient* line names about 100k of mapping reads across `translate.ts`: six slices (calls 10, 11, 19, 22, 27, 36) carried about 95k, but the row was a new inference whose hook points the owner had to design, after it had read `solver.md#adding-a-row` (call 7), so this is task cost. The second scoped `verify --changed` (calls 42 to 44, about 46k) followed a stamp the row change needed confirmed. The one flagged chain (calls 47 to 49, 44k) looked up the `engine-diff` log and the decisions ledger's columns. The procedure miss `conducting#a-plan-that-lands` (call 52, about 23k) recurs from `hygiene-dead-exports` and `backlog-cli-split`, still under the bar in each run. Cluster growth was 1.70 against `CLUSTER_FACTOR` 3.25 over one span. Effort high fitted: no phase redone, no verify failed after a fix, no decision overturned, though the owner settled an open decision on a solver encoding, which the table's `xhigh` row names.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched only a `for n in …` loop (P1 call 14) and the `${…}` template literals inside two heredoc edit scripts (calls 37, 38); the owner ended right after its report (call 57)
OPT-051: helped, diagnose-background fired once (P1 call 3, the start baseline `verify` moved to the background, 5.2 min); the owner went on mapping and read the saved output's tail (call 21), with no kill, rerun or poll; 0 deny-stdin-read fires; none of the nine heredoc calls (8, 13, 29, 37, 38, 39, 50, 55, 56) ran to a timeout
OPT-065: helped, lookup-chain fired once (P1 15:17, near call 7); the lookups after it came as parallel reads (calls 10 and 11, 12 and 13) or several commands in one call (15 to 19, 22, 28 to 32); one later one-lookup chain (calls 47 to 49, 44k)
OPT-071: no effect, the one one-lookup chain of three turns after the fire (P1 calls 47 to 49) cost 44k weighted, under the 50k trigger
OPT-092: not exercised, both `verify --changed` runs (P1 calls 42, 44) ran on a dirty tree before the commit (call 51)
OPT-105: no effect, mean ratio 1.70 over 1 span in 1 phase, well under 3.25; context-threshold fired 3 times inside C1 and the owner finished the cluster with no split or handoff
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
