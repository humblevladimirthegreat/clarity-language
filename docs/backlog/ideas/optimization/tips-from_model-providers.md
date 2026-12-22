# Tips from the run of model-providers

**Status:** IDEA, 2026-12-21

The run took one phase: $8.76, 3.0M weighted tokens, 33 minutes, a 33-minute critical path (the owner's 23 minutes plus C3's 9). Nothing waited on the heavy lock. The 10-minute gap came while C2, C3 and C4 ran. The 3.8-minute gap was the phase's one full verify before landing, which the procedure requires. No cause reaches the threshold. The preflight's 91k context growth came mostly from procedure sections and the two client files the owner moved. The shared reads carried 81k, of which 30k came from files the owner had read first, each file 1-3k. The leaves' 220-267 s scoped verifies ran side by side. Of the eight one-call lookup turns at calls 20-27 (about 200k weighted), some depended on the one before. They count against OPT-065 below, not as a finding of their own. Effort `high` fitted the work: the epic settled the design, and the owner chose only how to build it.

## Ledger watch

- OPT-011: not exercised, no owner Bash call ran to its timeout, and the owner handed back right after writing its report (calls 97-98)
- OPT-025: not exercised, C2 read the verify log in one call (call 38), under the trigger's 3
- OPT-051: helped, diagnose-background fired 3 times (C2, C3, C4) on the scoped verify moved to the background; each worker waited on its output with one bounded poll and read the verdict, with no rerun; no deny-stdin-read fire
- OPT-065: no effect, after the first lookup-chain fire (04:05) the owner batched two turns (calls 13-15, 17-19) and then made 8 one-call lookup turns (calls 20-27, about 200k weighted), several of them independent
- OPT-071: helped, after the re-armed fire (04:09) the owner made no chain of 3 or more lookup turns (calls 30-98, with lookups between edits)
- OPT-085: not exercised, the owner started 3 workers in one message (calls 74-76) within the leaf cap; the memory guard stopped nothing
- OPT-093: not exercised, the owner grepped `full-runs.jsonl` for model ids (call 22) and did not run token-report or the triage
- OPT-097: not exercised, all 3 test-running leaves started in the first wave
- OPT-118: helped, the edit-time warning fired on the owner's and C4's `*.test.ts` edits; no fixture named a real epic or story, no cite-backlog or `epic-folders.test.ts` failure, and the JSON went through `test-doc-reads --write`, not `sed -i`
- OPT-120: not exercised, no owner ran runner test files; the diagnose-background fires were on workers' verifies
- OPT-123: not exercised, past 150k context the owner's longest run of lookup turns was 2 (calls 80-81, 83-84)
- OPT-024: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-115: not exercised, probe matched nothing
- OPT-117: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-126: not exercised, probe matched nothing
- OPT-127: not exercised, probe matched nothing
- OPT-128: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
