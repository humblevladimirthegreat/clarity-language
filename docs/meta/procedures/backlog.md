# Backlog (editors)

How to write and keep the **product backlog**, the one queue of work the runner takes stories from: the story files, `queue.json` and its standing requests, the priorities that rank epics and stories, how `npm run backlog -- next` picks the next story, and the refinement sitting that keeps it all current. Read this page before you write or edit a story, change a priority or a standing request, or sit down with the user to refine the backlog. Running the stories is [queues.md](queues.md)'s; turning an idea into an epic is [planning.md](planning.md)'s.

## Stories
<a id="stories"></a>

A **story** is one part of an epic, or a **lone story** outside any epic, planned and run as one plan. Each is a file, `docs/backlog/stories/<id>.md`: a JSON frontmatter block between `---` lines, then the part as prose, then any notes refinement added.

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
- **`status`** is `todo`, `planned`, `running`, `merging` or `done`. Write `todo` in a new story and leave it after that: the script writes it, and nothing else in the file is the script's.
- **`epic`** is the file name of the epic the story is a part of, which nests the story in that epic. A story in an epic is a part of a ready epic, in `docs/backlog/epics/ready/`; an idea never gets stories. `null` makes a lone story, which sits at the queue's top level beside the epics ([the top level](#the-top-level)).
- **`priority`** is a number, lower first. Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. `null` means the story is not ready yet ([no priority](#no-priority-not-ready)).
- **`size`** is the forecast in phases. Refinement compares it with what the story spent.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.

A lone story has no epic to plan from, so its body holds the whole spec, in words a planner with no other context can plan from, with a **Design authority:** line as an epic has. Its plan cites it by its file name. A decision the user must settle goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user settles it.

### Links
<a id="links"></a>

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story a [carryover](#carryover-stories) came from.

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

### Carryover stories
<a id="carryover-stories"></a>

When the planner's budget holds less than the story's part, it plans what fits and hands the rest back. The script writes the rest as a **carryover story**: a new story file with the parent's `epic` (`null` for a lone parent) and `priority`, `from` and `after` naming the parent, and the planner's words for what is left as its body. Among stories tied on priority a carryover goes first, so it runs next. The script also adds its id to the standing request that lists the parent, since the user's word on the parent covers the rest of that part.

### Story state files
<a id="story-state-files"></a>

What the runner records while a story runs goes in `<id>.state.json` beside the story: the phases, the next phase and whether it is a rest, trims, each step's cost in `spent`, the session ids, a `stop` with its reason, and a planner trial's result. It stays in git after the merge, so refinement can set `size` beside what the story spent.

The script commits a story's file and its state file alone, one story per commit. Every other story, every epic and `queue.json` stay yours to edit while the runner runs.

## The queue
<a id="the-queue"></a>

There is one queue, the product backlog, and no queue name on any command. Its file, `docs/backlog/queue.json`, holds the runner's settings ([queue settings](queues.md#queue-settings)) and a list of **standing requests**:

```json
{
  "phasePrice": 1,
  "standingRequests": [
    {
      "date": "2026-12-05",
      "text": "Plan and run the later grammar-table batches.",
      "stories": [
        "grammar-tables-pronouns",
        "grammar-tables-spans-causation"
      ]
    }
  ]
}
```

A standing request is the user's word, with its date, that each story it lists is to be planned and run. It stands in for the user asking for each plan ([Definition of Ready](planning.md#definition-of-ready)), so the planner writes a story's plan with no one there to ask. Its `text` also carries anything that holds for every story it lists. A story that no standing request lists is never ready, so a story added later waits for the user's word before it runs unattended. The ceiling is never set here: it belongs to each run, in the runner's [limits file](queues.md#the-limits-file).

The repo has no `queue.json` and no stories until the first refinement writes them; with neither, the backlog reads as empty.

## The top level
<a id="the-top-level"></a>

The queue's top level holds epics and lone stories together, each with a priority. An epic's priority is the number on the **Priority:** line in its header, beside **Depends on:**. A lone story's priority is in its frontmatter. Lower goes first, and items tied on priority go oldest first (the file's first commit), then by name.

An epic nests its stories. While an epic is the next item, every story in it ranks above every item outside it, whatever their own priorities, so a priority-`9` story of the next epic runs before a priority-`1` story of a later one. That keeps an epic's stories together: each builds on the code the one before it left. A lone story with a priority between two epics' runs after the first epic's stories and before the second's.

### No priority, not ready
<a id="no-priority-not-ready"></a>

An epic with no **Priority:** line, or a story with `"priority": null`, is not ready to run yet. That is never an error. You can write stories for such an epic, `npm test` passes, and refinement lists it; `next` passes it by until it gets a priority. Leave a priority out when the work is written down but its turn has not been decided.

## Ready and next
<a id="ready-and-next"></a>

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, and a standing request lists it;
- in an epic: the epic is in `docs/backlog/epics/ready/` with a **Priority:** line, and every epic on its **Depends on:** line has landed;
- a lone story: its body has a **Design authority:** line and no open decision.

`npm run backlog -- next` names the story the runner takes next:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, or an epic that holds one.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a carryover, then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. When the item has open stories but none ready, `next` passes it over for the next item by priority and logs it with each story's block. A block that waits on the user, such as an epic in `refining/`, then shows in the log and in the runner's `--status` instead of holding the queue.

With `--explain` it prints the walk:

```
$ npm run backlog -- next --explain
epic grammar-tables-feelings.md (p1): 1 open, passed over
  grammar-tables-feelings          blocked epic in refining/
story brief-cite-messages (p1.5): passed over
  brief-cite-messages              blocked after grammar-tables-numbers (todo)
epic grammar-tables-later-batches.md (p2): 3 open
  grammar-tables-spans-causation   ready   p2  unblocks 3   <- next
  grammar-tables-numbers           blocked after grammar-tables-spans-causation (todo)
  grammar-tables-pronouns          blocked after grammar-tables-spans-causation (todo)
epic glossary-cleanup.md (no priority): 2 open, not ready yet
```

With no ready story anywhere, `next` names none, and the runner exits with the blocks it found ([stops](queues.md#stops)).

## Commands and checks
<a id="commands-and-checks"></a>

`npm run backlog -- …` (`scripts/backlog.ts`):

| Command | Does |
|---------|------|
| `next [--explain]` | Names the next story ([ready and next](#ready-and-next)) |
| `ready [--epic E]` | Lists the ready stories, or those of one epic |
| `show <id>` | Prints one story |
| `graph [--epic E]` | Prints the top level, or one epic, as a tree or as a Mermaid block |
| `new` | Writes a story file from flags |
| `refine` | Prints the refinement report ([refinement](#refinement)) |

`npm test` checks every story and the queue: each frontmatter block parses, ids are unique and match their file names, every link names a story, no `after` links form a cycle, every story not `done` names an epic that exists or none, `queue.json` parses, and every standing request names only stories that exist. A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>

A story is **done** when its plan's run has merged into `main` with `--no-ff` after a passing verify, the plan and its run state are deleted, and the retro has run. A retro or optimize failure is logged and does not hold the story back. The runner then writes `done` in its status. A done story keeps naming its epic after the epic is deleted. When an epic is done is in [Definition of Done](planning.md#definition-of-done).

## Refinement
<a id="refinement"></a>

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (by git dates), or whose epic is in `refining/` or `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- ready epics with no story, and ideas older than 30 days with no epic;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- each epic's stories, and the lone stories, with `size` beside what the done ones spent;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links, priority or size into the story; a new or wider standing request, or a settings change, into `queue.json`; an epic's priority or design into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.
