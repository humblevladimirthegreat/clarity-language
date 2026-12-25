# Tips from solver-wrong-answers

**Status:** IDEA, 2026-12-25 (retro of `solver-wrong-answers.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Eight phases, no leaves, three short `Explore` readers: 19.1M weighted tokens, $52.94, about 336 minutes of phases, all on the critical path. The effort (`xhigh`) fitted: the story settles solver encodings, where a mistake can take away right answers unseen. Savings are estimates.

## Problem

Tokens:

1. **Engine files read in long ranges while mapping: about 200k avoidable** (medium confidence). P2 read `src/interpret/translate.ts` from line 1 to 1200 and `solve-questions.ts` from 1 to 760 (calls 9, 11, 12, 19 and 20: 200k of carry). P3 read about 740 lines of `translate.ts` after printing its outline (calls 17 to 19: 134k). The named declarations would have cost about 135k for both.
2. **A restart the launch prompt did not name: about 120k avoidable** (medium confidence). The machine restarted during P4 (`d6f84464`), and the next launch said nothing of the 14 changed files it left. P4's second owner (`aac42b10`) spent calls 7 to 18 finding whose edits they were, from the queue's files, the lost session's transcript and a whole diff (19k tokens, 111k of carry). About 60k would have done with the restart and its files named.
3. **P6 polled for a scoped check: about 110k avoidable** (medium confidence). It ran C8's scoped check in the background (call 65). `verify -- --wait` does not wait for a scoped check, so it returned at once (call 69), and the owner looked again in calls 70, 74, 76, 78, 80 and 81, two of them after a `sleep`, at 231k to 262k of context. One foreground call would have cost about 35k. Some of those turns also read for the next cluster.

Time:

4. **The last cluster checked twice: about 14 critical-path minutes** (medium confidence). P3 (call 104, 4.6 min), P4 (call 58, 5.1 min) and P7 (in call 67, about 5 min) ran `verify -- --changed` on the phase's last cluster, then the full `verify`. `phase-owner.md` says that such a cluster takes no `--changed`. P2 and P5 followed it.
5. **Sweep diffs run alone in the foreground, some against the wrong base: about 12 critical-path minutes** (medium confidence).
   - Alone in the foreground: P1 call 56 (3.1 min), P3 call 81 (4.3 min with the truth check), P4 call 52 (2.6 min), P6 calls 63 and 64, P7 in call 67, P8 call 48 (2.5 min).
   - Twice for one cluster: P5 (calls 69 and 71), P6 (63 and 64) and P8 (48 and 49) compared with the fork from `main` first, whose diff holds the earlier phases' changes too, and then with `--base HEAD`.
   - The `sweep` warning asks for the background, but it fires on the first `sweep` call, so in P4, P6, P7 and P8 it came with a diff already running in the foreground.
6. **A full `verify` failed on checks that take seconds: about 8 critical-path minutes and 120k** (high confidence on the cause).
   - P1: `word-test.test.ts` and `claims-solved.test.ts` failed (call 60), and the full `verify` ran again (calls 68 and 70, 4.4 min).
   - P8: only `lint inventory sides` failed (call 65), and it ran again (3.6 min).
   - P6: only `lint inventory sides` failed (call 89). The fix took calls 93 to 97 at 285k of context, and the phase ended with no full `verify` after it.
   - `word-test.test.ts` takes about 2 s alone, the lint 8 s, and `claims-solved.test.ts` about 100 s. The `interpret-tests` warning came at each phase's first engine edit and names none of them.
7. **A known baseline failure settled after the last full `verify`: about 5 critical-path minutes** (high confidence). The stale claim stamp on `topic.md#topic-return` was in the baseline from P3 on, and it fails `npm run build`, a Done item. P8 settled it only after its full `verify` (calls 69 to 73), so `verify -- --since origin/main --reuse` had nothing to reuse and ran whole (call 74, 292 s).

## Sketch

1. **For finding 1:** a record under the open opportunity; its entry already weighs a read hook.
   - **Confidence:** medium
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 200k weighted tokens per run
2. **For finding 2:** no new fix. `docs/backlog/follow-ups.md` holds it (`solver-wrong-answers`, phase 4): the launch passes `--ended` when the worktree holds uncommitted changes and the phase has no report.
   - **Confidence:** high
   - **Tier:** needs-user: it changes the runner's machinery, and it is already a follow-up
3. **For finding 3:** in `docs/meta/procedures/conducting.md`, where it says how an owner under the driver session waits, add to the sentence on foreground checks that `verify -- --wait` does not wait for a scoped check, so a scoped check never goes to the background. `docs/backlog/follow-ups.md` already holds the change to the script's own output.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /sleep \d+; *tail/` or `phase-owner: bash /verify -- --wait/`
4. **For finding 4:** a record under the known cause. The rule is in `phase-owner.md`, inside a long bullet, and three of eight owners missed it.
   - **Confidence:** medium
   - **Tier:** opportunity: scoped-verify-before-full-verify, about 14 critical-path minutes per run
5. **For finding 5:** in `scripts/hooks/procedure-at-edit.mjs`, move the sentence on running the diff in the background from the `sweep` warning to `interpret-tests`, which fires at the first engine edit, before any sweep. Add there: in a phase after the story's first, compare with `--base HEAD` before the cluster's commit, and leave the diff against the fork to the landing.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /sweep -- --diff/`
6. **For finding 6:** in the same `interpret-tests` warning, add `src/interpret/word-test.test.ts` to the named tests and `npm run -s lint:inventory-sides` (8 s) before each commit, and say to run `src/grammar/claims-solved.test.ts` (about 100 s) once before the full `verify`.
   - **Confidence:** high
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/interpret/*.ts`
7. **For finding 7:** `phase-owner.md` already says to settle noticed faults before the landing's full `verify`. When the opportunity is built, its sentence should also name the failures still open in the baseline.
   - **Confidence:** medium
   - **Tier:** opportunity: noticed-fault-settled-after-full-verify, about 5 critical-path minutes per run

## Open questions

- **How should the last cluster's double check stop (sketch 4)?** (a) A bullet of its own in `phase-owner.md`. (b) A nudge on `verify -- --changed` once the context warning has fired, since the phase then ends with this cluster. **Recommendation (medium):** (b), since the sentence is already there and was missed. It would have caught P7, whose check ran at 295k, and perhaps not P3, which ran it at 90k after a compaction.

## Ledger watch

OPT-051: helped, 2 `diagnose-background` fires (P1 at call 60, P4 at call 25); neither owner ran `ps` or a second copy of the check, though P4 slept once (call 30); 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-060: not exercised, the owners only appended to `follow-ups.md`; none ran `--stale`
OPT-065: no effect, 2 fires (P3 and P6); P3 made no later chain, but P6 made one of three one-lookup turns after its fire (calls 92 to 95, 67k)
OPT-071: no effect, P6's later chain (calls 92 to 95, 67k) drew no second nudge
OPT-081: helped, P4's second owner found the lost session's 14 uncommitted files, read their diff (calls 13 and 16) and only then ran a test (call 25); nothing ran away
OPT-083: not exercised, the guard stopped no job; the matched line is about the word test crashing on code not yet type-checked
OPT-094: no effect, 1 deny (P4 call 14, a saved diff); the owner read the same file again with `limit: 870` (call 16, 19k tokens, 111k of carry)
OPT-107: not exercised, no wave of leaves; each owner numbered its own rows
OPT-123: not exercised, no owner past 150k made 10 one-search lookup turns
OPT-130: not exercised, the 1 deny was for a saved tool output, not a page
OPT-151: not exercised, no call hung on an empty file list
OPT-152: no effect, the machine restarted during P4 (its last call was at 04:55 UTC, then 5.1 minutes in no transcript), and the pack has no *Machine stops* section
OPT-154: no effect, P3 ran `--changed --lints` first (call 98), fixed what it found, and its scoped check then failed on no lint; but P6 and P8 ran no lint round, and their full `verify` failed only on `lint inventory sides` (P8 ran it again, 3.6 min)
OPT-161: not exercised, no full `verify` failed on a test the recording step had named
OPT-173: not exercised, no test or probe turned on a question's *we*
OPT-188: helped, the owners probed the failing sentences before their first engine edit (P1 call 26 before 37, P3 call 35 before 44, P4 call 24 before 43, P7 call 11 before 38), and none ran `engine-diff`
OPT-193: no effect, 2 of about 14 `--prose` calls used `--grep` (P2 call 43, P4 call 55); P2 call 14 printed three hook sections whole (28k characters, 46k of carry)
OPT-194: no effect, P5 (call 71) and P8 (call 49) ran a sweep in the background, but eight or more ran alone in the foreground, about 12 minutes; the warning came with the first sweep already running in P4, P6, P7 and P8
OPT-195: not exercised, no owner printed a list of over 100 examples to sort by hand
OPT-196: not exercised, no full `verify` went out beside a commit that failed
OPT-201: no effect, P2 and P5 drafted their handoffs during the full `verify` (calls 66 and 82), but P6 read for C6 at 238k to 262k during a scoped check (calls 72 to 79) and left most of C6 to P7
OPT-204: helped, the warning came at the first engine edit, and no full `verify` failed on a test it names; it names neither `word-test.test.ts` nor `claims-solved.test.ts`, which failed P1's, and P7's scoped check failed on a stale golden of `translate.test.ts`, which it does name
OPT-207: harm, by its **Harm:** line: it fired in P4 (call 25), P6 (call 57) and P7 (call 56) on calls whose later commands only read the log or the diff; the cost was only the warning's text. P7 call 67 then still joined `npm test`, the sweep and the scoped check with `;`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-202: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing

## Sizes

The first estimate was 2, a retro raised it to 5, phase 1's map kept 5, and the story ran 8. The map paired C2 with C3 and C6 with C7, but each cause of a wrong answer took a context of its own: a cluster sized at about 80k grew by 240k to 390k.

- `solver-truth-pairs`: 2 to 3. It sorts each difference between pairs of rules to its cause against the pages, the cost that ran over here. Below the ratio's 8, since a cause that needs more than a small change becomes a story.
- `every-day-and-per-day`: 2 to 4. It settles solver encodings for a time after a restrictor and beside a divider, then teaches them on several pages with drills and helper cases. C5, the like cluster here, took a phase for the solver part alone.
- `solver-laws`: left at 2. It was raised from 1 for this same cost, and a break it does not fix becomes a story.
- `solver-truth-rest`: left at 6. It judges rows from their sections and hands on what it does not fix, and 6 was set for that.
- `event-roots-walking-walks`: left at 2. It builds one stated rule and fills one column.
- The other open stories: left alone. By their part lines, none settles solver answers against the pages one cause at a time.
