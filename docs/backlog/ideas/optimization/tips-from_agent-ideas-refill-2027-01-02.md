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

## Sketch

1. **For finding 1:** in step 5 of `agent-ideas.md#the-stories` (`docs/backlog/epics/agent-ideas.md`), run `npm run -s lint:anchors` with the backlog tests before the S commit, so that both kinds of fault show in one round.
   - **Confidence:** high on the saving, medium on the carrier (open question 1)
   - **Tier:** needs-user: it adds a check to a recipe, which is no kind on the unattended list
   - **Probe:** `phase-owner: bash /lint:anchors/`
2. **For finding 2:** in step 4 of `agent-ideas.md#the-ideas`, say that a section's prose is printed only when its summary leaves an option open, and then with `npm run -s outline -- --prose PAGE#ID --grep WORD`. OPT-343 already put a sentence there on source files and done stories, and this was its first exercised refill, so a second sentence should wait for evidence.
   - **Confidence:** medium
   - **Tier:** deferred: a later refill of `agent-ideas.md` again prints the prose of 10 or more grammar sections whole
   - **Probe:** `phase-owner: bash /outline -- --prose [^;&|]*\.md#[^;&|]*\.md#/`

## Open questions

1. **Where to stop the false dead anchor.** (a) The step in sketch 1, which also shows a real dead cite early. (b) `deadBacklogCites` in `scripts/lint-anchors.ts` skips a name that a page outside the backlog also has. Its comment already promises that (*whose name only backlog files … have*), but the code looks at the backlog files alone. The cost is that a wrong cite of a backlog file passes when another page has its name. **Recommendation:** both: (b) ends this fault for every story that quotes an idea, and (a) is one short command (medium confidence).
