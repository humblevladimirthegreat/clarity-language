# Tips from the run of `hooks-and-procedure-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

One phase, no subagents, 66 minutes, 2.1M weighted tokens, $6.26. P1 is `a24d33df`.

## Problem

Token findings:

1. **The owner read hook files, and a test, whole while mapping** (P1 calls 8, 9, 11, 16 and 17): about 205k weighted tokens of carry, of which about 105k avoidable (medium confidence).
   - `src/hooks/procedure-at-edit.mjs` (611 lines, 63k) got an edit of 44 changed lines in a few places, and `src/hooks/count-calls.mjs` (364 lines, 34k) one of 5 lines. An outline and the named functions would have cost about 35k for both.
   - 330 lines of `context-threshold.test.ts` (37k), and `shell-folders.mjs` with `shell-writes.mjs` (33k), were read for their shape and their exports; about 30k would do.
   - `context-threshold.mjs` (38k) was needed: four items redesigned it together.

Time findings:

2. **A rehearsal that had stopped ran on to its 15 minute cap and gave no reason** (P1 calls 66 to 73): about 18 critical-path minutes avoidable (high confidence).
   - `npm run rehearse -- mind-map-node-font` started at 09:57. The gate of its first phase failed on `lint meta docs` after 15 seconds, and the runner recorded the stop after about 4 minutes. With no other story ready, the runner then stayed up, and the cap ended it at 10:12 with exit 124 and no reason.
   - The stop's own text names a missing phase report, since the stand-in agent can't fix anything. So the owner ran it all again with `--keep` (6.6 minutes, then stopped by hand) to read the gate's log in the clone.
   - The fault was one sentence in the runner's `agents/phase-owner.md`. Ending at the failed gate, with its lines, would have cost under 5 minutes before the fix. The third rehearsal (4.1 minutes) was needed.
3. **The runner's whole `npm run check` ran three times** (P1 calls 58, 62 and 76): about 13 critical-path minutes, of which about 8 avoidable (medium confidence).
   - The first (4.5 minutes) failed on `src/lib/backlog-store-scan.test.ts`, a scan that the test files picked by hand for C1 had not included.
   - The second (4.1 minutes) passed before the rehearsal, and the third (about 4.5) repeated it after the one sentence that the rehearsal had asked for.

## Sketch

1. **For finding 1:** the read hook that the open opportunity describes, which answers a long read of a code file before the preflight commit with its outline. Low confidence on the shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 105k weighted tokens per run`
2. **For finding 2:** the phase owner's item in `docs/backlog/follow-ups.md` already asks that `.runner/node_modules/story-runner/src/lib/rehearsal.ts` end once the rehearsed story is stopped, with the reason and the gate's log. One detail to add to it: end at the first gate that fails, since the stand-in agent can never fix it. High confidence on the cause, medium on the shape.
   **Tier:** `needs-user: it changes how a script of the runner ends, which is no kind on the unattended list, and a follow-up item already holds it`
   **Probe:** `phase-owner: bash /npm run (?:-s )?rehearse -- (?!--)\S/`
3. **For finding 3:** `npm test -- --changed` in the runner's repository, as the open opportunity describes: the tests of the changed files, those that import them, and the tests that scan every file. The owner runs it before each cluster's commit, and `npm run check` once, after the rehearsal. Medium confidence.
   **Tier:** `opportunity: runner-repository-has-no-scoped-check, about 8 critical-path minutes per run that changes the runner`

## Open questions

- **Finding 2: where does the rehearsal learn that its story stopped?**
  - (a) `rehearse` follows the log or the clone's store while the runner runs, and ends the runner at the failed gate or the stop.
  - (b) The runner gets a flag that makes it exit when a story stops and none is ready.
  - **Recommendation:** (a), medium confidence: it stays inside `rehearsal.ts`, and a real run must stay up after a stop.

## Ledger watch

OPT-154: helped, the one scoped check of C4 and C5 was `verify -- --changed --lints` (call 56, 92 s, passed), no full scoped check ran, and the full `verify` passed first time
OPT-161: not exercised, the one recording (call 56, one test file) named no failing test
OPT-195: not exercised, no list of over 100 examples was sorted; the scripts were edits of code
OPT-295: not exercised, no `read-records` check ran; the probe matched the text of a recipe edit
OPT-296: not exercised, no `read-records` check ran; the probe matched the text of a recipe edit
OPT-299: not exercised, the matched import was in the runner's own repository, not across the edge
OPT-317: not exercised, trigger not met: the only scoped check was a 92 s lint round
OPT-327: not exercised, one test file was recorded
OPT-347: not exercised, the closing `verify -- --since main` came after the commit (call 79)
OPT-348: helped, the lint round ran on the last cluster's edits (call 56, 92 s), and the full `verify` passed at the first try (346 s)
RUN-051: helped, 2 `diagnose-background` fires, both on the rehearsals; after the first the owner read its log, after the second it stopped the task, and no heredoc call hung
RUN-065: helped, 1 fire (10:13, near call 70), after which the next lookup shared a turn (calls 72 and 73) and no chain was flagged
RUN-071: helped, 1 fire, and no one-lookup chain of three or more turns after it
RUN-123: not exercised, trigger not met: no run of 10 one-search turns past 150k
RUN-151: not exercised, trigger not met: no call hung on an empty file list
RUN-152: not exercised, the pack has no *Machine stops* section, and no wait looked like a stop
RUN-298: not exercised, no item asked for a faster step
RUN-304: not exercised, no runner test file hung; some calls put `timeout` around `npm test`
RUN-309: not exercised, the one phase started from no handoff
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
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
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
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-311: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
OPT-334: not exercised, probe matched nothing
OPT-335: not exercised, probe matched nothing
OPT-336: not exercised, probe matched nothing
OPT-337: not exercised, probe matched nothing
OPT-338: not exercised, probe matched nothing
OPT-339: not exercised, probe matched nothing
OPT-340: not exercised, probe matched nothing
OPT-341: not exercised, probe matched nothing
OPT-342: not exercised, probe matched nothing
OPT-343: not exercised, probe matched nothing
OPT-344: not exercised, probe matched nothing
OPT-345: not exercised, probe matched nothing
OPT-346: not exercised, probe matched nothing
OPT-349: not exercised, probe matched nothing
OPT-350: not exercised, probe matched nothing
OPT-351: not exercised, probe matched nothing
OPT-352: not exercised, probe matched nothing
OPT-353: not exercised, probe matched nothing
OPT-354: not exercised, probe matched nothing
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-060: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-081: not exercised, probe matched nothing
RUN-083: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-085: not exercised, probe matched nothing
RUN-093: not exercised, probe matched nothing
RUN-094: not exercised, probe matched nothing
RUN-095: not exercised, probe matched nothing
RUN-096: not exercised, probe matched nothing
RUN-097: not exercised, probe matched nothing
RUN-098: not exercised, probe matched nothing
RUN-101: not exercised, probe matched nothing
RUN-103: not exercised, probe matched nothing
RUN-104: not exercised, probe matched nothing
RUN-110: not exercised, probe matched nothing
RUN-111: not exercised, probe matched nothing
RUN-112: not exercised, probe matched nothing
RUN-119: not exercised, probe matched nothing
RUN-121: not exercised, probe matched nothing
RUN-132: not exercised, probe matched nothing
RUN-150: not exercised, probe matched nothing
RUN-196: not exercised, probe matched nothing
RUN-197: not exercised, probe matched nothing
RUN-198: not exercised, probe matched nothing
RUN-206: not exercised, probe matched nothing
RUN-209: not exercised, probe matched nothing
RUN-214: not exercised, probe matched nothing
RUN-242: not exercised, probe matched nothing
RUN-247: not exercised, probe matched nothing
RUN-248: not exercised, probe matched nothing
RUN-250: not exercised, probe matched nothing
RUN-251: not exercised, probe matched nothing
RUN-253: not exercised, probe matched nothing
RUN-259: not exercised, probe matched nothing
RUN-268: not exercised, probe matched nothing
RUN-269: not exercised, probe matched nothing
RUN-273: not exercised, probe matched nothing
RUN-274: not exercised, probe matched nothing
RUN-279: not exercised, probe matched nothing
RUN-280: not exercised, probe matched nothing
RUN-285: not exercised, probe matched nothing
RUN-287: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-301: not exercised, probe matched nothing
RUN-302: not exercised, probe matched nothing
RUN-303: not exercised, probe matched nothing
RUN-305: not exercised, probe matched nothing
RUN-306: not exercised, probe matched nothing
RUN-307: not exercised, probe matched nothing
RUN-308: not exercised, probe matched nothing
