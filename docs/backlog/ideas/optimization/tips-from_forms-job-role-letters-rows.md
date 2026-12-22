# Tips from forms-job-role-letters-rows

**Status:** IDEA, 2026-12-22.
**Related:** `scripts/engine-diff.ts`, `scripts/lib/engine-diff-record.ts`, `scripts/hooks/context-threshold.mjs`, the optimization ledger (OPT-065, OPT-071, OPT-115, OPT-123).

One phase, 107 min, 8.5M weighted, $22.14. The phase owner plus three workers: C1 and C3 ran side by side, then C2 alone (37 min, the slowest subagent on the 79-min critical path).

## Problem

2. **engine-diff hashes long values, so C2 rebuilt both sides by hand to check the rename map (tokens, about 345k; about 3 critical-path minutes).** C2's map check had to show that every engine difference is the rename. The log shows long values as `#<hash>`, so C2 made 13 calls (142-154, about 300k) to do it another way. It read `engine-diff --help`, grepped the hashing code, outlined the script, extracted the fork with `git archive 89282fac` and wrote `tmp/scratch/c2-whole.ts` to recompute whole read/solve values on both trees. It then wrote `c2-engine-map-check.mjs`. The owner ran the same check again in calls 92 and 95 (about 45k). A whole-value mode would have needed one call and about 25k. The phase report's *Inefficient* line names this.
3. **A leaf's engine-diff base compute outlived the prompt cache (tokens, about 220k; about 3 critical-path minutes).** C2's `engine-diff -- --diff` (call 140) computed the record of its fork, 89282fac (`computed now`). The fork was cut after C1 and C3 merged, and the foreground call took 5.2 min. C1's diff, which computed 29ab1db2, took 2.9 min. The next call (141) cost 241k at 192k context, which is a full cache rewrite. With the record ready it would have cost about 22k. The owner was idle at the time: it had just merged C1 and C3 and could have computed the record for C2's fork then. This is OPT-115's cause, but the cost came in tokens, not in the 5 minutes its trigger asks for.

## Sketch

2. **`engine-diff --diff --whole`.** With this flag, the diff keeps the values whole (`withWholeValues` in `scripts/lib/engine-diff-record.ts` already does this for `--forms`) for the sentences that differ. It would recompute the base side of only those sentences, in the base snapshot it already builds, so `tmp/logs/engine-diff.txt` holds both values whole. A rename's map check could then be one script over the log. Confidence: medium. It changes how the base is computed in `scripts/engine-diff.ts` and likely runs past 80 lines.
   **Tier:** `needs-user: a new base-compute path in engine-diff, past the unattended size`
   **Probe:** `worker: bash /git archive [0-9a-f]{7,} (src|scripts|data)/` or `phase-owner: bash /git archive [0-9a-f]{7,} (src|scripts|data)/`
3. **Refine OPT-115's trigger to count the cache rewrite.** OPT-115's fix is unchanged: when the owner forks a leaf, or merges before forking the next, it computes the fork's record in the background. Its trigger gains a token clause: a leaf whose `engine-diff -- --diff` computed its fork's base record and either held up its phase 5 or more critical-path minutes or was followed by a call that cost 150k weighted or more in a cache rewrite. **Cause:** refines OPT-115. Confidence: medium.
   **Tier:** `deferred: a later retro finds a leaf whose engine-diff -- --diff computed its fork's base record and either held up its phase 5 critical-path minutes or more, or was followed by a cache rewrite of 150k weighted or more`
   **Probe:** `worker: bash /engine-diff -- --diff/`

## Open questions

1. Should sketch 2 apply a rename map in engine-diff itself (`--map FILE`, so the base values are respelled before the compare) rather than print whole values? A map would make the check a zero-diff gate, but it ties engine-diff to the map's format. **Recommendation:** `--whole`, since its output serves any later rename story, and the map check stays a script the story writes. Confidence: medium.
