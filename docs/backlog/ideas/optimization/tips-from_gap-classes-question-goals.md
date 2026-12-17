# Tips from the run of gap-classes-question-goals

**Status:** IDEA, 2026-12-17.

The run took four phases, $29.24, 5.1M weighted tokens and 81 min of phase time, each phase its owner alone (no subagents). P4 waited 1.2 min on the heavy lock. No cause reaches 50k weighted tokens or 5 critical-path minutes once summed. The nearest were two wide greps (P2 call 21, P3 call 18: about 55k carry, about 45k of it avoidable), two lookup chains (P1 calls 13-15, P4 calls 45-47: 83k, judged under OPT-065 and OPT-071 below), and sweep runs on the critical path (P1 call 5 ran `sweep --save` beside the `--harness` baseline that already saves the counts, about 2.5 min; P4 call 9 ran a foreground `sweep --diff` while that save was still running, about 2.3 min). The stale sentence behind P1's save went to `follow-ups.md`. Long gaps with nothing running (P4 41-42 3.4 min, 56-57 2.6 min, P1 18-19 2.2 min) were the model writing at `high` effort. File closure cost 4 calls and 2k. Cluster growth averaged 7.46 over 4 spans in 3 phases, against `CLUSTER_FACTOR` 3.25, or 3.6 without the 1k-read C1 span. Effort `high` fitted the solver design work.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in the 4 owners, and no gap between sessions passed 2 min; the 12 matches are heredocs and one `$f` set in the same command (P3 call 32)
OPT-051: helped, diagnose-background fired once per owner (P1 to P4), each time on the start baseline running in the background; the owners went on reading and read its output later (P4 call 13), killed and reran nothing, 0 deny-stdin-read fires, and no heredoc call ran to a timeout
OPT-065: helped, lookup-chain fired once per owner; P1's flagged chain (calls 13-15, 43k) came before its fire and P2 and P3 had no flagged chain after theirs; only P4 chained again after its 16:46 fire (calls 45-47, 40k)
OPT-071: no effect, P4's one chain after its lookup-chain fire cost 40k (calls 45-47), under the trigger's 50k; no other owner chained after its fire
OPT-092: not exercised, all 4 `verify --changed` runs (P2 call 56, P3 calls 48, 55, 56) ran on uncommitted edits, none on a clean tree
OPT-098: not exercised, no leaves; the two context-threshold reports are of phase owners that stopped between clusters
OPT-105: helped, the single-cluster phases grew at ratios 3.1 (P3 C2, 147k for 47k read) and 2.5 (P4 C4); C3 ran 5.2, and C1's 19.0 is a 1k-read span; the mean 7.46 over 4 spans in 3 phases is 3.6 without C1; no owner passed its threshold inside a cluster, and P3 rightly left C4 (163k of growth) for P4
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
