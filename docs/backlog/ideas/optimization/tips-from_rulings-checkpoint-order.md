# Tips from the run of rulings-checkpoint-order.md

**Status:** IDEA, 2026-12-17. Retro of one phase: 1.21M weighted tokens, 11 min, no subagents. No cause reached 50k weighted tokens or 5 critical-path minutes. The largest were the saved story-plus-`audited-epic` output, which `own-phase` prescribes reading (call 7, 9k, 72k carry); the one-lookup chain at calls 57-61 (36k); and the YAML round-trip edit that was redone as a line edit (calls 38-40, 51-52, about 40k). This file holds only the ledger watch lines.

## Ledger watch

OPT-011: not exercised, the probe matched calls 15 (`$h`) and 16 (a scratchpad heredoc), but neither ran to a timeout and no background task was stopped; 0 gaps over 2 min
OPT-051: helped, diagnose-background fired once (P1, call 5, the start baseline `verify` moved to the background); the owner went on with calls 6-12 and read its output once at call 13 (`tail -3`), with no kill, rerun or poll; 0 deny-stdin-read fires; none of the 7 heredoc calls ran to a timeout
OPT-065: no effect, lookup-chain fired once (P1, around call 10); later lookups still came one per turn: calls 20-22, 28-29, 42-43, and the flagged chain at calls 57-61 (36k weighted)
OPT-071: no effect, trigger not met: the one-lookup chain after the fire cost 36k (calls 57-61), under 50k
OPT-092: not exercised, both `verify --changed` runs (calls 65, 74) ran on a dirty tree before the commit at call 75
OPT-094: harm, guard-long-read refused the owner's whole Read of its saved epic-plus-`settle-decision audited-epic` output (call 6, about 7k). The owner needed all of it (`own-phase` prescribes loading it at the start) and read it whole with `limit: 259` on the next turn (call 7, 9k), so the deny cost one extra turn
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
