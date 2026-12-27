# Tips from the run of `solver-keeps-clingo-runs.md`

**Status:** IDEA (2026-12-27)
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, 28 minutes, 669k weighted tokens, no subagents. The story landed no code: its record would save 37 to 45 s, and a Done item asked for a minute.

## Problem

1. **The owner mapped the whole build before it measured whether to build** (about 75k weighted tokens, medium confidence). The second Done item ends the story with no code when the record saves under a minute. P1 still read for the build first: the docs, the full-check code and its tests, and the caches (calls 13 to 15, about 38k), then wrote and committed a handoff for clusters C0 to C2 (calls 16 to 18, about 55k). C1 and C2 were never started. The probe needed only the solver call, the forks and the laws' questions (calls 7, 8, 10 and 11). A measurement first, with a handoff of a few lines, would have cost about 20k of that 93k. The start baseline also ran with `--harness` (call 4), which the owner calls unneeded. It ran in the background and held nothing up.
2. **A full timing run on a probe whose passes shared their processes** (about 6 critical-path minutes and 30k weighted tokens, high confidence). `clingo-best-case.ts` (call 21) asked three times in the same 9 forks. Its small sample already showed a fault: pass C, meant to run Clingo again, made 0 calls, since the map in memory answered. The owner took the full set to be free of this and ran it (call 22, 5.7 minutes). Warm code still spoiled it: pass C was 27 s faster than pass A, against a limit of 60 s. So the owner wrote `clingo-cold.ts` with fresh forks for each pass (call 25) and measured again (call 26, 6.5 minutes). Fresh forks from the start would have cost only the second run.

## Sketch

1. **Measure first when a measurement can end the story.** In *Preflight* of `docs/meta/procedures/conducting.md`, add: when a Done item ends the story with no code below a measured gain, the owner measures that gain before it maps the build, reading only what the probe calls, and starts the baseline without `--harness`. It maps the rest once the gain holds. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: report /no code lands|lands? no code/i`
2. **Time each side in a fresh process.** In `.claude/agents/phase-owner.md`, add a sentence: a probe that compares two timings runs each side in processes of its own, and when its small sample shows a side doing none of the work it should time, the probe is fixed before the full run. Confidence: medium on the wording, low that it comes up again.
   - **Tier:** deferred: a later retro finds another timing run again because its passes shared a process
   - **Probe:** `phase-owner: report /measured again|fresh (?:forks|process)/i`

## Open questions

1. **When does the map get committed under sketch 1?** The map's file list is the story's footprint, which other slots read. Either the owner commits a short handoff first (the story's **Files:** list, and the measurement as C0), or it commits none until the gain is known. **Recommendation:** the short handoff first, since it costs little and keeps the footprint (medium confidence).

## Ledger watch

OPT-051: not exercised, 8 calls with a heredoc, no `deny-stdin-read` or `diagnose-background` fire, and none hung
OPT-152: not exercised, no *Machine stops* section, and the one lock wait was 1.0 min in the background
OPT-154: no effect, the docs cluster ran `--changed --lints` first (call 33, 39 s) and it caught nothing; the owner committed on it and one named test, and `verify --since main` (call 35, 49 s) then passed
OPT-195: not exercised, trigger not met: the scratch scripts timed the solver, and no list of examples was sorted by hand
OPT-209: not exercised, trigger not met: the piped test joined to the commit (call 34) had passed, 4 of 4
OPT-226: not exercised, trigger not met: the one laws run (call 20) found 0 new breaks, and none were printed pair by pair
OPT-241: not exercised, no message was reworded; the probe matched a scratch script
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
