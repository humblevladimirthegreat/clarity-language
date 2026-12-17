# Tips from the run of gap-classes-small-merges

**Status:** IDEA, 2026-12-17.

The run had one phase and no subagents: $3.31, 1.19M weighted tokens, 14 min, no wait on the heavy lock and no gap over 2 min. No cause reaches 50k avoidable weighted tokens or 5 critical-path minutes, so there is no finding. The one-lookup turns the report names (calls 38-40, 43-44, 47-48, 63-64, 66-67) mostly depended on the turn before; the clearly avoidable part (39-40 re-slicing the same `slot-match.ts` range, 48's empty grep) is about 40k. The two scoped verifies were one for C4 (which found the flashcard failure) and one for C5, so neither was a rerun. Cluster growth averaged 6.43 over 6 spans in 1 phase, against `CLUSTER_FACTOR` 3.25. Effort `high` fitted.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; the probe matched heredoc edit scripts only
OPT-051: helped, diagnose-background fired once, on the owner's baseline `verify` at call 2; the owner went on mapping with no kill, rerun or poll; no heredoc ran to its timeout and no `deny-stdin-read` fired
OPT-065: helped, lookup-chain fired once on P1 at about call 6; calls 7-17 that followed each chained several lookups, and the only 3-turn one-lookup chain later was calls 38-40 (about 39k)
OPT-071: no effect, the one 3-turn one-lookup chain after the lookup-chain fire (P1 calls 38-40, about 39k weighted) is under the 50k trigger
OPT-092: not exercised, both `verify --changed` runs (P1 calls 41 and 61) ran on uncommitted work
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
