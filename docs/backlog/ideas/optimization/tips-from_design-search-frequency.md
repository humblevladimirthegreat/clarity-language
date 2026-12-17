# Tips from the run of design-search-frequency.md

**Status:** IDEA, 2026-12-17, from the retro of `design-search-frequency.md` (one phase, one phase owner, no subagents, 1.47M weighted tokens, 21 min, $4.18). No cause reached 50k weighted tokens or 5 critical-path minutes beyond what OPT-071 already covers. The 4.8 min gap was the full `verify` that `land-story` requires (call 72, 283 s), and the 3.8 min heavy-lock wait stayed under the time threshold.

## Ledger watch

OPT-011: not exercised, no Bash call of P1's owner ran to a timeout; the probe matched `${…}` and similar text inside heredoc scripts
OPT-051: no effect, `diagnose-background` fired once (16:59:20) on P1 owner's deliberately backgrounded `verify --baseline` (call 3); about 15 heredoc calls, none ran to a timeout, and no `deny-stdin-read` fire
OPT-065: no effect, `lookup-chain` fired for P1's owner at 16:59:41 (about call 6); it already chained 2-4 lookups per command before the fire, and later ran one-lookup turns again: call 53 (17k) and calls 55-58 (76k)
OPT-071: promote, after its `lookup-chain` fire P1's owner ran a four-turn chain of one-lookup calls, 55-58 (`define-cli.mjs` and `forms.ts` greps at 157-158k context), 76k weighted, past the 50k trigger
OPT-092: not exercised, both `verify --changed` runs of P1's owner (calls 45, 64) ran on a dirty tree
OPT-094: not exercised, `guard-long-read` fired once, on the owner's own Read of the 304-line epic page (call 5, 160 lines, 5k tokens), not on a subagent's read of a saved tool output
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
