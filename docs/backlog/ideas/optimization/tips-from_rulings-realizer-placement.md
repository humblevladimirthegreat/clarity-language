# Tips from the run of rulings-realizer-placement.md

**Status:** IDEA, 2026-12-18, from the retro of `rulings-realizer-placement.md` (one phase, one phase owner `ab8d49c9`, effort `xhigh`, no subagents: 2.36M weighted tokens, 32 min, $6.63). The one cause over 50k weighted tokens is the owner's one-lookup chains after its `lookup-chain` fire (calls 30-34 132k, 37-41 88k, 44-47 90k, 310k flagged, about 190k of it avoidable had each chain gone in one or two turns). OPT-071's cause, so it is under *Ledger watch* and not a new finding. No time finding: the critical path was the owner alone, it waited 0.5 min on the heavy lock over 3 runs, and its three gaps over 2 minutes are its own foreground checks (call 73 the two `round-trip` checks, call 76 `verify --changed`, call 92 the full `verify` that `land-story` requires), not idle time. Effort `xhigh` fitted: the phase ruled rows and wrote `src/grammar/` comments against the grammar pages. The two *Procedure misses* (`conducting#a-plan-that-lands` and `#same-fix-again`, read at call 94) cost one turn, about 31k.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `f=$(ls docs/grammar/*/….md)` variables set in the same command and heredoc edit scripts
OPT-051: helped, `diagnose-background` fired once (15:29:57, the start baseline `verify` at call 5) and the owner went on with its work, with no kill, rerun or poll; `deny-stdin-read` fired once (15:55:48) on `sed -n 286,289p $f` beside a heredoc edit, and the owner reran it with the path quoted (call 88, one turn, about 30k); none of about 9 heredoc calls ran to a timeout
OPT-065: no effect, `lookup-chain` fired for P1's owner at 15:30:58 (about call 8), and it ran one-lookup chains after it: calls 30-34 (132k), 37-41 (88k), 44-47 (90k)
OPT-071: promote, after its `lookup-chain` fire P1's owner ran one-lookup chains of 310k weighted (calls 30-34 132k, 37-41 88k, 44-47 90k, at 115k-170k context), past the 50k trigger
OPT-101: not exercised, no preflight parked; P1's preflight handoff was committed and the phase went on, though it still ran `git log --diff-filter=D` on `docs/plans/active/` and `handoff-check --help` (call 47, 26k) and checked its draft with `handoff-check` (call 49)
OPT-105: no effect, mean ratio 1.62 over 2 spans in 1 phase (C1 2.4, C2 0.9), well under 3.25; the owner passed the threshold at 15:40 and finished C1 and C2 without a hand-off or split
OPT-109: not exercised, `size-before-reading` did not fire; the owner ran `outline --cluster` at calls 26 and 46, after about 6k of code reads (calls 16, 19, 21)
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
