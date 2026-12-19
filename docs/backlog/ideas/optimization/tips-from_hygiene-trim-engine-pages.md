# Tips from the run of hygiene-trim-engine-pages

**Status:** IDEA, 2026-12-19.

The run used one phase in one session, no subagents, $2.21, 715k weighted tokens and 21 min of owner time, 1.9 min of it waiting on the heavy lock. One cause reaches the 5-minute bar: a scoped `verify` right before the full one. Cluster growth was a mean 6.38 against `CLUSTER_FACTOR` 3.25 over 2 spans in one phase (C1 9.1, C2 3.7). Effort medium fitted: the owner split four pages and trimmed two with judgment, and nothing was redone or overturned.

## Problem

**Time findings**

1. **A scoped verify right before the full verify, under a flag the rule does not name** (key `scoped-verify-before-full-verify`). Phase 1, owner, call 39: `npm run verify -- --since main` ran about 6.0 min right after C2's commit (call 38). Then the owner read the landing procedure (calls 40-41, no edit) and ran the full `verify` (call 42, 5.3 min). The full run covered everything the scoped one checked, so the scoped run cost about 6 critical-path minutes and about 14k weighted tokens, where it should have cost nothing. The story changed `.ts` files (link comments), so it was not docs-only and needed the full run. `conducting.md#quiet-verification` already says that a cluster whose next check is the full `verify` takes no `verify --changed`, and OPT-113 put that sentence there. But it names only `--changed`, and the owner took `--since main` as a different check. The phase report's *Inefficient* line names the same pair.

## Sketch

1. Refine OPT-113 (its **Cause:** names OPT-113) so the skip covers any scoped verify. Add one sentence to the body of `.claude/agents/phase-owner.md` (outside the generated agent-rules block), next to its checks guidance: *"When the full `verify` is your next check, run no scoped verify before it, neither `--changed` nor `--since main`: the full run checks the same tree, and a scoped run there only adds its minutes."* If the applier can tighten the `conducting.md#quiet-verification` sentence within the same envelope, it can edit that sentence instead ("takes no scoped `verify`, `--changed` or `--since main`"). Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /verify -- --(changed|since)/`

## Open questions

1. Should the fix go in the agent file or in the procedure sentence? Either the agent file gets the sentence, which is in the unattended envelope, or `conducting.md#quiet-verification` gets its existing sentence tightened, which keeps one source but is verify-order wording, outside the listed *procedure wording about how an agent reads, searches or waits*. **Recommendation:** the agent-file sentence now, and fold it into the procedure sentence when the user next edits quiet verification. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and nothing was killed; the probe matched `IFS=: read` loops and `$f` loop variables fed in the same command
OPT-051: helped, diagnose-background fired once on the owner (call 14, the start baseline `verify --baseline --reuse --snapshot` run in the foreground and moved to the background); the owner went on with its work and did not kill, rerun or poll it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; the owner recorded sizes with `lint:meta-docs -- --record` up front (call 31)
OPT-065: helped, lookup-chain fired once on the owner during the one-lookup turns at calls 7-13; after it the owner batched its reads (calls 17-18 in one turn, 19-20 multi-range commands); the only later chain was calls 24-25, 2 turns, about 23k
OPT-071: no effect, trigger not met: no one-lookup chain of three or more turns after the fire (calls 24-25, 2 turns, about 23k, under the 50k trigger)
OPT-094: no effect, guard-long-read refused the owner's whole Read of its saved `procedure conducting own-phase` output (calls 3-4); the owner then read 186 of its lines with offset and limit (call 5, 9k tokens), nearly the whole file, which it needed; the refusal added 2 turns, about 12k
OPT-113: no effect, the owner ran `verify -- --since main` (call 39, 6.0 min) and then the full `verify` (call 42, 5.3 min) with no edit between; the rule names only `--changed`, so its probe matched only a commit message, and the refinement above widens both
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
