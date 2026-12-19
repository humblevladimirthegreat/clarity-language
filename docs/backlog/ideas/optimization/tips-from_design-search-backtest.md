# Tips from the run of design-search-backtest

**Status:** IDEA, 2026-12-19.

The run used one phase in one session, with no subagents: $3.53, 1.18M weighted tokens, 15 min. No cause reaches 50k weighted tokens or 5 critical-path minutes apart from the lookup chain that OPT-071's promote covers. The largest other costs were the task's own: the *Rejected alternatives* section of `design-decisions.md` read in two slices (calls 14-15, about 88k carry), which tagging 41 entries needed; the end-of-story full `verify` (call 68, 3.1 min, required for a code change); and a no-match Edit (call 51, 34k). Cluster growth was 11.3 against `CLUSTER_FACTOR` 3.25 over 2 spans: C1's ratio of 21.5 is the docs it read to tag entries, which `outline --cluster` does not count. Effort high fitted.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched heredoc scratch scripts and a `for p in` loop that set their variables in the same command
OPT-051: not exercised, 0 deny-stdin-read and 0 diagnose-background fires; the four heredoc calls (27, 29, 34, 35) each returned at once
OPT-065: no effect, lookup-chain fired once (after call 25); the later one-lookup turns (26, 28, 30, 31, 32) still came one a turn, calls 30-32 independent greps and a `sed -n`, about 84k
OPT-071: promote, after the lookup-chain fire the owner's one-lookup chain of calls 30-32 (three turns, independent lookups) cost about 84k weighted, over the 50k trigger
OPT-094: helped, guard-long-read fired once on the own-phase print (call 4); the owner read it in one Read with a `limit` after a `wc -l`, no slices and no reread
OPT-109: not exercised, size-before-reading never fired; the owner ran `outline --cluster` at call 18 before reading any code body (calls 37-38)
OPT-114: helped, the `sed -i` on `backtest.ts` (call 42) drew nudge-read-before-edit; the owner read 6 lines of it (call 43) and its next Edit landed, with no refusal and no whole-file read
OPT-116: helped, `conducting own-phase` ran alone (call 2) and its saved print was read in one Read with a `limit` (call 4), no refused Read, slice or rerun
OPT-118: helped, the owner wrote `backtest.test.ts` and edited `design-search.test.ts` with no fixture naming a real epic or story; neither `verify --changed` (calls 58, 66) failed on cite-backlog or `epic-folders.test.ts`, and no `sed -i` touched `scripts/lib/*.json`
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
