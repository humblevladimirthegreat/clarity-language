# Tips from the run of prose-in-step-table-generate

**Status:** IDEA, 2026-12-17.

The run used one phase in one session, no subagents: $2.73, 0.9M weighted tokens, 11 min of owner time, with the full `verify` (2 min, no wait on the heavy lock) as the only heavy build. No cause reaches 50k weighted tokens or 5 critical-path minutes. The phase report's *Inefficient* line says hook-injected procedure sections cost about 25k tokens of context. The transcript shows nine `procedure-at-edit` injections of about 36k characters (about 10k tokens): *Areas*, *Fail loudly*, *Build job cache*, *The handoff check*, *Stories*, *Result cache*, *Cheat sheets*, *Read-by blocks* and *Follow-ups*. Most of them applied to the edit they came with, and the share that did not, carried to the end, comes to well under 50k weighted. The one flagged chain (calls 13-15) cost 23k. The two gaps over 2 min (after calls 41 and 60, 2.2 and 2.4 min) came with nothing running in the background; they were the owner writing commit text and the report. Cluster growth: mean ratio 0.70 over 2 spans against `CLUSTER_FACTOR` 3.25. Effort high fitted: the design was settled, and the owner chose only how to build it.

## Ledger watch

OPT-051: helped, diagnose-background fired once (P1, call 3: the start baseline `verify` run in the background on purpose); the owner went on with its exploration and read the log's tail at call 9, with no kill, rerun or poll; 0 deny-stdin-read fires; none of the 3 heredoc calls (38, 62, 63) ran to a timeout
OPT-065: helped, lookup-chain fired once on the owner, before call 8; after it, most lookups were bundled several to a call (calls 8-22), and one one-lookup chain was left (calls 13-15, 23k)
OPT-071: no effect, the one-lookup chains after the fire cost 23k (calls 13-15), under the 50k trigger
OPT-092: not exercised, the one `verify --changed` (call 54) ran with uncommitted edits to doc-style, cheat-sheets, conducting and grammar-docs; the probe's other match was the `test-doc-reads` command at call 41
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
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
