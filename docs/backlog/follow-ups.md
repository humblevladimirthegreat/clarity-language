# Follow-ups

Small fixes someone noticed and left alone: a dead link, a stale name, a page that disagrees with the code, a file past its size limit, a tooling bug with an obvious fix. The `follow-ups.md` standing epic reads this file: when it has a priority and nothing ready, its refill groups similar items into stories and removes the items it wrote ([standing epics](../meta/procedures/backlog.md#follow-ups)).

An item belongs here when it needs no design decision and about one phase of work at most. A design question goes to an epic's **Open decisions** or an idea ([ideas.md](../meta/procedures/ideas.md)); a waste of tokens or time goes to a phase report's *Inefficient* line, or to the retro.

Add an item as one bullet at the end of `## Items`: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where: name the function (or table, or row) and its source file in backticks, as `` `entryLine` in `src/grammar/render-reserved.ts` ``, with the line when known, so that `npm run backlog -- follow-ups-prune --clusters` sees the items that share a file. An urgent item, one that makes a check pass when it should fail, hides a failure or its cause, makes a check fail on `main`, or blocks other work ([the test](../meta/procedures/backlog.md#follow-ups)), carries `**urgent:** <reason>.` right after its head: `- 2026-12-14 (story P2): **urgent:** a check fails on main. <what is wrong and where>`. Git merges this file by keeping both sides' lines (`.gitattributes`).

## Items

- 2026-12-24 (`follow-ups-refill-2026-12-23-2`, phase 1): an item under `## Items` of `docs/backlog/follow-ups.md` may cite a decision of an epic that is deleted later, and nothing says so until a refill quotes the item: `decisionProblems` in `scripts/lib/backlog-decision-check.ts` reads epics and stories only, so the refill's quote fails `scripts/backlog-data.test.ts`, though its rule is to quote word for word. Have the check read the **Source:** files too, so the story that closes the epic meets it, or say in `follow-ups.md#refill` that such a citation is corrected in the item before it is quoted.
