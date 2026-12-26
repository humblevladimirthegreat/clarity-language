# Tips from full-check-tests

**Status:** IDEA, 2026-12-26 (retro of `full-check-tests.md`).

One phase, no subagents: 857k weighted tokens, $2.81, 24 minutes. Calls are the numbers `token-report --show main:68f820e1:N-N` gives. Savings are estimates.

## Problem

Tokens:

1. **Code and pages printed whole while mapping** (P1, calls 8 to 12 and 15): **about 75k avoidable** (medium confidence on the amount, high on the cause).
   - Six `cat` or long `sed -n` calls carried about 126k: `test-cache.ts` (21k), `full-check.ts` with `full-check-output.ts` (27k), `full-check-run.ts`, `-passes.ts` and `-blame.ts` (21k), two of their test files (19k), `testing.md` with three lookups (19k), and 200 lines of `test.mjs` (19k).
   - The story changed about 10 lines of `test-cache.ts`, 3 of `test.mjs` and 12 of `full-check-output.ts`, and none of `-run.ts`, `-passes.ts` or `-blame.ts`. Outlines and the named declarations would have cost about 50k.
   - The phase report's *Inefficient* line names it, and `phase-owner.md` already says to read no file whole until it is edited.

Time:

2. **A probe of every ordered choice run in the foreground** (P1, call 27, 13:50:46 to 13:56:03): **about 5 critical-path minutes avoidable** (medium confidence).
   - `probe3.ts` reversed each of the word grammar's 117 choices and compared the grammars. The call had a 600 s timeout and no `run_in_background`, and nothing else ran for 5.3 minutes.
   - The next edit (call 28) needed only the result for `PlainRoot`, one choice, which takes seconds. The rest fed one follow-up item, so the sweep could have run beside the page edits, lints and scoped check of calls 30 to 32 (about 5 minutes).
   - `phase-owner.md` already says to run a one-off script on a few cases, then on the full set with `run_in_background`.

Not findings:

- The gaps after calls 31 and 32 are the lint round (100 s) and the scoped check (124 s), and the gap after call 34 is the one full `verify` (321 s): the story needed them.
- The lint fault in `scripts/full-check.ts` (work before `defineCli`) cost under 2 minutes.

## Sketch

1. **For finding 1:** no new rule, since the one it broke is in `.claude/agents/phase-owner.md`.
   - **Confidence:** medium
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 75k weighted tokens`
2. **For finding 2:** a nudge, since the sentence is already in `phase-owner.md` and was missed. A new rule in `RULES` of `scripts/hooks/bash.mjs`, at most once per agent, for a Bash call that runs a script under `tmp/scratch/` with a timeout of 300000 ms or more and no `run_in_background`: run the cases the next edit needs, then the full set in the background, and go on with other work.
   - **Confidence:** medium on the cause, low on how often it comes up
   - **Tier:** `deferred: a later retro finds another phase owner that waited 3 minutes or more on a scratch script in the foreground while it had other work to do`
   - **Probe:** `phase-owner: bash /(?:tsx|node) tmp\/scratch\/\S+\.(?:ts|mjs)/`

## Open questions

- **Should finding 2 join the open opportunity `prototype-run-over-all-cases`?** That one is a script run over every case while it still had mistakes; here the script was right, and the fault was waiting for it. **Recommendation:** keep them apart, since the nudge fixes only the wait (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the heredoc calls ran to its timeout (the longest, call 27, ended after 317 s of 600)
OPT-060: not exercised, no follow-ups refill; the owner read the head of `follow-ups.md` only to add an item (call 29)
OPT-152: not exercised, the pack has no *Machine stops* section, and running commands explain all 4 gaps over 2 minutes
OPT-154: helped, `--changed --lints` ran first (call 31, 100 s) and caught 2 `lint cli entries` faults; the scoped check after the fix (call 32, 124 s) passed first time
OPT-158: not exercised, no full run showed a file over its budget; the owner timed its two changed files with `test-times -- --alone` (call 26)
OPT-161: not exercised, trigger not met: the recording steps (calls 31 and 32) named no failing test, and the one full `verify` passed (321 s)
OPT-187: not exercised, trigger not met: `slice.test.ts` took 11.5 s alone against 5 s (call 26), and the owner kept an allow row with no tuning round
OPT-195: not exercised, trigger not met: scripts asked the word grammar about each choice (calls 23, 25 and 27), and no list was sorted by hand
OPT-196: not exercised, trigger not met: the full `verify` (call 34) was sent after the commits of call 33 had returned
OPT-237: not exercised, `full-check` ran only with `--check goal-slices` and `--check word-diff`, never `read-records`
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
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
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
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-235: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
