# Tips from the run of runner-ui-done-panel

**Status:** IDEA, 2026-12-18.

The run used one phase, $22.19, 8.43M weighted tokens and 59 min: the owner (a subagent of the driver session, effort `xhigh`) mapped for 58 calls to 172k of context, ran C1 and C2 as leaves side by side (about 20 min), then C3 as a leaf alone (about 18 min), then ran the full verify and fixed three things it found at 220k to 262k of context.

## Problem

Token findings:

4. **C3's DOM test broke another test in its shard.** `scripts/runner-ui-done.test.ts` installed its own happy-dom window and did not put back the global `fetch`. `runner-ui-polls.test.ts` then failed in the same shard. C3's scoped `verify --changed` passed. The full verify caught the failure, and the owner diagnosed and fixed it at 231k-254k of context (calls 95-115, about 600k). The owner's fix, the shared window `scripts/lib/runner-ui-test-dom.ts`, removes this cause for the runner UI's tests. About 400k of the diagnosis would have cost far less in the leaf.

Time findings:

5. **C3 waited for C1 and C2 to land, though it needed only their record shapes.** The handoff made C3 "landable once C1 and C2 are on the branch". The owner sat idle 19.9 min while C1 and C2 ran (gap at 13:56), then 17.7 min while C3 ran alone (gap at 14:18). C3 reads the done record's `changes` and `mergeWaitMs` (C1's schema) and the run line's peaks (C2's schema). The owner could have committed those schema edits first, a few lines settled in the preflight's decisions, and started C3 beside C1 and C2. Avoidable: about 18 critical-path minutes, at low confidence, since C3 may have leaned on more of C1's code than its schema.

## Sketch

4. Add a path warning in `scripts/hooks/procedure-at-edit.mjs` for `scripts/runner-ui*.test.ts`: "install the page's window with `scripts/lib/runner-ui-test-dom.ts`, so the runner UI's DOM tests share one window and put back the globals they replace." Confidence low: the helper may already be enough. **Tier:** deferred: a later retro finds a test that replaced a global and broke another test in its shard. **Probe:** `edit scripts/runner-ui*.test.ts`
5. Add a sentence under *Choosing your work* in `.claude/agents/phase-owner.md`: "A cluster that builds only on another's record shape waits for that shape, not for its code: commit the schema edit first and start the cluster beside the rest." Confidence low. **Tier:** deferred: a later retro finds an owner idle for 10 min or more on leaves while a cluster that needed only their schemas waited. **Probe:** `report /landable once/i`
