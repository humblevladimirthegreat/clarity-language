# Tips from full-check-tests

**Status:** IDEA, 2026-12-26 (retro of `full-check-tests.md`).

One phase, no subagents: 857k weighted tokens, $2.81, 24 minutes. Calls are the numbers `token-report --show main:68f820e1:N-N` gives. Savings are estimates.

## Problem

Time:

2. **A probe of every ordered choice run in the foreground** (P1, call 27, 13:50:46 to 13:56:03): **about 5 critical-path minutes avoidable** (medium confidence).
   - `probe3.ts` reversed each of the word grammar's 117 choices and compared the grammars. The call had a 600 s timeout and no `run_in_background`, and nothing else ran for 5.3 minutes.
   - The next edit (call 28) needed only the result for `PlainRoot`, one choice, which takes seconds. The rest fed one follow-up item, so the sweep could have run beside the page edits, lints and scoped check of calls 30 to 32 (about 5 minutes).
   - `phase-owner.md` already says to run a one-off script on a few cases, then on the full set with `run_in_background`.

Not findings:

- The gaps after calls 31 and 32 are the lint round (100 s) and the scoped check (124 s), and the gap after call 34 is the one full `verify` (321 s): the story needed them.
- The lint fault in `scripts/full-check.ts` (work before `defineCli`) cost under 2 minutes.

## Sketch

2. **For finding 2:** a nudge, since the sentence is already in `phase-owner.md` and was missed. A new rule in `RULES` of `scripts/hooks/bash.mjs`, at most once per agent, for a Bash call that runs a script under `tmp/scratch/` with a timeout of 300000 ms or more and no `run_in_background`: run the cases the next edit needs, then the full set in the background, and go on with other work.
   - **Confidence:** medium on the cause, low on how often it comes up
   - **Tier:** `deferred: a later retro finds another phase owner that waited 3 minutes or more on a scratch script in the foreground while it had other work to do`
   - **Probe:** `phase-owner: bash /(?:tsx|node) tmp\/scratch\/\S+\.(?:ts|mjs)/`

## Open questions

- **Should finding 2 join the open opportunity `prototype-run-over-all-cases`?** That one is a script run over every case while it still had mistakes; here the script was right, and the fault was waiting for it. **Recommendation:** keep them apart, since the nudge fixes only the wait (medium confidence).
