# Tips from claims-reader-brief

**Status:** IDEA, 2026-12-27 (retro of `claims-reader-brief.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`16fd85bb`), no subagents: 49 tool calls, 26 API calls, 1.14M weighted, $3.76, 25 min. The story's effort (`high`) fitted: the design was settled and the owner chose how to build it.

## Problem

Tokens:

1. **A new rule was checked on some of its cases, and not on the one that mattered most** (P1, calls 36 to 43): **about 75k weighted avoidable**, and about 3 critical-path minutes (medium confidence on the cost).
   - The rule says which roots a closed group leaves out. The owner's first look at real output (call 36) printed six groups it picked, without `closedRoot`, the largest group whose slot lists its roots. It changed the rule in call 38.
   - Call 39 printed `closedRoot` for the first time. It came out as *not known*, though the mapping probe (call 25) had shown that closed sets hold all 66 of its roots. A probe (call 41, 35k) and a second change (call 42, 41k) followed, then a small third change (call 43) for `allOfUs`, whose plural mark was read as an ending.
   - Each look ran `tmp/scratch/brief-all.ts`, which builds the brief of all 164 sentences as well as the 66 groups (33 s in call 42, 40 s in call 39), though only the groups had changed.
   - What it should have cost: one script in call 36 that calls the group function alone, for every closed group, and prints how many roots are held, left out and not known, beside what call 25 found. That would probably have shown the faults of calls 39 and 42 before the change in call 38. Calls 41 and 42 with their carry are about 86k, less about 10k for the fuller output.

Looked at and under the bar:

- Code read whole while mapping: about 40k avoidable (`claim-words.ts` in call 10, `claim-reading.ts` and a test in call 9, slices of `types.ts` and `render.ts` in call 20). The owner later edited `claim-words.ts`. `cat scripts/grammar-rows.ts` (call 6) was cut to 2 KB and cost 3k.
- Waits on the heavy lock: 2.2 min over two runs.

## Sketch

1. **Record the cause; add no text yet.** If it comes back, the fix is a sentence in `.claude/agents/phase-owner.md`: when a new rule sorts a known list, run the rule's own function over the whole list first, print one line of counts per item, and compare them with what the mapping probe found. Fix size: small. Confidence: medium on the cause, low on the sentence, since a nearby rule there (run a one-off script on a few cases first) pulls the other way when each case is slow.
   **Tier:** `opportunity: new-rule-checked-on-some-cases, about 75k weighted tokens and 3 critical-path minutes per run`

## Open questions

1. Is this the same cause as the open opportunity `prototype-run-over-all-cases`?
   - (a) keep it apart: that one is a slow script run over everything too early, this one a fast function never run over everything
   - (b) join them under one key, as *match the first run to what a case costs*

   **Recommendation:** (a), with medium confidence, since the two fixes point in opposite directions.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the probe matched about 12 heredoc calls, none hung or timed out
OPT-152: not exercised, no *Machine stops* section; the longest gap (7.0 min) was the full `verify`, and the 2.2 min of waits were ordinary heavy-run waits, 42 s of them for memory
OPT-154: no effect, P1 ran `--changed --lints` (call 43, 154 s after a 42 s wait for memory), which passed first time and caught nothing; the owner then ran its four test files, committed without the full scoped check, and the full `verify` passed
OPT-161: not exercised, trigger not met: the recording step (call 43) named no failing test, and the full `verify` passed
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand; the probe matched mapping probes
OPT-207: no effect, it fired once (call 39, `npm test … | tail` before a 40 s script); call 42 piped its test the same way before the same script, call 43 followed `test-doc-reads` with `;`, and only call 45 redirected its tests and joined with `&&`; no test failed ahead of a long check
OPT-245: not exercised, the owner recorded both changed tests (call 43) and ran no scoped check that prints the warning; no test changed after the recording
OPT-247: not exercised, trigger not met: the four mapping probes (calls 22, 25, 28, 33) asked different questions, and one probe (call 41) chased the fault
OPT-254: not exercised, the one `--render --write` (call 45) followed no row edit, wrote 0 pages and named no cite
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
