# Tips from parent-lock-wait-count

**Status:** IDEA, 2026-12-20, the retro of `parent-lock-wait-count.md` (1 phase, $2.00, 0.7M weighted, 9 min).

No finding reaches the threshold. The largest avoidable cost was the stale `token-report-retro` git recording: the owner diagnosed the failed full verify in calls 68-71 (about 47k weighted) before running `record-git` at call 72. Only one full verify ran (4 min, no lock wait), and the land step needed it anyway, so it cost no extra time. The 9k own-phase procedure output read at call 4 (55k carry) was required reading.

## Ledger watch

OPT-011: not exercised, the one `$f` command (call 71) guarded its empty variable and hit no timeout; no leftover background task
OPT-065: helped, after the lookup-chain fire the owner's lookups mostly came in parallel calls (14-16, 27-28); its only later one-lookup chain (68-70) cost about 35k weighted
OPT-071: not exercised, the trigger was not met: the owner's one-lookup chains after the fire cost about 35k, under 50k
OPT-118: helped, 10 edits to three `*.test.ts` files, no failure from cite-backlog or `epic-folders.test.ts` in the full verify, and no `sed -i` rename
OPT-122: helped, the fire led to batched lookups afterwards; the one later chain (68-70) cost about 35k weighted
OPT-123: not exercised, the owner's context peaked at 112k, below 150k
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
