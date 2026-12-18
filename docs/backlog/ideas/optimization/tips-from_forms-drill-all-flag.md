# Tips from the run of forms-drill-all-flag

**Status:** IDEA, 2026-12-18. Retro of `forms-drill-all-flag.md`: one phase, one phase owner (`a076d8ae`, effort medium) with no subagents, 25 API calls, 314k weighted tokens, $0.99, 14 min. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the watch lines.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the six heredoc commands of P1 (calls 12, 15, 16, 19, 20 and the handoff) each returned at once, none near its timeout
OPT-065: helped, P1's one `lookup-chain` fire (22:23:07, near calls 11 to 13) was followed by chained commands for its lookups (call 23: typecheck, the drill and two `cmp`s; call 25: two `--write`s and `git status`), with no later one-lookup chain of three turns
OPT-071: not exercised, P1 had no one-lookup chain of three or more turns after its fire, well under the 50k trigger
OPT-109: not exercised, 0 `size-before-reading` fires; P1 ran `outline --cluster` in call 5, before its first code read (calls 8 to 10)
OPT-113: no effect, P1 ran the `--write`s first (call 25) as asked, but then `verify -- --changed` (call 26, about 2 min) with only C1's commit (call 27) before the full `verify` (call 28, 179 s), the one scoped run the change says to skip
OPT-011: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
