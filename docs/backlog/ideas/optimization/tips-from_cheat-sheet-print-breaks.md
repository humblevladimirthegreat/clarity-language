# Tips from the run of cheat-sheet-print-breaks

**Status:** IDEA, 2026-12-16.

The run used one phase in one session: $1.20, 371k weighted tokens, 8 min of owner time, 2.5 min of it waiting on the heavy lock over 2 runs. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were the whole Read of `linking-clauses.md` (call 11, 333 lines, about 25k carry) that `outline` and the saved lint report could have narrowed, and a lint rerun with no edit between (call 15, about 10k). Cluster growth was 2.10 against `CLUSTER_FACTOR` 2.5 over two spans. Effort was `high`; `medium` fits the Definition of Done (each item is decided by `lint:cheat-sheet-print`, `cheat-sheet-blocks` or `verify`), but the difference in cost is far under the threshold.

## Ledger watch

OPT-045: helped, every `--json` run of `lint:cheat-sheet-print` was saved to a file under `tmp/scratch/` and queried with `node -e` (P1 calls 9-10, 13, 19-20), none piped through `tail`; one plain rerun with no edit between (call 15, about 10k); no stale report read after an edit
OPT-051: helped, diagnose-background fired once (P1 call 8, the start baseline `verify` moved to the background); the owner went on with its work and collected it with `verify --wait` (call 23), with no kill, rerun or poll; 0 deny-stdin-read fires; none of the four heredoc calls ran to a timeout
OPT-065: helped, lookup-chain fired once (P1 after call 5); the owner's later lookups came in parallel calls (16-17) or chained commands (15, 20, 22), with no later one-lookup chain of three turns
OPT-071: no effect, no one-lookup chain of three or more turns after the fire (0k), under the 50k trigger
OPT-092: not exercised, the owner never ran `verify -- --changed`; the probe matched only the handoff heredoc's text (call 6), and the owner ran `verify -- --since main` and the full `verify` (calls 24, 26)
OPT-094: no effect, guard-long-read fired once as a nudge on a source file, not a saved tool output (P1 call 11, `linking-clauses.md`, 333 lines); the Read went ahead with `limit` 340, about 25k carry, and no saved output was refused
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
