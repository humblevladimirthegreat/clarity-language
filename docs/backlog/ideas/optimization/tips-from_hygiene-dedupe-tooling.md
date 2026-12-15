# Tips from hygiene-dedupe-tooling

**Status:** IDEA, 2026-12-15. Retro of `hygiene-dedupe-tooling.md` (one phase, 714k weighted tokens, 8 min). No finding reached 50k weighted tokens or 5 critical-path minutes: the git-scenes lookup chain (calls 16-18) cost 13k, and the two verifies held the heavy lock for 2 min.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout and the longest gap was 1.3 min; the probe matched only `$f`/`$id` shell variables that were set
OPT-051: helped, `deny-stdin-read` fired once on call 10 (`cat >> /dev/null; python3 - <<'EOF'`, which would have blocked on stdin) and the owner reran it without the `cat` at call 11 (7k); `diagnose-background` fired once, with no timeout or gap over 1.3 min after it
OPT-064: no effect, mean ratio 5.33 over 3 spans (C5 9.9, C1 4.4, C4 1.6) in 1 phase against CLUSTER_FACTOR 2.5; record under Runs
OPT-065: helped, after the `lookup-chain` fire at call 18 no further chain of one-lookup turns was flagged; calls 20 and 22-24 chained two or three lookups in a single command
OPT-071: not exercised, no one-lookup chain of three or more turns after the `lookup-chain` fire (0 tokens); trigger not met
OPT-092: not exercised, no `verify -- --changed` command ran; the probe matched only handoff text, and the owner went straight to `--since main` on the committed tree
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
OPT-093: not exercised, probe matched nothing
