# Tips from generic-ui-mcp

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-mcp.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`7f27a63d`), no subagents: 67 tool calls, 42 API calls, 1.67M weighted, $5.12, 26 min. No finding is on time. The two gaps over 2 min were the C1 scoped verify and the one full verify, both needed. The heavy lock was waited on for 3.8 min, under the bar.

## Problem

1. **Two host files read whole while mapping** (tokens). P1, before the preflight commit:
   - `src/generic-ui/host.ts` (calls 12 and 13, two `sed -n` slices over nearly all of it, 65k carry), for a change of 19 lines late in the phase.
   - `src/game/host.ts` (call 18, lines 1-140, in one call with a grep of the game's exports; call 25, lines 330-588; 40k carry together), as a model only: the story neither edited nor imported it.

   Together about 105k of carry, where outlines and the named functions would have cost about 35k: **about 70k weighted avoidable** (an estimate from the carry). The report's *Inefficient* line names the same cause. It also names the game's verb files (`verbs.ts`, `engine.ts`, `context.ts`; calls 21 and 24); they are left out here, since the stub server is built on them.

## Sketch

1. Record the cause again; add no text. The rule is already in `phase-owner.md` (*Choosing your work*), and the nudge for a near cause (OPT-109) was reverted for no effect. The open opportunity already names a fix of another shape: a read hook that answers a long read of a code file before the preflight commit with its outline. All four reads here were `sed -n` slices in Bash, so a hook on the Read tool alone would have missed them. Confidence: high on the cause, low on the fix. **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 70k weighted tokens per run`

## Open questions

None.

## Ledger watch

OPT-051: not exercised, many heredoc calls by the owner, none ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-060: not exercised, no follow-ups refill; the probe matched a look at the end of `follow-ups.md` before one item was added
OPT-101: not exercised, the preflight did not park; the matched `git log` (call 30) looked up an earlier story's handoff for an ordinary one
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-138: not exercised, probe matched nothing
