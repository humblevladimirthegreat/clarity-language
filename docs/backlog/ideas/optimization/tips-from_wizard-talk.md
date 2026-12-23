# Tips from `wizard-talk.md`

**Status:** IDEA, 2026-12-22.
**Related:** `.claude/agents/phase-owner.md`, `scripts/hooks/guard-long-read.mjs`

The run: one phase, no subagents, 1.51M weighted tokens, $4.84, 33 minutes.

## Problem

1. **The owner read code whole while mapping, by `cat` and `sed -n`, in files it then barely edited or never edited.** Phase 1, owner, before its preflight commit (calls 6 to 34, context 45k to 203k). Reads wider than their use, with their carry in weighted tokens:
   - call 24, `src/interpret/log.ts` whole, 31k: the story added one short function to it
   - call 17, `src/game/compose.test.ts`, `src/game/quests.ts` and `src/game/voice.ts` whole, 27k: only `voice.ts` was edited, by one added function and its type
   - call 22, `src/game/verbs.ts` lines 45 to 454, 22k: not edited
   - call 23, `src/game/world.ts`, `src/game/scene.ts` and part of `src/game/types.ts`, 16k: not edited
   - call 25, `src/interpret/view.ts` whole, plus a grep, 15k: not edited

   Total about 111k. Outlines and the named declarations would have cost about 35k, so about **75k avoidable** (an estimate from the carry figures). The whole reads of `src/game/host.ts` and `src/interpret/run.ts` (calls 10 to 13, 77k) are left out: the story's main edits were in those files. `phase-owner.md` (*Choosing your work*) already says to read no file whole until editing it, so another sentence would not help.

No time finding. The longest gaps are checks the procedures ask for, except the scoped `verify` in call 52, chained with `;` after a test that had just failed: about 2.5 minutes and 34k, under both bars.

## Sketch

1. **A read hook that answers a long read of a code file before the preflight commit with its outline**, for Read, `cat` and `sed -n` alike, in or beside `scripts/hooks/guard-long-read.mjs`. This is the fix the open opportunity already names. Confidence: high on the cause, low on the fix, since a deny could also stop reads the map needs.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens per run`

## Open questions

- **Deny every such read, or only the first try?** Either is a new deny hook, which is the user's to approve. **Recommendation:** deny once per file with the outline in the reason, and let the same read through when it is repeated (low confidence: the nudge for a near cause, OPT-109, was reverted for no effect, so a softer form may do nothing).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 16 calls matched the probe, none ran to its timeout
OPT-065: helped, 1 fire at call 44 (245k context); no chain of one-lookup turns in the 12 calls after it, and later lookups came chained in one command (calls 49 and 55); weak evidence, since mapping was already over
OPT-071: helped, the same fire; 0 tokens in one-lookup chains of three or more turns after it; weak evidence, as for OPT-065
OPT-081: not exercised, the matched line is a parser crash the story fixed; no phase ended without a report
OPT-083: not exercised, the matched line is a parser crash; the memory guard stopped no job
OPT-123: not exercised, past 150k context the owner batched its lookups (calls 28 to 34, 3 turns); no run of one-search turns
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
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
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
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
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
