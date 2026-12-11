# Tips from the done-sections run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `done-sections.md` in one phase owned by one agent, P1. The phase ran in two sessions: session `225a795f` from 23:48 to 23:58 UTC parked on a user decision, and session `ff9c5326` resumed it from 23:59 to 00:12 UTC.
**Related:** [verify.ts](../../../../scripts/verify.ts), [build-output.ts](../../../../scripts/lib/build-output.ts), [conducting.md, quiet verification](../../../meta/procedures/conducting.md#quiet-verification)

## Problem

The run cost about 1.4M weighted tokens ($4.31) and took 23 minutes. Session `225a795f` cost 1.12M and session `ff9c5326` 297k. There were no subagents and no file-closure reads.

**Tokens**

1. **The phase owner polled the start baseline in turns of their own (about 98k weighted tokens).** `conducting.md#quiet-verification` has the owner start `verify -- --baseline --reuse` in the background and make no edit until its `BASELINE` line prints. It gives no way to wait for that line. So the owner kept checking the log:
   - Session `225a795f`: calls 18, 22 and 30 were turns that did nothing but `tail` the baseline log (17k, 13k and 38k), at contexts of 78k to 118k. Calls 13, 24, 26 and 27 also added a `tail` to their reads. Call 32 then blocked with an `until grep … sleep 5` loop. That one call was the wait it needed.
   - Session `ff9c5326` (the rebase had moved `main`, so the baseline ran in full): calls 9 and 12 `cat` the task's output file, and call 13 ran `ps` (24k in all). Call 10 searched `verify --help` for a wait flag and found none (6k). Call 14 then built a wait by hand with `flock -s …/heavy.lock true`.

   It should have cost one blocking call per session, which calls 32 and 14 already were (26k). The Bash tool's completion notice already reports when the background baseline ends.

**Time**

2. **Three scoped verifies, run only to re-check a section-size trim (5.4 critical-path minutes).** In session `ff9c5326`, call 19's `verify --changed` failed one key: `section-size: ## Stories (1572 tokens, over the cap of 1500 …) at docs/meta/procedures/backlog.md:18`. The owner trimmed the section three times, and after each trim it ran the whole scoped verify again (calls 20, 21 and 22, at 1.9, 1.8 and 1.7 min). The two later runs still said 1525 and 1514 tokens. `npm run lint:meta-docs -- --rule section-size docs/meta/procedures/backlog.md` checks the same thing in seconds. The phase's full verify (call 27) ran after the commit anyway. For test keys, verify prints a `rerun: npm test -- …` line, and `conducting.md` says to fix and check with that line before the next verify. For a `lint meta docs` key it prints no such line, so the owner had no fast check to rerun. It should have cost under half a minute. The phase report's *Inefficient* line names this cost too.

## Sketch

1. **A `--wait` flag on verify, and one sentence on waiting for the baseline.**
   - In `scripts/verify.ts`, `npm run verify -- --wait` blocks until no baseline of this checkout holds its heavy lock (`scripts/lib/heavy-lock.mjs`). It then prints the saved baseline's summary line, or says that none exists. Its `--help` names it.
   - In `docs/meta/procedures/conducting.md#quiet-verification`, change the sentence *"the owner makes no edit until the baseline's `BASELINE` line prints, and maps or reads meanwhile"* to say the owner does not check the log or the task output between reads. The completion notice says when the baseline ends. When the owner has nothing left to read, it runs `npm run verify -- --wait` in the foreground.

   About 2 files and 40 lines, plus a test. Confidence **medium**: the flag is the first carrier, and the sentence only tightens a line already there.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /verify -- --wait|flock -s \S*heavy\.lock|tail \S+ \S*baseline\S*\.log|cat \S*\/tasks\/\S+\.output/`

2. **Verify prints a rerun line for meta-docs keys.**
   - In `scripts/lib/build-output.ts` (`rerunLine`) and its call in `scripts/verify.ts`: for `lint meta docs | …` keys, also print `rerun: npm run lint:meta-docs -- <files>`. Take the files from the keys' locations, which verify already prints, for example `at docs/meta/procedures/backlog.md:18`. The line also goes into the log's closing list, as the test rerun line does.
   - `conducting.md`'s existing rule (*"check with that rerun before the next verify"*) then covers it without a new sentence.

   About 2 files and 20 lines, plus a test in `scripts/lib/build-output.test.ts`. Before applying, check that no reader of `tmp/logs/verify-last.log` (`scripts/lib/phase-gate.ts`) assumes there is only one `rerun:` line. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /lint:meta-docs/` or `report /section-size|size cap/i`

## Open questions

1. **Where the baseline wait lives.** Options: (a) the `verify -- --wait` flag above; (b) only the sentence, with the owner blocking on the Bash completion notice and no new flag. **Recommendation:** (a), **medium**. Without the flag, (b) leaves the session-2 case open: a resumed owner that does not know whether its baseline is still running reached for `ps` and `flock` by hand.

## Ledger watch

OPT-057: helped, one phase owner landed the 0-point story in one phase (two sessions around a user decision) for $4.31 and 23 min, against the planned run of `calculated-points.md` ($21.98, 52 min); no file-closure reads, no handoff fix session, peak context 167k with no threshold fire
OPT-026: not exercised, a run-queue run has no runner session
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-050: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
