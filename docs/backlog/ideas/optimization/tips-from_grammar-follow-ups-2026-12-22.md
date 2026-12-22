# Tips from the run of grammar-follow-ups-2026-12-22

**Status:** IDEA, 2026-12-22

The run took one phase with no subagents: $3.90, 1.38M weighted tokens, 26 minutes, effort `xhigh` (which fits: a grammar row change with its parser and `unassigned-reserved.md` edits). No cause reaches the threshold. The two flagged lookup chains (calls 35-38, 56k; calls 72-76, 46k) were mostly dependent lookups, already batched into chained commands and parallel reads, so well under 50k of them was avoidable. The 9k read of the saved `own-phase` procedure output (call 4, 87k carry) was the procedure the owner needed. The three gaps (2.8, 2.6 and 3.9 min) were `verify --changed` per cluster and the close's full `verify`, which the procedure asks for, with 0.1 min waited on the heavy lock. The three procedure misses at call 34 (`conducting.md#open-decisions`, `#resuming`, `#in-session`, about 1.9k together) cost one 24k grep call. File closure: one phase. Cluster growth: mean ratio 1.20 over 3 spans in 1 phase, against `CLUSTER_FACTOR` 3.25.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the matched commands set their variables (`f=...`) before using them
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the heredoc calls (34, 61) returned at once
OPT-065: helped, 2 fires (15:47, 15:50) at under 100k context; the owner's later lookups came as chained commands (calls 36, 71, 74) and parallel reads (72-73, 75-76)
OPT-071: no effect, after the re-armed fire one 3-turn chain (calls 72-76) still cost 46k weighted, though its lookups depended on each other
OPT-123: not exercised, the owner made no run of one-search lookup turns past 150k context (both chains came at 91k-142k)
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
