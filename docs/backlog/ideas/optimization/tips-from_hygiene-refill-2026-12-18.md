# Tips from the run of hygiene-refill-2026-12-18.md

**Status:** IDEA, 2026-12-18. The retro of a one-phase run with no subagents (P1 and the auditor): 1.3M weighted tokens, $3.96, 26 min critical path. It found one cause over 50k weighted tokens, and that cause is already in the ledger as OPT-071, whose trigger this run met. No time cause reached 5 critical-path minutes. The two largest were a `verify --changed` run right before `verify --since main` with only the handoff's `git rm` between them (P1 calls 52 and 54, about 2.9 min, OPT-113's watch), and two loops of one `deps -- --uses NAME` process for each name (calls 28 and 29, about 4.3 min, where one process per batch would have taken about 0.5 min).

## Problem

1. **One-lookup chains after the `lookup-chain` nudge.** The hook fired once in P1 (transcript line 74, around call 16). Later the owner still made a 6-turn chain at a context of about 117k: calls 34-36 ran the same story-file grep three times with its regex loosened each time, and calls 37-39 made three independent lookups (`outline` of `src/parse/resolve.ts`, `outline` of `src/interpret/read.test.ts` with `deps`, `backlog new --help`) in separate turns. Together they cost 99k weighted. One grep and one batched turn would have cost about 30k, so about 70k was avoidable. This is OPT-071's deferred trigger (a chain of 50k or more after a fire).

## Sketch

1. The fix is OPT-071's re-arm of the `lookup-chain` nudge for a later chain, applied by its `promote` line under *Ledger watch*. It has no new sketch here.
   **Tier:** none of its own: OPT-071's `promote` carries it.

## Ledger watch

- OPT-011: not exercised, the probe matched only loop variables (`$n`, `$f`) in P1's lookups; no Bash call ran to its timeout, and P1 exited right after its hand-back (call 56)
- OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; P1's 6 heredoc calls (the handoff, the S.md, a python edit, the report) each returned at once
- OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; the probe matched only P1's lookups of `lint:meta-docs --help` and page heads
- OPT-065: no effect, 1 `lookup-chain` fire in P1 (around call 16); a 6-turn chain followed (calls 34-39, 99k weighted, about 70k avoidable)
- OPT-071: promote, its trigger was met: after its `lookup-chain` fire, P1 made a one-lookup chain of 99k weighted (calls 34-39), over the 50k trigger
- OPT-101: not exercised, P1 wrote no parked handoff; its `git log` of `docs/plans/active/` looked for the 2026-12-14 refill's run state
- OPT-113: no effect, P1 ran `verify --changed` (call 52, about 2.9 min with a 30 s memory wait) and then `verify --since main` (call 54, 143 s) with only the handoff's `git rm` between them; both ran the same 55 test files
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
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-109: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
