# Planning (editors)

How an idea becomes an epic, an epic splits into stories, and each story becomes a plan someone can build: what each holds, when each is ready and when it is done, and how a plan's work splits into phases and units. Ideas and the folders each document sits in are [ideas.md](ideas.md). Stories, and the product backlog that ranks them for the runner, are [the backlog](backlog.md). The rule against linking to an epic, a story or a plan is [folder and links](conducting.md#folder-and-links). Carrying a plan out (workers, checks, commits, resuming, consolidating) is [conducting.md](conducting.md). A plan that runs through workers also follows [running with subagents](conducting.md#running-with-subagents), which sets how units are sized and briefed.

| Task | Load it with `npm run -s procedure -- planning <task>` when you |
|------|------|
| `write-epic` | write an epic, or edit its header lines, its design or its open decisions |
| `write-plan` | write a plan's header, body and units, or revise one |
| `size-phases` | choose between one session and workers, cut a plan into phases, or size a phase against the unit cap |
| `check-ready` | check whether an epic, a story or a plan is ready, or whether a story or an epic is done |

## What an epic holds
<a id="what-an-epic-holds"></a>
<!-- when: task=write-epic; edits=docs/backlog/epics/** -->

An **epic** is the settled design for a change too large to make in one edit. It starts as an idea, and the agent writes it when the user wants the idea built. The user settles its decisions, and it changes only by a user decision and by its Status line as plans land. Its **stories** split it into parts, and each story is built by one plan ([what a plan holds](#what-a-plan-holds)): one story for the whole epic, or one for each part.

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `REFINING` or `READY`, the date, and each user decision with its date. Each plan that lands adds *plan `x.md` landed <date>*, and its *Decided by agent* entries the user has not reviewed ([when a plan lands](conducting.md#consolidate)). |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other epics that must land first, as backtick filenames. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes it an [audited epic](conducting.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

The epic's **priority** is no header line: it is its record's in the [store](backlog.md#story-state-files), a number set with `npm run backlog -- priority <epic file> <n>` (`1` before `2`, and `1.5` between them). It places the epic among the other epics and the lone stories at the top of the product backlog. While the epic is next, every one of its stories runs before anything outside it, so a story's own priority ranks it only among the epic's stories. An epic with no priority is not an error: its stories can be written, and refinement lists it, but none of them is ready to run until it has one.

**Body sections:** Problem, Goals, Non-goals, then the design or the findings, then **Open decisions**. An epic's open decisions are only those the user settles (the blocking class of [decision classes](conducting.md#decision-classes)), each logged per [open decisions](conducting.md#open-decisions). An epic whose design authority changes a form gives, in its design, the number of doc examples the change breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` command that rewrites them ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)). It holds no phases, units, digest, checks, or commit plan: those are the plan's.

An epic sits in `docs/backlog/epics/refining/` while any of its open decisions is unsettled, and in `docs/backlog/epics/ready/` when none is. When the user settles the last one, `git mv` it to `ready/` and set Status to `READY` with the date. A decision the user must settle that turns up later, while the planner plans a story, parks the epic in the [store](backlog.md#story-state-files), and one that a run's phase meets parks the story; the epic stays in `ready/` either way, and none of its stories is ready while its park has an open decision. A park writes no file: the user's answer goes into the epic or the story, with its **User decision** line, through `npm run backlog -- decide` ([a parked story](queues.md#a-parked-story), [lifting a park](queues.md#lifting-a-park)). A plan's cites still resolve, because they name the file and not the folder.

When a plan lands, its last phase adds its clause to the epic's Status line. An epic whose rest nobody will plan is cut back to an idea per [ideas.md](ideas.md#rules); an epic with nothing left unplanned is deleted once it is [done](#definition-of-done).

## What a plan holds
<a id="what-a-plan-holds"></a>
<!-- when: task=write-plan -->

A **plan** builds one story: a part of a ready epic, or a lone story. It breaks that work into phases and units. The agent writes it, and changes it often: it trims it to fit the usage window, revises it when the runner's plan check finds an issue, and consolidates it at each phase end ([consolidate](conducting.md#consolidate)). It sits in `docs/plans/ready/`, moves to `docs/plans/active/` with `git mv` when its first phase starts, and is deleted with its run state, `docs/plans/run-state/<plan>/`, when its run merges.

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `READY` or `IN PROGRESS`, the date, and while a run is in progress, which phases and units are done ([resuming](conducting.md#resuming)). |
| **Epic:** or **Story:** | The epic's backtick filename and the part this plan builds, `` `units.md` (all of it) ``; for a lone story, **Story:** and the story's backtick filename, `` `brief-cite-messages.md` ``. |
| **Related:** | Links out to the pages, data, and code it touches. Optional. |
| **Depends on:** / **Order:** | Other plans or epics that must land first, as backtick filenames. |
| **Decisions:** | *audited*, copied from the epic when the epic has it. |

**Body sections:** the implementation plan per [the plan section](#the-plan-section), then **Open decisions** of the conductor's classes (autonomous and review later), each logged per [open decisions](conducting.md#open-decisions). A plan has no Background section: the problem and goals stay in the epic, or in the lone story's body. A plan whose work changes a form records, in the unit that changes it, the measured count of doc examples it breaks or changes and the exact `find.mjs` rewrite command ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)).

Every plan states that at the end of each [phase](#phases), and if the user says to stop partway, the conductor [consolidates the plan](conducting.md#consolidate) before the session ends. Consolidation applies to the plan only; the epic is not rewritten.

### Cites
<a id="cites"></a>

A unit's item cites the design instead of copying it: a backtick file and anchor, `` `name.md#id` ``, never a link. For a plan with an **Epic:** line, `npm run brief` finds `name.md` under `docs/backlog/epics/ready/` or `refining/`; for a plan with a **Story:** line, it looks in the lone story's file under `docs/backlog/stories/`. It puts the section the anchor names, up to the next heading of the same or a higher level, into the brief, as it does for a same-page link. A cite it cannot resolve (a missing file, a bad anchor), and an **Epic:** or **Story:** line naming a missing file, get the warning `cite`.

A unit's agent line cites its procedure too. After the effort it says `Procedure:` and then its cites, with `;` between them, or *no procedure*. A cite is a backtick span that holds the arguments of one `npm run -s procedure --` call: a page and one or more tasks (`` `conducting run-wave merge-wave` ``), or sections by id (`` `backlog#stories backlog#links` ``), on a meta page with a task table or without one. The page is a bare name or a path that ends in `.md`. `npm run brief` puts the cited sections into the brief under *Procedure*, with each page's left-out list. A cite that does not resolve gets the warning `cite`. A *Procedure* part's size gets no warning: it is never the planner's to trim, and the retro pack's *Unit shape* names a part over `PROCEDURE_LIMIT_TOKENS` for the retro to judge. A span whose first word names no page under `docs/meta/` is no cite, so a pointer the worker follows only on a condition is written as the whole command: *for an item too big for a story,* `` `npm run -s procedure -- ideas write-idea` ``.

### A plan for a lone story
<a id="a-plan-for-a-lone-story"></a>

A change too small for an epic is a **lone story**: a story outside any epic, whose body holds its own Problem and Goals and a **Design authority:** line. Its plan's header has **Story:** in place of **Epic:**, and its cites resolve in the story's file. A tooling-only plan the user asks for outside the backlog (design authority *none*) may have neither line; its body then opens with a short Problem and Goals of its own before the plan section.

## Definition of Ready
<a id="definition-of-ready"></a>
<!-- when: task=check-ready, write-epic, write-plan -->

An epic, a story and a plan each pass their own gate before the next step builds on them.

### A ready epic
<a id="a-ready-epic"></a>
<!-- when: task=check-ready, write-epic -->

An **epic** is ready, and sits in `docs/backlog/epics/ready/`, when all of these hold:

- No open decision is left that the user must settle.
- **Design authority:** names exactly which forms and readings it changes, or says *none*.

The agent writes the epic and its missing header lines; the user settles its decisions.

### A ready story
<a id="a-ready-story"></a>
<!-- when: task=check-ready -->

A **story** is ready to run when all of these hold:

- Its status is `todo`, and it has a priority, both its record's in the [store](backlog.md#story-state-files); only the user, the runner or the auditor sets a priority ([who sets a priority](backlog.md#who-sets-a-priority)).
- Every story on its `after` list is `done`, and its `defer_until` date, if it has one, has passed.
- No park in the store, on the story or on its epic, waits on an answer ([a parked story](queues.md#a-parked-story)).
- For a story in an epic: the epic is in `ready/` and has a priority, and every epic on the epic's **Depends on:** line has landed.
- For a [lone story](#a-plan-for-a-lone-story): its body has a **Design authority:** line and no open decision the user must settle.

### A ready plan
<a id="a-ready-plan"></a>
<!-- when: task=check-ready, write-plan -->

A **plan** is written only from a [ready story](#a-ready-story), once the user wants it built. It is ready, and sits in `docs/plans/ready/`, when all of these hold:

- Its **Epic:** line names an epic in `ready/` and the part, or its **Story:** line names the [lone story](#a-plan-for-a-lone-story).
- The plan section is complete per [the plan section](#the-plan-section).
- Every plan or epic named under **Depends on:** has landed.

The agent writes the plan and sets its Status to `READY` with the date; in a queue, the [plan check](queues.md#the-plan-check) passes it.

The runner takes its stories from the product backlog, the one queue ([the backlog](backlog.md)). A story's priority there is the user's word that it is to be built. A story in an epic names the epic and, optionally, the `part` to plan. The planner writes the story's plan straight to `docs/plans/ready/`, and the runner's plan check passes it; a standing epic's refill story is the one exception, its plan written by the runner from the epic's `## Refill` section ([standing epics](standing-epics.md)). What does not fit in the plan comes back as a **carryover story** with a `part` naming what is left, in the same epic, or a lone story when its parent was one. A story whose whole part is one phase of units with no order between them is a small story, and its one-phase plan runs at once ([small stories](queues.md#small-stories)).

A planner that meets a decision the user must settle reports it, and the runner parks the story's epic in the [store](backlog.md#story-state-files), or the story itself when it is a lone story; nothing is committed on `main`. Neither the epic's stories nor the lone story is ready while the park has an open decision. `npm run backlog -- decide` writes the user's answer into the epic or the story file and records it in the store, and the last answer lifts the park ([lifting a park](queues.md#lifting-a-park)).

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: task=check-ready, write-epic -->

A **story** is done when all of these hold:

- Its plan's run has merged into `main` with `--no-ff` after a passing verify.
- The plan and its run state are deleted.
- The retro has run, was skipped by the gate, or was skipped because the story's record says so, as `npm run backlog -- skip-retro <id> on` sets it ([the loop](queues.md#the-loop), step 7). A retro or optimize failure is logged and does not hold the story back.

An **epic** is done when every part of it is planned and its last story is done. It is then deleted, since the grammar pages and meta notes own the result, and each done story keeps naming it.

## One session or several workers
<a id="one-session-or-several-subagents"></a>
<!-- when: task=size-phases -->

The **conductor** is the Claude Code session that carries out a plan. It reads the plan, writes each worker's brief, reads reports, runs the checks, commits, and talks to the user. It is a role, not a model. A **worker** is the subagent that carries out one unit.

Carry out a plan in the conductor's session when it fits there: a few pages, one cluster of related changes, and enough room to hold the rules, the pages, and the diffs without the context being compacted.

Within a run with workers, the conductor also does a small unit itself: a few edits on one page it can read in one slice. A worker's cold start costs more than that slice carried for the rest of the phase. A unit that needs a fresh context by rule (an audit, a checkpoint writer) still gets a subagent. The plan marks such units *conductor*.

A policy unit that writes into more than one page, or reads more than one slice, is a `worker` unit, however short its edits. The conductor settles its decisions in the brief and reads only the report and `git diff --stat`. Edits a worker may not make, to `AGENTS.md` and to files under `.claude/`, stay with the conductor ([step 15](conducting.md#running-with-subagents)).

Use workers when any of these holds:

- The work spans many pages in clusters that share little.
- The conductor's session would compact before the end, losing detail later items need.
- A step needs a fresh context by rule: an independent audit, or a checkpoint writer that may not have read later pages ([what you may read](drill-generation.md#execute)).

Subagents cost tokens, and most of the cost is context carried from turn to turn, so the plan keeps each worker short and its context small ([running with subagents](conducting.md#running-with-subagents)). Either way, a run too long for one conductor session splits into [phases](#phases).

## Phases
<!-- when: task=size-phases -->

A **phase** is the part of a plan that one conductor session carries out; what the conductor does at a phase's end is [phases](conducting.md#phases) on the conducting page.

Prefer fewer, wider phases. Each phase pays its conductor's fixed turns (loading the rules and the plan, the baseline, the merge, the regeneration, the full verify, the consolidation, the report) whatever its width, while its units run side by side, so a wider phase adds a few turns per unit and little time. In calculated points, each cut adds one conductor price (0.12 pts, $1.42, on `opus-5-5`), while each unit adds only its own price wherever it runs, so the same units in fewer phases cost less ([where the tokens go](#where-the-tokens-go)). Cut only where a cut point below calls for it.

A phase is its **units**: up to the [unit cap](#the-unit-cap), which all run at once, each in its own worktree, then an optional **tail**, one unit (the style tail, an audit) that runs after the merge and reads the merged units ([step 9](conducting.md#running-with-subagents)). A dependency between units is a phase cut, never an order inside a phase: a unit that needs another's output starts the next phase.

Plan each phase at the unit cap's units, and with fewer only where a cut point below comes first. Each unit costs the conductor a few turns (brief, launch, report, commit), and the merge, the regeneration and the full verify a few more per phase. A wider phase of independent units finishes sooner than two narrow ones, for the extra conductor turns. A plan that fits in one session has one phase and names none. In a [run](runs.md), a phase also fits in one conductor process, which is killed after a time limit ([conductor](runs.md#conductor)): the phase's units run at the same time, so the phase lasts about as long as its slowest unit plus the merge and the full verify.

Never leave a phase holding a single worker unit. Fold it into a neighboring phase that has room for another unit, even when that phase then runs a few turns past its budget. One small unit doesn't earn a phase's fixed turns of its own. A tail, such as a style tail, never forms a phase either: it rides with the units before it, as that phase's tail.

Cut between phases where:

- the tree is green and every unit before the cut is committed
- the next phase needs this phase's outcome (what moved, the new ids, the decisions), not its reports or diffs
- a user decision is due, or later units depend on what earlier ones find (an audit, a measurement, a tool's review list)
- the next units read a different set of rules or pages, so the digest changes
- a [fenced automated rewrite](conducting.md#fence-automated-rewrites) and its hand fixes have just landed

Never cut inside a unit or where the tree is not green.

### The unit cap
<!-- when: task=size-phases; edits=scripts/lib/unit-cap.ts; runs=unit-cap -->

A phase's wave holds at most the machine's **unit cap**: the `MAX_WORKERS` environment variable, or the tools' default when it is unset or empty. `npm run -s unit-cap` prints the cap the tools will use, so check it with that, not by reading the variable. A [tail](#phases) does not count, because it runs after the merge. The cap is set by memory. A full `verify` takes several times the memory of a scoped check (`verify --changed`), and the heavy lock keeps scoped checks from running beside a full verify in the same checkout, so one phase peaks at the larger of one full verify and its units' scoped checks. Heavy builds (a full verify, a build, a full `npm test`, an `engine-diff` run that does not reuse its record, and the `npm ci` the [queue runner](queues.md#the-loop) runs when a checkout's packages are out of step) also share `HEAVY_SLOTS` slots (default 1) across every checkout of the clone, so however many [run worktrees](runs.md#running-in-a-worktree) are at work, the machine runs at most that many heavy builds at once, plus each phase's scoped checks; a further one waits for a slot to free. The default is one, because two full verifies beside several stories' phases ran the machine nearly out of memory.

A runner with `parallel` above `1` ([the settings file](queues.md#the-settings-file)) runs up to 5 stories at once and gives each the whole cap, so the machine may run that many phases' scoped checks at once, but still no more than `HEAVY_SLOTS` full verifies. It logs that worst case; lowering `MAX_WORKERS` in `.env` is the lever when memory is short, and the `HEAVY_SLOTS` environment variable caps the full verifies.

The default is 4: one full verify and four scoped checks at once fit the cloud's memory. A machine with more memory raises it. Set it in the main checkout's `.env` (`.env.example` shows the line), or in the environment, which wins. The tools read the main checkout's `.env` from a run or unit worktree too, since a worktree has none of its own. A plan is sized to the cap where it is planned and checked against the cap where it runs:

- `npm run run-queue` tells its planner the cap, and its plan check sends a plan with a phase over it back to the planner.
- `run-queue` before each phase, `npm run conduct`, and `npm run brief -- PLAN --phase ID` each refuse a phase over the cap and name it.

So a plan sized on a machine with a higher cap stops on one with a lower cap, such as the cloud at the default: run it where the cap allows it, or replan the phase.

## Where the tokens go
<!-- when: task=size-phases -->

- **Every turn re-sends the whole context.** A subagent's earlier turns are a cached prefix, billed at a discount while the cache is warm, but they are still sent again on every turn. So a subagent's input grows with the square of its turn count: each turn costs its current context, and the context grows each turn. So several short subagents cost less input than one long one doing the same work.
- **A cold start is paid in full, but once.** Each new worker loads `AGENTS.md` and its brief, which carries the [procedure](../agents-md.md#procedures) sections its unit cites or matches, before its first edit. That costs less than carrying a long context through dozens of later turns.
- **Bulk output is the biggest waste.** Raw build output, whole-page reads, and per-link hand edits each add thousands of tokens that every later turn pays for again. The tools in [running with subagents](conducting.md#running-with-subagents) keep them out of the context.
- **The conductor pays for everything it reads, every turn.** A diff it reads early is paid for again on every later turn, until the phase ends ([phases](#phases)).
- **A phase cut costs a conductor's fixed turns.** Every conductor loads `AGENTS.md`, [conducting.md](conducting.md) and the consolidated plan, then runs the baseline, the merge, the full verify and the consolidation, however many units its phase holds. Each unit adds only a brief, a launch, a report and a commit, so a conductor's spend grows about linearly with its units, not with their square. Measured over the runs by `npm run -s run-stats`, in calculated points (dollars × `POINTS_PER_USD`, `scripts/lib/calculated-points.ts`):
  - the conductor's own cost per phase: 0.12 pts ($1.42) on `opus-5-5`, 0.28 pts ($3.49) on `fable-5-2`;
  - the cost per unit (mean): 0.07 pts ($0.81) on `opus-5-5`, 0.19 pts ($2.31) on `fable-5-2`, 0.01 pts ($0.13) on `sonnet-5-5`.

  So a cut adds one conductor price, while a unit adds only its own price, whichever phase it sits in. Two phases of four `opus-5-5` units cost 0.12 pts ($1.42) more than one of eight, about a fifth again on top of the eight units' own 0.52 pts ($6.48). Rerun `npm run -s run-stats` for the current figures.
- **A fork copies the conductor's whole conversation.** By mid-run that is larger than a fresh brief.
- **Parallel workers save time, not tokens.** Each one pays its own cold start.
- **Memory caps a phase's units** ([the unit cap](#the-unit-cap)). The build runs its tests in shards side by side, since one shard would outlast a subagent's prompt cache and a Bash call's time limit. That is also why only the conductor runs the full verify, once per phase.
- **Break-even for delegating a read.** What a long context reads is paid again, at the cache-read rate, on every later call, while a short subagent pays only its own cold start. So a large search whose conclusion is all that is needed is cheaper in an `Explore` subagent.
- **Measure it.** `npm run token-report` reports the spend of this project's transcripts, and narrows to one unit, session or story's run down to its single tool calls; `npm run -s token-report -- --help` states its flags and holds the last baseline. It writes nothing but a long `--calls` listing, to `tmp/logs/token-report-calls.txt`. Name each unit's launch by its ID, so `--agent` can pick out its transcript.

## The plan section
<!-- when: task=write-plan -->

A plan that runs in more than one session states its phases: each phase's ID, its units and its tail, its checks, and its commits, and the cut points chosen per [phases](#phases). Each phase also says why its units share no file and need none of each other's output.

A plan that runs through workers also states:

- the units, with IDs, their phase, their items, and for each the agent type (`worker` unless a more specific agent fits, [step 6](conducting.md#running-with-subagents)), the Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and reasoning effort (one fresh worker per unit; a unit is usually one item, sized per [step 1](conducting.md#running-with-subagents)). Write the units as paragraphs, never as a table, because item text is too long to read in a table cell. Each unit starts with its bold ID and name, then a line with the agent, `model` and effort, which then cites the unit's procedure, a page and a task or a section by id, or says *no procedure* ([cites](#cites)), then its items, then a **May edit:** line. This shape is what `npm run brief` parses to write the briefs ([step 2](conducting.md#running-with-subagents)), so keep to it:
  - each phase is a bullet under `### Phases` that starts `**Phase N` or `**PN`, with its `Units: A, B, C.` and `Tail: S.` lists (in a plan with no `Units:` line, one phase runs every unit not marked *conductor*)
  - each unit is a paragraph under `### Units` that starts with its bold ID (`**B1 …**`), then its agent line, then its items as lines that start `(1)` or `1.`, then its **May edit:** line. A unit holds no blank line, since a blank line ends the paragraph and the plan check then reports `no May edit line`; a nested bullet under an item keeps its indent. Each same-page link in the paragraph (`](#id)`), and each [cite](#cites) of the epic or the lone story (`` `name.md#id` ``), brings the section it names into the brief, up to the next heading of the same or a higher level
  - the digest is the blockquote under `### Rule digest`, with its *Reserved* line

  A unit that grows too large splits per [when a unit splits](#when-a-unit-splits).
- the reproductions: each item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`. A brief copies the item text ([step 2 of running with subagents](conducting.md#running-with-subagents)), so the reproduction reaches the worker. A research brief about the round trip cites [realizer.md, The ratchet](../realizer.md#round-trip), for which keys a failed trip counts under.
- the files each unit may edit, per [the edit list](#the-edit-list).
- the rule digest copied into every brief, with its report format and the standing stop line from [step 2](conducting.md#running-with-subagents). A digest for units that touch `src/realize/` or add doc examples names `npm run round-trip -- --check`, which says whether the change raised the [ratchet](../realizer.md#round-trip) and writes nothing. A digest for units with an engine item names `npm run engine-diff -- --save --reuse` before the item (not `--save`: the worktree already holds the record saved on its fork commit) and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop. A digest for units that add or move links on stage pages names `npm run -s lint:forward-links` and its `--from` / `--to` query for one link
- the checks: each unit's scoped check (`npm run verify -- --changed`, with `--allow-generate` where needed), one full `npm run verify -- --allow-generate` against the phase's baseline after the merge with no `npm test` before it ([running with workers](conducting.md#running-with-subagents)), and the final check (a clean `npm run build` once nothing is left on a **generate** row). A full `npm run verify` that passes against an empty baseline runs the build and the tests, so it is the final check; don't run `npm run build` or `npm test` again after it. A story whose body names proof commands (its **Definition of Done:**, such as `npm run engine-diff -- --diff` or `npm run round-trip -- --check`) has them in the checks: they are the story's Definition of Done. When the plan's findings count an outlier that one of these checks will refuse (a row whose shape a corpus test the plan adds rejects), a unit's items name the field or step that resolves it, or the plan's **Open decisions** name it, so the conductor doesn't meet it after the merge.
- the style tail, for a plan that touches prose under `docs/grammar/`: its last unit, the tail of its last phase, is a style review of the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before the plan's first, run by a fresh `style-editor` subagent (`model: fable`, `effort: high`; a style unit always names `fable`, because it follows the [tone](../doc-style.md#tone) guidelines more closely than `opus` does) that made none of the changes. Grammar edits made mid-run join this one pass; they never get a review of their own ([batch style reviews](conducting.md#running-with-subagents)). Why a move or rewrite needs it is step 4 of [after any of these](restructure-sittings.md#after).
- the commit plan: how many commits, and their messages ([commits](conducting.md#commits)). The commit plan is the conductor's, and workers never commit, so a unit's items never tell its worker to commit. `npm run brief` warns `shape` on a unit sentence that opens with *Commit*, and the plan check reports that warning as an issue.

### When a unit splits
<a id="when-a-unit-splits"></a>

A unit with more than two items over more than one file outside the editor notes (`docs/meta/`, `docs/backlog/`, `docs/plans/`) splits into units that share no file, launched in one phase ([step 1](conducting.md#running-with-subagents)). A unit marked *conductor* names its one page and the slice it reads. A code unit that adds solver or reader rows, or realizer rules, holds one of them (one reproduction line). Two rows go to two units in one phase when their lists share no file, or to two units in phases one after the other, with the first's diff in the second's notes. `npm run brief` warns on neither shape; the retro pack's *Unit shape* tags both `split`, for the retro to judge against what the unit cost. A read-only survey or census is sized by the code it reads, not by the one worklist file it writes. When its items cover subjects that read different code (shapes, row ranges, modules) and do not depend on each other, it splits into one unit per subject, each with its own worklist file, and the next phase's units read them all. Items that depend on each other (one item reads what another writes) stay one unit. The command warns `survey` on a unit of two or more items whose items each name `src/` or `scripts/` files that no other item names, when its **May edit** line holds none of them. A row brief names [solver.md § Adding a row](../solver.md#adding-a-row).

### The edit list
<a id="the-edit-list"></a>

A unit that adds a file under `src/`, `scripts/` or `docs/grammar/.vitepress/` that names a grammar path also lists `scripts/page-readers.ts` (for `WHOLE_SITE`), or names the contract it imports from `src/page-contracts.ts` ([read-by blocks](../grammar-docs.md#read-by-blocks)). A code unit that makes a stage act on something new names the field or type its change reads, and the plan greps once to confirm that the value reaches the files listed. When it doesn't, the plan also lists the files that carry it there (a type in `src/parse/types.ts`, the resolver that fills it). A unit that adds, drops or renames a field of a value that tests compare whole (a record, an entry, an event), or adds or drops an entry of a list they compare whole (an event the runner sends, a line a command prints), also lists the test files that compare it, found with one grep of the test files for the value's type or writer, or for a kind or line already in that list. A parser or reader unit names directories (`src/parse/`, which holds `grammar/`, and its tests) rather than single files, since a list of single files misses the grammar rules and lints a change reaches. Where two units of one phase both touch the parser, each lists single files instead, checked against the code per [step 2](conducting.md#running-with-subagents). A unit whose list holds `src/interpret/read*.ts`, `src/interpret/translate*.ts` or `src/grammar/joins/` changes what the realizer is handed, so its list also names the `src/realize/` file that renders the key it changes, and its items end with `npm run round-trip -- --check` before it reports; `npm run brief` warns `realize` on such a unit with no `src/realize/` path. A unit that adds an overlay kind or a word slot copies the list in [adding an overlay kind](../parser-pipeline.md#adding-an-overlay-kind). When that list runs past one worker's cap, the plan splits the unit by layer (parser, reader, realizer, teaching) across phases, as for a solver row ([solver.md § Adding a row](../solver.md#adding-a-row)).
