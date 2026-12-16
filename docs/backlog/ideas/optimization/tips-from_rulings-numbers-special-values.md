# Tips from the run of rulings-numbers-special-values

**Status:** IDEA, 2026-12-16.

**Related:** [conducting.md#consolidate](../../../meta/procedures/conducting.md#consolidate), [conducting.md#resuming](../../../meta/procedures/conducting.md#resuming), [design-decisions.md](../../../meta/design-decisions.md).

The run had two phases. Phase 1 ran twice: a preflight that parked on the user's decision 1 (a957b730, 13 min), then the rest of the phase after the user answered (a1e714c4, 20 min). Phase 2 landed the story with one `style-editor` leaf (ab5a41f1, 10 min). The run made 123 API calls, used 2.8M weighted tokens and cost $16.47. It waited 0 min on the heavy lock, and the critical path had no gap of 5 minutes or more with nothing running.

- file closure: 2 calls, 2k (P2 reading `special-values.md` for its style tail)
- shared reads: none
- cluster growth: mean ratio 2.48 over 3 spans in 2 phases (`CLUSTER_FACTOR` 2.5)

## Problem

1. **The resumed phase 1 read the same files the parked preflight had read** (P1, a1e714c4, calls 9–18 and 6). The preflight (a957b730) built the work map from reads of `special-values.ts` (whole), `special-values.md` (lines 38–103 and 325–535), `grammar-tables.md`, `unassigned-reserved.md` and the epic's sections. Then it parked at 150k of context. Its handoff held the work map, the recommendations and 1.4k tokens of **Facts**. It held no line anchors, because the preflight had no open file. The resumed owner started at 22k and read the same files again: `special-values.ts` whole (17k carry), `special-values.md` 38–113 and 230–535 (15k + 33k), `grammar-tables.md` 7–137 (28k), three slices of `unassigned-reserved.md` (26k) and the epic (19k). That is about 140k of carry before its first edit, at call 34 with 142k of context. Phase 1's report names the 300-line read of `special-values.md` as waste. The resumed owner needed only the ranges its edits touched, about 50k of carry. So about **90k weighted tokens** were avoidable. The handoff's `Clusters left` names each cluster's files but not where in them its edits fall. A resumed owner therefore rebuilds the map's reading to find them.
2. **Decision rows in `design-decisions.md` went in out of order twice** (P1, a1e714c4, calls 39 and 48). The owner's scratch helper (`rnsv-lib.mjs`, call 37) added each agent decision's D-row. Twice the new row landed out of numeric order, and each time the owner wrote another script to move it (`rnsv-fix.mjs`, `rnsv-swap.mjs`). The two fix-up turns cost about **59k weighted tokens** at 157k–171k of context. They should have cost nothing: an insert that finds its place by D-number would not need them. No tool adds a D-row, so each owner that settles a rejection writes its own insert.

## Sketch

1. **Have a parking preflight leave the line ranges of its edits.** In [conducting.md#consolidate](../../../meta/procedures/conducting.md#consolidate), extend the `Clusters left` row to: *in order, each with its files and the items it settles; after a preflight that parks, also each file's line ranges that the cluster's edits need, from the reads that built the map*. In [conducting.md#resuming](../../../meta/procedures/conducting.md#resuming), add one sentence: *A phase that resumes a park reads the ranges its handoff's `Clusters left` names, not the whole file or a wide span.* About 3 changed lines. Before applying, check that `handoff-check` accepts ranges in `Clusters left` (it reads the section's ids). Confidence **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: report /^PARKED/`
2. **Insert a design-decision row in order.** One shape is a flag on an existing script that writes a D-row at its numeric place, given its id and cells. The other is a sentence in [conducting.md#settling-a-decision](../../../meta/procedures/conducting.md#settling-a-decision) on where a D-row goes. Measured once; confidence **low** that it recurs at this size.
   **Tier:** opportunity: design-decision-row-order, about 60k weighted tokens per run that settles two or more rejections

## Open questions

1. **Is the parking preflight too costly in itself?** The preflight (a957b730) reached 165k of context to write a work map and park, and the resumed owner had to rebuild much of it. One option is a rule to park as soon as a user's decision is known, with a thinner map. The other is the anchors in Sketch 1, which keep the thorough map useful. **Recommendation:** the anchors (Sketch 1), since the map's recommendations were what the user decided on. Confidence **medium**.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and no `kill` or `tail -f`; the probe matched only `$var` uses in scripts
OPT-051: helped, diagnose-background fired 3 times (one per phase owner) on the start baseline `verify` moved to the background; each owner went on with other work, with no kill, rerun or poll; no deny-stdin-read fire
OPT-064: helped, mean ratio 2.48 over 3 spans in 2 phases against `CLUSTER_FACTOR` 2.5; P1 handed off at 196k between clusters, under the 200k threshold; the spans spread widely (C1 0.2, C3 2.2, C4 5.1)
OPT-065: no effect, lookup-chain fired 3 times; after its fire near call 15, the P1 resumed owner (a1e714c4) still made two one-lookup chains, calls 31–33 (58k) and 40–43 (52k); the other two owners made none after their fires
OPT-071: promote, P1 resumed owner a1e714c4 made one-lookup chains of 58k (calls 31–33) and 52k (calls 40–43) after its single lookup-chain fire near call 15
OPT-092: not exercised, no `verify --changed` ran on a clean tree (the style-editor ran it before its commit; the phase-owner matches were text in a handoff)
OPT-093: not exercised, no `full-runs.jsonl` line was corrected; the match was a `cat` of a phase report path
OPT-094: not exercised, no subagent read a saved tool output; both guard-long-read fires were phase owners reading a grammar page
OPT-100: helped, guard-long-read fired twice (P1 a957b730 and a1e714c4) on the `special-values.md` reads at calls 16–17, in the same message as those reads; every later read of a docs page in both owners was a grep or a `sed` slice
OPT-102: no effect, the P1 preflight (a957b730) still ran `reading.mjs --help` (call 18, 32k) before its first probe file (call 19), and ran `find.mjs --help` (call 31)
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
