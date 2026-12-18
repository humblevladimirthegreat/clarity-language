# Tips from runner-ui-live-stats

**Status:** IDEA, 2026-12-18. Retro of the one-phase run of `runner-ui-live-stats.md` (2.07M weighted tokens, 28 min, DONE). No finding reached 50k avoidable weighted tokens or 5 critical-path minutes; the phase owner's lookup chains meet OPT-071's trigger. The phase report's *Inefficient* line misreads the hook blocks: the 23 KB and 36 KB `procedure-at-edit` blocks were persisted to files by the harness, with a 2 KB preview each in context, so they did not grow the context (calls 1-35 returned about 58k tokens of results); the lost sections are a follow-up.

## Ledger watch

OPT-011: not exercised, the probe matched `$u`/`$W` loops and a heredoc with set variables; no Bash call ran to its timeout and the owner ended in its report call (86)
OPT-025: not exercised, neither worker read the verify log for a `no verdict` sentence (C1 5 calls, C2 30 calls)
OPT-051: helped, diagnose-background fired once on the owner's `verify --baseline --reuse --snapshot` (call 5); the owner went on mapping with no rerun or kill, and none of the 16 heredoc calls (owner and C2) hung; no deny-stdin-read fire
OPT-065: helped, after the lookup-chain fire (15:30, near call 4) most of the owner's 30 lookups came as chained commands in one call; two one-lookup chains remained (calls 30-33, 52k; calls 53-55, 37k)
OPT-071: promote, the owner's one-lookup chains after its lookup-chain fire cost 89k weighted (calls 30-33 52k, 53-55 37k), over the 50k trigger
OPT-085: not exercised, the owner started two workers (C1, C2) together, under the leaf cap; no nudge
OPT-093: not exercised, the owner only tailed `full-runs.jsonl` (call 13); no line corrected in the main checkout
OPT-105: no effect, mean ratio 3.77 over 3 spans in 1 phase (C1+C2 leaf span 9.1, C3 1.7, C4 0.5); the owner passed the threshold at 131k and kept C3 and C4 to finish in one phase, no early handoff or split
OPT-109: no effect, size-before-reading fired at 15:31 (near call 12); `outline --cluster` came about 18 calls later (30-31), after sed reads of C2's `runner-lock.ts` (call 23), which C2 read again (2 calls, carry 17k)
OPT-111: not exercised, the owner added `scripts/runner-ui-live.test.ts` (call 78); it replaced no global and passed its file and the full verify
OPT-024: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
