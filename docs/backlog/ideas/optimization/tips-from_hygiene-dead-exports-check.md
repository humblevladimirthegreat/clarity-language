# Tips from the run of hygiene-dead-exports-check

**Status:** IDEA, 2026-12-16. No finding: one phase owner, no subagents, 1.0M weighted tokens, 9 min, no gap over 2 min and no flagged call. This file holds only the ledger watch.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner ended at its hand-back (call 62); the probe matched only `$p` in a sed range and an awk field
OPT-051: helped, diagnose-background fired once (P1, the start baseline `verify` at call 4); the owner went on with calls 5-16 and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the 5 heredoc calls (32, 43, 44, 61 and the scratch script) ran to a timeout
OPT-059: not exercised, the owner ran `lint:meta-docs` before its scoped verify (call 56), not after a failed meta-docs key; the verify passed
OPT-065: helped, lookup-chain fired once on the P1 owner; its later lookups came as several commands per call (28-31, 33, 41 each two to five greps or seds), and no one-lookup chain of three turns followed (the longest, 49-51, was two turns, ~38k)
OPT-071: no effect, trigger not met: no one-lookup chain of three or more turns after the fire, under the 50k trigger
OPT-092: not exercised, the one `verify -- --changed` (call 56) ran with uncommitted edits, before the C1 commit at call 57
OPT-101: no effect, the P1 owner still ran `ls docs/plans/active/` and `git log --diff-filter=A -- 'docs/plans/active/*.md'` with `handoff-check --help` (call 14, ~11k) before writing its preflight handoff; it ran `handoff-check` on the draft (call 17, passed), so no harm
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
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
