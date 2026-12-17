# Tips from the run of verify-records-and-move-decl-fixes

**Status:** IDEA, 2026-12-16.

The run used one phase, $4.46, 1.53M weighted tokens and 15 min. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were the owner's overflowing first read (story file plus `procedure conducting own-phase` in one command, then a re-slice and a refused whole Read: calls 2-5, about 13k), and a one-lookup chain (calls 35-37, 25k). The owner, a subagent of the driver session, blocked 5.5 min on its two foreground leaves (calls 14-15) and then did C1 (about 2 min) and C4 (about 3 min). C4 regenerated records after the leaves' changes, and C1's verify tests read C2's aliases, so overlapping them would have saved under 5 min. That cause is already sketched, `needs-user`, in `tips-from_doc-tools-and-hook-fixes.md`.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `for c in C2 C3` loops and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once (P1, call 7, the start baseline `verify` moved to the background); the owner went on with calls 8-13 and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the owner's or workers' heredoc calls ran to a timeout
OPT-060: not exercised, the owner read 12 lines of `follow-ups.md` (call 76) to append two items, not in a refill, and ran no `follow-ups-prune`
OPT-065: no effect, lookup-chain fired once on the owner after call 22; a one-lookup chain of three turns still came after it (calls 35-37, about 25k)
OPT-071: no effect, trigger not met: the one-lookup chain after the fire cost about 25k (calls 35-37), under 50k
OPT-085: not exercised, the owner started only two workers, in one message (calls 14-15)
OPT-092: not exercised, every `verify -- --changed` (owner call 34, the C2 and C3 workers) ran with uncommitted changes, before the commit
OPT-094: harm, guard-long-read refused the owner's whole Read of its saved story-plus-`own-phase` output (call 4, about 6k). The owner, a subagent of the driver session, needed all of it and read it whole with `limit: 241` on the next turn (call 5, 11k), so the refusal cost one extra turn and saved nothing. The guard misjudges an owner that is a subagent as a leaf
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
