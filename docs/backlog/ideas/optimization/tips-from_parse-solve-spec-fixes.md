# Tips from the parse-solve-spec-fixes run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `parse-solve-spec-fixes.md` (a first planning at 22:15 UTC that blocked on a user decision, a second planning after a 123-minute hold, then phase 1 at about 00:20 UTC on 2026-12-09).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [planning.md, what a plan holds](../../../meta/procedures/planning.md#what-a-plan-holds)

## Problem

The run cost about 2.0M weighted tokens ($6.68). Planner `5000caf1` cost 694k with its six research units, and blocked on step 4 (a span as a `bl-` body), which needed the user. Planner `5e853d5e` cost 362k after the user's decision. The phase 1 conductor `10ab5a4d` and its six workers cost 974k. Planning took 3 + 3 minutes and phase 1 took 10. The 123-minute gap between the two planners was the user's hold on a real decision, which the task needed. No time cause reached 5 minutes of the critical path.

Two causes passed the bar, both on tokens.

1. **The relaunched planner redid the blocked planner's research** (planner `5e853d5e`, calls 9 to 14 and 17). The first planner's six `Explore` units had already answered the word-shape memo, readback, lending fixture, `conversationLog`, topic-gloss and `bl-` questions. Those answers lived only in its context, and its `blocked` result in `tmp/state/queues/parse-solve-spec-fixes-planner.json` holds only the decision. The second planner read that result (call 2) and then grepped and sliced the same code again: `isQuestionForce` (planner 1's call 15 too), `word-shape-rows.ts`, `lending`, `readback.ts`, `cli.ts`, `spec/ir.ts`, `render.ts` and the fixture lines. That came to about **130k weighted tokens**: about 107k of API cost plus about 24k of carry. The user's decision only removed step 4; the other eight items' facts were unchanged. Reading saved notes and rechecking a line or two should have cost about 25k, so about **105k** could have been avoided.

2. **Planners read an earlier plan to copy its format** (planner `5000caf1` calls 7 and 8: `git log --grep='planned by the run queue'`, then `git show bc2c12413:docs/plans/ready/runner-fixes.md | head -80`, 7k result carried 21k; planner `5e853d5e` calls 15 and 16: `git show $h:docs/plans/ready/backlog-brief-rules.md`, 200 lines in two reads, carried 16k). Together that is about **85k weighted** across the two planners. The `retro-skip-small-stories` retro found the same cause at about 35k in one planner, so it repeats from run to run. `planning.md` describes the header lines and the plan section's parts in prose and rules but gives no skeleton to copy. So every planner fetches a finished plan, and the newest one it finds has nothing to do with its story. A skeleton of about 30 lines read in place should cost about 5k per planner.

## Sketch

1. **A blocked planner saves its research; a relaunched planner reads it.** In `.claude/agents/planner.md`, under the blocked result: before writing `{ "outcome": "blocked" … }`, write `tmp/state/queues/<id>-planner-notes.md`, with one short paragraph per research question, giving its answer and the paths, symbols and line numbers behind it, as the units returned them. At the start, beside the kept-plan check: when the result file says `blocked` and the notes file exists, read the notes and the epic's settled decision, start research units only for questions the decision changed, and re-check a cited line only where the plan quotes it. Medium confidence: it relies on `run-queue` leaving `tmp/state/queues/` alone between the two launches, which it did in this run (the second planner read the first one's result file).
   **Tier:** needs-user: `planner.md` is not among the agent files an unattended fix may change, and the fix changes how a relaunch after a hold behaves
   **Probe:** `bash /cat tmp\/state\/queues\/\S+-planner\.json/`

2. **A plan skeleton in `planning.md`, so no planner fetches an earlier plan.** In `docs/meta/procedures/planning.md`, *What a plan holds*: add a fenced skeleton of a small lone-story plan of about 25 lines. It would show the header lines, `### Phases` with one `**Phase 1**` bullet and its `Units:` list, `### Units` with one unit (its bold id, agent line, numbered items and **May edit:**), the `### Rule digest` blockquote with its *Reserved* line, then the checks and *Commits*. Follow it with one sentence: *Take a plan's layout from this skeleton and the plan section; do not read an earlier plan for its format.* Add the same clause to `.claude/agents/planner.md` step 1, where it lists what to read in `planning.md`. Medium confidence: the planner already reads `planning.md` in full, so the skeleton costs it about 1k more, against 35k to 50k per planner now.
   **Tier:** needs-user: it adds a template to a procedure page and changes `planner.md`, which is more than wording about how an agent reads
   **Probe:** `bash /git show \S+:docs\/plans\/ready\/\S+\.md/`

## Open questions

- **Where the research notes go (sketch 1).** Options: (a) a separate `<id>-planner-notes.md` beside the result file; (b) a `research` field in the blocked result JSON; (c) a `## Research` section in the epic's Open decisions entry. (b) mixes prose into a file that `run-queue` parses, and (c) puts planner scratch into a backlog file. **Recommendation:** (a), medium confidence.
- **Wording only, or a skeleton (sketch 2).** A sentence alone (*do not read an earlier plan*) would qualify as unattended procedure wording, but without a skeleton the planner would still want a concrete layout and might guess wrong, which a plan-check revision would then cost. **Recommendation:** the skeleton with the sentence, medium confidence.

## Ledger watch

- OPT-026: not exercised, no runner session ran (a `run-queue` run); the 2 planners read `queues.md` by outline and one 34-line range
- OPT-003: not exercised, probe matched nothing
- OPT-011: not exercised, probe matched nothing
- OPT-016: not exercised, probe matched nothing
- OPT-017: not exercised, probe matched nothing
- OPT-018: not exercised, probe matched nothing
- OPT-023: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-030: not exercised, probe matched nothing
- OPT-031: not exercised, probe matched nothing
- OPT-032: not exercised, probe matched nothing
- OPT-034: not exercised, probe matched nothing
- OPT-035: not exercised, probe matched nothing
- OPT-036: not exercised, probe matched nothing
- OPT-037: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
