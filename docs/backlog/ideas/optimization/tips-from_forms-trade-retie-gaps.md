# Tips from forms-trade-retie-gaps

**Status:** IDEA, 2026-12-22, retro of `forms-trade-retie-gaps.md` (2 phases, $16.65, 5.9M weighted, 83 min)

## Problem

1. **Phase owners kept making one-lookup turns after the `lookup-chain` nudge had fired (about 660k weighted, about 400k of it avoidable).** The nudge fired twice for each owner (P1 at 03:41 and 03:43, P2 at 04:34 and 04:37). After those fires, P1 calls 48-51 cost 89k. P2 calls 15-28 cost about 190k at 70k to 92k context, calls 35-37 about 45k, and calls 61-73 about 294k: 13 turns at 143k to 163k, a hunt for the readers and imports of `respellerParts`, `map.js` and `drill-sets.js` that followed the oracle's sweep failure. By then both P2 fires were spent (`CHAIN_FIRES = 2` in `scripts/hooks/context-threshold.mjs`), so that chain got no nudge, and the earlier fires had not changed what the owner did. Most of these lookups did not depend on each other. Batched in groups of three or four, or handed to an `Explore` subagent for the P2 hunt, they would have cost about 250k.
2. **The oracle's five-example cut hid a second failure, so `engine-diff --forms` ran one extra time (about 5.3 critical-path minutes).** P2's first acceptance run (call 55, 04:42, 188 s) printed `changed (34, the first 5)`: all five examples were the 33 hook compounds. The 34th was the sweep's distinct `theyomalel` respelling failure, which showed only as `sweep: … changed 1`. The owner fixed the hook compounds and reran (call 60, 04:46). That run waited 116 s on another worktree's build slot and ran 200 s, only to show the sweep failure, and a third run (call 75) passed. If the first run had shown one example from each source, both fixes could have gone in before one rerun. The phase report said each run took about 1 min, but the heavy-run log shows 183 s to 200 s each.

## Sketch

1. **Opportunity.** The nudge's text has now had no effect over several runs (see OPT-065 and OPT-071 below), so another nudge or more fires are unlikely to help. The lever that might work is OPT-123's deferred delegation of an owner's reader hunt, with its context bar lowered from 150k to about 140k. P2's 13-turn chain started at 143k and missed the trigger, with only 7 turns past 150k. Confidence: low.
   **Tier:** opportunity: owner-lookup-chains-after-nudge, about 400k weighted tokens per run
2. **`scripts/lib/design-search/oracle.ts`, `oracleLines` (line 189):** under each verdict, show up to 5 examples of the failures as now, then add the first example of each `source` (`parse`, `sweep`, …) that those 5 left out. For example, `changed (34, the first 5, and 1 more from sweep):`. Update `scripts/lib/design-search/oracle.test.ts:44` to match. No code parses these lines: `scripts/engine-diff.ts:603` prints them, and `dossier.ts` has its own `oracleLines`. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /engine-diff -- --forms/` or `worker: bash /engine-diff -- --forms/`

## Open questions

- Sketch 1 could also raise `CHAIN_FIRES` from 2 to 3, which is a 50% threshold move and so could run unattended. **Recommendation:** do not. No fire in this run changed the turns after it, so a third fire would only add context (medium confidence).

## Ledger watch

OPT-011: not exercised, the matched commands used `$W` and `$i` loop variables, and no Bash call ran to its timeout or left a background task
OPT-025: not exercised, C2's one `verify-last.log` grep (call 87) looked for a failing test's lines, not for a no-verdict sentence
OPT-046: not exercised, the start baseline reached every job; C2's log grep (call 87) followed a real import-allowlist failure that C2 fixed and re-verified (calls 90-91)
OPT-051: helped, `diagnose-background` fired twice (C1 after call 5, C3 after call 66); each worker then waited once in the foreground on the task output (C1 call 6, C3 call 67) and did not rerun; no `deny-stdin-read` fire
OPT-065: no effect, 4 fires (2 for the P1 owner, 2 for P2); about 620k weighted of one-lookup turns came after them (P1 calls 48-51 89k; P2 calls 15-28, 35-37 and 61-73 about 530k)
OPT-071: no effect, each owner's re-armed second fire came; after P2's (04:37), calls 35-37 (45k) and 61-73 (294k) still went one lookup a turn
OPT-085: not exercised, P1 started 4 leaves under a leaf cap of 8, so no nudge was due, and the memory guard stopped nothing
OPT-097: not exercised, all 4 P1 leaves started in one wave, with no later wave
OPT-115: not exercised, C2's `engine-diff -- --diff` (call 95) waited 2.7 min on another worktree's build and ran 64 s, no longer than a plain diff; no fork base record was computed
OPT-118: not exercised, the three edits of `scripts/lib/retie-forms.test.ts` named no backlog file and made no rename, and no scoped verify failed on them
OPT-120: not exercised, no runner test files ran; the two `diagnose-background` fires were workers' scoped verifies
OPT-123: no effect, the P2 owner made 13 one-lookup turns at 143k to 163k (calls 61-73, about 294k), but only 7 of them were past 150k (about 174k), under the trigger
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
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
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
