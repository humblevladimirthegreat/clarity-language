# Tips from the run of `rulings-replies-and-stand-ins.md`

**Status:** IDEA, 2027-01-01 (retro of `rulings-replies-and-stand-ins.md`).

Two phases, three owner sessions, four small `Explore` subagents: 7.6M weighted tokens, $22.23, 138 minutes of phases. P1 is `ac0d5f9b`. P2 is P2a (`aef64f69`, parked on the user's decisions) and P2b (`a6af3ac4`). Savings are estimates.

## Problem

Token findings:

1. **Owners searched for who settles the blocking decisions** (high confidence on the cause, medium on the amount).
   - The story's **Audit:** line says that decisions 4 and 6 are "the user's at any confidence in this epic", and `agent-ideas.md#settled-decisions` says the same. The runner's `decisions.md#high-confidence-blocking` says that an owner accepts a blocking decision at high confidence, and names no such exception.
   - P1, calls 6 to 10, 12 and 13 (about 185k of carry): the decision procedure, the store's log, two sibling stories and an old handoff. It then accepted both decisions, and raised 6 from medium to high. P2a, calls 9 to 15 (about 105k), read much of the same again, took that back, and parked.
   - About 290k, where the procedure, the epic's section and the story's own lines would have cost about 90k: 200k avoidable. Nothing was built on the wrong acceptance.
2. **Wide greps of rows and code while mapping** (medium confidence on the amount).
   - P1 calls 14, 17, 18 and 21 (132k of carry), P2a calls 16, 20, 21 and 39 (73k), P2b calls 12, 35, 40, 41 and 44 (172k). Most print whole row lines of `src/grammar/`, or every use of a name in several folders.
   - About 375k, where counts per file and then the lines of the files that matter would have cost about 185k: 190k avoidable.
3. **The reply reader read nearly whole** (medium confidence).
   - P2b calls 18, 19, 37 and 39 printed most of `src/interpret/reply-clause.ts` and `src/interpret/read-reply.ts` (178k of carry). C4 changed about 120 lines of the two, and P1's handoff named their main functions with lines.
   - About 80k would have done: 100k avoidable.

Time findings:

4. **Two full `verify` runs failed on lints that take seconds** (high confidence).
   - P2a call 78 (477 s) failed only on `lint form literals` and `lint ageben marks`, both from one pattern in `src/parse/parse.test.ts`. The fix took calls 79 to 82, with a scoped check (80 s), and the full run ran again (call 84, 118 s).
   - P2b call 114 (398 s) failed only on `lint agent summaries`: the owner's last run of that lint came before its last edit of the summary. The fix took calls 115 to 121, and the full run ran again (call 122, 291 s).
   - The reruns took 6.8 minutes, and the turns between about 4: about 9 minutes and 170k avoidable. The three lints took 14 seconds together when this retro ran them.
5. **A scoped check started just under the context threshold** (high confidence).
   - P1 call 61: `verify -- --changed` on C1 at 295k of 300k, for 501 s with nothing beside it. C1 was the last cluster the phase built, and the full `verify` (call 80, 450 s) checked it again. The warning that says to skip the scoped check came after it, at 304k.
   - It failed only on `grammar rows` and `lint ageben`: a teaching example that its page lacked, and claims no reader had compared. `grammar-rows -- --check` shows both in under a minute.
   - About 8 minutes avoidable.

Not findings:

- **The 35 minutes between P2a and P2b:** the story waited for the user's answers.
- **The start baselines' waits for the heavy slot** (4.6 and 4.7 minutes): they ran beside the owners' mapping.
- **P2b going to 366k of context:** it passed the threshold inside C4, which it had to finish.

## Sketch

1. **For finding 1:** add one bullet to *Accepted at high confidence* (`#high-confidence-blocking`) in the runner's `docs/decisions.md`: a decision that the epic or the story keeps for the user, as in *the user's at any confidence*, waits for the user, whatever its recommendation. The owner then builds the other clusters, and parks on it. Confidence: high on the cause, medium on the saving.
   - **Tier:** needs-user: it changes a decision class, in an installed package
   - **Probe:** `phase-owner: bash /procedure -- decisions settle-decision/`
2. **For finding 2:** the fixes the open opportunity already lists; this run adds the row lines of `src/grammar/`, which are long and mostly quotes. Confidence: medium on the cause, low on the saving.
   - **Tier:** opportunity: wide-greps-while-mapping, about 190k weighted tokens
3. **For finding 3:** the fixes the open opportunity already lists. Confidence: medium.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens
4. **For finding 4, the test file:** a new warning `test-lints` in `scripts/hooks/edit-advice.mjs`, for an edit of a `*.test.ts` file under `src/`: before the next verify, run `npm run -s lint:form-literals && npm run -s lint:ageben-marks` (about 10 seconds), since a full `verify` reports them only after all its tests; in a pattern, write each word out, not its letters. Add its case to `scripts/hooks/edit-advice.test.ts`. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/**/*.test.ts` or `phase-owner: bash /lint:(?:form-literals|ageben-marks)/`
5. **For finding 4, the summary:** in the `grammar-row-edit` warning of the same file, add to the line that starts the next verify: when the edit changed a summary's sentence, join `npm run -s lint:agent-summaries` (about 5 seconds) in front of it, again after each later edit. The `grammar-markdown` warning names that lint only for an edit of the page, while the sentence stands on the row. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /lint:agent-summaries/`
6. **For finding 5:** the fix the open opportunity lists: a note from `src/hooks/context-threshold.mjs` of the runner once little room is left. `docs/backlog/follow-ups.md` holds it, from `tips-from_runner-own-folder.md` sketch 5, so write no second item. Confidence: high on the cause, medium on the fix.
   - **Tier:** opportunity: scoped-check-just-before-the-threshold, about 8 critical-path minutes

## Open questions

1. **Where should sketch 1's rule stand?**
   - (a) In the runner's `decisions.md`, where the owner reads that it may accept.
   - (b) In the launch prompt, which would name the open decisions that wait for the user.
   - **Recommendation:** (a) (medium confidence). P1 had looked up the epic's section and read the story, and still accepted under the procedure; (b) needs a change to the runner's machinery.

## Ledger watch

OPT-154: no effect, P1's scoped check (call 61, 499 s) ran with no `--lints` before it and failed only on `grammar rows` and `lint ageben`; P2b ran `--changed --lints` (call 117) only after a full `verify` had failed on a lint
OPT-161: not exercised, the two failed full `verify` runs failed on lints, not on a test that a recording had named
OPT-176: helped, P1 (calls 26 and 29) and P2b (calls 111 and 112) ran `scripts/backlog-data.test.ts`, and no `verify` failed on it
OPT-195: not exercised, no owner was seen sorting a list of over 100 examples by hand; the probe matched other scratch scripts
OPT-207: no effect, after the warning P2b call 89 still followed `grammar-rows -- --check` with `;`: it exited 1, and the tests ran on, in a call of 121 s
OPT-218: no effect, P1 call 15 printed the summaries of six pages with no `--grep` (8k tokens, 57k of carry)
OPT-254: not exercised, no row check or `verify` was seen failing on a cite; P1's scoped check failed on a teaching example that its page lacked
OPT-260: helped, P2b's background chain ended with exit 1 (call 85), and the owner read the claims, the sweep and `engine-diff` each in its own log (calls 90, 94 and 95)
OPT-261: not exercised, trigger not met: `engine-diff` led to no change taken back
OPT-266: not exercised, trigger not met: one search for one section (P2b call 87)
OPT-282: not exercised, `--claims` ran only with `--brief`, for a reader
OPT-310: helped, after the warning P2b's later rounds of claims (calls 71 to 84) left the type check out; P1 still joined the two in calls 54 and 55
OPT-311: not exercised, trigger not met: no full `verify` failed on stale read-by blocks
OPT-312: helped, P1 and P2b ran whole claims in the background (calls 56, 72 and 85) and their later rounds with `--only`; P2a, which got no such warning, ran the solver's claims and the sweep in the foreground (calls 65 and 66, 7 minutes)
OPT-314: helped, P1 (call 60), P2a (call 59) and P2b (calls 60, 74 and 89) named `truth-check.test.ts` in their tests before the full `verify`, and none failed on the import test
OPT-317: promote, trigger met: P1's scoped check of 499 s (call 61, 142 test files) was on C1, the only cluster the phase built, and its full `verify` (call 80) followed; the output was redirected and read at its end, which would have hidden a line printed before the tests
OPT-318: no effect, P1's handoff held the sentences of decisions 2 and 3 and of `D-89`, and P2a still printed the sections of both decisions (calls 22, 24, 34 and 36)
OPT-327: not exercised, each recording was of one to four tests
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
