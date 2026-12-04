# Proposal plans (editors)

How to turn an idea into a plan someone can build: what a proposal holds, when it is ready, and how its work splits into phases and units. Carrying a plan out (subagents, gates, commits, resuming, consolidating) is [proposals.md](proposals.md), which also owns the folders and the rule against linking to proposal pages ([folder and links](proposals.md#folder-and-links)). A plan that runs through subagents also follows [running with subagents](proposals.md#running-with-subagents), which sets how units are sized and briefed. A loose spec that nobody has planned yet is an **idea**, written per [ideas.md](ideas.md).

## What a proposal is

A proposal is a plan for a change that is too large to make in one edit. It starts as an idea and becomes a proposal when it passes [ready to implement](#ready-to-implement). When it is carried out, the grammar pages and meta notes own the result, and the proposal is deleted or moved per [folder and links](proposals.md#folder-and-links).

**Header lines**, in this order:

| Line | Holds |
|------|-------|
| **Status:** | `READY` or `IN PROGRESS`, and each user decision with its date. While a run is in progress, also which phases and workstreams are done ([resuming](proposals.md#resuming)). |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other proposals that must land first, as backtick filenames. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes the plan an [audited run](proposals.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

**Body sections:** Problem, Goals, Non-goals, then the findings or the design, then the implementation plan, then **Open decisions**, each logged per [open decisions](proposals.md#open-decisions). From the first consolidation on, Problem, Goals and Non-goals move to the end under one `## Background` heading ([consolidate](proposals.md#consolidate)).

Every proposal states, in its plan, that at the end of each [phase](#phases), and if the user says to stop partway, the agent [consolidates the proposal](proposals.md#consolidate) before the session ends.

### Ready to implement
<a id="ready-to-implement"></a>

An idea moves from `ideas/` to `ready/` with `git mv` when the user wants it built and all of these hold:

- No open decision blocks the first phase. Later phases may still log open decisions, each with its **Recommendation:**.
- **Design authority:** names exactly which forms and readings it changes, or says *none*.
- Every proposal named under **Depends on:** has landed.
- The plan section is complete per [the plan section](#the-plan-section).

The agent writes the plan and the missing header lines; the user settles the blocking decisions. Set Status to `READY` with the date.

A run queue's standing request is the user's word that each of its entries is to be built, so a plan its planner writes goes straight to `ready/` once the plan reviewer passes it ([run-queue.md](run-queue.md#the-queue-file)).

## One session or several subagents

The **orchestrator** is the Claude Code session the user talks to. It reads the proposal, writes each subagent's brief, reads reports, runs gates, commits, and talks to the user. It is a role, not a model.

Carry out a proposal in the orchestrator's session when it fits there: a few pages, one cluster of related changes, and enough room to hold the rules, the pages, and the diffs without the context being compacted.

Within a subagent run, the orchestrator also does a small unit itself: a few edits on one page it can read in one slice. A subagent's cold start (about 20k tokens) costs more than that slice carried for the rest of the phase. A unit that needs a fresh context by rule (an audit, a checkpoint writer) still gets a subagent. The plan marks such units *orchestrator*.

A policy unit that writes into more than one page, or reads more than one slice, is a `proposal-worker` unit, however short its edits. The orchestrator settles its decisions in the brief and reads only the report and `git diff --stat`. Edits a worker may not make, to `AGENTS.md` and to files under `.claude/`, stay with the orchestrator: workers report each one as exact old and new text, and the orchestrator applies them at the end of the phase.

Use subagents when any of these holds:

- The work spans many pages in clusters that share little.
- The orchestrator's session would compact before the end, losing detail later items need.
- A step needs a fresh context by rule: an independent audit, or a checkpoint writer that may not have read later pages ([what you may read](drill-generation.md#execute)).

Subagents cost tokens, and most of the cost is context carried from turn to turn, so the plan keeps each subagent short and its context small ([running with subagents](proposals.md#running-with-subagents)). Either way, a run too long for one orchestrator session splits into [phases](#phases).

## Phases

A **phase** is the part of a proposal that one orchestrator session carries out; what the orchestrator does at a phase's end is [phases](proposals.md#phases) on the running page.

Prefer more, shorter phases. The orchestrator's context grows with every unit's brief, report and gate, and each later turn pays for all of it again, while a cut costs one cold start ([where the tokens go](#where-the-tokens-go)). In a [full run](full-execution.md) a cut costs the user nothing either, because the runner starts each phase.

A phase is one wave: up to four units that all run at once, each in its own worktree, plus an optional tail, one review unit (the style gate, an audit) that runs after the merge and reads the merged wave ([step 9](proposals.md#running-with-subagents)). A dependency between units is a phase cut, never an order inside a phase: a unit that needs another's output starts the next phase.

Plan a phase at about 20 orchestrator turns and four units, and cut sooner where a cut point below falls naturally. A unit costs the orchestrator about four turns (brief, launch, report, commit), so a wave of four takes about 16, and the merge, the regeneration and the full verify take about four more. Four is also the memory limit: four scoped checks fit beside the one full verify, and more would not ([where the tokens go](#where-the-tokens-go)). A proposal that fits in one session has one phase and names none. In a [full run](full-execution.md), a phase also fits in one executor process, which is killed 2 hours after it starts: the wave's units run at the same time, so four code units at about 20 minutes each, plus the merge and the full verify, leave room to spare.

Never leave a phase holding a single subagent unit. Fold it into a neighboring phase whose wave has room, even when that phase then runs a few turns past its budget. A cold start is cheap next to a long context, but one small unit doesn't earn a whole session of its own. A review unit, such as a style gate, never forms a phase either: it rides with the wave before it, as that phase's tail.

Cut between phases where:

- the tree is green and every unit before the cut is committed
- the next phase needs this phase's outcome (what moved, the new ids, the decisions), not its reports or diffs
- a user decision is due, or later units depend on what earlier ones find (an audit, a measurement, a tool's review list)
- the next units read a different set of rules or pages, so the digest changes
- a [fenced automated rewrite](proposals.md#fence-automated-rewrites) and its hand fixes have just landed

Never cut inside a unit or where the tree is not green.

## Where the tokens go

- **Every turn re-sends the whole context.** A subagent's earlier turns are a cached prefix, billed at a discount while the cache is warm, but they are still sent again on every turn. So a subagent's input grows with the square of its turn count: each turn costs its current context, and the context grows each turn. Rough arithmetic: one 80-turn subagent that grows from 30k to 180k tokens averages about 105k a turn, about 8M input in all. Four 20-turn subagents that each grow from 30k to 70k average about 50k a turn, about 1M each and 4M in all, for the same work.
- **A cold start is paid in full, but once.** Each new subagent loads `AGENTS.md`, its brief, and the [procedure](../agents-md.md#procedures) files its task names before its first edit. That costs less than carrying a long context through dozens of later turns.
- **Bulk output is the biggest waste.** Raw build output, whole-page reads, and per-link hand edits each add thousands of tokens that every later turn pays for again. The tools in [running with subagents](proposals.md#running-with-subagents) keep them out of the context.
- **The orchestrator pays for everything it reads, every turn.** A diff it reads early is paid for again on every later turn, until the phase ends ([phases](#phases)).
- **A phase cut is cheap.** A fresh orchestrator loads `AGENTS.md`, [proposals.md](proposals.md) and the consolidated proposal once, about 25k tokens. Its context then grows with the square of its turns, like a subagent's. One 80-turn phase that grows from 30k to 150k averages about 90k a turn, about 7M input. Two 40-turn phases that each grow from 30k to 90k average about 60k, about 2.4M each and 5M in all, for the same work.
- **A fork copies the orchestrator's whole conversation.** By mid-run that is larger than a fresh brief.
- **Parallel subagents save time, not tokens.** Each one pays its own cold start.
- **Memory caps the wave.** The figures here were measured with the build's tests in one shard. The build now runs them in four (about 2 minutes where one shard took about 10, which is past a subagent's 5-minute cache and the 10-minute limit on a Bash call), and the heavy lock keeps scoped checks from running beside it, so the two never add up. One full `verify` in one shard peaks at about 4.8 GB, and a scoped check (`verify --changed`) stays under 1 GB. One full verify and four scoped checks at once peaked at 11.35 GB of the machine's 14.34 GB. That is why a wave holds at most four units and only the orchestrator runs the full verify, once per phase.
- **Break-even for delegating a read.** T tokens read in a context that runs about 70 more calls cost about 9×T over the rest of the session (cache reads at 0.1× each call, plus the write). The short subagents measured cost 21k–120k weighted tokens, so a search that would read more than about 15k tokens, when only its conclusion is needed, is cheaper in an `Explore` subagent.
- **Measure it.** `npm run token-report -- --since DATE` prints spend by component, carry cost by content kind, fix-loop counts, a subagent table, skills invoked, and recurring shapes (scratch scripts and greps found in three or more subagents, a sign of a missing shared tool), from this project's transcripts. Its header holds the last baseline. To read one unit's run:
  - `--agent <id prefix or description text>` keeps only the matching subagent transcripts, so name each unit's launch by its ID.
  - `--session <id prefix>` keeps that session and its subagents; with `--agent`, only its matching subagents. Without `--since`, both search all dates.
  - `--calls` prints one line per tool call: number, kind, result tokens, context at the call, cost, carry cost, label. The cost is the weighted cost of the API call that issued the tool call; later rows from the same API call show `"`, and a cache expiry shows as one large cost. A listing over 200 rows prints each transcript's 10 costliest rows and saves the full listing to `tmp/logs/token-report-calls.txt`.
  - `--calls --top N` keeps each transcript's N rows with the largest cost plus carry, in call order, and ends with a line counting the rows left out.
  - `--show <agent id prefix|main>:<from>-<to>` prints those calls of one transcript (`main` needs `--session`): for each, its number, cost, the assistant text before it, its input, and the result's size in characters and tokens, each trimmed. It never prints the result body, so it shows why a costly call ran without loading what it read.

## The plan section

A proposal that runs in more than one session states its phases in the plan: each phase's ID, its wave units and its tail, its gate, and its commits, and the cut points chosen per [phases](#phases). Each phase also says why its wave's units share no file and need none of each other's output.

A proposal that runs through subagents also states, in its plan:

- the units, with IDs, their phase, their items, and for each the agent type (`proposal-worker` unless a more specific agent fits, [step 6](proposals.md#running-with-subagents)), the Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and reasoning effort (one fresh subagent per unit; a unit is usually one item, sized per [step 1](proposals.md#running-with-subagents)). Write the units as paragraphs, never as a table, because item text is too long to read in a table cell. Each unit starts with its bold ID and name, then a line with the agent, `model` and effort, and the procedure file the unit's task names in `AGENTS.md`'s *Procedures* table with the headings it uses (or *no procedure*), then its items, then a **May edit:** line. The planner already knows the task, so naming the file here spares each orchestrator a search of `AGENTS.md`. This shape is what `npm run brief` parses to write the briefs ([step 2](proposals.md#running-with-subagents)), so keep to it:
  - each phase is a bullet under `### Phases` that starts `**Phase N` or `**PN`, with its `Wave: A, B, C.` and `Tail: S.` lists (a plan with no wave line has one wave: every unit not marked *orchestrator*)
  - each unit is a paragraph under `### Units` that starts with its bold ID (`**B1 …**`), then its agent line, then its items as lines that start `(1)` or `1.`, then its **May edit:** line. Each same-page link in the paragraph (`](#id)`) brings the section it names into the brief, up to the next heading of the same or a higher level
  - the digest is the blockquote under `### Rule digest`, with its *Reserved* line

  A unit with more than two items over more than one file outside `docs/proposals/` splits into units that share no file, launched in one wave ([step 1](proposals.md#running-with-subagents)); the command warns `split` on it. A unit marked *orchestrator* names its one page and the slice it reads. A code unit that adds solver or reader rows, or realizer rules, holds one of them (one reproduction line). Two rows go to two units in one wave when their lists share no file, or to two units one after the other, with the first's diff in the second's notes; the command warns `split` on a unit with two or more reproduction lines and more than five files outside `docs/proposals/`. A row brief names [solver.md § Adding a row](../solver.md#adding-a-row).
- the reproductions: each item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`. A brief copies the item text ([step 2 of running with subagents](proposals.md#running-with-subagents)), so the reproduction reaches the worker. A research brief about the round trip cites [realizer.md, The ratchet](../realizer.md#round-trip), for which keys a failed trip counts under.
- the files each unit may edit. A unit that adds a file under `src/`, `scripts/` or `docs/grammar/.vitepress/` that names a grammar path also lists `scripts/page-readers.ts` (for `WHOLE_SITE`), or names the contract it imports from `src/page-contracts.ts` ([read-by blocks](../grammar-docs.md#read-by-blocks)). A code unit that makes a stage act on something new names the field or type its change reads, and the plan greps once to confirm that the value reaches the files listed. When it doesn't, the plan also lists the files that carry it there (a type in `src/parse/types.ts`, the resolver that fills it). A parser or reader unit names directories (`src/parse/`, which holds `grammar/`, and its tests) rather than single files, since a list of single files misses the grammar rules and lints a change reaches. Where two units of one wave both touch the parser, each lists single files instead, checked against the code per [step 2](proposals.md#running-with-subagents). A unit whose list holds `src/interpret/read*.ts`, `src/interpret/translate*.ts` or `src/grammar/joins/` changes what the realizer is handed, so its list also names the `src/realize/` file that renders the key it changes, and its items end with `npm run round-trip -- --check` before it reports; the command warns `realize` on such a unit with no `src/realize/` path. A unit that adds an overlay kind or a word slot copies the list in [adding an overlay kind](../parser-pipeline.md#adding-an-overlay-kind). When that list runs past one worker's cap, the plan splits the unit by layer (parser, reader, realizer, teaching) across phases, as for a solver row ([solver.md § Adding a row](../solver.md#adding-a-row)).
- the rule digest copied into every brief, with its report format and the standing stop line from [step 2](proposals.md#running-with-subagents). A digest for units that touch `src/realize/` or add doc examples names `npm run round-trip -- --check`, which says whether the change raised the [ratchet](../realizer.md#round-trip) and writes nothing. A digest for units with an engine item names `npm run engine-diff -- --save --reuse` before the item (not `--save`: the worktree already holds the record saved on its fork commit) and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop. A digest for units that add or move links on stage pages names `npm run -s lint:forward-links` and its `--from` / `--to` query for one link
- the gates: each unit's scoped check (`npm run verify -- --changed`, with `--allow-generate` where needed), one `npm test` and then one full `npm run verify -- --allow-generate` against the phase's baseline after the merge, and the final gate (a clean `npm run build` once nothing is left on a **generate** row). A full `npm run verify` that passes against an empty baseline runs the build and the tests, so it is the final gate; don't run `npm run build` or `npm test` again after it.
- the recall gate, for a phase that edits `say-*.md`, `english.md` or `src/english-helper/`: `npm run english-helper-recall -- --check` at the phase's end, with its result on the Status line. A drop is then owned by the phase that caused it ([English helper](english-helper.md#regression-net)).
- the style gate, for a proposal that touches prose under `docs/grammar/`: its last unit, the tail of its last phase, is a style review of the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before the proposal's first, run by a fresh `style-editor` subagent (`model: fable`, `effort: high`; a style unit always names `fable`, because it follows the [tone](../doc-style.md#tone) guidelines more closely than `opus` does) that made none of the changes. Grammar edits made mid-run join this one pass; they never get a review of their own ([batch style reviews](proposals.md#running-with-subagents)). A move or rewrite changes what comes before a section, so a lead, a first-use gloss, or a preview can go stale ([what the build checks](../doc-style.md#what-the-build-checks)).
- the commit plan: how many commits, and their messages ([commits](proposals.md#commits))
