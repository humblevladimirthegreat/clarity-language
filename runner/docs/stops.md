# Stops, cuts and parks (editors)

What happens to a story of the [runner](queues.md) that does not run on: a phase that ended partway, a cut, pause or abort the user asked for, a stop the runner recorded, and a park that waits on the user's decisions.

| Task | Load it with `npm run -s procedure -- stops <task>` when you |
|------|------|
| `handle-stop` | resume after a recorded stop, or work out what a stop asks of the user; then `npm run -s procedure -- queues handle-stop` |
| `cut-story` | cut a story under way so that what holds lands and a new story takes the rest, or work out why a cut stopped one |
| `settle-park` | see a parked story's or epic's decisions, or record the user's answer to one |
| `plan-story` | work out how a phase that ended partway goes on, beside `plan-story` of [queues.md](queues.md) |
| `drive-sessions` | work out what becomes of a phase whose launch was given up, beside `drive-sessions` of [driver-session.md](driver-session.md) |

## A phase ended partway
<a id="an-ended-phase"></a>
<!-- when: task=drive-sessions, handle-stop, plan-story; edits=runner/src/lib/run-queue-phases.ts, runner/src/conduct.ts -->

A phase owner or its fix has **ended partway**, with no report, when its launch was given up on the driver session's side ([the request's life](driver-session.md#the-requests-life)), when a [pause now](#cutting-a-story) or a [lowering with `now`](slots.md#slots) ended it, or when the runner died under it. None of these is the story's fault, so the runner records no stop and the breaker counts nothing. The story is then at the place `cut-off`, or at `gate-owed` when only the gate was ended ([places and events](queues.md#places)). Both are on its record, so a stop, a reload or a new runner in between keeps them.

- **What is kept.** The run worktree stays as the phase left it: no reset, no commit, its uncommitted edits included. Each leaf's unit worktree stays too, and `unit-worktree gc` at a launch keeps it, since its story is under way ([stale worktrees](queues.md#stale-worktrees)). The step's spend is measured and written to the story's `spent`, marked `interrupted`, unless the runner died and nobody measured it. The *dirty run worktree* stop ([stops](#stops)) does not fire.
- **Going on.** From `cut-off` the runner starts the same phase as its rest, `npm run conduct -- <id> <N> --rest --ended`, with no rebase, since its worktree may be dirty; its next fresh phase rebases as usual. With its driver gone the story first waits in its slot for one, the log saying why the launch was given up; after a pause now it waits off its slot for `unpause`, and after a lowering with `now` for a raise or a freed slot.
- **A fix.** Before its launch a fix waits for a driver too, reading at each poll the marks that end a step at once and acting on a stop or a reload. A fix given up, or ended by a pause now or a lowering with `now`, leaves the story at `cut-off` too: the phase goes on as its rest under `--ended`, never as the fix again; the handoff check and the gate then read the rest's handoff.
- **A gate.** At `gate-owed` the handoff check and the gate run again with no owner session, waiting for no reading, ceiling or driver, and a failure gets one fix, as after any handoff. A gate that passed before the end landed keeps its pass. A runner that dies in the gate leaves nothing owed: the phase's rest runs, and the gate after it.
- **The rest's prompt.** `--ended`, which `conduct` refuses without `--rest`, makes the prompt say that the phase ended partway with no report, which files of the run worktree hold uncommitted edits nobody checked, and which unit worktrees its leaves left, each with its branch and whether it holds uncommitted changes, or that they left none. `conduct` lists them itself as they stand at the launch, and exits 2 before its start line when git fails there. The owner takes each up as [resuming](conducting.md#resuming) says.

## Cutting a story
<a id="cutting-a-story"></a>
<!-- when: task=cut-story; edits=runner/src/lib/story-cut.ts, runner/src/lib/story-abort.ts, runner/src/lib/run-queue-stop-now.ts -->

Five commands of `npm run backlog` stop a story under way: `cut`, `cut --now`, `pause`, `pause --now` and `abort`. Each writes a mark on the story's record in the [store](backlog-store.md#story-state-files) (`cut`, `paused`, `abort`; `runner/src/lib/story-cut.ts`, `runner/src/lib/story-abort.ts`), which the runner reads at its step boundaries, and a cut now, a pause now or an abort also every `STOP_POLL_MS` (`runner/src/lib/run-queue-stop-now.ts`) while a step it ends runs, and at each poll while a story [waits in its slot](queues.md#idling) before a phase owner or a fix. A runner on code from before a command passes its mark over until it is [reloaded](queues.md#reload). Each command refuses a story that has not started (drop it with [`remove` or `turn-down`](backlog.md#turning-down)) and one done. It also refuses one in the cloud or claimed by a session build, whose runs read no mark, and its refusal names what to do there: stop that session or its claim, then run the command here. In the [runner UI](runner-ui.md#the-runner-ui) each story card under way carries **Pause** (or **Resume**), **Pause now**, **Cut**, **Cut now** and **Abort**. A cut or an abort asks for its reason, and each confirms first, showing the handoff's **Landable cut:** line, so the user sees what would land.

### Cut

**`cut <id> "<reason>"`** runs the story's next phase as its final phase, as at the phase cap, so the branch lands at a landable cut ([the cut at the phase cap](final-phase.md#cap-cut)). By `--rest`, the rest becomes a new story (`story`, the default), is cut back to an idea (`idea`, [dropping and cutting back](ideas.md#dropping-and-cutting-back)), or is dropped (`drop`); with `idea` or `drop` the phase reports `DONE` with no `- Split:`. It refuses a story that is merging. A second `cut` replaces the mark, and `cut <id> --clear` takes it off, so the story runs on.

- **When it takes effect.** Before the story's next phase, fresh or a rest, the runner writes that phase into the mark and launches it with `conduct --final --cut "<reason>"` (with `--cut-rest idea|drop` for those rests). A phase under way runs on to its end first. A stopped or parked story is cut at the phase it next runs.
- **The cut phase.** Its owner starts no new cluster, lands the branch at the handoff's **Landable cut:** or the end of the cluster under way, and reports `DONE`, with a `- Split:` for a rest that is a story, which the runner takes as at the cap. A Definition of Done that already holds lands with no split. The mark stays until the merge, so the split's log line and commit say *cut by the user*, and the merge takes it off.
- **No landable cut.** A cut phase that reports `HANDOFF` stops the story before the phase after it ([stops](#stops)), and the mark stays. `--clear` lets the story run on, and a second `cut` gives it one more final phase; then [resume](#resuming) it.

### Cut now

**`cut <id> "<reason>" --now`** ends the phase under way at once and lands the landable cut already on the branch, with no owner session. It is refused unless the live runner holds the story and the handoff on `run/<id>` names a cluster on its **Landable cut:** line (`C3: …`); with `none`, plain `cut` or `abort` is what is left. Its first line says that uncommitted work in the run worktree is thrown away.

- **Ending the phase.** The runner ends the owner session, or its fix, and the other slots run on. Under `-p` it ends the story's process groups. Under `transport` `session` it cancels the phase's launch request, and the driver stops that agent ([the driver session](driver-session.md#the-driver-session)). It waits up to `CANCEL_WAIT_MS` (`runner/src/lib/launch-requests.ts`); past that it waits for the phase to end by itself. A cut now that comes during the gate ends the gate the same way; one that comes during a rebase or an end step acts at the next boundary.
- **The landing.** The runner throws away the worktree's uncommitted work and resets the branch to the newest commit whose subject names the **Landable cut:** cluster (`<id> C3:` or `<id> C2, C3:`). Then, in one commit, it writes the rest by `--rest`. A `story` rest is `<id>-rest`: its `from`, epic, effort and areas are the parent's, its Definition of Done holds the items the handoff's **Done items that hold** does not name, and its sections are the handoff's **Clusters left** and **Facts**; it is taken as a split ([what the runner does with a split](final-phase.md#cap-cut)). An `idea` rest is `docs/backlog/ideas/agent-created/<id>-rest.md`, and a `drop` rest writes nothing. The same commit trims the story's Definition of Done to the items that hold, with a line saying where the rest went, and deletes the handoff. Then come [the gate](queues.md#the-gate) and [the merge](queues.md#the-merge).
- **No commit names the cluster.** The mark loses `now`, and the phase runs again as the cut's final phase, a short owner session. A cut now whose branch fails the gate stops the story, its mark a plain cut at that phase, so the owner session that a [resume](#resuming) runs fixes the branch and lands it.

### Pause

**`pause <id>`** holds the story at its next step boundary: before its next phase, fresh or a rest (before its rebase), and before its end steps. The gate and the fix after an owner returns run on, and so does a merge once begun. The runner gives up its slot with no stop recorded (the place `paused`) and takes no paused story up. With nothing else to run, it [idles](queues.md#idling), and once `unpause <id>` takes the pause off it takes the story up within a poll. The story's [stage](queues.md#the-stage) is `paused at P2`, or `P2, pausing` while its slot still runs. It refuses a story that is merging and one paused already.

### Pause now

**`pause <id> --now`** ends the step under way at once, keeps its work, and holds the story off its slot until `unpause <id>`, as `pause` does. It sets the pause mark with `now`, raising a plain pause to one, and refuses a story paused already now (``story `<id>` is paused already now, by …``). Unlike `pause`, it also takes a story at its end steps, until its journal names the rebase or the merge. The runner reads the mark within `STOP_POLL_MS` and logs what it ends: the phase under way, its handoff fix, its gate, its audit, its retro or its optimize.

- **What ends at once.** A phase owner or its fix ends as a cut now ends it, and its leaves with it: under `-p` the runner ends the story's process groups, under `transport` `session` it cancels the launch request and the driver's TaskStop on the owner stops the foreground leaf it waits on too, and under both it then ends every process whose cwd lies in the run worktree or one of the story's unit worktrees. The phase has [ended partway](#an-ended-phase): its work stays as it was, leaves' worktrees included, and it goes on as its rest. The gate, the audit, the retro and the optimize (with its optimization applier) end too, and each runs again from its start when the story goes on; the optimize starts no applier once ended. A step that finished before the end landed (a gate that passed, an end step that exited 0) keeps its result.
- **What runs on.** The take-up, a rebase between phases and its run merger, and the merge's rebase, check and merge run to their end, since half a rebase or half a merge costs more than the wait; the story gives up its slot there.
- **Where it holds.** At the top of each phase, after the rebase between phases, before each end step, and after the end steps before the merge's rebase, and the log says at which phase. Its stage reads `P2, pausing now` while its slot still runs and `paused in P2 (now)` once it holds ([the stage](queues.md#the-stage)). It refuses a story in the cloud or claimed by a session build, as every command here does.

### Abort

**`abort <id> "<reason>"`** lands nothing. It tags the run branch's tip `aborted/<id>/<YYYY-MM-DD>` (`-2`, `-3` for a later abort that day), folds the run state, removes the run worktree and deletes its branch. Then one commit on `main` deletes the handoff and the run state, and the story is left as its flag says:

- `--requeue`, the default: `todo` with its priority; its phases and journal go, its `spent` and sessions stay.
- `--remove` or `--turn-down`, as those commands do. They take a story that has started only through `abort`.
- `--to-idea`: an idea at `docs/backlog/ideas/<id>.md`, with the story's opening as **Problem**, its other sections as **Sketch** and its **Open decisions** as **Open questions**, committed with the story file deleted.

An abort of a story that another story names in `after` lists those stories and is refused without `--force`. It is refused for a story merging in the live runner, and for one whose branch `main` holds already (settle that with the [doctor](backlog-store.md#the-doctor)). Its first line says that uncommitted work is thrown away. For a story the live runner holds, the command records the abort: the runner ends the phase under way at once, as for a cut now, then carries it out. With `--retro` it is recorded too: the runner first runs the story's retro in the run worktree and commits its tips file on `main` alone (`<id>: the retro of its aborted run`), so the tokens it spent can still be looked at; with no runner live, the abort waits for the runner's next start. The command carries out any other abort itself.

## Stops
<!-- when: task=handle-stop -->

On any of these the runner records why under `stop` in the story's record in the [store](backlog-store.md#story-state-files) and commits nothing for it. A **story** stop ends only that story's slot, and the runner goes on as after a park; a **runner** stop ends the run, with exit 3.

| Stop | Reaches | What the user does first |
|------|---------|------------------------------------|
| In a [cloud run](cloud-runs.md), [the window](queues.md#the-window) (the ceiling check), or a usage reading that failed | runner | Waits for the window to have room. When `main` moved meanwhile, the run branch is rebased before the phase, as before any phase. |
| A failed launch (other than the driver's), a phase owner's nonzero exit, a missing report or one with no outcome, a dirty run worktree, except after [a phase ended partway](#an-ended-phase) | story | Looks at the log or the paths the stop names, as [after each phase](runs.md#after-each-phase) step 1 says. |
| A story whose file on `main` sets no [`effort`](backlog.md#frontmatter-fields), checked before each phase | story | Sets one in the story's front matter by [choosing effort](planning.md#choosing-effort), commits it on `main`, then [resumes](#resuming) the story. |
| A handoff that still fails [the handoff check](queues.md#the-handoff-check) after one fix | story | Reads the issues in the stop's reason, and fixes the handoff on the run branch. |
| A [cut now](#cutting-a-story) whose branch fails the gate, or an abort the runner could not carry out | story | Reads the stop's reason; a resume runs the cut's owner session, which fixes the branch and lands it, and an abort's failure names the command that finishes it. |
| A phase that still fails [the gate](queues.md#the-gate) after one fix | story | Reads the failing tests and the new errors in the stop's reason (and what the check logged in the run worktree), and fixes them on the run branch. |
| A rebase that needs a choice, a rebase git refused for a reason other than a conflict, a check that still fails after the [run merger's](queues.md#the-run-merger) fix | story | Settles it in the run worktree. |
| A check after the merge's rebase that gave up waiting for memory twice ([the merge](queues.md#the-merge)) | story | Frees memory, or lowers `parallel`, then [resumes](#resuming): the check it still owes runs, with no second rebase unless `main` moved. |
| A refused `git merge`, a failed `fold-run-state`, a refused cleanup | runner | Settles it; a failed fold keeps the worktree and its run state, and resuming folds again. |
| A failed setup (the `setup` check) in a run worktree ([dependency sync](queues.md#dependency-sync)) | story | Reads `tmp/logs/queue/<id>-setup.log`, fixes the files the setup depends on (`checks.setup.inputs`), then resumes. |
| Uncommitted changes in the main checkout to files the branch changes, still there after the wait before `git merge` ([the merge](queues.md#the-merge)) | story | Commits or drops the files the stop names. |
| An event that can't come at the story's [place](queues.md#places), such as a phase owner's return to a story that was aborted meanwhile | story | Reads the pair and why in the stop's reason. When no command of the user's explains it, the runner or its table is wrong: logs a [follow-up](backlog.md#follow-ups), then resumes. |
| The run merger's result file that does not parse (a key it does not know is dropped, so only a missing key or a wrong value counts) | story | Reads the agent's log the stop points to, then resumes. |

A story stop is a runner stop in a cloud session's run, for the `stopAfter` story, and when another story stop came since the last merge: that breaker stops a fault every story shares after two stories.

None of the window, a failed usage reading and a missing [driver session](driver-session.md#the-driver-session) stops the local runner: the story [waits in its slot](queues.md#idling), and the step launches once its check passes. A launch given up on the driver's side (none there, not taken, its heartbeat gone quiet) records no stop either: a phase owner or its fix goes on as [a phase ended partway](#an-ended-phase), and any other agent launches again from its start, once a driver is there.

A stop during a phase does the [stopping-early](runs.md#stopping-early) move on the run branch, so the phase reports are in `docs/plans/run-state/<id>/`.

Open stories with none ready stop nothing: the runner [idles](queues.md#idling) and logs each block once. Settle what the blocks wait on, usually in a [refinement](refinement.md#refinement), and the runner starts the story within a poll, with no launch.

### Resuming

`npm run backlog -- resume <id>` clears one stop: a running runner takes the story up at its next pick, a stopped one at its next launch. `--resume` clears the stops recorded before the launch, not one the same run records, taking each stopped story up in priority order as [`next`](backlog.md#ready-and-next) ranks its item: a story's stop is cleared when it is taken up, so the rest wait for a free slot. Meanwhile the runner passes a stopped story over, and with none ready lists it and idles.

A [graceful stop](queues.md#starting-stopping-resuming) is not one of these: it ends each slot at a step boundary, or, for `stopAt` and `stopAfter`, starts no new story and lets the stories under way merge, and records nothing, so the next launch carries on without `--resume`.

A story's record that does not read (a key or value its schema refuses) is read no further: the runner ends with an error naming the story's file and the issues, and records no stop, since that record is where a stop goes. A store at another version than the runner's code ends the run the same way, with exit 2 and nothing recorded; the next launch upgrades the store or says what to run ([starting, stopping, resuming](queues.md#starting-stopping-resuming)).

### Parked or stopped

A story that is not moving is **parked** (it waits on the user's decisions; its last answer lifts the park) or **stopped** (a step failed; `resume` or `--resume` clears it), and may be both at once. Each of these is a [place](queues.md#places) laid over the one the story was at (`parked`, `answered`, `stopped`, `stopped-and-parked`, `stopped-and-answered`), to which it goes back. Taking off a stop leaves a park, and the other way round. A decision the user must settle (a phase's `PARKED`, or the phase cap) is not a stop: it parks the story, and the runner goes on ([a parked story](#a-parked-story)).

With more than one [slot](slots.md#slots) busy, a story stop in one leaves the others running, and the freed slot asks `next` again. A runner stop in one stops the whole runner, once each other slot's running step finishes; the stop is recorded on the story that stopped, and each other story's record holds it at its next phase, so `--resume` takes up all of them. A park in one slot leaves the others running, and the freed slot asks `next` again, unless the parked story carries the `stopAfter` mark: its park counts as finishing, so no new story starts and the runner exits 0 once the other slots are empty. A recorded stop of the marked story is a runner stop, and leaves the mark ([the settings](queues.md#stop-keys)).

### A parked story
<a id="a-blocked-epic"></a>
<!-- when: task=settle-park -->

A blocking decision the phase owner may not accept ([accepted at high confidence](decisions.md#high-confidence-blocking)) does not stop the runner. It **parks** the story: the runner records a park in the story's record in the [store](backlog-store.md#story-state-files), with one command and no commit, and goes on with the next story `next` names (unless a passed `stopAt` or a fired [`stopAfter`](queues.md#stop-keys) mark holds new stories, a park of the marked story firing its mark, or [`haltOnPark`](queues.md#standing-keys) is on). A park holds when it was set, what raised it (a phase's `PARKED`, or the phase cap) and that phase, and its decisions, numbered from 1: each one's Markdown as written, its recommendation and confidence when the write-up names them ([open decisions](decisions.md#open-decisions)), and its answer once given. Nothing is written on `main`. A parked story is never under way for [the loop](queues.md#the-loop), and the `left:` line does not count it. Other stories wait for it only through their own blocks, such as an `after` that names it. When no story is left to run, the runner lists each parked story with its open decisions and [idles](queues.md#idling), as it does with [open stories and none ready](#stops).

**A phase's `PARKED`** parks the story alone, so the epic's other stories go on. Its owner writes the decisions into its phase report under `## Open decisions`, in their [shape](decisions.md#open-decisions), and the runner reads them from there. A report with no such section, or one that says *none*, parks on its `- Blocked:` line as one decision. With a section in any other shape, nothing is parked and the runner stops the story, giving the check's reasons (each `decision <n>: <reason>`), as it does for a report with no outcome. Phase 1's owner parks this way at preflight, before any edit an answer could waste. [The phase cap](queues.md#the-loop) parks only when its final phase reached no landable cut and reported `HANDOFF` ([the cut at the phase cap](final-phase.md#cap-cut)), with one decision of the runner's, naming the handoff, saying that no landable cut was reached and quoting the handoff's **Landable cut:** line, which says why. The run's phase reports move into `docs/plans/run-state/<id>/` on the run branch, as at any stop, and stay there; when that move fails, a stop is recorded beside the park.

**Seeing one.** `--status`, `npm run backlog -- show <id>` and the [runner UI](runner-ui.md#the-runner-ui) show each parked story or epic with its decisions, recommendations and answers, and the runner's log names the `decide` command at the park.

#### Lifting a park
<a id="lifting-a-park"></a>

An answer is the user's act, whoever types it, made from the main checkout, never a run worktree: `npm run backlog -- decide <id|epic file> <n> "<answer>"`, `decide <target> <n> --accept` for the decision's recommendation, `decide <target> <n> --pick <letter>` for one of its options, or `decide <target> --accept-all`, which is refused while an open decision has no recommendation or recommends *none* ([answering a decision](backlog.md#decide)); in the [runner UI](runner-ui.md#the-runner-ui), the answer box and **Accept recommendation** on each decision, and **Accept all**. It does two things, in this order:

1. It writes the decision and a **User decision (date):** line under **Open decisions** in the story's body, or in the epic's file with a clause on its **Status:** line, and commits that file alone on `main`.
2. It records the answer in the store. The last answer lifts the park.

The file goes first, so the answer is on `main` before the runner rebases the branch onto it. Answering the same decision again adds nothing, and an answer the store holds already wins over a new one. A **User decision** line written by hand with no answer in the store is a mismatch the [doctor](queues.md#starting-stopping-resuming) finds, and the runner records that answer itself at its next start or resume.

A lifted park on an epic goes with its last answer, and the epic's stories are ready again. A parked story is taken up at the runner's next pick, in the launch already running or a later one, `--resume` or not, before `next` is asked: the runner rebases `run/<id>` onto `main` (the [run merger](queues.md#the-run-merger) takes a conflict, as between phases), clears the park once the rebase has gone through, and reruns the phase with `--rest`, whose prompt says that a settled decision is in the story file under its **User decision** line. A refused rebase records a plain stop beside the lifted park, and `--resume` takes the story up again with its rebase. A runner that idles takes the story up at its next poll.
