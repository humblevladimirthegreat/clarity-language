# Tips from the run of design-search-oracle

**Status:** IDEA, 2026-12-19.

The run had one phase: $5.83, 2.09M weighted tokens, 33 min, no subagents. The owner landed the whole story in phase 1, although its map had forecast two phases (about 160k), and ended at 226k context. One cause reaches 50k weighted tokens: the map, read from bodies. Nothing reaches 5 critical-path minutes. The `sub` oracle test that ran to the 120 s Bash timeout (call 79) cost about 2.5 min and about 25k. The heavy lock cost 3.0 min of waiting over 5 runs.

## Problem

1. **Mapping by reading bodies, sized only after the nudge (about 100k weighted avoidable).** Phase 1 read code and page bodies at calls 15-28 before it ran its first `outline --cluster` at call 29: `engine-diff.ts` (two slices, calls 21-22), `drill.ts` (calls 16, 26), `program.ts`, `cost.ts`, `drill-sets.ts`, `respell.ts`, and all of `docs/meta/design-search.md` (call 17, 4k, carried 40k). These reads came to about 22k result tokens and carried about 198k weighted. Most of the files were next edited many calls later: `engine-diff.ts` at call 88, after a re-slice at calls 72-75. Reading each body when its cluster started, and slicing `design-search.md` by its outline, would have carried about half of that. The `size-before-reading` nudge (OPT-109) counts eight code reads before it fires. It fired at call 27, after the map's reads were done, so it changed only the timing of an `outline --cluster` that came two calls later anyway.

## Sketch

1. Fire `size-before-reading` earlier: `SIZE_READS` in `scripts/hooks/context-threshold.mjs` from 8 to 5 (37.5%, within the threshold envelope), with its test in `scripts/hooks/context-threshold.test.ts`. At 5, this run's nudge would have come at call 22, before the `program.ts`/`drill.ts` second-slice reads. This is a refinement of OPT-109 and supersedes it. Confidence: medium. One run of OPT-109 is too little to justify the change now, so it waits for a second.
   **Tier:** deferred: a later retro finds `size-before-reading` fired only after the owner's mapping reads were done (its `outline --cluster` within 3 calls of the fire), again costing 50k weighted or more
   **Probe:** `hook size-before-reading`

## Open questions

1. Count reads, or count read tokens? A count of 5 fires early on an owner that takes many small slices. A token sum (for example, 10k result tokens of code read before the first `outline --cluster`) fits the cost better, but it is a new rule, not a threshold move, so it would be `needs-user`. **Recommendation:** move the count first, and look at the token rule only if the count misfires. Confidence: low.

## Ledger watch

OPT-011: not exercised, no call hung on stdin; the probe matched heredoc edit scripts and `pkill -f "oracle.test.ts"` (call 80, denied by deny-pattern-kill), after which the owner killed the slow test by pid (call 81) and needed nothing it stopped
OPT-051: helped, diagnose-background fired once (P1, call 79, the oracle test with `sub` moved to the background at 120 s); the next two calls killed it and dropped `sub`, with no poll or rerun of the same test; 0 deny-stdin-read fires, and none of about 15 heredoc calls ran to a timeout
OPT-065: no effect, lookup-chain fired once (P1, about call 43); one-lookup chains still came after it: calls 60-62 (3 turns, 73k) and 72-75 (4 turns, 105k)
OPT-071: promote, after the lookup-chain fire the owner's chains of three or more one-lookup turns cost about 178k weighted (calls 60-62 and 72-75 at 170k-187k context), past the 50k trigger
OPT-094: helped, guard-long-read nudged once (P1, call 5); the owner had already sized the saved print (`wc -l`, call 3) and read it in one Read with `limit: 180`, with no refusal and no reread
OPT-109: no effect, size-before-reading fired once (P1, call 27), after the eighth body read, with the map's reads done; `outline --cluster` followed at call 29, about 198k weighted carried by the mapping reads before it (see Sketch 1)
OPT-114: helped, four `sed -i` edits (calls 52, 55, 68, 70); the one later Edit of a sed-edited file (`build.test.ts`, call 57) came after a 4-line Read (call 56) and was not refused, and no whole-file Read followed
OPT-116: helped, `conducting own-phase` ran alone (call 2), its saved print was sized with `wc -l` and read once with a `limit` (call 5), with no refused Read, slice or rerun
OPT-118: not exercised, five edits of `*.test.ts` files under `scripts/lib/design-search/`, but no fixture named a backlog file, no cite-backlog or `epic-folders.test.ts` failure, and no rename across files
OPT-120: no effect, the first run of the oracle test carried `--test-timeout=150000` (call 79), longer than the 120 s Bash timeout, so it still sat until the Bash timeout (about 2.5 min) before it was killed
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
