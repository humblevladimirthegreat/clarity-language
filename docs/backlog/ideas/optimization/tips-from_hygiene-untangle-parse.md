# Tips from the run of hygiene-untangle-parse

**Status:** IDEA, 2026-12-15. Retro of `hygiene-untangle-parse.md`: one phase, $1.37, 421k weighted tokens, 6 min. No cause reached 50k weighted tokens or 5 critical-path minutes. The report's *Inefficient* line names the preflight handoff commit, which cost about 12k (call 7–8) and does not qualify. This file holds only the ledger watch.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched only two heredoc scratch edits (calls 9, 13), and the phase had no gap over 2 min
OPT-051: helped, `diagnose-background` fired once (P1, 23:04:48) on the baseline verify of call 2; the owner read the saved output with one `tail` at call 5 (7k), with no poll or rerun; its 5 heredoc edits (calls 9, 13, 15, 18, 20) ran without a timeout; no `deny-stdin-read` fire
OPT-064: no verdict, mean ratio 5.13 over 1 span (C1+C2+C3+C4+C5, 8k read, 43k growth) in 1 phase, against CLUSTER_FACTOR 2.5; the 3 `context-threshold` fires were post-commit reports, so the owner never passed the threshold
OPT-065: no effect, `lookup-chain` fired once (P1, 23:05:16, after calls 3–5); after it the owner chained call 6 and ran calls 16–17 in parallel, but still made a 3-turn one-lookup chain at calls 10–12 (`sed -n` slices of `morph-gloss-labels.ts`, about 36k)
OPT-071: no effect, after the one `lookup-chain` fire (P1) the one-lookup chains of 3 or more turns cost about 36k (calls 10–12), under the 50k trigger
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
OPT-092: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
