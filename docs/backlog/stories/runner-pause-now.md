---
{
  "epic": null,
  "after": [
    "runner-idle-and-pause"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
**Design authority:** this story. It changes runner and procedure behaviour only; no grammar row.

It runs at `xhigh` because it adds a kill path to the runner (`scripts/lib/run-queue-stop-now.ts`), runner machinery on the always-review list (`standing-epics.md#kinds`), where a kill that loses work or leaves a leaf running would pass every check unseen.

## Problem

Every pause waits for a step boundary. `pause`, a lowered `parallel` (`parallel 0` included) and `--stop` all take effect between steps, and a phase can run for most of an hour. Only `cut --now` and `abort` end a phase under way (`queues.md#cutting-a-story`), and both throw the unfinished work away.

## Goals

- A pause can end the step under way at once, keep the unfinished work, its leaves' worktrees included, and carry the phase on as a rest when the pause lifts.
- It works for one story and for a lowered `parallel`, `0` included.

## The design

It builds on `queues.md#an-ended-phase`, which the story `runner-idle-and-pause` writes: what is kept when a phase ends partway, and how the phase goes on as a rest with no rebase. This story ends phases that way on purpose.

**The commands.**

- `npm run backlog -- pause <id> --now` (`scripts/lib/story-cut.ts`), and a **Pause now** button beside **Pause** on each story card under way in the runner UI. They set the story's pause mark with `now`. `unpause <id>` lifts it, as today. Like `pause`, it refuses a story in the cloud or claimed by a session build.
- `npm run run-queue -- --parallel N --now`, and a **Pause all now** button on the runner card, which is `--parallel 0 --now`. They set `parallel` and have the stories the lowering owes (`queues.md#slots`) give up their slots at once rather than at their next fresh phase. Those stories take no pause mark: they are idle off their slots, and a raise carries them on. The stories that give up their slots are those whose current step began most recently, since they have the least to lose. How the `now` reaches the runner (a run key the runner clears once acted on, or another way) is the owner's choice.

The runner reads the mark within 15 seconds, as it reads a cut now's while an owner session runs.

**What ends at once,** by the step the story is in:

- A phase owner or its fix: ended as a cut now ends it, its leaves with it. Under `-p` the runner ends the story's process groups. Under `transport` `session` it cancels the launch request, and the driver stops the agent. The phase then goes on as `queues.md#an-ended-phase` says.
- The gate, the retro, the optimization applier, the auditor: ended, and run again from the start when the story goes on.
- The take-up, a rebase, the run merger, the merge: run on to their end, and the story gives up its slot there. Half a rebase or half a merge costs more than the wait.

**The stage.** A story's stage reads `paused in P2 (now)` while it holds a pause mark with `now`, and `idle in P2 (now)` when a lowering with `now` ended it.

### Not in this story

- A pause now of a story in the cloud or claimed by a session build.

## Definition of Done

- `backlog pause <id> --now` sets the pause mark with `now`, refuses a story in the cloud or claimed by a session build, and the runner UI's **Pause now** posts it, each with a test.
- `run-queue --parallel N --now` and **Pause all now** lower `parallel` and end at once the steps of the stories the lowering owes, those whose current step began most recently, with no pause mark, each with a test.
- A pause now ends a phase owner or its fix, the gate, the retro, the optimization applier and the auditor within 15 seconds of the mark, under `-p` and under `transport` `session`, and lets the take-up, a rebase, the run merger and the merge run on, each with a test.
- No leaf of an ended phase runs on after a pause now, under either transport, with a test where the transport can be faked and the by-hand check recorded in the handoff where it cannot.
- A phase a pause now ended keeps its work and goes on as `queues.md#an-ended-phase` says, when its pause lifts or a raise carries it on, with a test of each.
- A gate, retro, optimization applier or auditor a pause now ended runs again from the start when the story goes on, with a test.
- The stage reads `paused in P2 (now)` and `idle in P2 (now)` as the design says, in `--status` and the runner UI, with a test.
- `queues.md` teaches the changes: `#cutting-a-story` (`pause --now`), `#standing-keys` (`--parallel N --now`) and `#the-runner-ui` (**Pause now**, **Pause all now**).
