# Tips from agent-ideas-refill-2027-01-02

**Status:** IDEA, 2027-01-02 (retro of `agent-ideas-refill-2027-01-02.md`).
**Related:** [`scripts/lint-anchors.ts`](../../../../scripts/lint-anchors.ts), `agent-ideas.md#refill`

One phase with no subagents, then the auditor: 2.2M weighted tokens, $7.36, 13 minutes for the phase and 4 for the audit. No gap over 2 minutes and no lock wait, so there is no time finding. The effort (`xhigh`, the refill's own) fitted: the owner settled decisions that no check reads. Savings are estimates.

## Problem

Token findings:

1. **The stories' faults came out in two rounds, the second after both commits** (phase 1 calls 49, 50, 54 and 56): **about 115k weighted, about 70k avoidable** (high confidence on the cause, medium on the amount).
   - The tests in call 49 failed on the shape of the decisions (a **Class:** line that is no test of its class, lines at column 0 inside an item), and call 50 fixed them (44k).
   - `verify -- --since main` in call 53, after the S and C commits, then failed on one dead anchor in a story that call 49 had already written. Calls 54 and 56 traced and fixed it (71k, at about 290k of context).
   - The anchor was not dead. `solver-reads-taught-words.md` quotes an idea that cites the grammar page as `` `joins.md#clause-joins` ``, and the lint looks a cite in backticks up among the backlog files alone, where an idea file is also named `joins.md`.
   - **Should have cost:** one round, about 45k: `lint:anchors` takes about a second and could have run beside the tests in call 49.
2. **The owner printed whole what the refill section answers with less** (phase 1): **about 90k weighted avoidable** (medium confidence on the cause, low on the amount). The phase report's *Inefficient* line names it too.
   - Whole grammar sections: calls 30 and 31 printed the prose of 13 sections (12k tokens, 46k of carry), where step 4 of the refill's ideas asks for the agent summaries. About 35k avoidable.
   - Procedure sections it had little use for: `conducting land-story` (call 23), `conducting commit` beside the decisions page (call 16), and `planning size-story write-story` with the auditor's section (call 21). They are part of 78k of carry, about 30k of it avoidable.
   - Done stories and the last refill's commit: calls 19, 22, 26 and 40, about 25k avoidable, though the section rules a done story out as a model (OPT-343).

Below the threshold, but an open opportunity:

3. **A commit refused after a piped check** (phase 1 call 55, sent again as call 56): **33k weighted**. The call joined `npm run -s lint:anchors 2>&1 | tail -2` to the commit with `;`.

## Sketch

1. **For finding 1:** in step 5 of `agent-ideas.md#the-stories` (`docs/backlog/epics/agent-ideas.md`), run `npm run -s lint:anchors` with the backlog tests before the S commit, so that both kinds of fault show in one round.
   - **Confidence:** high on the saving, medium on the carrier (open question 1)
   - **Tier:** needs-user: it adds a check to a recipe, which is no kind on the unattended list
   - **Probe:** `phase-owner: bash /lint:anchors/`
2. **For finding 2:** in step 4 of `agent-ideas.md#the-ideas`, say that a section's prose is printed only when its summary leaves an option open, and then with `npm run -s outline -- --prose PAGE#ID --grep WORD`. OPT-343 already put a sentence there on source files and done stories, and this was its first exercised refill, so a second sentence should wait for evidence.
   - **Confidence:** medium
   - **Tier:** deferred: a later refill of `agent-ideas.md` again prints the prose of 10 or more grammar sections whole
   - **Probe:** `phase-owner: bash /outline -- --prose [^;&|]*\.md#[^;&|]*\.md#/`
3. **For finding 3:** the fix its ledger entry holds (show the shape that passes in the *commit* section of the runner's `conducting.md`). The owner had printed that section in call 16, which lowers the confidence in that fix.
   - **Confidence:** low
   - **Tier:** opportunity: commit-refused-after-piped-check, 33k weighted tokens

## Open questions

1. **Where to stop the false dead anchor.** (a) The step in sketch 1, which also shows a real dead cite early. (b) `deadBacklogCites` in `scripts/lint-anchors.ts` skips a name that a page outside the backlog also has. Its comment already promises that (*whose name only backlog files … have*), but the code looks at the backlog files alone. The cost is that a wrong cite of a backlog file passes when another page has its name. **Recommendation:** both: (b) ends this fault for every story that quotes an idea, and (a) is one short command (medium confidence).

## Ledger watch

- OPT-154: not exercised, no `--changed` run; the matches are story text
- OPT-195: not exercised, the scripts wrote stories and no list of examples was sorted
- OPT-218: no effect, phase 1 call 27 printed the summaries of four pages with no `--grep` (3k tokens, 11k of carry)
- OPT-261: not exercised, `engine-diff` never ran; the matches are story text
- OPT-264: not exercised, no fixture edited; the match is story text
- OPT-317: not exercised, no scoped check ran; the matches are story text
- OPT-323: not exercised, `coverage.test.ts` did not run; the match is a folder name in the auditor's loop
- OPT-343: helped, phase 1 opened no source file (about 46k of carry in the refill it came from), but still printed done stories in calls 19, 22 and 40
- OPT-347: not exercised, both `verify -- --since main` runs (calls 53 and 56) came after their commits
- OPT-353: not exercised, no claim written; the matches are module names in the auditor's import counts
- OPT-355: not exercised, the hook fired once, for the auditor, and the phase owner read no grammar rows
- RUN-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call hung
- RUN-152: not exercised, the pack has no *Machine stops* section and no long wait
- RUN-285: not exercised, the `--cluster` calls sized stories to write, and no code changed
- RUN-309: not exercised, the match is the owner writing its own first handoff; one phase
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-161: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-311: not exercised, probe matched nothing
- OPT-313: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
- OPT-320: not exercised, probe matched nothing
- OPT-321: not exercised, probe matched nothing
- OPT-322: not exercised, probe matched nothing
- OPT-324: not exercised, probe matched nothing
- OPT-325: not exercised, probe matched nothing
- OPT-326: not exercised, probe matched nothing
- OPT-327: not exercised, probe matched nothing
- OPT-328: not exercised, probe matched nothing
- OPT-329: not exercised, probe matched nothing
- OPT-330: not exercised, probe matched nothing
- OPT-332: not exercised, probe matched nothing
- OPT-333: not exercised, probe matched nothing
- OPT-334: not exercised, probe matched nothing
- OPT-335: not exercised, probe matched nothing
- OPT-336: not exercised, probe matched nothing
- OPT-337: not exercised, probe matched nothing
- OPT-338: not exercised, probe matched nothing
- OPT-339: not exercised, probe matched nothing
- OPT-340: not exercised, probe matched nothing
- OPT-341: not exercised, probe matched nothing
- OPT-342: not exercised, probe matched nothing
- OPT-344: not exercised, probe matched nothing
- OPT-345: not exercised, probe matched nothing
- OPT-346: not exercised, probe matched nothing
- OPT-350: not exercised, probe matched nothing
- OPT-351: not exercised, probe matched nothing
- OPT-352: not exercised, probe matched nothing
- OPT-354: not exercised, probe matched nothing
- OPT-356: not exercised, probe matched nothing
- RUN-026: not exercised, probe matched nothing
- RUN-027: not exercised, probe matched nothing
- RUN-038: not exercised, probe matched nothing
- RUN-060: not exercised, probe matched nothing
- RUN-062: not exercised, probe matched nothing
- RUN-065: not exercised, probe matched nothing
- RUN-071: not exercised, probe matched nothing
- RUN-074: not exercised, probe matched nothing
- RUN-075: not exercised, probe matched nothing
- RUN-081: not exercised, probe matched nothing
- RUN-083: not exercised, probe matched nothing
- RUN-084: not exercised, probe matched nothing
- RUN-085: not exercised, probe matched nothing
- RUN-093: not exercised, probe matched nothing
- RUN-094: not exercised, probe matched nothing
- RUN-095: not exercised, probe matched nothing
- RUN-096: not exercised, probe matched nothing
- RUN-097: not exercised, probe matched nothing
- RUN-098: not exercised, probe matched nothing
- RUN-101: not exercised, probe matched nothing
- RUN-103: not exercised, probe matched nothing
- RUN-104: not exercised, probe matched nothing
- RUN-110: not exercised, probe matched nothing
- RUN-111: not exercised, probe matched nothing
- RUN-112: not exercised, probe matched nothing
- RUN-119: not exercised, probe matched nothing
- RUN-121: not exercised, probe matched nothing
- RUN-123: not exercised, probe matched nothing
- RUN-132: not exercised, probe matched nothing
- RUN-150: not exercised, probe matched nothing
- RUN-151: not exercised, probe matched nothing
- RUN-196: not exercised, probe matched nothing
- RUN-197: not exercised, probe matched nothing
- RUN-198: not exercised, probe matched nothing
- RUN-206: not exercised, probe matched nothing
- RUN-209: not exercised, probe matched nothing
- RUN-214: not exercised, probe matched nothing
- RUN-242: not exercised, probe matched nothing
- RUN-247: not exercised, probe matched nothing
- RUN-248: not exercised, probe matched nothing
- RUN-250: not exercised, probe matched nothing
- RUN-251: not exercised, probe matched nothing
- RUN-253: not exercised, probe matched nothing
- RUN-259: not exercised, probe matched nothing
- RUN-268: not exercised, probe matched nothing
- RUN-269: not exercised, probe matched nothing
- RUN-273: not exercised, probe matched nothing
- RUN-274: not exercised, probe matched nothing
- RUN-279: not exercised, probe matched nothing
- RUN-280: not exercised, probe matched nothing
- RUN-287: not exercised, probe matched nothing
- RUN-289: not exercised, probe matched nothing
- RUN-298: not exercised, probe matched nothing
- RUN-301: not exercised, probe matched nothing
- RUN-302: not exercised, probe matched nothing
- RUN-303: not exercised, probe matched nothing
- RUN-304: not exercised, probe matched nothing
- RUN-305: not exercised, probe matched nothing
- RUN-306: not exercised, probe matched nothing
- RUN-307: not exercised, probe matched nothing
- RUN-308: not exercised, probe matched nothing
