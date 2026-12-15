# Tips from the run of urgent-follow-ups

**Status:** IDEA, 2026-12-15. Retro of `urgent-follow-ups.md` (one phase, 2.48M weighted tokens, 26 min, critical path 21 min). No cause reached 50k weighted tokens or 5 critical-path minutes: the edit hook's injected sections came to about 20k tokens across the owner and four leaves, all on the paths they edited; the leaves re-read files the owner had read (57k carry), mostly to edit them; the leaves' scoped verifies (2.1 to 2.6 min each) ran in parallel. This file holds only the ledger watch.

## Ledger watch

- OPT-011: not exercised, the probe matched P1's guarded `$f` (call 15) and its heredoc edit scripts; no Bash call ran to a timeout and no gap followed P1's final report (call 69)
- OPT-051: helped, 1 `diagnose-background` fire in P1 on the baseline verify moved to the background (call 3); P1 went on mapping and used its result once at call 19, with no poll, rerun or timeout; 0 `deny-stdin-read` fires; none of the 20-odd heredoc calls in P1 and the 4 leaves timed out
- OPT-060: not exercised, P1 read `docs/backlog/follow-ups.md` (call 7) to tag an item, not as a refill owner; no `follow-ups-prune` run
- OPT-064: no effect, mean ratio 8.24 over 3 spans in 1 phase (C1 2.4, C3 4.3, C4 18.1 on a 0k read, a leaf's brief and report) against `CLUSTER_FACTOR` 2.5; 2 of 3 spans under half or over twice the mean; P1 split C3 into a writer and three leaves at 66k left, so no cluster ran past the threshold; the raise is already proposed in `tips-from_simplify-joins-grammar-changes.md`
- OPT-065: helped, 1 `lookup-chain` fire in P1 after call 9; calls 10 to 15 each chained 2 to 4 lookups, and the pack flags no chain in P1 after it
- OPT-071: not exercised, trigger not met: P1 had no one-lookup chain after its fire (0 tokens)
- OPT-085: promote, P1 started C3a, C3b and C3c in one turn (calls 54 to 56) while C4 still ran; all three ran scoped `npm test` and `verify --changed` at once (13:20 to 13:22, 2.2 to 2.6 min each), and no brief named them short checks run together on purpose; `12cadc8e8` is in the branch
- OPT-091: helped, each brief named the leaf's code, test and git-scene files (C3b's 8); no leaf reported work blocked behind a file its brief kept out, and the merge of the 4 leaves had no conflict
- OPT-092: not exercised, every `verify --changed` (P1 calls 41 and 47; C3a 45, C3b 48, C3c 15 and 19, C4 27) ran on uncommitted work
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-077: not exercised, probe matched nothing
- OPT-078: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
