# Tips from the run of verify-changed-owner-gaps

**Status:** IDEA, 2026-12-18.

One phase, no subagents, 771k weighted tokens over 12 minutes. No cause of avoidable cost reached 50k weighted tokens or 5 critical-path minutes. The saved story-plus-`own-phase` output cost an extra turn, about 6k (OPT-094 below). The `verify -- --since main` run after the full `verify`, with only the handoff's removal between them, cost 70 s. The owner's one-lookup chain (calls 9-15) is judged under OPT-065 and OPT-071 rather than written as a new finding.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and nothing was killed; the probe matched `f=` variables and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once (P1, call 5, the start baseline `verify --baseline --reuse --snapshot` moved to the background); the owner went on with calls 6-12 and checked the output once (call 13), with no kill, rerun or poll; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: no effect, lookup-chain fired once on the owner after call 11; the next four turns (calls 12-15) each still made one lookup, about 63k weighted, before batching resumed at calls 19-20 and 30-32
OPT-071: promote, the one-lookup chain right after the fire (P1 owner, calls 12-15) cost about 63k weighted, over the trigger's 50k; a re-armed nudge after three more such turns would have fired at call 14
OPT-094: harm, guard-long-read refused the owner's whole Read of its saved story-plus-`own-phase` output (call 3, about 6k). The owner, a subagent of the driver session, needed all of it and read it whole with `limit: 200` on the next turn (call 4, 9k result), so the refusal cost one extra turn and saved nothing; the same result as the retro of verify-records-and-move-decl-fixes
OPT-105: no effect, cluster growth mean ratio 1.01 over 2 spans in 1 phase (C1 1.8, C2 0.2) against 3.25; the owner did not hand off or split, and its context peaked at 126k
OPT-109: not exercised, size-before-reading did not fire; the probe matched a `tail` of the baseline output in the same command as an `outline -- --cluster` (call 13)
OPT-113: helped, the owner ran `test-doc-reads --write` (call 43) before `verify -- --changed` (call 44), which passed; the one full `verify` came after C2's doc edit (call 51) and passed first time (157 s)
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
