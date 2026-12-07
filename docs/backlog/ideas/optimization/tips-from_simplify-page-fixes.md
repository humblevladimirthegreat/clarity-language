# Tips from the simplify-page-fixes run

**Status:** IDEA, 2026-12-07. Written by the retro after the `npm run run-queue` run of `simplify-page-fixes.md` (planning and phases P1 and P2, 2026-12-07 23:11 to 23:49 UTC).
**Related:** [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [brief.ts](../../../../scripts/brief.ts), [brief-plan.ts](../../../../scripts/lib/brief-plan.ts), [changed-scope.ts](../../../../scripts/lib/changed-scope.ts), [verify.ts](../../../../scripts/verify.ts)

## Problem

The run took 38 minutes of wall-clock time and about 3.5M weighted tokens. Planning took 7 minutes in one launch, with no revision and no trim. P1 took 14 minutes and P2 took 16. Three causes pass the token bar. No cause reaches 5 minutes on the critical path; the largest time costs are listed after the findings.

1. **A failed prose check is found late and is hard to read** (about 134k weighted tokens, about 95k avoidable, and about 2.7 critical-path minutes). Four agents added or reworded a sentence with an absolute (*only*, *no*, *always*) on a judged page, or changed a sentence that a noise entry quotes. Each found out from a failed `verify --changed` (40 to 92 s), whose summary lists about 130 passing `grammar-rows --prose <page> (judged)` lines as new and hides the one `no verdict` line. Each then spent 2 to 4 calls on the verify log before the fix and a second verify.
   - P1 unit D: calls 14 to 19, 22k
   - P2 unit F: calls 9 to 15, 30k
   - P2 unit H: calls 8 to 12, 26k; H was the slowest unit of its wave, so about 1.3 minutes of this was on the critical path
   - P2 style tail S: calls 18 to 21, 56k and about 1.4 minutes, though its brief warned of this check

   It should have cost about 40k: `npm run -s grammar-rows -- --prose <page>…` runs in 2 seconds and prints one line per page with its `no verdict` count, so a worker can run it before the scoped verify.

2. **`brief --phase` writes nothing for a phase it reads as *no wave*, and says nothing** (about 85k weighted tokens, about 70k avoidable, under a minute). The planner's Phases text said "no unit needs another's output". `scripts/lib/brief-plan.ts` line 154 reads *no unit* as the mark of a phase with no workers, so `brief --phase P1` wrote no briefs and exited 0 with no output. The planner, at 115k of context, spent calls 31 to 36 on it: two reruns, a read of `brief-plan.ts`, a scratch script over `parsePlan`, and a grep, before it reworded the sentence. One line from `brief` would have made it one call, about 15k.

3. **A unit's scoped check runs no test for a data file it changed** (about 56k weighted tokens and about 2.5 critical-path minutes). Unit H changed the cues of rows 17 to 27 of `data/closed-words.csv`. `src/closed-words.test.ts` needs every cue word for word on its anchor page, but in a wave `verify --changed` ran 0 test files for H, so H reported a pass. P2's first full verify failed after the style tail (conductor call 33, 126 s). The conductor then ran the test, read it, and found the pages (calls 34 to 37) before the fix in calls 38 to 40 and a second full verify. The fix itself was needed. The first verify and the search were not: H could have run the one test in its worktree and reported the page off its list.

Time costs under the bar, for the record:

- P1 waited 2.0 minutes on its first full baseline before it launched its units.
- P1 ran `npm test` (87 s) before the full verify, because the plan named it; this is the follow-up below.
- Unit B (59 calls, 456k) ran 2.6 minutes longer than the next slowest unit of P1; its reads matched its three-page task.
- The style tail ran 5.9 minutes, which its 18 pages needed apart from finding 1.

## Sketch

1. Finding 1, three parts.
   - In `.claude/agents/worker.md`, beside the rule on checks: after adding or rewording prose on a grammar page, run `npm run -s grammar-rows -- --prose <pages>` before `verify --changed` and fix any page whose line does not say *0 with no verdict*; when verify fails on `grammar rows`, grep its log for `no verdict`, not the `(judged)` lines. Confidence: medium.
     **Tier:** unattended
   - The same sentence in `.claude/agents/style-editor.md`. Confidence: medium.
     **Tier:** needs-user: the style editor's agent file is outside the applier's envelope
   - In `scripts/verify.ts`, a failed `grammar rows` job in `--changed` lists only its `no verdict` lines as new. Confidence: low, since other code may read those keys.
     **Tier:** deferred: a later retro finds another worker that spent 3 or more calls finding a `no verdict` sentence in the verify log
2. Finding 2: in `scripts/brief.ts`, where `--phase` resolves the phase (line 283), print one line when the phase is read as *no wave*: the phase id, the words that matched, and that no briefs were written. Confidence: high.
   **Tier:** unattended
3. Finding 3: in `.claude/agents/worker.md`, one sentence: `verify --changed` runs no test for a changed file under `data/` while unit worktrees exist, so after editing one, find the tests that read it (`grep -l '<file name>' src/*.test.ts scripts/*.test.ts`), run them with `npm test -- <files>`, and report a failure whose fix is off your list. Confidence: medium.
   **Tier:** unattended

## Open questions

- **Should the scoped check itself run the test of a changed data file?** `scripts/lib/changed-scope.ts` could map `data/<name>.csv` to the tests that read it, in a wave too; `src/closed-words.test.ts` is one file. This is surer than a sentence a worker may skip, but it changes what a check runs. **Recommendation:** apply sketch 3 now, and make this change if a later retro finds the cause again (medium).
- **Should planners name those tests?** A planner that gives a unit a data file could grep for the tests that read it and put the paired pages on the unit's list, so that the unit can make the whole fix. It is a rule on what a plan holds, in `.claude/agents/planner.md`, so it is for the user. **Recommendation:** leave it until sketch 3 has run (low).
- **Should `brief-plan.ts` stop reading *no unit needs…* as *no units*?** Narrowing the pattern at line 154 removes the trap, but `plan-check` reads the same parse. **Recommendation:** the message of sketch 2 only (medium).

## Ledger watch

- OPT-003: not exercised, no rows unit and no worker read engine code at its cap
- OPT-011: helped, 0 Bash calls ran to a timeout in 2 conductors (88 calls); P2 call 37 guarded its file variable with `[ -n "$f" ]`; both processes exited within 1 s of the final report
- OPT-016: not exercised, no continuation worker and no unit ran `engine-diff`
- OPT-017: not exercised, no unit corrected a move target or an anchor its plan gave it
- OPT-018: not exercised, the planner applied no change in the worktree and gave no trial count
- OPT-019: helped, 0 refused Edits in 9 worker and tail transcripts (185 calls); B read `phonotactics.md` after its scratch-script edit (calls 30 to 33) and F after its `sed -i` (calls 9 to 13)
