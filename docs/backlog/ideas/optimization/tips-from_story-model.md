# Tips from the run of story-model

**Status:** IDEA, 2026-12-15. Retro of `story-model.md` (one phase, $3.38, 1.17M weighted tokens, 11 min). No cause of avoidable cost reached 50k weighted tokens or 5 critical-path minutes: the costliest was the one-lookup chain at P1 calls 20–22 (29k), then three polls of a backgrounded test's saved output (calls 38, 41, 45, about 33k), then the `verify --changed` at call 30 that ran before C2 was done (22k, about 1 min). So this file holds only the watch lines.

## Ledger watch

OPT-011: not exercised, its probe matched only heredoc edit scripts; no Bash call reached its timeout, and the pack shows no gaps between calls or after the last call
OPT-051: helped, diagnose-background fired 2 times in P1 (around calls 30 and 37, a `verify --changed` and a scoped `npm test` moved to the background); the owner kept editing C3 and read the saved output at calls 38, 41 and 45 (about 33k) without rerunning anything; no deny-stdin-read fire, so no misfire
OPT-064: no effect, mean ratio 30.48 over 3 spans in 1 phase (C1 1.6, C2 81.7 on a 0k read, C5 8.1) against `CLUSTER_FACTOR` 2.5; C2's files were read in the mapping span, and C3, C4 and C6 got no span of their own because they were committed together with C2 and C5; 2 of 3 spans are under half or over twice the mean; the owner reached 155k context, and the context-threshold hook fired 5 times
OPT-065: no effect, lookup-chain fired once in P1 after calls 20–22 (29k); later chains of three one-command turns cost about the same: calls 26–28 (46k) and 40, 42, 43 (49k)
OPT-071: no effect, after the fire the one-lookup chains in P1 cost 46k (calls 26–28) and 49k (calls 40–43), each under the 50k trigger, so it is not promoted
OPT-092: not exercised, all three `verify --changed` runs in P1 (calls 30, 53, 62) ran on a tree with uncommitted edits
OPT-093: not exercised, no `full-runs.jsonl` line was corrected; the probe matched a string inside an edit script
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
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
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
