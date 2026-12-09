# Planning (editors)

How an idea becomes an epic, an epic splits into stories, and each story becomes a plan someone can build: what each holds, when each is ready and when it is done, and how a plan's work splits into phases and units. Ideas and the folders each document sits in are [ideas.md](ideas.md). Stories, and the product backlog that ranks them for the runner, are [the backlog](backlog.md). The rule against linking to an epic, a story or a plan is [folder and links](conducting.md#folder-and-links). Carrying a plan out (workers, checks, commits, resuming, consolidating) is [conducting.md](conducting.md). A plan that runs through workers also follows [running with subagents](conducting.md#running-with-subagents), which sets how units are sized and briefed.

## What an epic holds
<a id="what-an-epic-holds"></a>
<a id="what-a-proposal-holds"></a>

An **epic** is the settled design for a change too large to make in one edit. It starts as an idea, and the agent writes it when the user wants the idea built. The user settles its decisions, and it changes only by a user decision and by its Status line as plans land. Its **stories** split it into parts, and each story is built by one plan ([what a plan holds](#what-a-plan-holds)): one story for the whole epic, or one for each part.

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `REFINING` or `READY`, the date, and each user decision with its date. Each plan that lands adds *plan `x.md` landed <date>*, and its *Decided by agent* entries the user has not reviewed ([when a plan lands](conducting.md#consolidate)). |
| **Priority:** | A number that ranks the epic in the product backlog: `1` before `2`, and `1.5` between them. Optional. |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other epics that must land first, as backtick filenames. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes it an [audited epic](conducting.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

The **Priority:** line places the epic among the other epics and the lone stories at the top of the product backlog. While the epic is next, every one of its stories runs before anything outside it, so a story's own priority ranks it only among the epic's stories. An epic with no **Priority:** line is not an error: its stories can be written, and refinement lists it, but none of them is ready to run until the line is there.

**Body sections:** Problem, Goals, Non-goals, then the design or the findings, then **Open decisions**. An epic's open decisions are only those the user settles (the blocking class of [decision classes](conducting.md#decision-classes)), each logged per [open decisions](conducting.md#open-decisions). An epic whose design authority changes a form gives, in its design, the number of doc examples the change breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` command that rewrites them ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)). It holds no phases, units, digest, checks, or commit plan: those are the plan's.

An epic sits in `docs/backlog/epics/refining/` while any of its open decisions is unsettled, and in `docs/backlog/epics/ready/` when none is. When the user settles the last one, `git mv` it to `ready/` and set Status to `READY` with the date. A decision the user must settle that turns up later, while a plan is written, goes into the epic's **Open decisions**, and the epic moves back to `refining/`. One that a run's phase meets goes into the story's body on `main`, and the epic stays in `ready/` ([a parked story](queues.md#a-blocked-epic)). A plan's cites still resolve, because they name the file and not the folder.

When a plan lands, its last phase adds its clause to the epic's Status line. An epic whose rest nobody will plan is cut back to an idea per [ideas.md](ideas.md#rules); an epic with nothing left unplanned is deleted once it is [done](#definition-of-done).

## What a plan holds
<a id="what-a-plan-holds"></a>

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

### A plan for a lone story
<a id="a-plan-for-a-lone-story"></a>
<a id="a-plan-with-no-proposal"></a>

A change too small for an epic is a **lone story**: a story outside any epic, whose body holds its own Problem and Goals and a **Design authority:** line. Its plan's header has **Story:** in place of **Epic:**, and its cites resolve in the story's file. A tooling-only plan the user asks for outside the backlog (design authority *none*) may have neither line; its body then opens with a short Problem and Goals of its own before the plan section.

## Definition of Ready
<a id="definition-of-ready"></a>
<a id="ready-to-implement"></a>

An epic, a story and a plan each pass their own gate before the next step builds on them.

An **epic** is ready, and sits in `docs/backlog/epics/ready/`, when all of these hold:

- No open decision is left that the user must settle.
- **Design authority:** names exactly which forms and readings it changes, or says *none*.

The agent writes the epic and its missing header lines; the user settles its decisions.

A **story** is ready to run when all of these hold:

- Its status is `todo`, and it has a priority, which only the user, the runner or the auditor sets ([who sets a priority](backlog.md#who-sets-a-priority)).
- Every story on its `after` list is `done`, and its `defer_until` date, if it has one, has passed.
- For a story in an epic: the epic is in `ready/` with a **Priority:** line, and every epic on the epic's **Depends on:** line has landed.
- For a lone story: its body has a **Design authority:** line and no open decision the user must settle.

A **plan** is written only from a ready story, once the user wants it built. It is ready, and sits in `docs/plans/ready/`, when all of these hold:

- Its **Epic:** line names an epic in `ready/` and the part, or its **Story:** line names the lone story.
- The plan section is complete per [the plan section](#the-plan-section).
- Every plan or epic named under **Depends on:** has landed.

The agent writes the plan and sets its Status to `READY` with the date; in a queue, the [plan check](queues.md#the-plan-check) passes it.

The runner takes its stories from the product backlog, the one queue ([the backlog](backlog.md)). A story's priority there is the user's word that it is to be built. A story in an epic names the epic and, optionally, the `part` to plan. The planner writes the story's plan straight to `docs/plans/ready/`, and the runner's plan check passes it; a standing epic's refill story is the one exception, its plan written by the runner from the epic's `## Refill` section ([standing epics](backlog.md#standing-epics)). What does not fit in the plan comes back as a **carryover story** with a `part` naming what is left, in the same epic, or a lone story when its parent was one. A story whose whole part is one phase of units with no order between them is a small story, and its one-phase plan runs at once ([small stories](queues.md#small-stories)).

A planner that meets a decision the user must settle writes it into the epic's **Open decisions**, and the runner moves the epic to `refining/` on `main`. For a lone story, the decision goes into the story's body, and the story is not ready until the user settles it.

## Definition of Done
<a id="definition-of-done"></a>

A **story** is done when all of these hold:

- Its plan's run has merged into `main` with `--no-ff` after a passing verify.
- The plan and its run state are deleted.
- The retro has run, was skipped by the gate, or was skipped by the story's `skipRetro` ([the loop](queues.md#the-loop), step 7). A retro or optimize failure is logged and does not hold the story back.

An **epic** is done when every part of it is planned and its last story is done. It is then deleted, since the grammar pages and meta notes own the result, and each done story keeps naming it.

## One session or several workers
<a id="one-session-or-several-subagents"></a>

The **conductor** is the Claude Code session that carries out a plan. It reads the plan, writes each worker's brief, reads reports, runs the checks, commits, and talks to the user. It is a role, not a model. A **worker** is the subagent that carries out one unit.

Carry out a plan in the conductor's session when it fits there: a few pages, one cluster of related changes, and enough room to hold the rules, the pages, and the diffs without the context being compacted.

Within a run with workers, the conductor also does a small unit itself: a few edits on one page it can read in one slice. A worker's cold start (about 20k tokens) costs more than that slice carried for the rest of the phase. A unit that needs a fresh context by rule (an audit, a checkpoint writer) still gets a subagent. The plan marks such units *conductor*.

A policy unit that writes into more than one page, or reads more than one slice, is a `worker` unit, however short its edits. The conductor settles its decisions in the brief and reads only the report and `git diff --stat`. Edits a worker may not make, to `AGENTS.md` and to files under `.claude/`, stay with the conductor: workers report each one as exact old and new text, and the conductor applies them at the end of the phase.

Use workers when any of these holds:

- The work spans many pages in clusters that share little.
- The conductor's session would compact before the end, losing detail later items need.
- A step needs a fresh context by rule: an independent audit, or a checkpoint writer that may not have read later pages ([what you may read](drill-generation.md#execute)).

Subagents cost tokens, and most of the cost is context carried from turn to turn, so the plan keeps each worker short and its context small ([running with subagents](conducting.md#running-with-subagents)). Either way, a run too long for one conductor session splits into [phases](#phases).

## Phases

A **phase** is the part of a plan that one conductor session carries out; what the conductor does at a phase's end is [phases](conducting.md#phases) on the conducting page.

Prefer more, shorter phases. The conductor's context grows with every unit's brief, report and check, and each later turn pays for all of it again, while a cut costs one cold start ([where the tokens go](#where-the-tokens-go)). In a [run](runs.md) a cut costs the user nothing either, because the runner starts each phase.

A phase is its **units**: up to the [unit cap](#the-unit-cap), which all run at once, each in its own worktree, then an optional **tail**, one unit (the style tail, an audit) that runs after the merge and reads the merged units ([step 9](conducting.md#running-with-subagents)). A dependency between units is a phase cut, never an order inside a phase: a unit that needs another's output starts the next phase.

Plan a phase at up to the unit cap's units, and cut sooner where a cut point below falls naturally. A unit costs the conductor about four turns (brief, launch, report, commit), and the merge, the regeneration and the full verify take about four more: four units come to about 20 turns, eight to about 36. Where the cap is above four, a wider phase of independent units finishes sooner than two narrow ones, for the extra conductor turns. A plan that fits in one session has one phase and names none. In a [run](runs.md), a phase also fits in one conductor process, which is killed 2 hours after it starts: the phase's units run at the same time, so four code units at about 20 minutes each, plus the merge and the full verify, leave room to spare.

Never leave a phase holding a single worker unit. Fold it into a neighboring phase that has room for another unit, even when that phase then runs a few turns past its budget. A cold start is cheap next to a long context, but one small unit doesn't earn a whole session of its own. A tail, such as a style tail, never forms a phase either: it rides with the units before it, as that phase's tail.

Cut between phases where:

- the tree is green and every unit before the cut is committed
- the next phase needs this phase's outcome (what moved, the new ids, the decisions), not its reports or diffs
- a user decision is due, or later units depend on what earlier ones find (an audit, a measurement, a tool's review list)
- the next units read a different set of rules or pages, so the digest changes
- a [fenced automated rewrite](conducting.md#fence-automated-rewrites) and its hand fixes have just landed

Never cut inside a unit or where the tree is not green.

### The unit cap

A phase's wave holds at most the machine's **unit cap**: the `MAX_WORKERS` environment variable, or the tools' default when it is unset or empty. `npm run -s unit-cap` prints the cap the tools will use, so check it with that, not by reading the variable. A tail does not count, because it runs after the merge. The cap is set by memory. One full `verify` peaked at about 4.8 GB with the build's tests in one shard, and a scoped check (`verify --changed`) stays under 1 GB. The heavy lock keeps scoped checks from running beside a full verify in the same checkout, so one phase peaks at the larger of 4.8 GB and about 1 GB a unit. Heavy builds (a full verify, a build, a full `npm test`, an `engine-diff` run that does not reuse its record, and the `npm ci` the [queue runner](queues.md#the-loop) runs when a checkout's packages are out of step) also share `HEAVY_SLOTS` slots (default 1) across every checkout of the clone, so however many [run worktrees](runs.md#running-in-a-worktree) are at work, the machine runs at most that many heavy builds at once, plus each phase's scoped checks; a further one waits for a slot to free. Two full verifies at once, beside four stories' phases and their `engine-diff` saves, left under 1 GB of 31 GB free, hence the default of one.

A runner with `parallel` above `1` ([the settings file](queues.md#the-settings-file)) runs up to 5 stories at once and gives each the whole cap, so the machine may run that many phases' scoped checks at once, but still no more than `HEAVY_SLOTS` full verifies. It logs that worst case; lowering `MAX_WORKERS` in `.env` is the lever when memory is short, and the `HEAVY_SLOTS` environment variable caps the full verifies.

| Machine | Memory | Cap | Why |
|---------|--------|-----|-----|
| Cloud | 14.3 GB | 4 | One full verify and four scoped checks at once peaked at 11.35 GB. |
| Desktop | 31 GB, about 7 GB in use before a run | 8 | One full verify at about 4.8 GB, since `HEAVY_SLOTS` 1 allows one across the machine, plus about 1 GB a unit for the scoped checks of each phase under way, estimated from the figures above, not measured. |

Set it in the main checkout's `.env` (`.env.example` shows the line), or in the environment, which wins. The tools read the main checkout's `.env` from a run or unit worktree too, since a worktree has none of its own. A plan is sized to the cap where it is planned and checked against the cap where it runs:

- `npm run run-queue` tells its planner the cap, and its plan check sends a plan with a phase over it back to the planner.
- `run-queue` before each phase, `npm run conduct`, and `npm run brief -- PLAN --phase ID` each refuse a phase over the cap and name it.

So a plan with a phase of eight, made on the desktop, stops in the cloud: run it where the cap allows it, or replan the phase.

## Where the tokens go

- **Every turn re-sends the whole context.** A subagent's earlier turns are a cached prefix, billed at a discount while the cache is warm, but they are still sent again on every turn. So a subagent's input grows with the square of its turn count: each turn costs its current context, and the context grows each turn. Rough arithmetic: one 80-turn subagent that grows from 30k to 180k tokens averages about 105k a turn, about 8M input in all. Four 20-turn subagents that each grow from 30k to 70k average about 50k a turn, about 1M each and 4M in all, for the same work.
- **A cold start is paid in full, but once.** Each new worker loads `AGENTS.md`, its brief, and the [procedure](../agents-md.md#procedures) files its task names before its first edit. That costs less than carrying a long context through dozens of later turns.
- **Bulk output is the biggest waste.** Raw build output, whole-page reads, and per-link hand edits each add thousands of tokens that every later turn pays for again. The tools in [running with subagents](conducting.md#running-with-subagents) keep them out of the context.
- **The conductor pays for everything it reads, every turn.** A diff it reads early is paid for again on every later turn, until the phase ends ([phases](#phases)).
- **A phase cut is cheap.** A fresh conductor loads `AGENTS.md`, [conducting.md](conducting.md) and the consolidated plan once, about 25k tokens. Its context then grows with the square of its turns, like a subagent's. One 80-turn phase that grows from 30k to 150k averages about 90k a turn, about 7M input. Two 40-turn phases that each grow from 30k to 90k average about 60k, about 2.4M each and 5M in all, for the same work.
- **A fork copies the conductor's whole conversation.** By mid-run that is larger than a fresh brief.
- **Parallel workers save time, not tokens.** Each one pays its own cold start.
- **Memory caps a phase's units** ([the unit cap](#the-unit-cap)). The build runs its tests in four shards (about 2 minutes where one shard took about 10, which is past a subagent's 5-minute cache and the 10-minute limit on a Bash call). That is also why only the conductor runs the full verify, once per phase.
- **Break-even for delegating a read.** T tokens read in a context that runs about 70 more calls cost about 9×T over the rest of the session (cache reads at 0.1× each call, plus the write). The short subagents measured cost 21k–120k weighted tokens, so a search that would read more than about 15k tokens, when only its conclusion is needed, is cheaper in an `Explore` subagent.
- **Measure it.** `npm run token-report -- --since DATE` prints spend by component, carry cost by content kind, fix-loop counts, a subagent table, skills invoked, and recurring shapes (scratch scripts and greps found in three or more subagents, a sign of a missing shared tool), from this project's transcripts. Its header holds the last baseline. To read one unit's run:
  - `--agent <id prefix or description text>` keeps only the matching subagent transcripts, so name each unit's launch by its ID. `--agent main` keeps only the main transcripts, so `--calls` ranks a planner's or conductor's own calls.
  - `--session <id prefix>` keeps that session and its subagents; with `--agent`, only its matching subagents, and with `--agent main`, only that session's main transcript. Without `--dir`, it searches the run and unit worktrees' transcript folders too, and it warns on an id it finds no transcript for. Without `--since`, both search all dates.
  - `--calls` prints one line per tool call: number, kind, result tokens, context at the call, cost, carry cost, label. The cost is the weighted cost of the API call that issued the tool call; later rows from the same API call show `"`, and a cache expiry shows as one large cost. A listing over 200 rows prints each transcript's 10 costliest rows and saves the full listing to `tmp/logs/token-report-calls.txt`.
  - `--calls --top N` keeps each transcript's N rows with the largest cost plus carry, in call order, and ends with a line counting the rows left out.
  - `--show <agent id prefix|main>:<from>-<to>` prints those calls of one transcript (`main` needs `--session`): for each, its number, cost, the assistant text before it, its input, and the result's size in characters and tokens, each trimmed. It never prints the result body, so it shows why a costly call ran without loading what it read.

## The plan section

A plan that runs in more than one session states its phases: each phase's ID, its units and its tail, its checks, and its commits, and the cut points chosen per [phases](#phases). Each phase also says why its units share no file and need none of each other's output.

A plan that runs through workers also states:

- the units, with IDs, their phase, their items, and for each the agent type (`worker` unless a more specific agent fits, [step 6](conducting.md#running-with-subagents)), the Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and reasoning effort (one fresh worker per unit; a unit is usually one item, sized per [step 1](conducting.md#running-with-subagents)). Write the units as paragraphs, never as a table, because item text is too long to read in a table cell. Each unit starts with its bold ID and name, then a line with the agent, `model` and effort, and the procedure file the unit's task names in `AGENTS.md`'s *Procedures* table with the headings it uses (or *no procedure*), then its items, then a **May edit:** line. The planner already knows the task, so naming the file here spares each conductor a search of `AGENTS.md`. This shape is what `npm run brief` parses to write the briefs ([step 2](conducting.md#running-with-subagents)), so keep to it:
  - each phase is a bullet under `### Phases` that starts `**Phase N` or `**PN`, with its `Units: A, B, C.` and `Tail: S.` lists (in a plan with no `Units:` line, one phase runs every unit not marked *conductor*)
  - each unit is a paragraph under `### Units` that starts with its bold ID (`**B1 …**`), then its agent line, then its items as lines that start `(1)` or `1.`, then its **May edit:** line. A unit holds no blank line, since a blank line ends the paragraph and the plan check then reports `no May edit line`; a nested bullet under an item keeps its indent. Each same-page link in the paragraph (`](#id)`), and each [cite](#cites) of the epic or the lone story (`` `name.md#id` ``), brings the section it names into the brief, up to the next heading of the same or a higher level
  - the digest is the blockquote under `### Rule digest`, with its *Reserved* line

  A unit with more than two items over more than one file outside the editor notes (`docs/meta/`, `docs/backlog/`, `docs/plans/`) splits into units that share no file, launched in one phase ([step 1](conducting.md#running-with-subagents)); the command warns `split` on it. A unit marked *conductor* names its one page and the slice it reads. A code unit that adds solver or reader rows, or realizer rules, holds one of them (one reproduction line). Two rows go to two units in one phase when their lists share no file, or to two units in phases one after the other, with the first's diff in the second's notes; the command warns `split` on a unit with two or more reproduction lines and more than five files outside the editor notes. A read-only survey or census is sized by the code it reads, not by the one worklist file it writes. When its items cover subjects that read different code (shapes, row ranges, modules) and do not depend on each other, it splits into one unit per subject, each with its own worklist file, and the next phase's units read them all. Items that depend on each other (one item reads what another writes) stay one unit. The command warns `survey` on a unit of two or more items whose items each name `src/` or `scripts/` files that no other item names, when its **May edit** line holds none of them. A row brief names [solver.md § Adding a row](../solver.md#adding-a-row).
- the reproductions: each item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`. A brief copies the item text ([step 2 of running with subagents](conducting.md#running-with-subagents)), so the reproduction reaches the worker. A research brief about the round trip cites [realizer.md, The ratchet](../realizer.md#round-trip), for which keys a failed trip counts under.
- the files each unit may edit. A unit that adds a file under `src/`, `scripts/` or `docs/grammar/.vitepress/` that names a grammar path also lists `scripts/page-readers.ts` (for `WHOLE_SITE`), or names the contract it imports from `src/page-contracts.ts` ([read-by blocks](../grammar-docs.md#read-by-blocks)). A code unit that makes a stage act on something new names the field or type its change reads, and the plan greps once to confirm that the value reaches the files listed. When it doesn't, the plan also lists the files that carry it there (a type in `src/parse/types.ts`, the resolver that fills it). A parser or reader unit names directories (`src/parse/`, which holds `grammar/`, and its tests) rather than single files, since a list of single files misses the grammar rules and lints a change reaches. Where two units of one phase both touch the parser, each lists single files instead, checked against the code per [step 2](conducting.md#running-with-subagents). A unit whose list holds `src/interpret/read*.ts`, `src/interpret/translate*.ts` or `src/grammar/joins/` changes what the realizer is handed, so its list also names the `src/realize/` file that renders the key it changes, and its items end with `npm run round-trip -- --check` before it reports; the command warns `realize` on such a unit with no `src/realize/` path. A unit that adds an overlay kind or a word slot copies the list in [adding an overlay kind](../parser-pipeline.md#adding-an-overlay-kind). When that list runs past one worker's cap, the plan splits the unit by layer (parser, reader, realizer, teaching) across phases, as for a solver row ([solver.md § Adding a row](../solver.md#adding-a-row)).
- the rule digest copied into every brief, with its report format and the standing stop line from [step 2](conducting.md#running-with-subagents). A digest for units that touch `src/realize/` or add doc examples names `npm run round-trip -- --check`, which says whether the change raised the [ratchet](../realizer.md#round-trip) and writes nothing. A digest for units with an engine item names `npm run engine-diff -- --save --reuse` before the item (not `--save`: the worktree already holds the record saved on its fork commit) and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop. A digest for units that add or move links on stage pages names `npm run -s lint:forward-links` and its `--from` / `--to` query for one link
- the checks: each unit's scoped check (`npm run verify -- --changed`, with `--allow-generate` where needed), one full `npm run verify -- --allow-generate` against the phase's baseline after the merge with no `npm test` before it (its `test` job runs the same suite, and its `rerun:` line names the files to check a fix with), and the final check (a clean `npm run build` once nothing is left on a **generate** row). A full `npm run verify` that passes against an empty baseline runs the build and the tests, so it is the final check; don't run `npm run build` or `npm test` again after it. When the plan's findings count an outlier that one of these checks will refuse (a row whose shape a corpus test the plan adds rejects), a unit's items name the field or step that resolves it, or the plan's **Open decisions** name it, so the conductor doesn't meet it after the merge.
- the recall check, for a phase that edits `say-*.md`, `english.md` or `src/english-helper/`: `npm run english-helper-recall -- --check` at the phase's end, with its result on the Status line. A drop is then owned by the phase that caused it ([English helper](english-helper.md#regression-net)). **Paused:** while the check is being reworked to fit a run, a plan names no recall check, neither for the conductor nor for a unit, and no conductor or unit runs one.
- the style tail, for a plan that touches prose under `docs/grammar/`: its last unit, the tail of its last phase, is a style review of the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before the plan's first, run by a fresh `style-editor` subagent (`model: fable`, `effort: high`; a style unit always names `fable`, because it follows the [tone](../doc-style.md#tone) guidelines more closely than `opus` does) that made none of the changes. Grammar edits made mid-run join this one pass; they never get a review of their own ([batch style reviews](conducting.md#running-with-subagents)). A move or rewrite changes what comes before a section, so a lead, a first-use gloss, or a preview can go stale ([what the build checks](../doc-style.md#what-the-build-checks)).
- the commit plan: how many commits, and their messages ([commits](conducting.md#commits)). The commit plan is the conductor's, and workers never commit, so a unit's items never tell its worker to commit. `npm run brief` warns `shape` on a unit sentence that opens with *Commit*, and the plan check reports that warning as an issue.
