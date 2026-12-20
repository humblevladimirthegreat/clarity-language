# Tips from the run of search-core

**Status:** IDEA, 2026-12-20.

The run took one phase: $4.79, 1.73M weighted tokens, 20 min, effort high. No new cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was three one-lookup chains after the lookup-chain nudge fired at call 20: calls 28-30 (28k), 47-50 (59k) and 51-53 (47k), 134k in all, of which batching would have saved about 75k. That cause is OPT-071's trigger, so it is promoted below rather than written again. Smaller costs, each under the threshold:
- The preflight procedure prints were sent to a saved output or a scratch file and then Read back (calls 3-4, 31-32, 36/38), about 25k in extra turns.
- The first `verify --changed` failed on a type error and on cites to a meta page not written yet (calls 75-77), one extra verify of about 1.5 min.
- `npm test` was rerun after a pass (calls 68, 70), 19k.
- `procedure conducting land-story` was printed through `| head -60` (call 92), which cut off `#a-plan-that-lands` and cost call 93 (25k).

The two long gaps are a `verify --changed` (call 90, 2.2 min) and the landing's full `verify` (call 94, 3.5 min). The landing needs both.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout (2 timeout-wrapped tests and 2 verifies all finished), and the owner's report closed the session in under 1 min
OPT-051: not exercised, no deny-stdin-read or diagnose-background fire; none of the 9 heredoc Bash calls ran to its timeout
OPT-065: no effect, the lookup-chain nudge fired once at call 20 (context 70k); calls 21-27 then batched their greps, but three later one-lookup chains cost 134k weighted (calls 28-30, 47-50, 51-53)
OPT-071: promote, after its lookup-chain fire at call 20 the P1 owner's one-lookup chains of three or more turns cost 134k weighted (calls 28-30 28k, 47-50 59k, 51-53 47k), past the trigger's 50k
OPT-122: helped, the nudge skipped the opening (launch prompt, procedure, saved-output reads at calls 1-4) and fired at the first real chain, calls 18-20
OPT-123: not exercised, past 150k context the owner made at most 4 one-search lookup turns in a row (calls 84-87, about 84k), far below the trigger's 10 turns and 200k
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
