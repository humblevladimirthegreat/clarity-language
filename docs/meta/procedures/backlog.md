# Backlog (editors)

How to write and keep the **product backlog**, the one queue of work the runner takes stories from: the story files, the priorities that rank epics and stories and who may set them, how `npm run backlog -- next` picks the next story, the standing epics that write their own stories, and the refinement sitting that keeps it all current. Read this page before you write or edit a story, change a priority, write a standing epic, or sit down with the user to refine the backlog. Running the stories is [queues.md](queues.md)'s; turning an idea into an epic is [planning.md](planning.md)'s.

## Stories
<a id="stories"></a>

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
The spans and causation families, per the batch template in grammar-tables.md.
```

The script writes the block as JSON indented two spaces. Write it the same way by hand, so that a status change the script makes shows in a diff as that one line.

- **The id** is the file name without `.md`. It also names the plan, the run branch `run/<id>` and the run worktree, so it is unique across the backlog.
- **`status`** is `todo`, `planned`, `running`, `finishing` or `done`. Write `todo` in a new story and leave it after that: the script writes it, and nothing else in the file is the script's. A `done` story's file sits in `done/`, every other in `stories/`; the script moves the file when it writes `done`, and when you set a status by hand across that line, `git mv` the file and its state file with it.
- **`epic`** is the file name of the epic the story is a part of, which nests the story in that epic. A story in an epic is a part of a ready epic, in `docs/backlog/epics/ready/`; an idea never gets stories. `null` makes a lone story, which sits at the queue's top level beside the epics ([the top level](#the-top-level)).
- **`priority`** is a number, lower first. Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. `null` means the story is not ready yet ([no priority](#no-priority-not-ready)).
- **`size`** is the forecast in phases. Refinement compares it with what the story spent.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.
- **`reload`** is `true` to have the runner reload on its new code after this story merges ([starting, stopping, resuming](queues.md#starting-stopping-resuming)); it is left out otherwise. A merge that changes the runner's code does not reload it by itself, at any `parallel`, so the flag is how a story gets the runner onto its new code; the runner UI marks such a story with a `reload` badge until it is done.
- **`cloud`** is `true` when the story is safe to run in a [cloud session](queues.md#a-story-in-the-cloud); it is left out otherwise, and the cloud launch refuses the story. Mark a story only when everything its plan and its **Definition of Done** need is in git or made during the run. The cloud session clones `origin`, so the story must not need a local transcript, a file under the local `tmp/`, a key from `.env`, or a check done by hand, such as looking at a page in a browser. Its proofs must also not leave probe commits on the run branch, since that branch lands on `main`.
- **`global`** is `true` for a story whose change reaches across much of the repo, such as a compiler flag that touches every folder of `src/`, so that it conflicts with any other run. The runner starts it only while `parallel` is `1` and no other story is under way, and starts no other story beside it ([slots](queues.md#slots)); it is left out otherwise.
- **`skipRetro`** is `true` for a story whose run needs no retro and no optimize ([the loop](queues.md#the-loop), step 7): the runner skips both, whatever the retro gate or the settings file says. It is left out otherwise. The runner UI marks such a story with a `no retro` badge until it is done, and its **no retro** toggle sets or clears the field ([the runner UI](queues.md#the-runner-ui)); once the story's retro is recorded, the field no longer changes anything.
- **`parked`** is `true` while the story waits on decisions the runner wrote into its body when it parked it ([the parked flag](queues.md#the-parked-flag)); it is left out otherwise. The runner sets it. Whoever records the user's answer deletes it, in the same commit as the **User decision** line that settles the last open decision; the runner never clears it. While it is set the story is not ready, and a story parked mid-run is not taken up again.
- **`kind`**, **`audit`** and **`opportunity`** are a standing epic's story fields: the story's kind, `auto` or `review`, and the ledger opportunity it fixes ([standing epics](#standing-epics)).
- **`standing`** is a [refill](#refill) story's standing epic, its file name, such as `"optimization.md"`; it is left out on every other story. A refill story has `epic: null`, so it is a lone story that names the epic it refills.

A lone story has no epic to plan from, so its body holds the whole spec, in words a planner with no other context can plan from, with a **Design authority:** line as an epic has. Its plan cites it by its file name. A decision the user must settle goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user settles it. When the runner wrote the decision, the story also has `parked: true`, which is deleted once the last decision is settled.

### Links
<a id="links"></a>

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story a [carryover](#carryover-stories) came from.

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

### Carryover stories
<a id="carryover-stories"></a>

When the planner's budget holds less than the story's part, it plans what fits and hands the rest back. The script writes the rest as a **carryover story**: a new story file with the parent's `epic` (`null` for a lone parent) and `priority`, the parent's `reload` and `global` when it has them, `from` and `after` naming the parent, and the planner's words for what is left as its body. Among stories tied on priority a carryover goes first, so it runs next. It is ready with no word from the user, since the user's word on the parent covers the rest of that part ([who sets a priority](#who-sets-a-priority)).

### Story state files
<a id="story-state-files"></a>

What the runner records while a story runs goes in `<id>.state.json` beside the story: the phases, the next phase and whether it is a rest, the phases the story has finished, trims, whether it is a [small story](queues.md#small-stories), each step's cost in `spent` (with `shared: true` on a step taken while another story ran beside it in another [slot](queues.md#slots)), the session ids, a `held` naming the story and the paths it waits on ([footprints](queues.md#footprints)), a `stop` with its reason, `stops`, how many stops the story has had (it keeps counting after `--resume` clears the `stop`), `carryover`, the id of the [carryover story](#carryover-stories) its planner handed back, if any, and, for a story run [in the cloud](queues.md#a-story-in-the-cloud), `cloudLog`, the last 200 lines of the cloud run's log, since that log stays in the session. It stays in git after the merge, moving to `done/` with its story, so refinement can set `size` beside what the story spent.

The script commits a story's file and its state file alone, one story per commit. Every other story and every epic stay yours to edit while the runner runs.

## The queue
<a id="the-queue"></a>

The product backlog is the one queue, and no command takes a queue name. The runner's settings are in its [settings file](queues.md#the-settings-file), outside git.

What runs is never set there: a story runs once it is ready, and its priority is the user's word that it is to be built ([who sets a priority](#who-sets-a-priority)).

The repo has no stories until the first refinement writes them; with none, the backlog reads as empty.

## The top level
<a id="the-top-level"></a>

The queue's top level holds epics and lone stories together, each with a priority. An epic's priority is the number on the **Priority:** line in its header, beside **Depends on:**. A lone story's priority is in its frontmatter. Lower goes first, and items tied on priority go oldest first (the file's first commit), then by name.

An epic nests its stories. While an epic is the next item, every story in it ranks above every item outside it, whatever their own priorities, so a priority-`9` story of the next epic runs before a priority-`1` story of a later one. That keeps an epic's stories together: each builds on the code the one before it left. A lone story with a priority between two epics' runs after the first epic's stories and before the second's.

### No priority, not ready
<a id="no-priority-not-ready"></a>

An epic with no **Priority:** line, or a story with `"priority": null`, is not ready to run yet. That is never an error. You can write stories for such an epic, `npm test` passes, and refinement lists it; `next` passes it by until it gets a priority. Leave a priority out when the work is written down but its turn has not been decided.

## Who sets a priority
<a id="who-sets-a-priority"></a>

A story is ready only with a priority, and the priority is the user's word that the story is to be built. It stands in for the user asking for each plan ([Definition of Ready](planning.md#definition-of-ready)), so the planner writes the plan with no one there to ask. Only these set one:

- **the user**, in refinement, with `npm run backlog -- new --priority`, in [the runner UI](queues.md#the-runner-ui), or by hand; a [refill](#refill) story gets its priority this way, as any lone story;
- **the runner**, for a [carryover](#carryover-stories) (its parent's: the user's word on the parent covers the rest of the part);
- **the [auditor](#auditor)**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`).

Every other story an agent writes, with `backlog new` in a planner's split or as a refinement suggestion, gets `priority: null`. The refinement report lists each story not done whose priority an agent set last outside those cases ([refinement](#refinement)), so a slip shows at the next refinement.

## Ready and next
<a id="ready-and-next"></a>

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, and it has no `parked` flag;
- in an epic: the epic is in `docs/backlog/epics/ready/` with a **Priority:** line, and every epic on its **Depends on:** line has landed;
- a lone story: its body has a **Design authority:** line and no open decision.

A story with a cloud record is not ready for `next` either, since it is already running in a [cloud session](queues.md#a-story-in-the-cloud) or waits for one: a [held launch](queues.md#a-held-launch) writes a cloud record too, before it fires. `next` passes either over with the block `in cloud`, and `--explain` prints that block beside its id.

`npm run backlog -- next` names the story the runner takes next:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, an epic that holds one, or a [standing epic](#standing-epics), which is never done.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a carryover, then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. A standing epic ranks by its stories, as any epic; with none ready, it is passed over. `next` never writes a story: a [refill](#refill) is a lone story someone wrote, and it ranks by its own priority.
4. When the item has nothing to return, `next` passes it over for the next item by priority and logs it with each story's block, or, for a standing epic with nothing ready, with `standing, nothing ready`. A block that waits on the user, such as an epic in `refining/`, then shows in the log and in the runner's `--status` instead of holding the queue.

With `--explain` it prints the walk:

```
$ npm run backlog -- next --explain
epic grammar-tables-feelings.md (p1): 1 open, passed over
  grammar-tables-feelings          blocked epic in refining/
story brief-cite-messages (p1.5): passed over
  brief-cite-messages              blocked after grammar-tables-numbers (todo)
epic optimization.md (p1.8, standing): passed over, standing, nothing ready
epic grammar-tables-later-batches.md (p2): 3 open
  grammar-tables-spans-causation   ready   p2  unblocks 3   <- next
  grammar-tables-numbers           blocked after grammar-tables-spans-causation (todo)
  grammar-tables-pronouns          blocked after grammar-tables-spans-causation (todo)
epic glossary-cleanup.md (no priority): 2 open, not ready yet
```

A refill story with a priority is picked at the top level, as any lone story; here its standing epic, with nothing ready, is passed over first:

```
$ npm run backlog -- next --explain
epic optimization.md (p1, standing): passed over, standing, nothing ready
story optimization-refill-2026-12-05 (p2):
  optimization-refill-2026-12-05   ready   p2  unblocks 0   <- next
```

With no ready story anywhere, `next` names none, and the runner exits with the blocks it found ([stops](queues.md#stops)).

## Standing epics
<a id="standing-epics"></a>

A **standing epic** is an epic in `docs/backlog/epics/ready/` that writes its own stories: a [refill](#refill), a research story written on demand, finds work in its charter and writes it as stories of the epic. It carries a **Standing:** header line, and it is never done and never deleted. With no **Priority:** line it does nothing, as any epic. The backlog loads every epic in `ready/` with a **Standing:** line, even one no story names yet.

```
## Optimization
**Status:** READY, 2026-12-08.
**Standing:** stories 5
**Design authority:** none (code and tooling only; output unchanged)
```

The **Standing:** line's number is the most stories one refill writes. Nothing caps how many of a refill's stories are `auto` or `review`. An epic whose refill reads a list of items, rather than searching, also carries a **Source:** line naming that file in backticks, such as **Source:** `` `docs/backlog/follow-ups.md` ``; the items are the `- ` bullets of the file's `## Items` section. The epic's body holds four sections, and a fifth, `## Left out`, where its refill keeps one:

- **`## Charter`**: what the epic covers, in words a scout with no other context can search from.
- **`## Kinds`**: a table, one row per [kind](#kinds) of story: the kind, its tier (`auto` or `review`), and the rules a story of that kind must meet to run unattended.
- **`## Turned down`**: one line per story the user [turned down](#turning-down) or reverted: date, story id, kind, reason. Scouts read it and never propose the same thing again.
- **`## Left out`**: one line per candidate a refill's synthesizer left out for rank, not for scope: date, proposed story id, kind, the change in one sentence, and the scout file that holds its evidence. The next refill's scouts start from it; its synthesizer removes what it writes, what a scout found stale and what it leaves out a second time. `optimization.md` keeps one.
- **`## Refill`**: the refill story's plan body (`### Phases`, `### Units`, `### Rule digest`, `### Checks`, `### Commits`), with `{story}` where the refill story's id goes.

A standing epic's stories carry three more fields: `kind` (a row of `## Kinds`), `audit` (`auto` or `review`), and `opportunity`, the [optimization ledger](../optimization-ledger.md) opportunity the story fixes, if any. Its refill story is not one of them: it is a lone story with `kind: "refill"` and `standing` naming the epic ([the refill](#refill)). The standing epics are `optimization.md` and `follow-ups.md` ([follow-ups](#follow-ups)).

### The refill
<a id="refill"></a>

A **refill** is the research story that finds a standing epic's work. Nothing writes one by itself, and `next` never does: you write one on demand, with `npm run backlog -- refill <epic>` or the **New refill** button on the epic's head in [the runner UI](queues.md#the-runner-ui).

Either way, the writer adds the lone story `<epic stem>-refill-<date>`, dated the day it is written (a `-2` suffix when the id is taken). Its frontmatter has `status: "todo"`, `epic: null`, `standing` naming the epic, `kind: "refill"`, `priority: null`, `size: 1` and no links, and no `cloud` field, since a refill never runs in the cloud. Its body is one sentence naming the standing epic and saying that the runner writes the plan from the epic's `## Refill` section when the story starts, then the epic's **Design authority:** line as it is, so the story meets a lone story's [Definition of Ready](planning.md#definition-of-ready) once it has a priority. The writer commits that file alone, as `refill <id>: written for <epic>`, with ` (runner UI)` at the end when the button wrote it.

It writes nothing, and says why, when the first of these holds:

1. `not a standing epic`: the epic is missing, is not in `docs/backlog/epics/ready/`, or has no **Standing:** line;
2. `open refill <id>`: the epic already has a refill story that is not `done`;
3. `no follow-up items`: the epic has a **Source:** line and the source file's `## Items` holds no item.

So a standing epic has at most one open refill, and `npm test` checks that too ([commands and checks](#commands-and-checks)). The new story has no priority: the user gives it one, as any lone story ([who sets a priority](#who-sets-a-priority)), in the runner UI's **No priority** list, in refinement, or by hand. With one, it ranks at the top level by that priority, and `next` picks it when it is ready, as any lone story ([ready and next](#ready-and-next)). It starts only while no other story is under way, and no story starts beside it ([slots](queues.md#slots)).

When the runner starts the refill story, it writes the story's plan from the epic's `## Refill` section, with the plan header lines and `{story}` filled in, and runs it with no planner and no plan check ([the loop](queues.md#the-loop)): the template was checked when the epic was written, so a refill's cost is known.

The refill's plan finds the work and writes it down. In `optimization.md` it is one phase: read-only scouts in parallel, one per lens, each writing its candidates (evidence, kind, proof commands) to the run-state folder, starting from the lines of its kinds on `## Left out` and skipping anything on `## Turned down` or already an open story of the epic; then a synthesizer, the phase's tail, that writes at most `stories` story files with `npm run backlog -- new`, each with its whole spec, evidence, kind, `audit` label and proof commands, all with `priority: null`, and marks each story that meets the `cloud` field's rule ([stories](#stories)) cloud-safe. It labels a story `auto` only for a kind whose tier is `auto`. A story for a ledger opportunity names it in `opportunity`, and the synthesizer sets the opportunity to `queued: <story id>`. A candidate it leaves out for rank gets a line on `## Left out`.

### The auditor
<a id="auditor"></a>

After a refill's phases, before the retro, the runner starts an **auditor** agent in the run worktree, on the stories the refill added. It is a fresh context and made none of them. For each story labeled `auto` it checks the story against its kind's row in `## Kinds` and the [always-review list](#kinds), re-running a measurement where the story gives a command:

- A story that passes gets a priority, by expected benefit, after the epic's existing priorities, in a commit whose message starts `audit <id>:`.
- A story that fails becomes `audit: "review"`, keeps `priority: null`, and gets one line saying why.

It never touches a `review` story: that one waits for the user at refinement. The runner records the refill's outcome (`written`, `auto`) in the refill story's state file, which the refinement report's standing-epic line and the runner UI's `last refill <YYYY-MM-DD>: W written, A auto` on the epic's head show ([refinement](#refinement)). An auditor that fails leaves every new story with no priority; it is logged and does not stop the runner.

### Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules in `## Kinds`, and it touches nothing on the always-review list. An `auto` story runs once the auditor passes it; a `review` story runs once the user gives it a priority.

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-launch.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: the planner copies them into its plan's checks.

### Turning down
<a id="turning-down"></a>

`npm run backlog -- turn-down <id> "<reason>"` deletes a story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. A [refill](#refill) story that has not started is deleted with its state file and leaves no `## Turned down` line, since it only asked the epic for more stories; one that has started is refused with `refill <id> has started`. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

### Follow-ups
<a id="follow-ups"></a>

`follow-ups.md` is the standing epic for small fixes someone noticed and left alone. Its **Source:** file, `docs/backlog/follow-ups.md`, lists them as items under `## Items`, one bullet each: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where. An item needs no design decision and about one phase of work at most; a design question goes to an epic's **Open decisions** or an idea instead.

- **Who adds:** the user, a conductor at the end of a phase for what it or its workers noticed outside the plan ([phases](conducting.md#phases)), and the retro for a small fix, not about cost, that the run named and nobody made. Each appends at the end of `## Items` and commits the file with its own work. Git merges the file by keeping both sides' lines (`.gitattributes`), so two runs that append never conflict.
- **The refill** is one phase: five writers in parallel, one per area (grammar pages and data, the language engine under `src/`, the runner, other tooling, notes and the rest), then a clean-up tail. Before the writers read the file, the runner removes each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, run when it starts a refill of an epic with a **Source:** line, in the refill plan's commit), since the file's `union` merge can bring back an item a refill removed when a run appended next to it. Each writer takes its area's items; drops those already fixed, covered by an open or done story of any epic, or turned down; groups the rest by similarity (the same files, subsystem or procedure page, or the same kind of fix) into at most 8 stories, each quoting the items it takes; marks each story that meets the `cloud` field's rule ([stories](#stories)) cloud-safe; writes an item too big for a story as an idea; and lists what it wrote, dropped and left in its run-state file. The tail removes from `## Items` every item a writer wrote or dropped. Items past a writer's cap stay for the next refill, which someone writes on demand ([the refill](#refill)), and **Standing:**'s `stories` (40) caps the whole refill. While `## Items` holds no item, `npm run backlog -- refill follow-ups.md` refuses with `no follow-up items`.

## Commands and checks
<a id="commands-and-checks"></a>

`npm run backlog -- …` (`scripts/backlog.ts`):

| Command | Does |
|---------|------|
| `next [--explain] [--count N] [--slots] [--parallel N]` | Names the next story ([ready and next](#ready-and-next)). `--count N` lists the next N in the order the runner takes them, after the stories under way, each counted as merged before the next is chosen: a story `after` one of them comes up once it is taken, an epic is never counted as landed, and a [refill](#refill) story ends the list, since the stories it writes do not exist yet. `--slots` shows what each of the runner's slots ([the loop](queues.md#the-loop)) holds or would start now: the stories under way (the running runner's lock, then any story past `todo` or stopped and not parked; a [held story that waits](queues.md#footprints) takes no slot and shows on an `off slot:` line after them), then `next`'s pick for each free slot, each checked against every story under way and every pick before it with the [slot](queues.md#slots) checks, at the settings file's `parallel`, or `--parallel 1` to `4`; with `--count`, the list goes on after the slots. `--explain` adds each pick's walk |
| `ready [--epic E]` | Lists the ready stories, or those of one epic |
| `show <id>` | Prints one story |
| `graph [--epic E]` | Prints the top level, or one epic, as a tree or as a Mermaid block |
| `new` | Writes a story file from flags; `--priority` sets its priority ([who sets a priority](#who-sets-a-priority)), `--kind`, `--audit` and `--opportunity` a standing epic's story fields, `--reload` the `reload` flag, `--cloud` the `cloud` flag, `--global` the `global` flag, and `--skip-retro` the `skipRetro` flag |
| `refill <epic>` | Writes standing epic `<epic>`'s refill story, a lone story with no priority, and commits it alone, or prints why it writes none ([the refill](#refill)) |
| `turn-down <id> "<reason>" [--reverted]` | Turns a standing epic's story down, or records a reverted one ([turning down](#turning-down)) |
| `close-epic <name>` | Closes a finished epic: moves its *Decided by agent* entries to the audit log and deletes its file ([finished epics](#finished-epics)) |
| `refine` | Prints the refinement report ([refinement](#refinement)) |

The backlog reads both story folders: a done story still counts for `after`, for refinement and for `turn-down --reverted`. `npm test` checks every story: each frontmatter block parses, ids are unique across both folders and match their file names, each file sits in the folder its status belongs in, every link names a story, no `after` links form a cycle, and every story not `done` names an epic that exists or none. On a story not `done` it also checks the [refill](#refill) rules: a refill story has no `epic` and names a standing epic in `docs/backlog/epics/ready/` in `standing`, no other story has `standing`, and a standing epic has at most one refill story. A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>

A story is **done** when its plan's run has merged into `main` with `--no-ff` after a passing verify, the plan and its run state are deleted, and the retro has run, was skipped by the gate, or was skipped by the story's `skipRetro` ([the loop](queues.md#the-loop), step 7). A retro or optimize failure is logged and does not hold the story back. The runner then writes `done` in its status, moves the story file and its state file to `docs/backlog/done/` in the same commit, and sets the story's ledger opportunity, if it names one, to `done`. A done story keeps naming its epic after the epic is deleted. When an epic is done is in [Definition of Done](planning.md#definition-of-done).

## Finished epics
<a id="finished-epics"></a>

An epic is **finished** when it is in `docs/backlog/epics/ready/`, is not a [standing epic](#standing-epics), and at least one story names it and every story that names it is done (`finishedEpic`, `scripts/lib/backlog.ts`). A finished epic is **closed**: the *Decided by agent* part of its **Status:** paragraph, if it has one, moves to the [agent decisions](#agent-decisions) log, and its file is deleted. It then counts as landed for each **Depends on:** line that names it. Unreviewed agent decisions never hold an epic back.

When the runner merges an epic's last story, it closes the epic in the story's done commit. An epic finished outside the runner shows up under *finished epics* at the next [refinement](#refinement), and `npm run backlog -- close-epic <name>` closes it.

### Agent decisions
<a id="agent-decisions"></a>

`docs/backlog/agent-decisions.md` is the audit log of *Decided by agent* entries ([settling a decision](conducting.md#settling-a-decision)) whose epic or plan is gone. It gets one `## ` section per source, named with the date it moved:

- a finished epic's entries, when the epic is closed;
- a lone story's plan's entries, when the runner removes a plan its last phase left in the tree and no epic can take them.

The entries are copied word for word, with their confidence, flag and commit hash. The user reviews a section, then deletes it. To undo a decision, revert its commit. The refinement report lists the sections still in the log. An audited epic's rulings go to [the ledger](conducting.md#audited-runs) instead, as before.

## Refinement
<a id="refinement"></a>

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (by git dates), or whose epic is in `refining/` or `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- ready epics with no story, and ideas older than 30 days with no epic;
- **finished epics**: each [finished epic](#finished-epics) the runner did not close, for `close-epic`;
- **agent decisions to review**: each section of the [agent decisions](#agent-decisions) log;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- each epic's stories, and the lone stories, with `size` beside what the done ones spent;
- **standing epics**: one line per [standing epic](#standing-epics): its priority, how many of its stories are ready and how many await review, its open [refill](#refill) (`open refill <id>`, or `no open refill`), and its last refill's outcome (`last refill <YYYY-MM-DD>: W written, A auto`, or `no refill yet`), for the user to write a refill or give the open one a priority;
- **awaiting review**: each standing epic's stories not `done` with `priority: null`, with their kind and `audit` label, for the user to give a priority or [turn down](#turning-down);
- **agent-set priorities**: each story not `done` whose priority was last set by an AI commit (one with a `Co-Authored-By` trailer naming Claude, or, before that trailer was the mark, a message ending `[skip-cd]`) other than the runner's carryover commit or an `audit` commit ([who sets a priority](#who-sets-a-priority));
- **no retro (skipRetro)**: each story not `done` that sets `skipRetro`, with its epic's file name or `lone`, for the user to check that it should skip its retro;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links, priority or size into the story; a story turned down into its epic's `## Turned down`, with `turn-down`; a runner settings change into a command for the user to run (a launch flag, [the settings file](queues.md#the-settings-file)); an epic's priority, design or, for a standing epic, its kinds into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.
