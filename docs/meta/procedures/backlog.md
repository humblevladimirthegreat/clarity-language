# Backlog (editors)

How to write and keep the **product backlog**, the one queue of work the runner takes stories from: the story files, the priorities that rank epics and stories and who may set them, how `npm run backlog -- next` picks the next story, and the refinement sitting that keeps it all current. Read this page before you write or edit a story, change a priority, or sit down with the user to refine the backlog. A standing epic, its refill and its auditor are [standing-epics.md](standing-epics.md)'s; running the stories is [queues.md](queues.md)'s; turning an idea into an epic is [planning.md](planning.md)'s.

| Task | Load it with `npm run -s procedure -- backlog <task>` when you |
|------|------|
| `write-story` | write a story file, or edit a story's frontmatter or body |
| `set-priority` | give an epic or a story a priority, or change one |
| `ask-next` | ask which story runs next, or why a story is not ready |
| `refine` | hold a refinement sitting with the user |
| `turn-down` | turn down a story, or record one whose merge was reverted |
| `add-follow-up` | write down a small fix you noticed and left alone |
| `plan-story` | plan a story, split it, or hand part of it back |
| `audit-story` | audit a standing epic's story |
| `close-epic` | close a finished epic, or review the agent decisions log |

## Stories
<a id="stories"></a>
<!-- when: task=write-story, plan-story, audit-story, refine; edits=docs/backlog/stories/**, docs/backlog/done/*.md -->

A **story** is one part of an epic, or a **lone story** outside any epic, planned and run as one plan. Each is a file, `docs/backlog/stories/<id>.md` until it is done and `docs/backlog/done/<id>.md` after ([Definition of Done](#definition-of-done)): a JSON frontmatter block between `---` lines, then the part as prose, then any notes refinement added.

```
---
{
  "status": "todo",
  "epic": "grammar-tables-later-batches.md",
  "priority": 2,
  "after": [
    "grammar-tables-pronouns"
  ],
  "related": [],
  "size": 4,
  "defer_until": null
}
---
The spans and causation families.
```

The script (`scripts/lib/backlog.ts`, which `npm run backlog` and the runner both write a story with) writes the block as JSON indented two spaces. Write it the same way by hand, so that a status change the script makes shows in a diff as that one line.

- **The id** is the file name without `.md`. It also names the plan, the run branch `run/<id>` and the run worktree, so it is unique across the backlog.
- **`status`** is `todo`, `planned`, `running`, `finishing` or `done`. Write `todo` in a new story and leave it after that: the script writes it, and nothing else in the file is the script's. A `done` story's file sits in `done/`, every other in `stories/`; the script moves the file when it writes `done`, and when you set a status by hand across that line, `git mv` the file and its state file with it.
- **`epic`** is the file name of the epic the story is a part of, which nests the story in that epic. A story in an epic is a part of a ready epic, in `docs/backlog/epics/ready/`; an idea never gets stories. `null` makes a lone story, which sits at the queue's top level beside the epics ([the top level](#the-top-level)).
- **`priority`** is a number, lower first. Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. `null` means the story is not ready yet ([no priority](#no-priority-not-ready)).
- **`size`** is the forecast in phases. Refinement compares it with what the story spent.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.
- **`reload`** is `true` to have the runner reload on its new code after this story merges ([starting, stopping, resuming](queues.md#starting-stopping-resuming)); it is left out otherwise. A merge that changes the runner's code does not reload it by itself, at any `parallel`, so the flag is how a story gets the runner onto its new code; the runner UI marks such a story with a `reload` badge until it is done.
- **`cloud`** is `true` when the story is safe to run in a [cloud session](cloud-runs.md#a-story-in-the-cloud); it is left out otherwise, and the cloud launch refuses the story. Mark a story only when everything its plan and its **Definition of Done** need is in git or made during the run. The cloud session clones `origin`, so the story must not need a local transcript, a file under the local `tmp/`, a key from `.env`, or a check done by hand, such as looking at a page in a browser. Its proofs must also not leave probe commits on the run branch, since that branch lands on `main`.
- **`global`** is `true` for a story whose change reaches across much of the repo, such as a compiler flag that touches every folder of `src/`, so that it conflicts with any other run. The runner starts it only while `parallel` is `1` and no other story is under way, and starts no other story beside it ([slots](queues.md#slots)); it is left out otherwise.
- **`skipRetro`** is `true` for a story whose run needs no retro and no optimize ([the loop](queues.md#the-loop), step 7): the runner skips both, whatever the retro gate or the settings file says. It is left out otherwise. The runner UI's **Skip retro** button sets or clears it ([the runner UI](queues.md#the-runner-ui)); once the story's retro is recorded, the field no longer changes anything.
- **`parked`** is `true` while the story waits on decisions the runner wrote into its body when it parked it ([the parked flag](queues.md#the-parked-flag)); it is left out otherwise. The runner sets it. Whoever records the user's answer deletes it, in the same commit as the **User decision** line that settles the last open decision; the runner never clears it. While it is set the story is not ready, and a story parked mid-run is not taken up again.
- **`kind`**, **`audit`** and **`opportunity`** are a standing epic's story fields: the story's kind, `auto` or `review`, and the ledger opportunity it fixes ([standing epics](standing-epics.md)).
- **`standing`** is a [refill](standing-epics.md#refill) story's standing epic, its file name, such as `"optimization.md"`; it is left out on every other story. A refill story has `epic: null`, so it is a lone story that names the epic it refills.

A lone story has no epic to plan from, so its body holds the whole spec, in words a planner with no other context can plan from, with a **Design authority:** line as an epic has. Its plan cites it by its file name. A decision the user must settle goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user settles it. When the runner wrote the decision, the story also has `parked: true`, which is deleted once the last decision is settled.

### Links
<a id="links"></a>
<!-- when: task=write-story, refine; edits=docs/backlog/stories/** -->

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story a [carryover](#carryover-stories) came from.

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

### Carryover stories
<a id="carryover-stories"></a>
<!-- when: task=plan-story -->

When the planner's budget holds less than the story's part, it plans what fits and hands the rest back. The runner writes the rest as a **carryover story**: a new story file ([stories](#stories)) with the parent's `epic` (`null` for a lone parent) and `priority`, the parent's `reload` and `global` when it has them, `from` and `after` naming the parent, and the planner's words for what is left as its body. Among stories tied on priority a carryover goes first, so it runs next. It is ready with no word from the user, since the user's word on the parent covers the rest of that part ([who sets a priority](#who-sets-a-priority)).

### Story state files
<a id="story-state-files"></a>
<!-- when: edits=docs/backlog/done/*.state.json; runs=run-queue -->

What the runner records while a story runs goes in `<id>.state.json` beside the story: the phases, the next phase and whether it is a rest, the phases the story has finished, trims, whether it is a [small story](queues.md#small-stories), each step's cost in `spent` (with `shared: true` on a step taken while another story ran beside it in another [slot](queues.md#slots)), the session ids, a `held` naming the story and the paths it waits on ([footprints](queues.md#footprints)), a `stop` with its reason, `stops`, how many stops the story has had (it keeps counting after `--resume` clears the `stop`), `carryover`, the id of the [carryover story](#carryover-stories) its planner handed back, if any, and, for a story run [in the cloud](cloud-runs.md#a-story-in-the-cloud), `cloudLog`, the last 200 lines of the cloud run's log, since that log stays in the session. It stays in git after the merge, moving to `done/` with its story, so refinement can set `size` beside what the story spent.

The runner commits a story's file and its state file alone, one story per commit. Every other story and every epic stay yours to edit while the runner runs.

## The queue
<a id="the-queue"></a>

The product backlog is the one queue, and no command takes a queue name. The runner's settings are in its [settings file](queues.md#the-settings-file), outside git.

What runs is never set there: a story runs once it is ready, and its priority is the user's word that it is to be built ([who sets a priority](#who-sets-a-priority)).

The repo has no stories until the first refinement writes them; with none, the backlog reads as empty.

## The top level
<a id="the-top-level"></a>
<!-- when: task=set-priority, ask-next, refine; edits=docs/backlog/epics/ready/** -->

The queue's top level holds epics and lone stories together, each with a priority. An epic's priority is the number on the **Priority:** line in its header, beside **Depends on:**. A lone story's priority is in its frontmatter. Lower goes first, and items tied on priority go oldest first (the file's first commit), then by name.

An epic nests its stories. While an epic is the next item, every story in it ranks above every item outside it, whatever their own priorities, so a priority-`9` story of the next epic runs before a priority-`1` story of a later one. That keeps an epic's stories together: each builds on the code the one before it left. A lone story with a priority between two epics' runs after the first epic's stories and before the second's.

### No priority, not ready
<a id="no-priority-not-ready"></a>
<!-- when: task=set-priority, ask-next, refine, write-story; edits=docs/backlog/epics/ready/**, docs/backlog/stories/** -->

An epic with no **Priority:** line, or a story with `"priority": null`, is not ready to run yet. That is never an error. You can write stories for such an epic, `npm test` passes, and refinement lists it; `npm run backlog -- next` passes it by until it gets a priority ([ready and next](#ready-and-next)). Leave a priority out when the work is written down but its turn has not been decided.

## Who sets a priority
<a id="who-sets-a-priority"></a>
<!-- when: task=set-priority, write-story, refine, plan-story, audit-story; edits=docs/backlog/stories/** -->

A story is ready only with a priority, and the priority is the user's word that the story is to be built. It stands in for the user asking for each plan ([Definition of Ready](planning.md#definition-of-ready)), so the planner writes the plan with no one there to ask. Only these set one:

- **the user**, in refinement, with `npm run backlog -- new --priority`, in [the runner UI](queues.md#the-runner-ui), or by hand; a [refill](standing-epics.md#refill) story gets its priority this way, as any lone story;
- **the runner**, for a [carryover](#carryover-stories) (its parent's: the user's word on the parent covers the rest of the part);
- **the [auditor](standing-epics.md#auditor)**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`).

Every other story an agent writes, with `backlog new` in a planner's split or as a refinement suggestion, gets `priority: null`. The refinement report lists each story not done whose priority an agent set last outside those cases ([refinement](#refinement)), so a slip shows at the next refinement.

## Ready and next
<a id="ready-and-next"></a>
<!-- when: task=ask-next -->

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, and it has no `parked` flag;
- in an epic: the epic is in `docs/backlog/epics/ready/` with a **Priority:** line, and every epic on its **Depends on:** line has landed;
- a lone story: it meets a lone story's [Definition of Ready](planning.md#definition-of-ready).

A story with a cloud record is not ready for `next` either, since it is already running in a [cloud session](cloud-runs.md#a-story-in-the-cloud) or waits for one: a [held launch](cloud-runs.md#a-held-launch) writes a cloud record too, before it fires. `next` passes either over.

`npm run backlog -- next` names the story the runner takes next:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, an epic that holds one, or a [standing epic](standing-epics.md), which is never done.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a carryover, then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. A standing epic ranks by its stories, as any epic; with none ready, it is passed over. `next` never writes a story: a [refill](standing-epics.md#refill) is a lone story someone wrote, and it ranks by its own priority.
4. When the item has nothing to return, `next` passes it over for the next item by priority and logs it with each story's block, or, for a standing epic, that nothing is ready; `--explain` prints that walk. A block that waits on the user, such as an epic in `refining/`, then shows in the log and in the runner's `--status` instead of holding the queue.

With no ready story anywhere, `next` names none, and the runner exits with the blocks it found ([stops](queues.md#stops)).

A **standing epic** writes its own stories: how to write one, its refill, its auditor and its kinds are on [standing-epics.md](standing-epics.md).

## Turning down
<a id="turning-down"></a>
<!-- when: task=turn-down, refine -->

`npm run backlog -- turn-down <id> "<reason>"` deletes a story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. A [refill](standing-epics.md#refill) story that has not started is deleted with its state file and leaves no `## Turned down` line, since it only asked the epic for more stories; one that has started is refused. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

## Follow-ups
<a id="follow-ups"></a>
<!-- when: task=add-follow-up; edits=docs/backlog/follow-ups.md -->

`follow-ups.md` is the standing epic for small fixes someone noticed and left alone. Its **Source:** file, `docs/backlog/follow-ups.md`, lists them as items under `## Items`, one bullet each: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where. An item needs no design decision and about one phase of work at most; a design question goes to an epic's **Open decisions** or an idea instead.

**Who adds:** the user, a conductor at the end of a phase for what it or its workers noticed outside the plan ([phases](conducting.md#phases)), and the retro for a small fix, not about cost, that the run named and nobody made. Each appends at the end of `## Items` and commits the file with its own work. Git merges the file by keeping both sides' lines (`.gitattributes`), so two runs that append never conflict.
### The follow-ups refill
<a id="follow-ups-refill"></a>
<!-- when: edits=docs/backlog/follow-ups.md -->

**The refill** of the standing epic `follow-ups.md`, whose items wait under `## Items` in `docs/backlog/follow-ups.md` ([follow-ups](#follow-ups)), is one phase: five writers in parallel, one per area (grammar pages and data, the language engine under `src/`, the runner, other tooling, notes and the rest), then a clean-up tail. Before the writers read that file, the runner removes each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, run when it starts a refill of an epic with a **Source:** line, in the refill plan's commit), since the file's `union` merge can bring back an item a refill removed when a run appended next to it. Each writer takes its area's items; drops those already fixed, covered by an open or done story of any epic, or turned down; groups the rest by similarity (the same files, subsystem or procedure page, or the same kind of fix) into stories, up to the cap the epic's `## Refill` gives each writer, each quoting the items it takes; marks each story that meets the `cloud` field's rule ([stories](#stories)) cloud-safe; writes an item too big for a story as an idea; and lists what it wrote, dropped and left in its run-state file. The tail removes from `## Items` every item a writer wrote or dropped. Items past a writer's cap stay for the next refill, which someone writes on demand ([the refill](standing-epics.md#refill)), and **Standing:**'s `stories` caps the whole refill. While `## Items` holds no item, `npm run backlog -- refill follow-ups.md` refuses ([the refill](standing-epics.md#refill), case 3).

## Commands and checks
<a id="commands-and-checks"></a>
<!-- when: task=ask-next, refine; edits=scripts/backlog.ts, scripts/lib/backlog*.ts; runs=backlog -->

`npm run backlog -- …` (`scripts/backlog.ts`):

| Command | Does |
|---------|------|
| `next [--explain] [--count N] [--slots] [--parallel N]` | Names the next story ([ready and next](#ready-and-next)). `--count N` starts after the stories under way: a story `after` one of them comes up once it is taken, an epic is never counted as landed, and a [refill](standing-epics.md#refill) story ends the list, since the stories it writes do not exist yet. `--slots` lists the stories under way (the running runner's lock, then any story past `todo` or stopped and not parked; a [held story that waits](queues.md#footprints) takes no slot and shows on an `off slot:` line after them), then `next`'s pick for each free slot, each checked against every story under way and every pick before it with the [slot](queues.md#slots) checks; with `--count`, the list goes on after the slots, and `--parallel` takes 1 to 5 |
| `ready [--epic E]` | Lists the ready stories, or those of one epic |
| `show <id>` | Prints one story |
| `graph [--epic E] [--mermaid]` | Prints the top level, or one epic, as a tree, or its `after` links as a Mermaid block |
| `new` | Writes a story file from flags; only those [who set a priority](#who-sets-a-priority) pass `--priority` |
| `refill <epic>` | Writes standing epic `<epic>`'s refill story, a lone story with no priority, and commits it alone, or prints why it writes none ([the refill](standing-epics.md#refill)) |
| `turn-down <id> "<reason>" [--reverted]` | Turns a standing epic's story down, or records a reverted one ([turning down](#turning-down)) |
| `close-epic <name>` | Closes a finished epic: moves its *Decided by agent* entries to the audit log and deletes its file ([finished epics](#finished-epics)) |
| `refine` | Prints the refinement report ([refinement](#refinement)) |

### What the tests check
<a id="story-checks"></a>
<!-- when: task=write-story, refine; edits=docs/backlog/stories/**, docs/backlog/done/*.md, scripts/lib/backlog*.ts -->

The backlog reads both story folders, `docs/backlog/stories/` and `docs/backlog/done/`: a done story still counts for `after`, for refinement and for `turn-down --reverted`. `npm test` checks every story: each frontmatter block parses, ids are unique across both folders and match their file names, each file sits in the folder its status belongs in, every link names a story, no `after` links form a cycle, and every story not `done` names an epic that exists or none. On a story not `done` it also checks the [refill](standing-epics.md#refill) rules: a refill story has no `epic` and names a standing epic in `docs/backlog/epics/ready/` in `standing`, no other story has `standing`, and a standing epic has at most one refill story. A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/done/** -->

A story is **done** when it meets the [Definition of Done](planning.md#definition-of-done), which also says when an epic is done. The runner then writes `done` in its status and moves the story file and its state file to `docs/backlog/done/` in the same commit; what else that commit carries is in [the loop](queues.md#the-loop), step 8. A done story keeps naming its epic after the epic is deleted.

## Finished epics
<a id="finished-epics"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/epics/ready/** -->

An epic is **finished** when it is in `docs/backlog/epics/ready/`, is not a [standing epic](standing-epics.md), and at least one story names it and every story that names it is done (`finishedEpic`, `scripts/lib/backlog.ts`). A finished epic is **closed**: the *Decided by agent* part of its **Status:** paragraph, if it has one, moves to the [agent decisions](#agent-decisions) log, and its file is deleted. It then counts as landed for each **Depends on:** line that names it. Unreviewed agent decisions never hold an epic back.

When the runner merges an epic's last story, it closes the epic in the story's done commit. An epic finished outside the runner shows up under *finished epics* at the next [refinement](#refinement), and `npm run backlog -- close-epic <name>` closes it.

### Agent decisions
<a id="agent-decisions"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/agent-decisions.md -->

`docs/backlog/agent-decisions.md` is the audit log of *Decided by agent* entries ([settling a decision](conducting.md#settling-a-decision)) whose epic or plan is gone. It gets one `## ` section per source, named with the date it moved:

- a [finished epic](#finished-epics)'s entries, when the epic is closed;
- a lone story's plan's entries, when the runner removes a plan its last phase left in the tree and no epic can take them.

The entries are copied word for word, with their confidence, flag and commit hash. The user reviews a section, then deletes it. To undo a decision, revert its commit. The [refinement](#refinement) report lists the sections still in the log. An audited epic's rulings go to [the ledger](conducting.md#audited-runs) instead.

## Refinement
<a id="refinement"></a>
<!-- when: task=refine -->

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (by git dates), or whose epic is in `refining/` or `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- ready epics with no story, and ideas past an age (`IDEA_AGE_DAYS`, `scripts/lib/backlog-refine.ts`) with no epic;
- **finished epics**: each [finished epic](#finished-epics) the runner did not close, for `close-epic`;
- **agent decisions to review**: each section of the [agent decisions](#agent-decisions) log;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- each epic's stories, and the lone stories, with `size` beside what the done ones spent;
- **standing epics**: one line per [standing epic](standing-epics.md): its priority, how many of its stories are ready and how many await review, its open [refill](standing-epics.md#refill), if any, and its last refill's outcome, for the user to write a refill or give the open one a priority;
- **awaiting review**: each standing epic's stories not `done` with `priority: null`, with their kind and `audit` label, for the user to give a priority or [turn down](#turning-down);
- **agent-set priorities**: each story not `done` whose priority was last set by an AI commit (one with a `Co-Authored-By` trailer naming Claude, or, before that trailer was the mark, a message ending `[skip-cd]`) other than the runner's carryover commit or an `audit` commit ([who sets a priority](#who-sets-a-priority));
- **no retro (skipRetro)**: each story not `done` that sets `skipRetro`, with its epic's file name or `lone`, for the user to check that it should skip its retro;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links, priority or size into the story; a story turned down into its epic's `## Turned down`, with `turn-down`; a runner settings change into a command for the user to run (a launch flag, [the settings file](queues.md#the-settings-file)); an epic's priority, design or, for a standing epic, its kinds into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.
