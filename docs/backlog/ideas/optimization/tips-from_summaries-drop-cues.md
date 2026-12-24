# Tips from summaries-drop-cues

**Status:** IDEA, 2026-12-24 (retro of `summaries-drop-cues.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`29cc260d`), no subagents: 39 tool calls, 19 API calls, 890k weighted, $2.97, 17 min, no wait on the heavy lock. The story's effort (`high`) fitted: each cue was judged rule or cue by hand, over a settled design.

## Problem

Tokens:

1. **The owner printed every hit of wide cue searches while mapping** (P1, calls 5, 8, 9, 11 and 17; cause key `wide-greps-while-mapping`): **about 55k weighted avoidable** (medium confidence on the cause, low on the amount, which is close to the 50k bar).
   - The searches carried about 84k: *cue* over `src/grammar` and `scripts` (call 5, 22k), eight names over `src`, `scripts` and `docs/meta` (the grep in call 8, about 6k of its 22k), the summary sentences that look like a cue (call 9, 16k), the owned sentences (call 11, 15k), and *cue* over `docs/meta`, `AGENTS.md` and `.claude` (call 17, 25k).
   - They should have cost about 30k. In call 17 about nine tenths of the output was the `docs/meta` part, 48 lines of it from `grammar-docs.md`, most about learner cues; the story edited a few lines of two pages there. Counts per file, then *cue* near *summary* (the grep call 32 ran later), would have found them. Calls 5, 9 and 11 list many of the same sentences.
   - Not counted: the full print of about 60 sections' summaries (calls 13 to 15, 69k). The story asks that each cue be read before it goes, and that its rule still be in the section's summary.

No time finding: the critical path was 17 min, with one scoped check (164 s) and one full `verify` (236 s), neither rerun.

## Sketch

1. **Group a wide search's hits by file before printing them.** The open opportunity's fix holds: a nudge on a first long grep result, or a search that groups hits by file with counts. This run adds that the search word was a common word in the docs, where each hit is a whole paragraph line, so a grouped search should also cut each line to the words around the hit. Confidence: low on the shape.
   **Tier:** `opportunity: wide-greps-while-mapping, about 55k weighted tokens per run`

## Open questions

None beyond those the opportunity already holds.

## Ledger watch

OPT-051: not exercised, 11 matched heredoc calls, no `deny-stdin-read` or `diagnose-background` fire, none ran to its timeout
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: no effect, the clusters edited docs, but the owner never ran `--changed --lints`; it ran `lint:meta-docs` by name in the same call as the full scoped check, which passed first time (call 33, 164 s)
OPT-161: not exercised, trigger not met: the recording step (call 32) named no failing test in the output shown, and the one full `verify` passed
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
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
