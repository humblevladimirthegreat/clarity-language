# Tips from forms-job-role-letters-rows

**Status:** IDEA, 2026-12-22.
**Related:** `scripts/engine-diff.ts`, `scripts/lib/engine-diff-record.ts`, `scripts/hooks/context-threshold.mjs`, the optimization ledger (OPT-065, OPT-071, OPT-115, OPT-123).

One phase, 107 min, 8.5M weighted, $22.14. The phase owner plus three workers: C1 and C3 ran side by side, then C2 alone (37 min, the slowest subagent on the 79-min critical path).

## Problem

1. **Lookup chains went on after both nudges (tokens, about 360k avoidable).** The `lookup-chain` hook fired twice each for the owner (15:27, 15:29), C3 and C2. Even so, the one-lookup chains of three or more turns that came after those fires cost: owner 207k (calls 33-35, 38-40, 42-45, 106-109), C3 164k (48-51, 52-56, 98-100, 123-125) and C2 228k (27-29, 32-34, 44-46, 107-109, 113-115, 141-144). That is about 600k in all, and one batched turn per chain would have cost about 40% of it. The hook stops after two fires (`CHAIN_FIRES = 2`), and neither fire changed how the agents searched.
2. **engine-diff hashes long values, so C2 rebuilt both sides by hand to check the rename map (tokens, about 345k; about 3 critical-path minutes).** C2's map check had to show that every engine difference is the rename. The log shows long values as `#<hash>`, so C2 made 13 calls (142-154, about 300k) to do it another way. It read `engine-diff --help`, grepped the hashing code, outlined the script, extracted the fork with `git archive 89282fac` and wrote `tmp/scratch/c2-whole.ts` to recompute whole read/solve values on both trees. It then wrote `c2-engine-map-check.mjs`. The owner ran the same check again in calls 92 and 95 (about 45k). A whole-value mode would have needed one call and about 25k. The phase report's *Inefficient* line names this.
3. **A leaf's engine-diff base compute outlived the prompt cache (tokens, about 220k; about 3 critical-path minutes).** C2's `engine-diff -- --diff` (call 140) computed the record of its fork, 89282fac (`computed now`). The fork was cut after C1 and C3 merged, and the foreground call took 5.2 min. C1's diff, which computed 29ab1db2, took 2.9 min. The next call (141) cost 241k at 192k context, which is a full cache rewrite. With the record ready it would have cost about 22k. The owner was idle at the time: it had just merged C1 and C3 and could have computed the record for C2's fork then. This is OPT-115's cause, but the cost came in tokens, not in the 5 minutes its trigger asks for.

## Sketch

1. **Lookup chains after the nudges.** The two advisory fires do not change behaviour, and a third fire would likely do no better. The ledger should carry this cost until a fix other than a nudge is designed. Two candidates are a helper that runs several greps and slices in one call, and a deny on the fourth one-lookup turn in a row. A deny needs the user's word.
   **Tier:** `opportunity: lookup-chain-after-nudges, about 360k weighted tokens per run`
2. **`engine-diff --diff --whole`.** With this flag, the diff keeps the values whole (`withWholeValues` in `scripts/lib/engine-diff-record.ts` already does this for `--forms`) for the sentences that differ. It would recompute the base side of only those sentences, in the base snapshot it already builds, so `tmp/logs/engine-diff.txt` holds both values whole. A rename's map check could then be one script over the log. Confidence: medium. It changes how the base is computed in `scripts/engine-diff.ts` and likely runs past 80 lines.
   **Tier:** `needs-user: a new base-compute path in engine-diff, past the unattended size`
   **Probe:** `worker: bash /git archive [0-9a-f]{7,} (src|scripts|data)/` or `phase-owner: bash /git archive [0-9a-f]{7,} (src|scripts|data)/`
3. **Refine OPT-115's trigger to count the cache rewrite.** OPT-115's fix is unchanged: when the owner forks a leaf, or merges before forking the next, it computes the fork's record in the background. Its trigger gains a token clause: a leaf whose `engine-diff -- --diff` computed its fork's base record and either held up its phase 5 or more critical-path minutes or was followed by a call that cost 150k weighted or more in a cache rewrite. **Cause:** refines OPT-115. Confidence: medium.
   **Tier:** `deferred: a later retro finds a leaf whose engine-diff -- --diff computed its fork's base record and either held up its phase 5 critical-path minutes or more, or was followed by a cache rewrite of 150k weighted or more`
   **Probe:** `worker: bash /engine-diff -- --diff/`

## Open questions

1. Should sketch 2 apply a rename map in engine-diff itself (`--map FILE`, so the base values are respelled before the compare) rather than print whole values? A map would make the check a zero-diff gate, but it ties engine-diff to the map's format. **Recommendation:** `--whole`, since its output serves any later rename story, and the map check stays a script the story writes. Confidence: medium.

## Ledger watch

OPT-011: helped, the owner guarded an empty file variable in two calls (96, 103) and no Bash call ran to its timeout; the pack gives no time from the owner's report to its process exit
OPT-024: helped, C1 (`data/design-search-backtest.json`) and C2 (`data/job-frequency.csv`) ran `verify --changed`, which runs the tests that read those files; the one full-verify failure (`lexicon-published-lint.test.ts`) came from code in `gloss-inverse.ts`, not from a data edit
OPT-025: not exercised, no worker hunted a `no verdict` sentence: C1's four verify-log greps (calls 67-70, about 57k) sorted changed-row lines, and C2's (106-109) looked for failing test bodies
OPT-046: not exercised, the baseline reached every job; the workers searched `verify-last.log` for failing tests and kinds of row change, not for whether keys were theirs
OPT-051: helped, 4 diagnose-background fires (C1 1, C2 2, C3 1), each followed by one wait on the task's output and no rerun; no deny-stdin-read fires, and none of the 44 heredoc calls ran to its timeout
OPT-065: no effect, 2 fires for the owner (15:27, 15:29), and its later one-lookup chains (calls 33-35, 38-40, 42-45, 106-109) still cost 207k
OPT-071: no effect, the re-armed second fire for the owner (15:29) was followed by 4 chains (207k); C3 and C2 made 10 chains (392k) after their second fires
OPT-085: not exercised, the owner ran at most two leaves at once (C1, C3), then C2 alone
OPT-115: no effect, C2's diff computed base 89282fac (call 140, 5.2 min, about 3 of them the compute), under the 5-min trigger, but the wait cost a cache rewrite (call 141, 241k at 192k context); sketch 3 refines the trigger
OPT-120: not exercised, no runner test file ran; all four of the owner's named test runs carried `--test-timeout`
OPT-123: promote, past 198k context the owner made 12 one-search lookup turns in a row (calls 105-116, about 275k weighted) chasing the full-verify failure in `glossCollisions`
OPT-128: helped, C1 pasted the one `confirm (156):` line for its 156 stale sections (commit 26486561a), with no `--render` loop
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
