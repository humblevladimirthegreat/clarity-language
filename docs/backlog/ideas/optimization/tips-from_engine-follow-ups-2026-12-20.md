# Tips from engine-follow-ups-2026-12-20

**Status:** IDEA, 2026-12-21

**Related:** `scripts/hooks/context-threshold.mjs`, story `worker-lookup-chain-nudge.md`

The run had one phase: 51 min, $10.85, 4.3M weighted tokens, and eight leaves started at once. Its critical path was the owner's 20 min plus leaf C4's 32 min.

## Problem

1. **Worker lookup chains (tokens).** Leaf C4 (opus, high effort, 168 calls) worked at 100k to 186k context. At that size it made five chains of three to five turns, each turn holding one small lookup: calls 44-48 (50k), 50-52 (25k), 99-101 (32k), 120-124 (73k) and 133-135 (43k). Leaf C6 made one more, calls 16-20 (19k), five `grep -n` turns on `src/parse/index.ts` and `types.ts`. Together they cost about 242k weighted tokens. Batched into one turn per chain, they would have cost about 80k, so about 160k was avoidable. The `lookup-chain` nudge does not fire for workers (`chainDue` returns null for any subagent other than a phase owner), so neither leaf was nudged. This is the same cause as the queued opportunity `worker-lookup-chains`.

No time cause reached 5 critical-path minutes:
- The leaves' scoped verifies waited 3 to 10 min on the test slots while eight ran at once. C3's `engine-diff -- --diff` also waited about 10 min on its fork's record. All of these leaves ended by about 18:05, well before C4 at 18:26.
- C4's own last scoped verify ran by itself (3.3 min).
- The two importer tests that failed only at the full verify (`expand-rows.test.ts`, `frames-binder.test.ts`) cost the owner about 2 min of fixes. The queued story `verify-changed-owner-gaps` already covers that cause.

## Sketch

1. Fire the `lookup-chain` nudge once per worker transcript, keyed by agent id, in `chainDue` (`scripts/hooks/context-threshold.mjs`). The story `worker-lookup-chain-nudge.md` already holds this fix; this run adds one more measurement to it. Confidence: medium.
   **Tier:** opportunity: worker-lookup-chains, about 160k weighted tokens per run

## Open questions

None.

## Ledger watch

OPT-011: not exercised, no phase-owner Bash call ran to its timeout; the probe matched only `for` loops and shell variables
OPT-051: helped, `diagnose-background` fired 9 times in 8 leaves; after each fire the leaf waited on its verify output with bounded `until` loops (2-3 polls of about 5k each) and read the verdict, with no rerun; 0 `deny-stdin-read` fires
OPT-065: no effect, `lookup-chain` fired in P1 at 17:48 (calls 10-12) and 18:26; the owner still made one-lookup chains at calls 35-37 (36k) and 63-65 (40k)
OPT-071: no effect, the re-armed second fire (18:26, after call 37) was followed by the chain at calls 63-65 (40k)
OPT-085: not exercised, trigger not met: P1 started 8 leaves, which equals `unit-cap` 8, and the memory guard stopped no job
OPT-097: not exercised, trigger not met: all 8 leaves started in one wave, at the cap
OPT-115: not exercised, trigger not met: C3's `engine-diff -- --diff` waited about 10 min off the critical path; C4's ran under 2 min
OPT-120: not exercised, no phase owner ran runner test files; the probe matched only workers' `diagnose-background` fires
OPT-123: not exercised, trigger not met: the owner past 150k context made one 3-turn lookup chain (calls 63-65, 40k), far under 10 turns and 200k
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
