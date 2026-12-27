# Tips from the run of `rulings-claims-hope-should.md`

**Status:** IDEA, 2026-12-26

**Related:** [`procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs), [`standing-epics.md`](../../../meta/procedures/standing-epics.md#auditor)

The run took three phases, with one park before the first edit: $30.54, 10.0M weighted tokens, 161 minutes in the phases. The effort was `xhigh` and fitted: the story changed solver encodings and grammar rows with their pages. Savings below are estimates.

## Problem

1. **Long code slices read while mapping: about 335k weighted tokens avoidable** (medium confidence).
   - P1 (`6c53e9b9`) calls 8, 9, 13, 14, 20, 22 and 42 carried about 519k. They took long ranges of `feelings/more.ts`, `translate-holder.ts`, `translate-say.ts`, `word-groups.ts`, `form-tables.md`, `standing.ts` and `translate.ts`, all by `sed -n`.
   - P3 (`68567f88`) calls 29, 35, 41, 42, 45 and 46 carried about 147k, again for a few declarations in each file.
   - Outlines and the named declarations would have cost about half.
2. **A failed truth check read as a pass: about 300k weighted tokens and 7 critical-path minutes** (high confidence on the cause).
   - In P1, call 106 ran the word test and the truth check in one background call, each followed by `echo "… exit $?"` and `tail`. The truth check failed on new differences for *hopefully* and *I doubt*, but the completion notice gave the exit code of the last `tail`, 0. At call 126 the owner wrote "Truth check on C1: exit 0".
   - It built and committed C2, ran the full `verify` (calls 170 and 178), and met the failure only at call 179, when it ran the truth check again.
   - The fix (calls 180 to 195) cost about 566k at 334k to 364k of context. At call 126 the context was about 200k and nothing else was waiting; right after call 106 it was under 130k.
   - Two more full verifies followed, 4.3 and 2.7 minutes. The first failed on a stale read-by block, since the fix had changed a cite and `page-readers -- --write` had not run.
3. **A story started with two decisions the auditor had marked as the user's: about 200k weighted tokens** (medium confidence).
   - The audit (`be4f65bb1`) wrote in its **Audit:** line that decisions 1 and 4 were blocking and the user's. They were not in an **Open decisions** section, which would have kept the story from being ready.
   - The first P1 session (`71c6bd4c`) spent calls 8 to 15, about 130k, finding out whether the priority carried the user's word. It rightly did not take it as approval, wrote the park (calls 44 to 46, about 80k) and stopped.
   - The story then waited 29.6 minutes for the user. The map was reused, so most of that session's $2.58 was not lost.
4. **Checks run on an encoding that was then taken back: about 110k weighted tokens and 4 critical-path minutes** (medium confidence).
   - P3 started the sweep, the claims, the word test and the truth check in the background (calls 61 and 62) before `engine-diff` (call 69) showed that statements with *I* or *you* had changed too, which the story did not ask for.
   - Call 71 took that part back. `engine-diff` ran again (call 73), then the word test (call 77), then the claims and the sweep (call 93).
   - One `engine-diff` of about 1.3 minutes before the others would have shown it first.
5. **A golden an edit-time warning had named: about 75k weighted tokens and 2 critical-path minutes** (high confidence on the cause).
   - P1's first full `verify` (call 170; 3.8 minutes waiting, 4.4 running) failed only on `src/grammar/expand-rows.test.ts`. The `grammar-row-edit` warning says to update that golden before the next verify.
   - Calls 176 to 178 updated it and ran the `verify` again.

## Sketch

1. **Long reads while mapping.** No new fix: this is the ledger's open opportunity. Confidence in the cost: medium.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 335k weighted tokens per run
2. **Say what a completion notice's exit code covers.** In `scripts/hooks/procedure-at-edit.mjs`, the `solver-long-checks` warning, after "Read the claims, the word test, the laws and the truth check before the full `verify`": "each by the summary line in its own log, since a completion notice gives the exit code of the call's last command alone, and an `echo` or `tail` after a failed check makes that 0". Its test is in `scripts/hooks/procedure-at-edit.test.ts`. The ledger's `OPT-256` is the second guard: its nudge would have fired at call 170 (*Ledger watch*). Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /truth-check(?:[^;&|]|>&)*;\s*echo/`
3. **Have the auditor put a decision that is the user's under Open decisions.** In `docs/meta/procedures/standing-epics.md#auditor`: when a story fails its audit because a decision is of the blocking class, the auditor also writes that decision into the story's **Open decisions**, in the shape of `decisions.md#open-decisions`. The story is then not ready until `decide` answers it, whoever sets its priority. The auditor's agent file may need the same step. Confidence: medium.
   - **Tier:** needs-user: it changes how decisions of the blocking class reach the user, and when a story is ready
   - **Probe:** `phase-owner: report /^PARKED/`
4. **Read `engine-diff` before the other long checks start.** In the `solver-long-checks` warning: run `engine-diff -- --diff` first and read it, and start the sweep, the claims, the word test, the laws and the truth check only when it changes nothing the story does not name. The `engine-diff` warning says to start the sweep first, so its text would change too. Confidence: low, since the wait costs about 1.3 minutes in each run that takes nothing back.
   - **Tier:** deferred: a later retro finds another phase owner that ran the solver's long checks again because `engine-diff` showed a change it then took back
   - **Probe:** `phase-owner: bash /npm run (?:-s )?engine-diff -- --diff/`
5. **The missed golden.** No new fix: this is the ledger's open opportunity, now seen in a second run. Confidence in the cost: high.
   - **Tier:** opportunity: full-verify-fails-on-warned-golden, about 75k weighted tokens and 2 critical-path minutes per run

## Open questions

- **Should the auditor write the decision, or should `ready` read the Audit line?** (a) The auditor writes it under **Open decisions**, a gate that exists. (b) `ready` blocks a story whose **Audit:** line calls a decision the user's. **Recommendation:** (a) (medium confidence), since (b) has a script judge free text.

## Ledger watch

OPT-039: not exercised, P1 call 162 built a worktree at an earlier commit, but to compare 1 probe file, not round-trip runs
OPT-051: helped, 1 `diagnose-background` fire (P1, a call moved to the background at 120 s): the owner went on with C2 and started no second copy; 0 `deny-stdin-read` fires
OPT-060: not exercised, no follow-ups refill; the owners only added items to `follow-ups.md`
OPT-152: not exercised, the pack has no *Machine stops* section, and the long waits have the heavy lock or a running check behind them
OPT-153: not exercised, no owner wrote a foreign-word fence; the match is text of a command
OPT-154: no effect, P2 ran the whole scoped check without `--lints` first (call 47), and it failed after 233 s only on one long paragraph; P1 ran `--lints` (call 157)
OPT-161: not exercised, no full `verify` failed on a test the recording step had named
OPT-173: not exercised, no question with *we*; the match is the general `asker: { turn` of the *should* tests
OPT-195: not exercised, no list of over 100 examples printed to sort by hand
OPT-196: not exercised, P2 sent its full `verify` in one message with a commit (calls 56 and 57), but the commit passed
OPT-205: helped, 2 group readers cost $0.32 together, against about 200k weighted tokens expected for each; the first named 21 roots left out, and 1 round followed
OPT-207: no effect, the warning reached P1, and call 106 still followed each long check with `;`, `echo` and `tail`, so a failed truth check read as exit 0 (about 300k weighted tokens and 7 minutes); its pattern does not cover `truth-check`
OPT-218: not exercised, P3 printed the summaries of 1 page to find a section (calls 14 and 17), not of 3
OPT-226: not exercised, P1 read the last 20 lines of a run on 2 sentences (call 65)
OPT-228: not exercised, C1 and C4 fitted the room left and then passed the threshold, but by reading existing files outside their lists, not by writing new ones
OPT-232: helped, P1 ran the laws with `--sentences` on its changed pair (call 65) and wrote the exception (call 66) before the commit; the full laws then had 0 new breaks
OPT-238: helped, P3 changed `src/parse/` and ran the `translate*` and `read*` tests (call 67) before its full `verify`, which passed the first time
OPT-239: helped, P1 and P3 edited `src/solver-laws/lists.ts`, and no full `verify` failed on a quote
OPT-242: not exercised, 2 owners were compacted; P1 ran C2's truth check only after its full `verify`, against `solver-long-checks`, but it had followed that warning after the compaction (call 90), so the text was not lost
OPT-245: helped, all 3 phases recorded the tests they changed, and the gate refused none
OPT-254: not exercised, no render named a cite, and no `verify` failed on one
OPT-255: helped, P1 started the word test (calls 74 and 106) before C2's scoped check, P3 ran the accounting test (call 67), and no scoped check failed on either
OPT-256: promote, P1 ran C2's truth check only after its full `verify` had passed (calls 178 and 179) and had to fix 2 sets of differences, with 2 more full verifies (7 minutes); the last truth check, on C1, was older than C2's commit, so the nudge would have fired
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
