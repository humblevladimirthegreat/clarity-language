# Tips from the run of speech-act-verb-rows

**Status:** IDEA, 2026-12-17

**Related:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md#hand-off`, `docs/meta/optimization-ledger.md`

## Problem

1. **Phase owners mapped their cluster through dozens of one-question reads before the first edit.** About 550k weighted tokens could have been saved. No time cost, since each phase ran alone.
   - P3 (`a4e215cd`) made 39 exploration calls (calls 6 to 44) before its first edit at call 45. Most were `sed -n` slices of the parser (`sentence-build.ts`, `mark-context.ts`, `enforce.ts`, `classify.ts`, `vp-rules.ts`, `unit-rules.ts`, `tokens.ts`), the row types in `src/grammar/types.ts` and `scripts/grammar-exceptions.ts`. Context grew from 47k to 181k, and these calls cost about 860k weighted. The owner then carried that context through 58 more calls, up to 277k. C3's cluster-growth ratio was 3.7 (66k read, 242k growth).
   - P2 (`a2d62827`) made about 23 exploration calls (calls 6 to 30) before its first edit at call 31, costing about 440k weighted. Context reached 125k. This included `translate.ts` 576-866 (call 11, 37k carry). C2's ratio was 2.2, and the report says *sized 6k, took about 100k*.
   - Part of the P3 cost was reading again what P1 had already read. P1's preflight read the same parser slices (P1 calls 15 to 20, about 70k carry). The handoff's `Clusters left` named C3's files with no line ranges, and it left out 9 files the design needed (P3 report, *Incidents*). P3 therefore read `sentence-build.ts` 60-130 and 285-380, `classify.ts` 205-242, `enforce.ts` 225-330 and `vp-rules.ts` 1-215 again (calls 7 to 11).
   - **What it should have cost:** one `Explore` subagent asked for file:line ranges, plus ranged reads of only the bodies being edited. That is roughly 60k to 80k of owner context before the first edit, against 125k (P2) and 181k (P3).

## Sketch

1. **`.claude/agents/phase-owner.md`, *You do the work*.** Add one sentence after the `Explore` clause: *To map a cluster across files your handoff does not list with line ranges, send one `Explore` subagent the question (each place that X touches, as `path:LINE-LINE` with one line on its role) and read only the ranges you will edit. Twenty or more one-lookup reads before the first edit is the failure this rule prevents.* (medium)
   **Tier:** unattended
   **Probe:** `phase-owner: report /(mapping|map).{0,80}(small reads|context)/i`

2. **`docs/meta/procedures/conducting.md`, the `Clusters left` row of the handoff table (line 375).** Ask for each file's line ranges (`path:LINE-LINE`) in every handoff whose phase read those files to map, not only in a parked preflight's. This would have saved P3's rereads of P1's parser slices, about 60k. It widens OPT-103, which has not been exercised yet. (medium)
   **Tier:** deferred: a later retro judges OPT-103 `helped`, or finds a later phase rereading slices an earlier phase read to map, at 50k weighted or more
   **Probe:** `phase-owner: report /(read again|reread|again in C\d)/i`

## Open questions

1. Should the mapping rule be enforced by the context hook instead of an agent-file sentence? The hook could count exploration calls before an owner's first edit and nudge once at about 20. **Recommendation:** start with the sentence (sketch 1). Add a nudge only if a later retro finds the same cause after the sentence lands. A count-based nudge overlaps `lookup-chain` (OPT-065, regressed). (medium)
2. Should `CLUSTER_FACTOR` (2.5) move up to the measured mean of 2.64? **Recommendation:** no. The mean is high because of P3's mapping (3.7) and P4's small style cluster (3.8), not because clusters are sized wrong. Look at it again after sketch 1 lands. (medium)

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in any of the 4 phase owners, and each owner's session ended right after its report
OPT-025: not exercised, the style-editor grepped `verify-last.log` once (call 11), for a stamp line, not a no-verdict sentence
OPT-051: no effect, 5 diagnose-background fires, one per owner (P1 2) on the baseline verify started in the background, with no heredoc call run to its timeout and no deny-stdin-read fire
OPT-065: no effect, 4 lookup-chain fires (one per owner); P1's fire came at about call 8, and P1 still ran three one-lookup chains of three turns after it (calls 21-23, 50-52, 53-55, 128k); P2 to P4 had no flagged chain
OPT-071: promote, P1's one-lookup chains after its lookup-chain fire cost 128k weighted (calls 21-23 54k, 50-52 35k, 53-55 39k), against the 50k trigger
OPT-092: not exercised, all 12 `verify --changed` runs were on a dirty tree, and P4 used `verify --since origin/main` after committing
OPT-094: harm, guard-long-read denied P1's whole Read of the saved output of its own call 2 (story plus `conducting own-phase`, which the owner needed whole), and call 4 read the whole file anyway with `limit` 243, one extra turn (about 6k)
OPT-102: helped, P2 wrote one probe file (call 15) and ran `reading.mjs probe` (call 38) with no `--help` first; P4 did the same (call 29)
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
