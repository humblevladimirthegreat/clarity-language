# Tips from the run of rebase-conflict-report

**Status:** IDEA, 2026-12-16.

The run had one phase and no subagents: $1.42, 448k weighted tokens and 6 min. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost was a three-turn one-lookup chain (calls 16-18, 46k). The `lookup-chain` hook fired right after it. The first `--conflicts` try with `--root` wrote its log into the main checkout's `tmp/logs`. The owner removed that log and fixed the path in the same phase (call 26). Effort `medium` fitted the work: one cluster, and its scoped and full `verify` passed on the first run.

## Ledger watch

OPT-051: not exercised, no deny-stdin-read or diagnose-background fire; the owner's two heredoc calls (26, 34) ran without blocking
OPT-065: helped, lookup-chain fired once on the owner after call 18; afterwards it batched its edits in one turn (calls 19-24), joined a sed and its check in one command (call 25), and made no further one-lookup chain (0 tokens)
OPT-071: not exercised, trigger not met: no one-lookup chain came after the fire (0 tokens)
OPT-092: not exercised, the one `verify -- --changed` (call 30) ran with uncommitted changes, before the commit, and passed
OPT-093: not exercised, `full-runs.jsonl` came up only in a `verify --baseline` command; the owner ran no `token-report --story` or triage
OPT-011: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
