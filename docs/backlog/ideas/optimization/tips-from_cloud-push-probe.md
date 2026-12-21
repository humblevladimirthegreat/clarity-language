# Tips from cloud-push-probe

**Status:** IDEA, 2026-12-21. The retro of `cloud-push-probe.md`, one phase, $0.76, 17 calls, about 0.2M weighted tokens, no subagents, longest gap 3.0 minutes (the owner writing its report). No cause reaches 50k weighted tokens or 5 critical-path minutes, so this file holds only the watch lines. The pack failed, and so did `optimization-ledger -- --triage` (no backlog store in this cloud clone), so every open entry was judged from `--open`.

## Ledger watch

OPT-024: not exercised, no edit under `data/`
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, the `lookup-chain` nudge fired once (14:24:58, after call 8); the owner's later lookups (calls 12, 14, 15) still came one per turn, about 20k weighted, the chain too small to save much
OPT-068: not exercised, no worker
OPT-071: not exercised, trigger not met: the chains after the fire cost about 20k, under 50k
OPT-088: not exercised, no worker
OPT-094: not exercised, no subagent; `guard-long-read` did not fire
OPT-095: not exercised, no session build; peak context 59k
OPT-110: not exercised, no store version raised
OPT-115: not exercised, no leaf, no `engine-diff`
OPT-117: not exercised, no resume after user decisions
OPT-118: not exercised, no `*.test.ts` edited
OPT-119: not exercised, `run-queue-settings.ts` not edited
OPT-120: not exercised, no runner test files run
OPT-121: not exercised, no session build
OPT-122: helped, the `lookup-chain` nudge fired after the opening (around call 9, not at call 3 on the opening's calls 1 to 3)
OPT-123: not exercised, context never passed 150k
OPT-124: not exercised, no forms drill
OPT-125: not exercised, no test file deleted
OPT-126: not exercised, phase 1 read no implementation file whole; it wrote a one-cluster map
OPT-127: not exercised, a docs-only cluster with no `npm test` file to scope
