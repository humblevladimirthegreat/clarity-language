# Tips from the run of runner-ui-read-only

**Status:** IDEA, 2026-12-19.

The run used one phase, $16.34, 5.65M weighted tokens and 62 min (critical path 53 min: owner 27 min plus the C2 leaf's 27 min). The heavy lock cost 0.5 min. The two findings below are a worker's one-lookup-per-turn hunt and a gap fix run alone after the other leaves returned. The owner's own preflight chains are judged under OPT-071 below.

## Problem

1. **The C2 leaf made one small lookup per turn before its first edit** (phase 1, worker a8c038dd "C2 read-only server leaf", calls 8-60). It made 53 turns of single greps, `sed -n` slices and outlines, with its context going from 41k to 136k before the Write at call 61. They cost 813k weighted tokens, which is 34% of the leaf's 2.37M. Three of the runs were flagged as chains (calls 12-14, 34-37 and 82-84, 120k). The longest unflagged run was the eslint and importer hunt at calls 41-48: eight turns of one grep each, about 100k. Most of these lookups did not depend on each other: store helpers, tmp paths, lock readers, test-process markers. In about 20 batched turns the hunt would have cost about 400k. **About 400k weighted tokens avoidable.** C2 was the phase's slowest subagent, so this was also on the critical path: about 5 minutes, at the leaf's rate of about 13 s a call. This is the open opportunity `worker-lookup-chains`. The `lookup-chain` nudge never fires in a worker transcript (`chainDue` in `scripts/hooks/context-threshold.mjs`).

2. **A gap fix ran alone after the other leaves returned** (phase 1, owner abe135a7 calls 89-92, worker a4708192 "C3b hook npm-flag gap fix"). The C3 leaf found that `scriptWordIndex` in `scripts/hooks/deny-run-queue.mjs` does not skip a package-manager flag that takes a value, so `npm --prefix . run runner-ui` passes the hook. C3 left the gap because `deny-release.mjs` imports the function, and reported it at about 22:42. The owner is a subagent of the driver session and starts its leaves in the foreground in one message (calls 79-81), so it saw C3's report only when C2 returned at about 22:59. It then started C3b by itself and waited 8.5 minutes for it. C3b re-read the two hook files C3 had read (13k, carry 41k), and its turns cost 312k. **About 10 critical-path minutes avoidable, and about 60k weighted tokens of re-reads.** Had C3 closed the gap itself, the fix would have run beside C2 and cost nothing on the critical path. Its files were C3's own hook, plus `deny-release.mjs` and the two importers' tests that C3b changed.

## Sketch

1. **Fire the `lookup-chain` nudge once per worker transcript.** The fix is in `chainDue` in `scripts/hooks/context-threshold.mjs`, keyed by agent id, as the opportunity already names. It is held by the user's call on the `regressed` OPT-065.
   **Tier:** opportunity: worker-lookup-chains, about 400k weighted tokens and 5 critical-path minutes per run with a large worker leaf

2. **A leaf closes a gap it finds in a function of a file it edits.** Add one sentence to `.claude/agents/worker.md`. The sentence: a leaf that finds a gap in a function of a file it edits, whose fix stays within that file, its direct importers and their tests, fixes it and names the gap in its handback, instead of leaving it for a later leaf. The reason to give: an owner that runs its leaves in the foreground can start the fix only after the slowest leaf returns. Confidence: low. It is one run, and a leaf fixing gaps nobody asked for can widen a story past its Definition of Done. This is the same blocking that `tips-from_doc-tools-and-hook-fixes.md` sketches (`needs-user`) for an owner's own clusters.
   **Tier:** deferred: a later retro finds an owner that started a fix leaf by itself, after its foreground leaves returned, for a gap one of them reported, costing 5 or more critical-path minutes
   **Probe:** `report /gap the C\d+ leaf found|leaf, C\d+b,/i`

## Open questions

- **Where does the gap rule go: in the leaf, or in the owner's brief?** The options: (a) the worker sentence above, or (b) a line in `.claude/agents/phase-owner.md` (*Hand off leaves*) telling an owner whose leaf edits a guard hook to let that leaf close the gaps it finds in the hook's helpers. **Recommendation:** (a), low confidence. The leaf is the one that finds the gap, and an owner could not have named this gap in advance.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `for i in C2 C3 C4` loops and `W=` variables set in the same command
OPT-051: helped, diagnose-background fired once (C3 leaf, its `verify --changed` at call 25 moved to the background); the leaf waited on its line at call 26 and handed back at 27 without rerunning or killing it; 0 deny-stdin-read fires, and no heredoc call ran to a timeout (16 or more matched across C3, C4 and the owner)
OPT-065: no effect, lookup-chain fired once on the owner at 22:19 (about call 10); one-lookup chains still came after it, at calls 18-22 (91k) and 23-26 (41k)
OPT-068: helped, the C3 leaf's `until grep -qE "verify[^:]*: (PASS|FAIL)"` loop (call 26) ended within 2 min, against its 170 s cap, and the leaf read the PASS line
OPT-071: promote, the owner's one-lookup chains after its lookup-chain fire cost 132k (calls 18-22 at 91k, 23-26 at 41k), past the 50k trigger
OPT-085: not exercised, the owner started three workers in one message after `unit-cap` (call 34) allowed them; no nudge fired and the memory guard stopped nothing
OPT-097: not exercised, all three test-running leaves (C2, C3, C4) started in one wave, so none waited for a later one
OPT-111: not exercised, C2 and C4 edited four runner UI test files and no test replaced a global or broke another in its shard
OPT-118: helped, 8 or more `*.test.ts` files were edited across four leaves, with no cite-backlog or `epic-folders.test.ts` failure in any scoped verify and no `sed -i` rename
OPT-120: helped, the owner's runner test runs carried `--test-timeout` (calls 57 and 64) or a Bash `timeout` (call 73), and none sat until its Bash timeout
OPT-122: no effect, lookup-chain fired after the opening (about call 10, not call 3), but the chains after it still cost 132k
OPT-123: not exercised, the owner went past 150k at about call 53 and made no run of 10 one-search turns after it (its longest was 2 or 3)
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
