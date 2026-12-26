# Tips from forms-trade-inner-endings

**Status:** IDEA, 2026-12-26 (retro of `forms-trade-inner-endings.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [forms-drill.md](../../../meta/forms-drill.md#drill-baseline)

One phase, no subagents: 1.1M weighted tokens, $3.42, 32 min. The effort (`high`) fitted: the story named the functions, the shapes and the candidate, and the owner chose only how to build the fix. "Avoidable" is an estimate; the costs and times beside it are measured.

## Problem

Tokens:

1. **The owner read code and tests wider than it needed before its first code edit, and some ranges twice**: **about 75k avoidable** of about 137k of carry (high confidence in the cause, medium in the amount).
   - Wide reads, all by `cat` or `sed -n` in Bash, about 114k: call 6 (342 lines of `word-codes.ts`, `classify.ts` and `code-respell.ts`, 23k), call 12 (`ending-trade.test.ts` and `test-trades.ts` whole, 20k), call 16 (two test files, nearly whole, 20k), call 18 (`respell.ts` 200 to 284, then docs, 25k), call 22 (`witness.ts` whole and two slices, 14k) and call 25 (the heads of four files, 12k).
   - Ranges read again with the Read tool just before the edits, about 23k: calls 27, 28 and 29 repeat most of what call 6 printed, and call 34 repeats the part of `src/grammar/hooks/joined.ts` that call 7 printed. The edit-time hook says that Edit refuses a file read only through Bash, but the owner then made its edits with Python scripts (calls 35 to 38), which need no Read.
   - Outlines, the named functions, and one test of each file as a model would have cost about 60k.

Time: no finding. The first pass of the checks ran the oracle (`engine-diff -- --forms`, 185 s) before the forms drill (66 s), which then failed on one text. The fix changed engine code, so the oracle and `engine-diff -- --diff` (56 s) had to run again: about 4 min, under the bar. This is the report's *Inefficient* line. `phase-owner.md` already has these checks run before the full `verify`, and that ran once.

## Sketch

1. **For finding 1:** no new fix; it is the open opportunity's cause again. One fact for its fix: a hook that answers a long Bash read with the file's outline should also say to read the ranges to be edited once, with Read, since here the same ranges were paid for twice. (medium confidence)
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens

## Open questions

None: the shape of the fix is open in the ledger's entry.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no matched heredoc call hung
OPT-101: not exercised, no parked handoff; the matches are the check run on the first handoff and a grep for it
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` and `shared-holds.jsonl` show a running check in the long gaps and no lock wait
OPT-154: not exercised, the one `verify -- --changed` (call 41, 252 s) passed at once, with no `--lints` run
OPT-161: not exercised, trigger not met: the recording steps (calls 40 and 49) named no failing test, and the full `verify` passed
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand; the matched scripts are edits
OPT-227: not exercised, both oracle runs (calls 42 and 50, 185 s and 192 s) were in the foreground, but only checks that need the same heavy slot were left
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
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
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
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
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
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
