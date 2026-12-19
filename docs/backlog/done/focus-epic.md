---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
**Design authority:** this story. It changes runner and procedure behaviour only; no grammar row.

It runs at `xhigh` because it changes the runner's pick (`pickStory` in `scripts/lib/backlog-queue.ts`), runner machinery on the always-review list (`standing-epics.md#kinds`), where a wrong order among the marks that already steer the pick (`forceNext`, `last`, the area preference, `prioritize`) would start the wrong story with no check failing.

## Problem

The pick has no way to say *keep one epic moving*. Priority order ranks every story of the next epic above everything else, but the area preference, `prioritize` and a later epic's free areas can still start other work in the slot that the user wants on one epic, and `forceNext` names one story, once, and is cleared when it is taken up. Keeping an epic going across many stories means setting `forceNext` again at each one.

## Goals

- The user marks one epic as the **focus epic**. While it is set, a slot that frees takes a ready story of that epic before any other new story, whatever the area preference, `prioritize` or priority order would pick, wherever the story's epic ranks.
- For an epic that is not parallel, the focus holds only while none of the epic's stories is under way. For a parallel epic (`planning.md#what-an-epic-holds`) (its **Parallel:** line says `yes`), every free slot takes one of its ready stories.
- The mark is a setting in the store, set from the runner UI's button or from a `run-queue` flag, and it stays set until the user clears it or the epic is gone.

## The design

**The key.** `focusEpic` is a new standing key (`queues.md#standing-keys`) in the runner's settings (`scripts/lib/run-queue-settings.ts`): an epic's file name (`forms-from-rows.md`) or `null`, `null` or missing meaning no focus. It carries over from one launch to the next, as the other standing keys do. The schema refuses a value that is not an epic file name, with its message beside the others. A launch other than a reload's, and each start, clear it when it names no epic file in `docs/backlog/epics/` (an epic is deleted once its last story lands, `planning.md#definition-of-done`), logging a note like `forceNext`'s. The writers are as for every setting (`queues.md#reading-and-changing-the-settings`): `user` through the flag, `ui` through the button, and `runner` for the clearing. The store refuses it from a Claude Code session, as it refuses every settings command.

**The pick.** `pickStory` gains the focus step, between `forceNext` and the plain pick. In order:

1. What already comes first still does: an abort carried out, a story carried on, a story whose park is lifted taken up again.
2. `forceNext`'s story, when it starts (`forcedPick`), wins over the focus. It is one story the user named.
3. **The focus.** When `focusEpic` names an epic that is `READY` and has a priority, and (for an epic that is not parallel) none of the epic's stories is under way, the pick runs as today but over that epic's stories alone. Every other story is held back for this pass. *Under way* counts every story past `todo`: in a slot, idle off a slot, in the cloud, claimed by a session build, or **parked**. A parked story of a non-parallel focus epic turns the focus off until it lands, even though the slot checks do not count a parked story as under way. For a parallel epic the focus pass runs at every start, whatever of the epic is under way, so every free slot takes one of its stories while any is ready. Within the pass, the epic's own order, `prioritize`, the area preference with its fallback, and the slot checks (`after` paths, a global story, a refill beside its standing epic's story, `parallelBlock`) apply as they do today. A story marked last (`queues.md#last-stories`) is held back in the focus pass, so it still waits until no other story at all can start.
4. When the focus pass finds no story, or the focus does not apply, the plain pick runs as today, the focus epic's stories ranked in it by their usual place.

The mark is no stand-in for a priority. Unlike `forceNext`, it makes no story ready that is not. An epic with no priority, an epic that is `REFINING`, and a story with no priority are passed over in the focus pass as they are in `next`, and the pick falls through to step 4. A focus that takes a story ahead of the plain pick puts a `why` like `focus: taking <id> before <plain pick>` on its pick. When the focus pass finds nothing, `next --explain` prints one line saying why (for example, `focus forms-from-rows.md: no ready story` or `focus forms-from-rows.md: forms-role-letters under way`).

Since every view of the next story reads `pickStory` (`backlog.md#how-next-picks`), `next`, `next --count`, `next --slots`, `next --explain`, the runner and the runner UI's `next` card all follow the focus with no change of their own beyond reading the key (`pickSettings`, and the runner's own pick context beside `forceNextOf`).

**The flag.** `npm run run-queue -- --focus-epic <epic file>|none` sets or clears the key as `user`, one settings command, as `--stop-after` sets its mark. It works whether or not a runner is alive, and the running runner reads it at its next start. A `.md` may be left off the name, as `backlog new --epic` allows.

**The button.** Each open epic's head in the runner UI's **Backlog** column (`scripts/runner-ui/backlog-panel.ts`, beside the refill controls) gets a **Focus** button. It shows pressed while `focusEpic` names that epic. A press on an unpressed button sets the key to that epic, moving the focus from any other. A press on the pressed one clears it. Both post to a new control route as the writer `ui`, a refused value showing the schema's message as the other controls do. The button's title says what the mark does, in one line.

**Status.** `npm run -s run-queue -- --status` adds `focus` to the focus epic's head line, and its settings line names `focus <epic>` when set. A focus that does not apply now (no priority, `REFINING`, nothing ready) says why on the head line, as the blocks do.

**Not in this story.** More than one focus epic, an order among several, and a focus on a lone story. `forceNext` covers one story.

## Definition of Done

- `focusEpic` is a standing key in `scripts/lib/run-queue-settings.ts`: an epic file name or `null`, its schema message beside the others, carried over between launches, with a test in `scripts/lib/run-queue-settings.test.ts` for a good value, a bad value and the carry-over.
- A launch other than a reload's, and each start, clear a `focusEpic` that names no epic file, as `runner`, with a logged note and a test.
- The store refuses a `focusEpic` settings command from the writer `agent`, with a test in `scripts/lib/runner-settings-commands.test.ts`.
- `pickStory` takes the focus epic's story ahead of the plain pick when the plain pick would take a story of a higher-priority item, and when the area preference or `prioritize` would take another story, each with a test in `scripts/lib/backlog-queue.test.ts`.
- `forceNext`'s story wins over the focus, with a test.
- For a non-parallel focus epic, the plain pick runs while one of its stories is in a slot, idle off a slot, in the cloud, claimed by a session build, or parked, each with a test.
- For a parallel focus epic, a pick with one of its stories in a slot takes another of its ready stories ahead of the plain pick, with a test.
- The focus makes nothing ready: with the epic's priority missing, with the epic `REFINING`, and with no ready story in it (a story's priority missing, an `after` not done), the plain pick runs, each with a test.
- The slot checks hold in the focus pass: a story of the focus epic with an `after` path to a story under way, a global story while another is under way, and a story beside a refill of its standing epic are passed over, each with a test.
- A last story of the focus epic waits in the focus pass while a story outside the epic can start, with a test.
- A focus pick's `why` names the focus and the plain pick it went ahead of, and `next --explain` prints why the focus did not apply, with a test of each line.
- `npm run run-queue -- --focus-epic <epic>|none` sets and clears the key as `user`, accepts the name without `.md`, refuses a name that is no epic file, and is listed in `run-queue --help`, with a test in `scripts/run-queue.test.ts`.
- The runner UI's epic heads carry a **Focus** button that shows pressed while the key names the epic, sets it, moves it from another epic, and clears it, posting as `ui`, with a test in `scripts/runner-ui.test.ts`.
- `npm run -s run-queue -- --status` marks the focus epic's head with `focus`, says on it why a focus does not apply now, and names `focus <epic>` on the settings line, with a test.
- `queues.md#standing-keys` teaches `focusEpic`. `queues.md#the-area-preference` and `queues.md#run-keys` (`forceNext`) say where the focus sits beside them. `backlog.md#how-next-picks` names the focus step in its order, and `queues.md#the-runner-ui` names the button.
