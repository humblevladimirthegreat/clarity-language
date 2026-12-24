# Tips from form-guess-test

**Status:** IDEA, 2026-12-24 (retro of `form-guess-test.md`).

Two phases, one worker: 3.2M weighted tokens, $10.35, 47 minutes of phases. The effort (`high`) fitted: the design was settled, and the owners chose how to build it.

## Problem

Tokens:

1. **The owner hand-checked a list that a leaf then proofread whole** (P1, calls 25 to 31, then worker `ae9bd34a`): **about 80k weighted tokens avoidable** (medium confidence on the cause, low on the amount).
   - The owner drafted the audit's items with a script, printed the ones the script missed and a skim of those it found (calls 25 to 30, about 95k of carry), and wrote 116 override rows by hand (call 31, 23k of carry), all at 144k to 181k of context.
   - Call 36 then gave a worker all 802 items to proofread against the same reports. It printed every item from an 11k start and changed 215.
   - Had the leaf started from the script's draft and its list of misses, it would have done both jobs in one reading. The owner would have kept the script and a short sample, about 15k, and the leaf would have spent about 25k more on the misses.

No time finding: the critical path's long gaps are the owner writing code, or the full `verify` at each phase's end. The one slow probe (P2, call 27, 2 minutes) is under the bar.

## Sketch

1. **For finding 1:** in *Hand off leaves* of `.claude/agents/phase-owner.md`, say that when a leaf will proofread a list a script drafted, it also gets the items the script missed, and the owner reads only a sample to check the script. Medium confidence on the fix. It is a sentence in an always-loaded file for a cause seen once, so it waits in the ledger for a second run. `list-judged-twice-across-phases` is a neighbor, not the same cause: there two phases read the list, and the fix is what the first writes down.
   - **Tier:** opportunity: list-hand-checked-before-its-leaf, about 80k weighted tokens per run whose leaf proofreads a list the owner drafted

## Open questions

None.

## Ledger watch

OPT-051: helped, 1 `deny-stdin-read` fire (P1 call 17) on a stray `cat > /dev/null;` before a heredoc, a real unfed read; the owner dropped it and call 18 ran at once; 0 `diagnose-background` fires, no heredoc call hung
OPT-081: not exercised, the probe matched the word *crashed* in a report about code; no phase crashed
OPT-083: not exercised, the probe matched the same line; the memory guard stopped no job
OPT-085: not exercised, one worker in the run, so no third leaf
OPT-152: not exercised, the pack has no *Machine stops* section, and no long wait looked like one
OPT-154: harm, by its **Harm:** line: P2 committed the C4 and C5 code (call 36) on a `--changed --lints` pass (call 35, 37 s) and its own tests by name, with no full scoped check; the phase's full `verify` passed later, so nothing slipped through. In P1 the owner ran no `--lints` first on two clusters that added files, and both scoped checks failed only on lint jobs (calls 34 and 47, 123 s and 117 s)
OPT-161: not exercised, its trigger was not met: the recorded tests passed, and so did both full verifies
OPT-189: not exercised, the one leaf's brief named a single test run and no `verify`, so there were no two checks to split
OPT-191: not exercised, both `--wait` calls (P1 call 54, P2 call 43) were on the full `verify` at the phase's end, with no cluster left to draft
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
OPT-082: not exercised, probe matched nothing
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
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
