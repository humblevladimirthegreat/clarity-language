# Tips from the run of runner-now-row

**Status:** IDEA, 2026-12-19

No finding: one phase, no subagents, 744k weighted tokens and 12 minutes. The one rework (worker.md restating phase-owner.md's new rule word for word, then a reword, a `lint:meta-docs` rerun and an end-of-phase verify, calls 48-51) cost about 45k weighted tokens and under 2 minutes, which is below the bar. The 3.7-minute gap is the phase's full verify itself (0.8 min of it waiting on the heavy lock).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and no background task was left; the report (call 52) and the hand-back (call 53) came one after the other
OPT-051: not exercised, 6 heredoc calls in the phase owner, none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, one `lookup-chain` fire at 00:03:51 (about call 46, after a 4-call chain of about 60k weighted, calls 38-46); no lookups came after it to batch, so no drop to see
OPT-071: not exercised, trigger not met: 0 one-lookup chains after the phase owner's one `lookup-chain` fire
OPT-118: not exercised, the phase owner edited `scripts/lib/live-activity.test.ts` twice with no fixture naming a real story, no rename, and its scoped verify (call 36) passed
OPT-122: helped, the one `lookup-chain` fire came at about call 46, on a chain late in the phase, not at the opening (calls 1-5 were procedure and saved-output reads)
OPT-123: not exercised, the phase owner peaked at 126k context, never past 150k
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
