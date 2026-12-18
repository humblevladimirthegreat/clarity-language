# Tips from the run of forms-literal-lint

**Status:** IDEA, 2026-12-18.

The run took one phase: $3.98, 1.39M weighted tokens and 18 min, with no subagents. No time cause reaches 5 critical-path minutes. The longest gap was 3.1 min, after call 61, and the heavy lock was waited on for 0.1 min. The one token cause is the preflight's chain of one-lookup turns, which went on after the `lookup-chain` nudge had fired.

## Problem

1. **One-lookup turns in the preflight, after the nudge.** P1 owner a8a2c63e made 33 API calls of mapping before its first edit (call 44), and its context grew from 27k to 139k. The `lookup-chain` nudge fired near call 7 (13:25:19). After it, four chains of three or more turns each made a single Bash or Read call: calls 8-12 (71k), 15-17 (40k), 20-23 (95k) and 37-39 (64k), about 270k weighted in all. Most of the greps did not depend on each other, so about four batched turns, roughly 90k, would have covered them. That is about 180k avoidable. The owner did batch parallel Reads elsewhere (calls 13-14, 18-19, 24-26, 28-32), so the single nudge worked for a while and then wore off. The phase report's *Inefficient* line names the same cost. Each extra turn also raised the context that all 30 later calls carried.

## Sketch

1. Re-arm the `lookup-chain` nudge for a second chain. This is OPT-071's deferred change: in `chainDue` in `scripts/hooks/context-threshold.mjs`, allow a second fire per session at least 15 calls after the first. It is promoted under *Ledger watch* below, so nothing new goes in the ledger. Confidence: medium.
   **Tier:** needs-user: a second fire per agent is outside the *Unattended* envelope (an advisory nudge fires at most once per agent); it is OPT-071's change, promoted for the third time
   **Probe:** `hook lookup-chain`

## Open questions

1. Should OPT-071 be applied now? It has now met its trigger in three phase owners: 159k in `simplify-hooks-relations-landmarks`, 86k in `simplify-speech-spans-turn-words` and 270k here.
   - Options: apply the second fire; or add a sentence on batching preflight greps to `.claude/agents/phase-owner.md`.
   - **Recommendation:** apply the second fire. The hook is the first carrier that can hold the fix, and the agent-file sentence would come after it in that order. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `f=$(ls ...)` with its variable set in the same command, and heredoc edit scripts; the owner's handback ended its run
OPT-051: helped, diagnose-background fired once (P1, call 3: the baseline `verify` moved to the background and was read from /proc as running); the owner went on with calls 4-12 without polling, killing or rerunning it; 0 deny-stdin-read fires; none of the 9 or more heredoc calls ran to a timeout
OPT-059: not exercised, no `lint meta docs` key failed; the scoped verify (call 58) and the full verify (call 73) both passed
OPT-065: no effect, lookup-chain fired once on P1 near call 7; four one-lookup chains of 3 to 5 turns came after it (calls 8-12, 15-17, 20-23, 37-39), about 270k weighted
OPT-071: promote, P1's one-lookup chains after its 13:25:19 `lookup-chain` fire cost about 270k weighted (calls 8-12, 15-17, 20-23, 37-39), over the 50k trigger
OPT-092: not exercised, `verify --changed` (call 58) ran on a dirty tree before the C1+C2 commit, and passed
OPT-105: no effect, mean cluster-growth ratio 4.67 over 2 spans in 1 phase, against 3.25; the owner passed the context threshold inside C1+C2 (near call 40) and finished every cluster in the one phase with no split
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
