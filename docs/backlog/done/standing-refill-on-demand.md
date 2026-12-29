---
{
  "epic": null,
  "after": [],
  "related": [
    "backlog-store-core"
  ],
  "size": 3,
  "defer_until": null,
  "reload": true
}
---
Stop the runner from refilling standing epics automatically. Instead, the user writes a refill story on demand, with a **New refill** button on the runner UI or `npm run backlog -- refill <epic>`. The story it writes is a lone story at the queue's top level, with no priority. The user then gives it a priority like any other lone story, independently of its standing epic's priority.

**Design authority:** none (tooling only; no grammar, data or site output changes). The user decided this design on 2026-12-08:
- the refill story sits outside its epic, so its priority is separate from the epic's;
- it is written with `priority: null`;
- the back-off is removed entirely;
- each standing epic has at most one open refill story.

Everything else below is a starting point and may change where the code makes a better shape obvious.

**Why.** Today `next` returns a refill whenever a standing epic with a priority has no open story, its **Source:** file has items, and its back-off has passed. The runner then writes the refill story with priority `0` and runs it ([the refill](../../meta/procedures/backlog.md#refill)). The user wants to decide when a refill runs, and to rank it against other work, rather than have the epic's priority decide for them.

**State now.**
- [`scripts/lib/backlog-standing.ts`](../../../.runner/node_modules/story-runner/src/lib/backlog-standing.ts): `RefillDue`, `refillDue`, `backOffUntil`, `STORIES_BACK_OFF`, `refillId`, `refillStoryFront`, `refillPlanText`, `setsPriorityByRule`, `PRIORITY_COMMIT_PREFIX`, and the back-off number parsed by `epicStanding`.
- [`scripts/lib/backlog-queue.ts`](../../../.runner/node_modules/story-runner/src/lib/backlog-queue.ts): the `{ kind: "refill" }` slot pick and `--count`.
- `next` and its `refill` option, in `scripts/lib/backlog.ts`.
- [`scripts/run-queue.ts`](../../../.runner/node_modules/story-runner/src/run-queue.ts): `QueueRun.refills`, the map holding a refill whose file is not written yet, and the pick at about line 899.
- [`scripts/lib/run-queue-planning.ts`](../../../.runner/node_modules/story-runner/src/lib/run-queue-planning.ts): `planRefill`, which writes the story file and then the plan. Planning already branches on `kind === "refill"` (line 90).
- [`scripts/lib/run-queue-standing.ts`](../../../.runner/node_modules/story-runner/src/lib/run-queue-standing.ts): `writeRefillStory`, `writeRefillPlan`, `refillAdded`, `refillOutcome`, and the audit.
- The runner UI: [`scripts/runner-ui.ts`](../../../.runner/node_modules/story-runner/src/runner-ui.ts), and [`scripts/runner-ui/page.ts`](../../../.runner/node_modules/story-runner/src/runner-ui/page.ts), whose epic head shows a `refill <id>` badge at about line 689.
- `scripts/lib/runner-status.ts`.
- The refinement report in `scripts/lib/backlog-refine.ts`.
- Tests in `scripts/lib/backlog-standing.test.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/run-queue*.test.ts`, `scripts/lib/run-queue-*.test.ts` and `scripts/runner-ui.test.ts`.

**The change.**

1. **`next` stops making refills.** A standing epic ranks by its stories like any other epic. With none ready it is passed over, and `--explain` logs `standing, nothing ready`. Remove the `refill` result and option, `RefillDue`, `refillDue`, `backOffUntil`, `STORIES_BACK_OFF`, the `{ kind: "refill" }` slot pick and `QueueRun.refills`. The **Standing:** line keeps only `stories N`. Rewrite the lines of `optimization.md` and `follow-ups.md`, and make `epicStanding` accept only the new form.
2. **A refill story is a lone story that names its standing epic.** It has `epic: null`, `kind: "refill"`, and a new field `standing` holding the standing epic's file name. Every refill path that reads the story's `epic` reads `standing` instead:
   - the plan template and its **Epic:** header line;
   - the follow-ups prune;
   - `refillAdded` and the auditor's epic;
   - the recorded outcome.

   `npm test`'s story checks add these rules:
   - a story with `kind: "refill"` has `epic: null` and a `standing` that names a standing epic in `epics/ready/`;
   - no other story has `standing`;
   - each standing epic has at most one refill story not `done`.

   Done refill stories that still carry `epic` stay as they are; the checks cover only stories not `done`.
3. **Writing one.** `npm run backlog -- refill <epic>` writes `<epic stem>-refill-<date>` (`-2`, `-3`, … when the id is taken) with `priority: null`, one phase, and a body. The body's **Design authority:** line is copied from the epic, so the story meets a lone story's Definition of Ready. The command commits the file alone as `refill <id>: written for <epic>`. It refuses in three cases:
   - the epic is not a standing epic;
   - the epic already has a refill story not `done` (the refusal names it);
   - the epic has a **Source:** line and the source's `## Items` is empty.

   The runner UI's `POST /api/control/refill` calls the same function, with `(runner UI)` at the end of the commit message.
4. **The button.** A standing epic's head in the backlog column gets a **New refill** button in place of today's `refill <id>` badge. When the button would be refused, it is disabled and its title gives the reason (`open refill <id>`, `no follow-up items`). The new story shows at the top level, under the **No priority** divider, with the usual `set` priority input. The epic head also shows the open refill's id as an **open** link, plus the last refill's outcome from its state file, e.g. `last refill 2026-12-05: 3 written, 1 auto`.
5. **Priorities.** The runner no longer sets a refill's priority: drop the refill case from [who sets a priority](../../meta/procedures/backlog.md#who-sets-a-priority), from `setsPriorityByRule` and from the refinement report's agent-set-priority exceptions. The auditor is unchanged. It still gives priorities to the `auto` stories a refill writes, in the standing epic, after the epic's existing priorities.
6. **Running is unchanged.** The plan is still written from the epic's `## Refill` section when the story starts, with no planner and no plan check. The prune still runs at that point, then the auditor, and the retro always runs. `planRefill` no longer writes the story file, because the file already exists. These slot rules stay, keyed on `kind === "refill"` rather than the `next` result:
   - no other story starts beside a refill;
   - a refill waits while any story is under way;
   - a refill never runs in the cloud;
   - `next --count` ends its list at a refill.
7. **Turning down.** `turn-down` on a refill story that has not started deletes it and writes no `## Turned down` line.
8. **Docs.** In the same change, update:
   - [backlog.md](../../meta/procedures/backlog.md): *Stories* (the `standing` field), *Who sets a priority*, *Ready and next* (step 3 and both `--explain` examples), *Standing epics*, *The refill* (rewritten as how to write one, with no conditions on `next` or back-off), *The auditor* (the outcome no longer feeds a back-off), *Turning down*, *Follow-ups*, *Commands and checks* (the `refill` command and the new story checks) and *Refinement*;
   - [queues.md](../../meta/procedures/queues.md): the loop's step 2, *Slots* and the runner UI paragraph;
   - the `auditor` agent's description, if it says otherwise.

   `backlog-state-ref` lists `runner-refill` among its `prioritySetBy` values. If that story is still open when this one merges, remove the value from its body.

**Definition of Done.**
- `npm run backlog -- next --explain` never names a refill.
- `npm run backlog -- refill optimization.md` writes a lone `p:null` story with `standing: "optimization.md"`. A second call refuses and names it.
- `npm run backlog -- refill follow-ups.md` refuses while `docs/backlog/follow-ups.md` has no items.
- In the runner UI, the button writes the story, then shows as disabled with the open refill's id.
- A refill story given a priority is picked by `next` at the top level by that priority, and runs through the template plan and the auditor as before. The run-queue tests cover this.
- `npm test` passes, with the new story checks.
