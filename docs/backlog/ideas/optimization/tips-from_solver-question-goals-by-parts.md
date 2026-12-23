# Tips from solver-question-goals-by-parts

**Status:** IDEA, 2026-12-23 (retro of `solver-question-goals-by-parts.md`).

One phase, one phase owner (`a48aead6`), no subagents: 59 tool calls, 43 API calls, 1.67M weighted, $5.15, 40 min. The story's size and effort (`high`) fitted.

## Problem

Tokens:

1. **No command shows what a question asks the solver, so the owner wrote a scratch harness for it again and again**: **about 125k weighted avoidable** (medium confidence). `reading.mjs probe --program` prints the log's program, and never the question's goal: its atoms, its rules, and the held terms they fit.
   - **Calls 37 to 41 (136k):** two versions of `goal3.ts`, then `goal4.ts` and `goal5.ts`, all for one question that the probe answered *unknown*. The first three read the question with `readText`, alone, where the probe reads it after the log, with `readQuestion`. So the harness showed a match the probe did not. After the log, the question's `zeyer` resumes the log's last `zeyer`, which was the real cause. One view on the probe's own path would have cost about 35k.
   - **Call 11 (37k of carry):** `--program` on a batch of six cases, 22k characters, to see terms. The probing rule in `conducting.md` already says never to do this. One case with `--terms` would have cost about 10k.
   - `goal.ts` (call 13) and `goal2.ts` (call 28) printed goals the same way. They were needed, and are not counted.
2. **Probe batches rerun for badly chosen names**: **about 65k weighted avoidable** (medium confidence).
   - Call 15 used `zazozor` as a second person, but it resumes `zazozon`. Call 22 used words the lexicon does not list, so several of its cases were left or `beyond`.
   - Calls 23 to 25 (49k) searched the tests for names in use and ran the batch again. Call 26 ran part of it once more, because `dodozel` on **-l** is a new dog at each mention.
   - The three house names, and a compound name for a fourth, would have done from the start.

Time:

3. **`engine-diff` waited for the shared heavy slot**: **6.7 critical-path minutes**, with nothing running beside it.
   - Call 51 took 5.8 min and ran for 1.0: it was behind the start baseline of `forms-composed-members` and a build of `wizard-descriptions`. Call 55 waited about 2 min.
   - The diff reads the working tree, so the owner could not start C3 meanwhile.

## Sketch

1. **A `--goal` flag on `reading.mjs probe`.** For each question, print the goal's atoms and rules, and for each the held terms it fits or *none*, through the same `readQuestion` and `prepare` calls the probe makes. It would touch `src/interpret/probe.ts`, the command's `--help` and a test. The open opportunity `scratch-say-stands-harness` changes the same file for another gap (acts), so one story could take both. Confidence: high on the cause, medium on the saving.
   **Tier:** `opportunity: scratch-question-goal-harness, about 125k weighted tokens per run that debugs a question's answer`
2. **Name the safe names in the `reading-probe` warning, and give it at the first probe.** In `scripts/hooks/procedure-at-edit.mjs` the warning fires only on an edit under `src/interpret/`, which here came at call 21, after three probe batches. Give it a `command` test for `reading.mjs probe` too, and add one sentence: *for people use `zazozon`, `zalazun` and `zahelan`; a word the lexicon does not list is left unread, a word on **-r** resumes an earlier one, and a common noun on **-l** is a new one at each mention.* Test it in `scripts/hooks/procedure-at-edit.test.ts` with call 10's command. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /reading\.mjs probe/`
3. **No new fix for the slot wait.** The fix the ledger lists under this key has landed, and it covers unit worktrees, which this run had none of. This records the cost. The open question below has a fix that would let the owner work through the wait. Confidence: high on the cost.
   **Tier:** `opportunity: heavy-slot-wait, 6.7 critical-path minutes per run`

## Open questions

1. **Should `engine-diff -- --diff` be able to run on a snapshot of a commit, as the start baseline does?** The owner could then commit a cluster, start its diff in the background and edit the next cluster during the wait.
   - (a) Add the flag. It saves a wait only when a cluster is left to build, and a difference would then be found after the commit.
   - (b) Leave it as it is.

   **Recommendation (low):** (b) until a run loses more this way. C3 took under a minute to build here, so little of the wait could have been filled.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call hung or timed out
OPT-135: no effect, the warning reached the owner at call 32, but at C3 it ran the sweep in the foreground (call 54, 3.2 min) and `engine-diff` only after it (call 55, 3.2 min with its wait); side by side would have saved about 3 min
OPT-139: helped, call 31 ran `page-readers -- --write` through a pipe and `;`; after the warning, call 50 chained it, both lints and the scoped verify with `&&` and no pipe; 0 scoped verifies failed
OPT-142: helped, fired once, on call 34 (`python3 …/edit4.py; npm run -s typecheck`); the four edit scripts after it (calls 48, 49, 52 and 53) were joined with `&&`, and call 53 put `timeout 200` on its tests; two of the three before it had used `&&` too
OPT-146: helped, the edited test files were recorded before each cluster's commit (calls 31, 50 and 53), once a cluster; 0 verifies failed on a missing record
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
