# Tips from the run of prose-in-step-teaching-witnesses

**Status:** IDEA, 2026-12-17.

The run used one phase, $4.08, 1.4M weighted tokens and 16 min (owner 12 min plus the C2 worker's 4 min). No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was the C2 worker reading `scripts/grammar-rows.ts` and three more files the owner had already read (6 calls, 35k carry). The owner's 22 exploration calls before its work map (calls 2-23) were compound lookups, mostly in slices, for a design change to `Accept`. The 4.8 min gap at call 57 was the owner waiting on its three workers, and the heavy lock held it 0.4 min. Effort `high` fitted the work.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `f=` paths and heredoc edit scripts that set their variables in the same command, and the owner exited right after its report (calls 66-67)
OPT-025: not exercised, the C5 worker's one `verify -- --last` call (call 9) checked a PASS; no worker spent calls finding a `no verdict` sentence
OPT-051: helped, diagnose-background fired once (P1, 05:56, the start baseline `verify` moved to the background at call 6); the owner went on with calls 7-23 and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the owner's or the C2 worker's heredoc calls ran to a timeout
OPT-065: helped, lookup-chain fired once (P1, 05:56, near call 9); after it the owner's lookups came as compound commands (calls 14-23, 2 to 5 lookups each) or parallel calls (12-13, 28-31), with no one-lookup chain of three turns
OPT-071: not exercised, trigger not met: P1 made no one-lookup chain of three or more turns after its lookup-chain fire (0 tokens)
OPT-085: not exercised, the owner started 3 workers in one message (calls 55-57), under the leaf cap of 8; no nudge fired and memory held
OPT-092: not exercised, each worker's `verify -- --changed` (C2, C5, C6) ran on uncommitted edits before the owner committed them (call 59); the owner's matches were text in a handoff edit and a test-doc-reads call
OPT-097: not exercised, the owner's 3 leaves all started in one wave (calls 55-57), under the cap, so no leaf waited for a later wave
OPT-024: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
