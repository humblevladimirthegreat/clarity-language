---
{
  "epic": null,
  "after": [],
  "related": [
    "focus-epic"
  ],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
**Design authority:** this story. It changes runner and procedure behaviour only; no grammar row.

It runs at `xhigh` because it changes the runner's loop, its slot accounting and its kill path (`scripts/run-queue.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-stop-now.ts`), runner machinery on the always-review list (`standing-epics.md#kinds`), where a wrong count of free slots or a kill that loses work would pass every check unseen.

## Problem

The runner has no way to pause and stay up. `parallel` takes only 1 to 5 (`PARALLEL_VALUES` in `scripts/lib/run-queue-settings.ts`), and the loop treats *no slot busy* as *the run is over*: `fill` starts the first story unconditionally, `loop` returns once `busy` is empty, and `RunMode.none` exits 3 when nothing is busy and nothing is ready (`scripts/lib/run-queue-modes.ts`). So pausing means a stop and a fresh launch. That launch needs `--ceiling` or `--stories` again, resets a `stories` count to no cap, and, under `transport` `session`, refuses with exit 2 unless the driver session is open (`awaitDriver`, `DRIVER_WAIT_MS`).

Three more gaps sit beside it:

- **Session builds take no slot.** A story claimed by `run-story --session` counts only for the three slot checks (`queues.md#slots`), so the runner fills every slot beside it and the machine runs one story more than `parallel` says.
- **The driver session leaves while the runner waits.** The driver ends its session after one 50-minute wait with no request and none of its agents running (`queues.md#the-driver-session`), and the runner stops itself at its next phase with no driver. A runner that waits more than 50 minutes loses its driver and stops on its next launch.
- **Every pause waits for a phase boundary.** `pause`, a lowered `parallel` and `--stop` all take effect between steps, and a phase can run for most of an hour. Only `cut --now` and `abort` end a phase under way (`queues.md#cutting-a-story`), and both throw the unfinished work away.

## Goals

- `parallel 0` keeps the runner up while it starts no story. The stories under way give up their slots at their next fresh phase, as for any lowered value, and a raise carries them on.
- A story claimed by a session build counts against `parallel`, but a claim never ends a story under way.
- The runner **idles**, alive with no story in its slots, whenever what holds it is a setting the user can change or something that clears by itself. It exits only when the run's end was asked for or it cannot safely go on.
- The driver session is needed only when there is an agent to launch. While the runner idles, the driver waits up to 3 more times, then leaves.
- A pause can end the step under way at once, keep the unfinished work, its leaves' worktrees included, and carry the phase on as a rest when the pause lifts.

## The design

### `parallel 0`

`PARALLEL_VALUES` gains `0`, and the refusal message, `--parallel`, `backlog next` and the runner UI's control take it. At `0` no story starts, a fresh one or an idle one carried on. Lowering to `0` works as any lowering does (`queues.md#standing-keys`): each story gives up its slot before its next fresh phase, with nothing recorded, and stays `running` off its slot. A story whose phases are all done keeps its slot for its end steps and its merge, retro and optimize included. Raising `parallel` from `0` carries the idle stories on first, then starts new ones, within `PARALLEL_POLL_MS`.

A global story still starts only at `parallel` 1 (`parallelBlock`). `next`, `next --count`, `next --slots`, `next --explain` and the runner UI's `next` card say that nothing starts at `parallel 0`. The `parallel` verdict of `--status` and the runner card (`scripts/lib/parallel-advice.ts`) gives no lowering advice at `0`, and shows the samples taken with no story under way as their own line.

### Session builds count against `parallel`

The runner's **room** is `parallel` minus the stories in its slots and the stories a session build has claimed. A free slot starts a story only while the room is above 0, and every view of the next story counts the claims the same way (`pickStory` and its callers in `scripts/lib/backlog-queue.ts`). A story in the cloud still takes no room.

**A claim ends nothing.** A claim that leaves the room below 0 makes no slot give itself up: the stories under way run on, and no story starts until the room is above 0 again. `run-story --session` says so in one line when its claim leaves no room, naming the stories under way.

**Only a lowered `parallel` frees slots.** When the runner reads a `parallel` lower than its last read, it owes that many slots: the stories in its slots plus the claims, minus the new value. That many stories give up their slots at their next fresh phase, as today. A claim released meanwhile lowers what is owed to what the total is over by then, and a later claim adds nothing to it.

### When the runner idles and when it exits

This is the queue's run mode. A cloud run's single story runs and exits as today.

| What holds it | Today | Now |
|---|---|---|
| `stories` counted down to 0, `--stop` or stop now (`stories` 0), a passed `stopAt`, a fired `stopAfter`, a signal | exits 0 once its slots end | exits 0, at once when its slots are empty |
| `haltOnPark` after a park | exits 3 once its slots end | unchanged |
| A refused `git merge`, a failed `fold-run-state`, a refused cleanup, the story-stop breaker, an unreadable record, a store at another version | stops or exits | unchanged |
| A pending reload, or a store version `main` holds above the runner's | reloads at a boundary | unchanged, and acted on at once while idle |
| `parallel 0` | not allowed | idles |
| No room, because session builds hold it | not counted | idles |
| Stories ready only once a story in the cloud or a session build lands | exits 3 | idles |
| Every story left is paused (`backlog pause`) | exits 3 naming them | idles |
| Nothing ready because everything waits on the user: parks, stops, no priority, blocks, refinement | exits 3 listing the blocks | idles |
| No open story | exits | idles |
| No driver session at a launch | exits 2 at a start, a runner stop before a phase | the story waits in its slot (see *The driver session* below) |
| The window (the ceiling check), or a usage reading that failed | a runner stop | decision 1 |

While idle, the runner polls at `PARALLEL_POLL_MS`, as `raised()` does now, and starts a story as soon as one may start. It goes on sampling the machine. It logs why it idles once each time the reason changes. `--status` and the runner UI's runner card name the reason: `idle: parallel 0`, `idle: session builds hold parallel 2 (<ids>)`, `idle: no ready story`, `idle: every story left is paused`, `idle: no open story`, each with the blocks `--status` lists today where there are any.

### The driver session

The runner looks for the driver only before it launches an agent: a phase owner, a fix, the run merger, the retro, the optimization applier or the auditor. The check before each phase, ahead of its rebase, goes; a rebase or merge that needs no agent runs with no driver. A start, a resume and a reload no longer wait for a heartbeat or exit 2 (`awaitDriver` in `scripts/run-queue.ts`).

**No driver at a launch.** The story waits in its slot, with nothing recorded. The runner logs it once, `--status` and its card show `waiting for the driver session`, and the launch goes out once a fresh heartbeat appears. A cut now, an abort, a stop or a pause still acts on a story that waits.

**A driver lost under an agent.** A launch given up on the driver's side (`queues.md#the-driver-session`, *The request's life*) is still the driver's fault, never the story's, and the breaker does not count it. Instead of a runner stop, the story waits in its slot for a driver as above and then runs the step again. A phase owner or its fix runs again as a rest, as after a pause now (see *A pause now* below); any other agent runs again from its start.

**How long the driver waits.** `launch-driver wait` (`scripts/launch-driver.ts`) reads, at each poll, whether the runner is alive (`isRunning` in `scripts/lib/runner-lock.ts`), its stories in slots from the lock, and `transport` from the settings. The script decides what the driver does next and prints it, so the driver counts nothing itself:

| What the wait saw | It prints | The driver |
|---|---|---|
| A request or a cancel | as today | as today |
| No request in 50 minutes, the runner alive under `session` with a story in a slot | `run wait again` | starts the next wait |
| No request in 50 minutes, the runner alive under `session` and idle, before its third such wait in a row | `the runner is idle (wait <n> of 3); run wait again` | starts the next wait |
| The third such idle wait in a row | `the runner has been idle for 3 waits; end the session once no agent you started is running` | ends the session, or waits on its agents first |
| A runner it saw alive is gone, and stays gone for 2 minutes (longer than a reload's restart) | `the runner is not running; end the session once no agent you started is running`, at once | the same |
| No live runner during the whole wait, or a runner under `process` | as the line above, at 50 minutes | the same |

The wait stays at 50 minutes, so each driver turn falls inside the 1-hour prompt cache and well inside the two-hour limit on one Bash call. The script keeps the count of idle waits beside the heartbeat in `tmp/state/queues/launches/`. A request or a cancel resets it to 0, and so does a wait that sees a story in a slot, or that begins with the heartbeat quiet (a new driver session). The driver's loop, step 1 of `queues.md#the-driver-session`, changes to: run the wait again unless its line says to end the session, and then end it once none of the agents it started is running.

### A pause now

**The commands.**

- `npm run backlog -- pause <id> --now` (`scripts/lib/story-cut.ts`), and a **Pause now** button beside **Pause** on each story card under way in the runner UI. They set the story's pause mark with `now`. `unpause <id>` lifts it, as today.
- `npm run run-queue -- --parallel N --now`, and a **Pause all now** button on the runner card, which is `--parallel 0 --now`. They set `parallel` and have the stories the lowering owes give up their slots at once rather than at their next fresh phase. Those stories take no pause mark: they are idle off their slots, and a raise carries them on. The stories that give up their slots are those whose current step began most recently, since they have the least to lose. How the `now` reaches the runner (a run key the runner clears once acted on, or another way) is the owner's choice.

The runner reads the mark within 15 seconds, as it reads a cut now's while an owner session runs.

**What ends at once,** by the step the story is in:

- A phase owner or its fix: ended as a cut now ends it, its leaves with it. Under `-p` the runner ends the story's process groups. Under `transport` `session` it cancels the launch request, and the driver stops the agent.
- The gate, the retro, the optimization applier, the auditor: ended, and run again from the start when the story goes on.
- The take-up, a rebase, the run merger, the merge: run on to their end, and the story gives up its slot there. Half a rebase or half a merge costs more than the wait.

**What is kept.** The run worktree stays as it is: no reset, no commit, uncommitted edits included. Each leaf's unit worktree stays too, and `unit-worktree gc` at a launch keeps it, as it keeps any worktree that changed. The step's spend is measured and written to the story's `spent`, marked `interrupted`. The *dirty run worktree* stop (`queues.md#stops`) does not fire for a story ended this way. Its stage reads `paused in P2 (now)` on a marked story, and `idle in P2 (now)` on one a lowering ended.

**Going on.** The story goes on at the phase it was ended in, launched with `--rest` and with no rebase, since its worktree may be dirty; its next fresh phase rebases as usual. The rest's prompt says that the phase was ended partway, with no report, and names each unit worktree its leaves left, with its branch and whether it holds uncommitted changes. `conducting.md#resuming` gains the rule: an owner that resumes a phase ended partway takes up each leaf's unit worktree as it stands, continuing or relaunching that leaf from it, and removes none. Its uncommitted edits were never checked, so the rule there for such edits applies to them.

### Not in this story

- Cloud stories counting against `parallel`. They do not load this machine.
- A pause now of a story in the cloud or claimed by a session build. `pause` already refuses those.
- A driver that waits on an idle runner for more than 3 waits.

## Open decisions

1. **The window and a failed usage reading.** The ceiling check before each phase, and a usage reading that fails, are runner stops today: the runner records a stop and exits 3. Both wait on the user or on the window refilling, not on a fault, which is what the idle rule above covers.
   - (a) Both idle instead. The story waits in its slot with nothing recorded, the check runs again at each `PARALLEL_POLL_MS` poll, the reason shows in `--status` and the runner card, and the phase goes on once the ceiling allows or a reading succeeds.
   - (b) Both stay runner stops, as today.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (a). It follows the rule the rest of the story sets, and a raised ceiling then takes effect within a poll, with no `--resume`. The runner still spends nothing past the ceiling, since the check runs before each phase as it does now.

## Definition of Done

- `parallel` takes `0` in the settings schema, `--parallel`, `backlog next` and the runner UI's control, with the refusal message naming it, with a test in `scripts/lib/run-queue-settings.test.ts`.
- At `parallel 0` the runner starts no story, a fresh one or an idle one carried on, and stays alive with its slots empty, with a test in `scripts/run-queue-parallel.test.ts`.
- Lowering to `0` makes each story under way give up its slot before its next fresh phase, while a story whose phases are all done keeps its slot through its merge, with a test.
- Raising `parallel` from `0` carries the idle stories on before any new story, within `PARALLEL_POLL_MS`, with a test.
- `next`, `next --slots`, `next --explain` and the runner UI's `next` card say that nothing starts at `parallel 0`, with a test.
- The `parallel` verdict gives no lowering advice at `0` and shows the samples with no story under way as their own line, with a test of `scripts/lib/parallel-advice.ts`.
- A free slot starts a story only while `parallel` is above the stories in the runner's slots plus the session builds' claims, in the runner and in every view of the next story, with a test in `scripts/lib/backlog-queue.test.ts` and one in `scripts/run-queue-parallel.test.ts`.
- A claim that leaves no room makes no story give up its slot, with a test, and `run-story --session` prints the one line saying so, with a test.
- A lowered `parallel` owes the slots its value is below the stories in slots plus the claims, a claim released meanwhile lowers what is owed, and a later claim adds nothing to it, each with a test.
- Each *exits* row of the idle table exits as it says, at once when the slots are empty, each with a test.
- Each *idles* row of the idle table idles rather than exits, and a story that becomes ready while idle starts within a poll, each with a test.
- A pending reload and a raised store version are acted on at once while the runner idles, with a test.
- `--status` and the runner card name the idle reason, the log says it once each time it changes, each with a test.
- A start, a resume and a reload under `transport` `session` neither wait for nor need a heartbeat, with a test.
- The runner checks for a driver before each agent launch and not before a phase's rebase, and a rebase or merge with no agent runs with no driver, with a test.
- With no driver at a launch, the story waits in its slot with nothing recorded, `--status` shows `waiting for the driver session`, and the launch goes out once a heartbeat appears, with a test.
- A launch given up on the driver's side leaves no runner stop: the story waits for a driver, then runs a phase owner or its fix again as a rest with its worktree kept, and any other agent again from its start, and the breaker does not count it, each with a test.
- `launch-driver wait` prints each line of the driver's table for its case, keeps and resets the count of idle waits as the design says, and returns early once a runner it saw is gone for 2 minutes but not during a reload's restart, each with a test in `scripts/launch-driver.test.ts`.
- `backlog pause <id> --now` sets the pause mark with `now`, and the runner UI's **Pause now** posts it, each with a test.
- `run-queue --parallel N --now` and **Pause all now** lower `parallel` and end at once the steps of the stories the lowering owes, those whose current step began most recently, with no pause mark, each with a test.
- A pause now ends a phase owner or its fix, the gate, the retro, the optimization applier and the auditor within 15 seconds of the mark, under `-p` and under `transport` `session`, and lets the take-up, a rebase, the run merger and the merge run on, each with a test.
- No leaf of an ended phase runs on after a pause now, under either transport, with a test where the transport can be faked and the by-hand check recorded in the handoff where it cannot.
- After a pause now the run worktree and each leaf's unit worktree keep their uncommitted edits, `unit-worktree gc` keeps those worktrees, the step's spend is written marked `interrupted`, and no *dirty run worktree* stop fires, each with a test.
- A story ended by a pause now goes on as a `--rest` of the same phase with no rebase, its prompt naming the ended phase and each leaf's unit worktree with its branch and state, with a test of the prompt.
- Decision 1 is built as its User decision says, with a test of each case it covers.
- `conducting.md#resuming` says how an owner takes up the unit worktrees of a phase ended partway.
- `queues.md` teaches the changes: `#standing-keys` (`parallel 0`, `--now`), `#slots` (the room and session builds), `#starting-stopping-resuming` (idling and the idle table), `#the-driver-session` (the launch-time check, the waits and the driver's loop), `#cutting-a-story` (`pause --now`), `#stops` (the driver rows) and `#the-runner-ui` (**Pause now**, **Pause all now**, the idle reason). `cloud-runs.md#a-session-build-claim` says a claim counts against `parallel` and ends nothing.
