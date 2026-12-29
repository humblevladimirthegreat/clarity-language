# Tips from the run of `rulings-claims-hope-should.md`

**Status:** IDEA, 2026-12-26

**Related:** [`procedure-at-edit.mjs`](../../../../.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs), [`standing-epics.md`](../../../../.runner/node_modules/story-runner/docs/standing-epics.md#auditor)

The run took three phases, with one park before the first edit: $30.54, 10.0M weighted tokens, 161 minutes in the phases. The effort was `xhigh` and fitted: the story changed solver encodings and grammar rows with their pages. Savings below are estimates.

## Problem

3. **A story started with two decisions the auditor had marked as the user's: about 200k weighted tokens** (medium confidence).
   - The audit (`be4f65bb1`) wrote in its **Audit:** line that decisions 1 and 4 were blocking and the user's. They were not in an **Open decisions** section, which would have kept the story from being ready.
   - The first P1 session (`71c6bd4c`) spent calls 8 to 15, about 130k, finding out whether the priority carried the user's word. It rightly did not take it as approval, wrote the park (calls 44 to 46, about 80k) and stopped.
   - The story then waited 29.6 minutes for the user. The map was reused, so most of that session's $2.58 was not lost.
4. **Checks run on an encoding that was then taken back: about 110k weighted tokens and 4 critical-path minutes** (medium confidence).
   - P3 started the sweep, the claims, the word test and the truth check in the background (calls 61 and 62) before `engine-diff` (call 69) showed that statements with *I* or *you* had changed too, which the story did not ask for.
   - Call 71 took that part back. `engine-diff` ran again (call 73), then the word test (call 77), then the claims and the sweep (call 93).
   - One `engine-diff` of about 1.3 minutes before the others would have shown it first.

## Sketch

3. **Have the auditor put a decision that is the user's under Open decisions.** In `runner/docs/standing-epics.md#auditor`: when a story fails its audit because a decision is of the blocking class, the auditor also writes that decision into the story's **Open decisions**, in the shape of `decisions.md#open-decisions`. The story is then not ready until `decide` answers it, whoever sets its priority. The auditor's agent file may need the same step. Confidence: medium.
   - **Tier:** needs-user: it changes how decisions of the blocking class reach the user, and when a story is ready
   - **Probe:** `phase-owner: report /^PARKED/`
4. **Read `engine-diff` before the other long checks start.** In the `solver-long-checks` warning: run `engine-diff -- --diff` first and read it, and start the sweep, the claims, the word test, the laws and the truth check only when it changes nothing the story does not name. The `engine-diff` warning says to start the sweep first, so its text would change too. Confidence: low, since the wait costs about 1.3 minutes in each run that takes nothing back.
   - **Tier:** deferred: a later retro finds another phase owner that ran the solver's long checks again because `engine-diff` showed a change it then took back
   - **Probe:** `phase-owner: bash /npm run (?:-s )?engine-diff -- --diff/`

## Open questions

- **Should the auditor write the decision, or should `ready` read the Audit line?** (a) The auditor writes it under **Open decisions**, a gate that exists. (b) `ready` blocks a story whose **Audit:** line calls a decision the user's. **Recommendation:** (a) (medium confidence), since (b) has a script judge free text.
