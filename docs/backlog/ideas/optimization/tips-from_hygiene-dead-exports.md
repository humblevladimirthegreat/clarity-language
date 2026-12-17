# Tips from the run of hygiene-dead-exports

**Status:** IDEA, 2026-12-16.

The run used one phase in one session: $0.54, 165k weighted tokens, 6 min of owner time, 0.1 min of it waiting on the heavy lock over 3 runs. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was a procedure miss: `conducting#a-plan-that-lands` left out of `conducting own-phase` and `land-story`, fetched alone in call 12 (about 10k); the same miss cost about 14k in the run of `backlog-cli-split`. Cluster growth was 2.41 against `CLUSTER_FACTOR` 2.5 over one span. Effort medium fitted: each Definition of Done item named its exact deletion, and `typecheck` and `verify` decided it.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched only a `for n in …` loop that set `$n` itself and fed `</dev/null` (P1 call 4); the owner ended at once after its report (call 16)
OPT-051: helped, diagnose-background fired once (P1 call 3, the start baseline `verify` moved to the background); the owner went on with its work and read the saved output's tail (call 11), with no kill, rerun or poll; 0 deny-stdin-read fires; none of the three heredoc calls (5, 8, 15) ran to a timeout
OPT-065: helped, lookup-chain fired once (P1 near call 11); the one later lookup (call 12, about 10k) depended on call 11's output, and the checks after it came chained in one command (call 13)
OPT-071: no effect, no one-lookup chain of three or more turns after the fire (about 10k), under the 50k trigger
OPT-092: helped, `verify -- --changed` ran on a clean tree after the C1 commit (P1 call 13) and printed its FAIL with the `--since main` pointer; the owner did not rerun `--changed` or read the FAIL as a broken change, and went on to the full landing `verify` (call 14, PASS)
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
OPT-104: not exercised, probe matched nothing
