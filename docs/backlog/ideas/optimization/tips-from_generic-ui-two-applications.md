# Tips from generic-ui-two-applications

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-two-applications.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`3dd20f23`), no subagents: 58 tool calls, 35 API calls, 1.52M weighted, $4.83, 21 min. The heavy lock was waited on for 2.3 min.

## Problem

1. **Code files read in long slices while mapping** (tokens). P1, calls 8 to 33: before its first code edit the owner's context went from 51k to 199k. Much of that was needed: C1 rewrote much of `src/generic-ui/host.ts` and edited most of the modules beside it. Six reads were wider than their use:
   - `src/interpret/run.ts` lines 205-628 (call 19, 31k carry), for a few small edits
   - `src/interpret/ask.ts` lines 1-140, with outlines and greps (call 26, 25k carry); `ask.ts` was never edited
   - `src/interpret/evaluate.ts`, about 340 lines (call 21, 23k carry), for a two-line edit
   - `src/interpret/host.ts` lines 26-330 (call 15, 21k carry), for edits at two types
   - `src/generic-ui/described.test.ts` whole (call 13, 15k carry), never edited
   - `src/agent/permissions/command.ts` whole, with two greps (call 27, 14k carry), never edited

   Together about 129k of carry, where outlines and the named declarations would have cost about 45k: **about 85k weighted avoidable** (an estimate from the carry). The owner's own *Inefficient* line names the same cause. `phase-owner.md` (*Choosing your work*) already says to read no file whole until it is edited.

## Sketch

1. Record the recurrence; add no text. The rule is already in `phase-owner.md`, and the nudge tried for a near cause (OPT-109) was reverted for no effect. Here all six reads were `sed -n` or `cat` in Bash, so a fix on the Read tool alone would miss them. The open opportunity's shape still fits: a hook that answers a long read of a code file before the preflight commit, by Read or in Bash, with its outline. Confidence: medium on the cause, low on the fix. **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 85k weighted tokens per run`

## Open questions

None: the one fix is an opportunity already open in the ledger.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; none of the owner's heredoc calls ran to its timeout
OPT-108: not exercised, the phase ran no leaves; the match is the owner's wrong fixture path in its own new test
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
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
