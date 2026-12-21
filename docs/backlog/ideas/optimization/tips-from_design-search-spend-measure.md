# Tips from the run of design-search-spend-measure

**Status:** IDEA, 2026-12-21.

The run used one phase in two sessions, $3.69, 1.2M weighted tokens and 18 min of owner time (13 and 5). The first session parked on a Spending decision, and the 968 min between sessions was the wait for the user. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest costs were each owner's opening procedure output, saved and read back (call 4: 56k and 43k carry), which is the procedure it needed, and the final `verify` before the parked handoff (call 81, about 2.8 min), which the handoff needed. Cluster growth was a mean 3.15 against `CLUSTER_FACTOR` 3.25 over 4 spans in one phase. Effort medium fitted: no phase redone, every verify passed first time, and the one decision was the user's by design.

## Ledger watch

OPT-051: not exercised, no heredoc call and no deny-stdin-read or diagnose-background fire; the probe matched a `tail | node -e` pipe in the resumed session (call 17) that ran at once
OPT-065: helped, lookup-chain fired once per owner (first session near calls 55-57, resumed session near calls 9-12); the first session's later lookups came batched with edits (one 2-turn chain, calls 69-70, 29k), the resumed session's one later 3-turn chain (calls 17-19) cost 36k
OPT-071: no effect, one-lookup chains after the fire cost 29k (first session) and 36k (resumed), under the 50k trigger
OPT-108: not exercised, no leaves and no engine code; the probe matched the word fixture in the phase report's notes
OPT-117: helped, the resumed owner's first procedure call named `apply-user-decision` (call 2) and it never pulled `conducting#open-decisions` later
OPT-118: helped, 7 edits to `scripts/lib/design-search/spending.test.ts` with no real epic or story named in a fixture, no rename, and both scoped `verify -- --changed` runs (calls 48, 67) passed
OPT-122: helped, both lookup-chain fires came after the opening (first session past call 50, resumed session past call 8), not at call 3
OPT-123: not exercised, neither owner passed 150k context (137k and 79k at most)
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
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
