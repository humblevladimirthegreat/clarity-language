# Tips from the run of forms-fragment-check

**Status:** IDEA, 2026-12-20

The run (1 phase in 2 launches around the user's decision, no subagents, 1.7M weighted, 28 min) had no finding over the thresholds. Its effort, `high`, fitted: a settled build with its tests, and the one call it could not make (the trial premise) went to the user. What follows is the watch.

Below the thresholds, for a later retro: launch 1 probed the shape of `src/forms/drill-baseline.json` with four `node -e` calls one per turn (calls 29-32, about 50k weighted). A `lint meta docs` failure on `SET.JOB` in `grammar-docs.md` cost launch 2 one more scoped verify (calls 37-40, about 36k).

## Ledger watch

OPT-011: not exercised, 2 commands with a file variable (launch 1 call 72 and one `sed`), neither ran to its timeout; both launches exited on their final report
OPT-051: not exercised, no deny-stdin-read or diagnose-background fire; the 2 fed heredocs (launch 1 calls 71, 73) ran with no timeout
OPT-065: no effect, fired once in each launch (launch 1 at call 7, launch 2 at call 24); after it launch 1 still made a 3-turn one-lookup chain of 34k (calls 38-40); launch 2's later lookups came in parallel calls
OPT-071: no effect, launch 1's one-lookup chain after its fire cost 34k (calls 38-40), under the 50k trigger; launch 2 had none
OPT-117: helped, launch 2's first procedure call named `conducting own-phase resume apply-user-decision` and it never pulled `conducting#open-decisions` later; it had a decision to apply
OPT-122: helped, both fires came after the opening (launch 1 call 7, past the procedure and saved-output reads at calls 2-4; launch 2 call 24), not at call 3; the chain after launch 1's fire cost 34k
OPT-123: not exercised, launch 1 passed 150k context only at call 87 and made no lookup turns after it; launch 2 peaked at 93k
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
