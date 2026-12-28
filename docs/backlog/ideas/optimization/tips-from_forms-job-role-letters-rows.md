# Tips from forms-job-role-letters-rows

**Status:** IDEA, 2026-12-22.
**Related:** `scripts/engine-diff.ts`, `scripts/lib/engine-diff-record.ts`, `runner/src/hooks/context-threshold.mjs`, the optimization ledger (OPT-065, OPT-071, OPT-115, OPT-123).

One phase, 107 min, 8.5M weighted, $22.14. The phase owner plus three workers: C1 and C3 ran side by side, then C2 alone (37 min, the slowest subagent on the 79-min critical path).

## Problem

2. **engine-diff hashes long values, so C2 rebuilt both sides by hand to check the rename map (tokens, about 345k; about 3 critical-path minutes).** C2's map check had to show that every engine difference is the rename. The log shows long values as `#<hash>`, so C2 made 13 calls (142-154, about 300k) to do it another way. It read `engine-diff --help`, grepped the hashing code, outlined the script, extracted the fork with `git archive 89282fac` and wrote `tmp/scratch/c2-whole.ts` to recompute whole read/solve values on both trees. It then wrote `c2-engine-map-check.mjs`. The owner ran the same check again in calls 92 and 95 (about 45k). A whole-value mode would have needed one call and about 25k. The phase report's *Inefficient* line names this.

## Sketch

2. **`engine-diff --diff --whole`.** With this flag, the diff keeps the values whole (`withWholeValues` in `scripts/lib/engine-diff-record.ts` already does this for `--forms`) for the sentences that differ. It would recompute the base side of only those sentences, in the base snapshot it already builds, so `tmp/logs/engine-diff.txt` holds both values whole. A rename's map check could then be one script over the log. Confidence: medium. It changes how the base is computed in `scripts/engine-diff.ts` and likely runs past 80 lines.
   **Tier:** `needs-user: a new base-compute path in engine-diff, past the unattended size`
   **Probe:** `worker: bash /git archive [0-9a-f]{7,} (src|scripts|data)/` or `phase-owner: bash /git archive [0-9a-f]{7,} (src|scripts|data)/`

## Open questions

1. Should sketch 2 apply a rename map in engine-diff itself (`--map FILE`, so the base values are respelled before the compare) rather than print whole values? A map would make the check a zero-diff gate, but it ties engine-diff to the map's format. **Recommendation:** `--whole`, since its output serves any later rename story, and the map check stays a script the story writes. Confidence: medium.
