# Planning (editors)

How an idea becomes a proposal, and a proposal becomes one or more plans someone can build: what each holds, when each is ready, and how a plan's work splits into phases and units. Ideas and the folders each document sits in are [ideas.md](ideas.md); the rule against linking to a proposal or plan is [folder and links](conducting.md#folder-and-links). Carrying a plan out (workers, checks, commits, resuming, consolidating) is [conducting.md](conducting.md). A plan that runs through workers also follows [running with subagents](conducting.md#running-with-subagents), which sets how units are sized and briefed.

## What a proposal holds
<a id="what-a-proposal-holds"></a>

A **proposal** is the settled design for a change too large to make in one edit. It starts as an idea, and the agent writes it when the user wants the idea built. The user settles its decisions, and it changes only by a user decision and by its Status line as plans land. Building it is the job of its plans ([what a plan holds](#what-a-plan-holds)), one for the whole proposal or one for each part.

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `DRAFT` or `READY`, the date, and each user decision with its date. Each plan that lands adds *plan `x.md` landed <date>*, and its *Decided by agent* entries the user has not reviewed ([when a plan lands](conducting.md#consolidate)). |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other proposals that must land first, as backtick filenames. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes it an [audited proposal](conducting.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

**Body sections:** Problem, Goals, Non-goals, then the design or the findings, then **Open decisions**. A proposal's open decisions are only those the user settles (the blocking class of [decision classes](conducting.md#decision-classes)), each logged per [open decisions](conducting.md#open-decisions). It holds no phases, units, digest, checks, or commit plan: those are the plan's.

A proposal sits in `docs/proposals/draft/` while any of its open decisions is unsettled, and in `docs/proposals/accepted/` when none is. When the user settles the last one, `git mv` it to `accepted/` and set Status to `READY` with the date. A decision the user must settle that turns up later, while a plan is written or run, goes into the proposal's **Open decisions**, and the proposal moves back to `draft/` ([stop and alert](conducting.md#stop-and-alert)). A plan's cites still resolve, because they name the file and not the folder.

When a plan lands, its last phase adds its clause to the proposal's Status line. When nothing of the proposal is left unplanned and its last plan lands, the proposal is deleted, since the grammar pages and meta notes then own the result. A proposal whose rest nobody will plan is cut back to an idea per [ideas.md](ideas.md#rules).

## What a plan holds
<a id="what-a-plan-holds"></a>

A **plan** breaks a ready proposal, or one part of it, into phases and units. The agent writes it, and changes it often: it trims it to fit the usage window, revises it when the queue's plan check finds an issue, and consolidates it at each phase end ([consolidate](conducting.md#consolidate)). It sits in `docs/plans/ready/`, moves to `docs/plans/active/` with `git mv` when its first phase starts, and is deleted with its run state, `docs/plans/run-state/<plan>/`, when its run merges.

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `READY` or `IN PROGRESS`, the date, and while a run is in progress, which phases and units are done ([resuming](conducting.md#resuming)). |
| **Proposal:** | The proposal's backtick filename and the part this plan builds: `` `units.md` (all of it) ``. |
| **Related:** | Links out to the pages, data, and code it touches. Optional. |
| **Depends on:** / **Order:** | Other plans or proposals that must land first, as backtick filenames. |
| **Decisions:** | *audited*, copied from the proposal when the proposal has it. |

**Body sections:** the implementation plan per [the plan section](#the-plan-section), then **Open decisions** of the conductor's classes (autonomous and review later), each logged per [open decisions](conducting.md#open-decisions). A plan has no Background section: the problem and goals stay in the proposal.

Every plan states that at the end of each [phase](#phases), and if the user says to stop partway, the conductor [consolidates the plan](conducting.md#consolidate) before the session ends. Consolidation applies to the plan only; the proposal is not rewritten.

### Cites
<a id="cites"></a>

A unit's item cites the proposal's design instead of copying it: a backtick file and anchor, `` `name.md#id` ``, never a link. `npm run brief` finds `name.md` under `docs/proposals/accepted/` or `draft/` and puts the section the anchor names, up to the next heading of the same or a higher level, into the brief, as it does for a same-page link. A cite it cannot resolve (a missing file, a bad anchor), and a **Proposal:** line naming a missing file, get the warning `cite`.

### A plan with no proposal
<a id="a-plan-with-no-proposal"></a>

A tooling-only change with no user decision (design authority *none*) may have a plan and no proposal. Its header has no **Proposal:** line, and its body opens with a short Problem and Goals of its own before the plan section.

## Ready to implement
<a id="ready-to-implement"></a>

A **proposal** is ready, and sits in `docs/proposals/accepted/`, when all of these hold:

- No open decision is left that the user must settle.
- **Design authority:** names exactly which forms and readings it changes, or says *none*.

The agent writes the proposal and its missing header lines; the user settles its decisions.

A **plan** is written only from a ready proposal, or a part of one, once the user wants it built. It is ready, and sits in `docs/plans/ready/`, when all of these hold:

- Its proposal is in `accepted/`, and its **Proposal:** line names it and the part.
- The plan section is complete per [the plan section](#the-plan-section).
- Every plan or proposal named under **Depends on:** has landed.

The agent writes the plan and sets its Status to `READY` with the date; in a queue, the [plan check](queues.md#the-plan-check) passes it.

A queue's standing request is the user's word that each of its tickets is to be built ([queues.md](queues.md#the-queue-file)). A **ticket** names a ready proposal and, optionally, the `part` to plan. The planner writes the ticket's plan straight to `docs/plans/ready/`, and the queue's plan check passes it. What does not fit in the plan comes back as a **carryover ticket** for the same proposal, with a `part` naming what is left. A ticket whose whole part is one phase of units with no order between them is a small ticket, and its one-phase plan runs at once ([small tickets](queues.md#small-tickets)). A planner that meets a decision the user must settle writes it into the proposal's **Open decisions**, and the queue moves the proposal to `draft/` on `main` and stops ([a blocked proposal](queues.md#a-blocked-proposal)).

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

A phase's wave holds at most the machine's **unit cap**: the `MAX_WORKERS` environment variable, or the tools' default when it is unset or empty. `npm run -s unit-cap` prints the cap the tools will use, so check it with that, not by reading the variable. A tail does not count, because it runs after the merge. The cap is set by memory. One full `verify` peaked at about 4.8 GB with the build's tests in one shard, and a scoped check (`verify --changed`) stays under 1 GB. The heavy lock keeps scoped checks from running beside a full verify in the same checkout, so one phase peaks at the larger of 4.8 GB and about 1 GB a unit. Two [run worktrees](runs.md#running-in-a-worktree) never wait on each other, so two phases at once add up.

| Machine | Memory | Cap | Why |
|---------|--------|-----|-----|
| Cloud | 14.3 GB | 4 | One full verify and four scoped checks at once peaked at 11.35 GB. |
| Desktop | 31 GB, about 7 GB in use before a run | 8 | Two phases of eight peak at about 16 GB, estimated from the figures above, not measured. |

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
  - `--agent <id prefix or description text>` keeps only the matching subagent transcripts, so name each unit's launch by its ID.
  - `--session <id prefix>` keeps that session and its subagents; with `--agent`, only its matching subagents. Without `--since`, both search all dates.
  - `--calls` prints one line per tool call: number, kind, result tokens, context at the call, cost, carry cost, label. The cost is the weighted cost of the API call that issued the tool call; later rows from the same API call show `"`, and a cache expiry shows as one large cost. A listing over 200 rows prints each transcript's 10 costliest rows and saves the full listing to `tmp/logs/token-report-calls.txt`.
  - `--calls --top N` keeps each transcript's N rows with the largest cost plus carry, in call order, and ends with a line counting the rows left out.
  - `--show <agent id prefix|main>:<from>-<to>` prints those calls of one transcript (`main` needs `--session`): for each, its number, cost, the assistant text before it, its input, and the result's size in characters and tokens, each trimmed. It never prints the result body, so it shows why a costly call ran without loading what it read.

## The plan section

A plan that runs in more than one session states its phases: each phase's ID, its units and its tail, its checks, and its commits, and the cut points chosen per [phases](#phases). Each phase also says why its units share no file and need none of each other's output.

A plan that runs through workers also states:

- the units, with IDs, their phase, their items, and for each the agent type (`worker` unless a more specific agent fits, [step 6](conducting.md#running-with-subagents)), the Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and reasoning effort (one fresh worker per unit; a unit is usually one item, sized per [step 1](conducting.md#running-with-subagents)). Write the units as paragraphs, never as a table, because item text is too long to read in a table cell. Each unit starts with its bold ID and name, then a line with the agent, `model` and effort, and the procedure file the unit's task names in `AGENTS.md`'s *Procedures* table with the headings it uses (or *no procedure*), then its items, then a **May edit:** line. The planner already knows the task, so naming the file here spares each conductor a search of `AGENTS.md`. This shape is what `npm run brief` parses to write the briefs ([step 2](conducting.md#running-with-subagents)), so keep to it:
  - each phase is a bullet under `### Phases` that starts `**Phase N` or `**PN`, with its `Units: A, B, C.` and `Tail: S.` lists (in a plan with no `Units:` line, one phase runs every unit not marked *conductor*)
  - each unit is a paragraph under `### Units` that starts with its bold ID (`**B1 …**`), then its agent line, then its items as lines that start `(1)` or `1.`, then its **May edit:** line. Each same-page link in the paragraph (`](#id)`), and each [cite](#cites) of the proposal (`` `name.md#id` ``), brings the section it names into the brief, up to the next heading of the same or a higher level
  - the digest is the blockquote under `### Rule digest`, with its *Reserved* line

  A unit with more than two items over more than one file outside the editor notes (`docs/meta/`, `docs/proposals/`, `docs/plans/`) splits into units that share no file, launched in one phase ([step 1](conducting.md#running-with-subagents)); the command warns `split` on it. A unit marked *conductor* names its one page and the slice it reads. A code unit that adds solver or reader rows, or realizer rules, holds one of them (one reproduction line). Two rows go to two units in one phase when their lists share no file, or to two units in phases one after the other, with the first's diff in the second's notes; the command warns `split` on a unit with two or more reproduction lines and more than five files outside the editor notes. A row brief names [solver.md § Adding a row](../solver.md#adding-a-row).
- the reproductions: each item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`. A brief copies the item text ([step 2 of running with subagents](conducting.md#running-with-subagents)), so the reproduction reaches the worker. A research brief about the round trip cites [realizer.md, The ratchet](../realizer.md#round-trip), for which keys a failed trip counts under.
- the files each unit may edit. A unit that adds a file under `src/`, `scripts/` or `docs/grammar/.vitepress/` that names a grammar path also lists `scripts/page-readers.ts` (for `WHOLE_SITE`), or names the contract it imports from `src/page-contracts.ts` ([read-by blocks](../grammar-docs.md#read-by-blocks)). A code unit that makes a stage act on something new names the field or type its change reads, and the plan greps once to confirm that the value reaches the files listed. When it doesn't, the plan also lists the files that carry it there (a type in `src/parse/types.ts`, the resolver that fills it). A parser or reader unit names directories (`src/parse/`, which holds `grammar/`, and its tests) rather than single files, since a list of single files misses the grammar rules and lints a change reaches. Where two units of one phase both touch the parser, each lists single files instead, checked against the code per [step 2](conducting.md#running-with-subagents). A unit whose list holds `src/interpret/read*.ts`, `src/interpret/translate*.ts` or `src/grammar/joins/` changes what the realizer is handed, so its list also names the `src/realize/` file that renders the key it changes, and its items end with `npm run round-trip -- --check` before it reports; the command warns `realize` on such a unit with no `src/realize/` path. A unit that adds an overlay kind or a word slot copies the list in [adding an overlay kind](../parser-pipeline.md#adding-an-overlay-kind). When that list runs past one worker's cap, the plan splits the unit by layer (parser, reader, realizer, teaching) across phases, as for a solver row ([solver.md § Adding a row](../solver.md#adding-a-row)).
- the rule digest copied into every brief, with its report format and the standing stop line from [step 2](conducting.md#running-with-subagents). A digest for units that touch `src/realize/` or add doc examples names `npm run round-trip -- --check`, which says whether the change raised the [ratchet](../realizer.md#round-trip) and writes nothing. A digest for units with an engine item names `npm run engine-diff -- --save --reuse` before the item (not `--save`: the worktree already holds the record saved on its fork commit) and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop. A digest for units that add or move links on stage pages names `npm run -s lint:forward-links` and its `--from` / `--to` query for one link
- the checks: each unit's scoped check (`npm run verify -- --changed`, with `--allow-generate` where needed), one `npm test` and then one full `npm run verify -- --allow-generate` against the phase's baseline after the merge, and the final check (a clean `npm run build` once nothing is left on a **generate** row). A full `npm run verify` that passes against an empty baseline runs the build and the tests, so it is the final check; don't run `npm run build` or `npm test` again after it.
- the recall check, for a phase that edits `say-*.md`, `english.md` or `src/english-helper/`: `npm run english-helper-recall -- --check` at the phase's end, with its result on the Status line. A drop is then owned by the phase that caused it ([English helper](english-helper.md#regression-net)).
- the style tail, for a plan that touches prose under `docs/grammar/`: its last unit, the tail of its last phase, is a style review of the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before the plan's first, run by a fresh `style-editor` subagent (`model: fable`, `effort: high`; a style unit always names `fable`, because it follows the [tone](../doc-style.md#tone) guidelines more closely than `opus` does) that made none of the changes. Grammar edits made mid-run join this one pass; they never get a review of their own ([batch style reviews](conducting.md#running-with-subagents)). A move or rewrite changes what comes before a section, so a lead, a first-use gloss, or a preview can go stale ([what the build checks](../doc-style.md#what-the-build-checks)).
- the commit plan: how many commits, and their messages ([commits](conducting.md#commits))
