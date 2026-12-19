# Tips from the run of agent-ideas-refill-2026-12-19

**Status:** IDEA, 2026-12-19

**Related:** `scripts/hooks/context-threshold.mjs`, `docs/backlog/epics/agent-ideas.md`

The run took one phase and an audit: $10.32, 3.4M weighted tokens, a 24-minute critical path (the owner's 17 minutes plus the slowest researcher's 7). Nothing waited on the heavy lock. The owner's 5-minute gap came while its six researchers ran. Its 2.2-minute gap (calls 35-36) was spent working out the stories. Only one cause reaches the threshold. Below it: the owner read the six `R*.md` reports whole through one `cat` (call 34, 11k carried for 44 calls, about 62k carry, but most of it was needed for the stories' **The change.** steps). There were two procedure misses (`conducting.md#decision-classes` at call 21 and `#a-plan-that-lands` at call 72, about 12k each). The epic says to read each idea whole, since every story quotes its Problem verbatim. The 21k saved output at call 14 was therefore needed.

## Problem

1. **The researchers' one-lookup chains** (subagents of P1 `abbc7332`). R3 interpreter `a693bc20`, calls 18-23, 24-26 and 27-30: 64k. R4 solver `a846f0d2`, calls 14-16, 39-42 and 46-48: 65k. R2 pages `ab9e2b9b`, calls 27-31: 33k. R1 grammar `acacc009`, calls 25-28 and 32-35: 51k. That is about 213k weighted across ten flagged chains. Some steps depended on the one before: R3 ran `outline --summaries` of one page twice, at calls 24-25 and 28-29, re-slicing the same output. Most were independent greps, `reading.mjs` runs and git lookups, one per turn at 30k-70k context. Batched, they would have cost about 140k-150k, so about 60k-70k was avoidable. The `lookup-chain` nudge goes only to main sessions and phase-owner subagents (`chainDue` in `scripts/hooks/context-threshold.mjs`), so no researcher was nudged.

## Sketch

1. **Fire the lookup-chain nudge once per researcher and worker transcript.** This is the cause the open opportunity already names. In `chainDue` of `scripts/hooks/context-threshold.mjs`, key the once-per-agent marker by agent id for `researcher` and `worker` subagents too. The ledger's fix size stands. This run adds a researcher-only data point to it: a refill's stale check of about 23 ideas over six researchers. Confidence: medium. The fix waits on the user's call on the `regressed` OPT-065, as the opportunity records.
   **Tier:** opportunity: worker-lookup-chains, about 60k weighted tokens per refill run with a researcher stale check

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner exited at once; the probe matched `for f in …` loops and `$(ls …)` variables set in the same command
OPT-051: not exercised, three owner heredocs (calls 39, 40, 75) each ran in seconds; no `deny-stdin-read` or `diagnose-background` fire
OPT-060: not exercised, an agent-ideas refill, not a follow-ups refill; the owner read 3 lines of `follow-ups.md` (call 74) to append one item and ran no `follow-ups-prune`
OPT-065: helped, lookup-chain fired once on the owner around call 12 (chain 10-12, 31k); its later lookups came as chained commands (calls 35-37 each held 3 to 6 greps, 55 and 57 were loops); the one flagged chain after it (36-38, 77k) is mostly those batched turns
OPT-071: no effect, the flagged chain after the fire (calls 36-38, 77k) is mostly turns of several greps each, so no one-lookup chain of 50k came after it; the trigger is not met
OPT-080: not exercised, the probe matched two researcher greps that named `english-helper-recall` in a pattern; nobody ran it
OPT-094: no effect, guard-long-read denied the owner's `allow_large` Read of the 75k-char saved `cat` of the 23 ideas (call 13, 8k); the owner reread it whole with `limit: 600` (call 14, 21k, 146k carry), which the stories' verbatim Problems needed
OPT-122: helped, the owner's one fire came at a chain around call 12, after its opening calls 1-9, not at call 3
OPT-123: no effect, past 150k context the owner made 4 lookup turns (calls 37-41, about 160k with its thinking), short of the 10-turn, 200k trigger
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
