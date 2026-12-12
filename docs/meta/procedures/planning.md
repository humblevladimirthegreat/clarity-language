# Planning (editors)

How an idea becomes an epic, an epic splits into stories, and phase owners build each story: what an epic and a story hold, when each is ready and when it is done, and how a story's cost is forecast in phases. Ideas and the folders each document sits in are [ideas.md](ideas.md). Stories, and the product backlog that ranks them for the runner, are [the backlog](backlog.md). The rule against linking to an epic, a story or a handoff is [folder and links](conducting.md#folder-and-links). Owning a phase (the work map, clusters, leaves, checks, commits, the handoff) is [conducting.md](conducting.md).

| Task | Load it with `npm run -s procedure -- planning <task>` when you |
|------|------|
| `write-epic` | write an epic, or edit its header lines, its design or its open decisions |
| `write-story` | write what a story needs to be built: its Definition of Done, cites and proof commands |
| `size-story` | forecast a story in phases, or weigh a leaf against the owner's own context |
| `check-ready` | check whether an epic or a story is ready, or whether a story or an epic is done |

## What an epic holds
<a id="what-an-epic-holds"></a>
<!-- when: task=write-epic; edits=docs/backlog/epics/** -->

An **epic** is the settled design for a change too large to make in one edit. It starts as an idea, and the agent writes it when the user wants the idea built. The user settles its decisions, and it changes only by a user decision and by its Status line as plans land. Its **stories** split it into parts, and phase owners build each one ([how a story is built](#what-a-plan-holds)): one story for the whole epic, or one for each part. Split it where the files split: stories that edit the same files each pay to read them, so parts that share most of their files are one story of several phases. A part whose change cannot be split where the tests still pass, and is too large for one cluster, names the bulk command that makes it without reading every page (a `find.mjs` rewrite, `retie-docs`).

### Header lines

In this order:

| Line | Holds |
|------|-------|
| **Status:** | `REFINING` or `READY`, the date, and each user decision with its date. Each story that lands adds *story `x.md` landed <date>*, and its *Decided by agent* entries the user has not reviewed ([a story that lands](conducting.md#a-plan-that-lands)). |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other epics that must land first, as backtick filenames. |
| **Areas:** | The areas of the repo its stories change in substance, each in backticks, such as `` `language`, `engine` `` ([`areas`](backlog.md#areas)); a story's own `areas` replaces it. An epic whose stories differ, such as a standing epic, leaves it out and gives each story its own. |
| **Parallel:** | Optional: `yes` lets the runner run its stories in [slots](queues.md#slots) at once; `after` links and footprints still hold. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes it an [audited epic](conducting.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

The epic's **priority** is no header line: it is its record's in the [store](backlog.md#story-state-files), a number set with `npm run backlog -- priority <epic file> <n>` (`1` before `2`, and `1.5` between them). It places the epic among the other epics and the lone stories at the top of the product backlog. While the epic is next, every one of its stories runs before anything outside it, so a story's own priority ranks it only among the epic's stories. An epic with no priority is not an error: its stories can be written, and refinement lists it, but none of them is ready to run until it has one.

### Body and status

The **body sections** are Problem, Goals, Non-goals, then the design or the findings, then **Open decisions**. An epic's open decisions are only those the user settles (the blocking class of [decision classes](conducting.md#decision-classes)), each logged per [open decisions](conducting.md#open-decisions). An epic whose design authority changes a form gives, in its design, the number of doc examples the change breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` command that rewrites them ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)). It holds no work map, clusters, checks or commit plan: the phase owners of its stories work those out.

An epic's **Status:** keyword is `REFINING` while any of its open decisions is unsettled, and `READY` when none is. When the user settles the last one, change the keyword to `READY` with the date, with no `git mv`. An epic whose Status has neither keyword blocks its stories. A decision the user must settle that a run's phase meets later parks the story in the [store](backlog.md#story-state-files); the epic stays `READY`, and none of its stories is ready while its park has an open decision. A park writes no file: the user's answer goes into the epic or the story, with its **User decision** line, through `npm run backlog -- decide` ([a parked story](queues.md#a-parked-story), [lifting a park](queues.md#lifting-a-park)). A story's cites still resolve, because they name the file and not the folder.

When a story lands, its last phase adds its clause to the epic's Status line. An epic whose rest nobody will build is cut back to an idea per [ideas.md](ideas.md#dropping-and-cutting-back); an epic with no part left outside a story is deleted once it is [done](#definition-of-done).

### A check for one epic's work
<a id="epic-only-checks"></a>

A warning an epic adds to runs every session makes (`npm test`, the build, a hook) that only its own stories are asked to act on is off by default behind a flag, and each story's Definition of Done sets it (`lean-tests.md#budgets`). The epic names the story that turns it on for every run once its findings are cleared.

## How a story is built
<a id="what-a-plan-holds"></a>
<!-- when: task=write-story, size-story -->

A **story**, a part of a ready epic or a lone story, is built by **phase owners**, one session per phase, with no plan written ahead of the work. Phase 1's owner maps the story's open Definition of Done items into clusters and writes the map into the story's **handoff**, `docs/plans/active/<id>.md`; each owner works from the story and the handoff and rewrites it when it hands off, and the owner that finds the Definition of Done holding deletes it ([the handoff](conducting.md#consolidate)). The [queue runner](queues.md#the-phase-owner) starts each phase; the session the user talks to may own one itself ([in a session](conducting.md#in-session)).

What the owners build from is the story's body, so it holds:

- **A `## Definition of Done` section** at the top level, one bullet per item. The [handoff check](queues.md#the-handoff-check) names the items `D1`, `D2`, … from these bullets in order, so an item that is not a bullet there is never checked. A story whose proof is a command (`npm run engine-diff -- --diff`, `npm run round-trip -- --check`) names it in an item. Give each result that can be checked a bullet of its own: one bullet that bundles several tests leaves the owners to split it, and a requirement of the body that no bullet names is checked only if an owner notices it. Once a run has started, add a bullet only at the end of the list, since an insertion renumbers the items the handoff names.
- **Cites, not copies.** The story cites its epic's design as a backtick file and anchor, `` `name.md#id` ``, never a link; the owner reads the section it names, up to the next heading of the same or a higher level.
- **Measured breakage.** A story whose work changes a form gives the count of doc examples it breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` rewrite command ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)).
- **Reproductions.** An item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`.

### A lone story
<a id="a-plan-for-a-lone-story"></a>
<!-- when: task=write-story -->

A change too small for an epic is a **lone story**: a story outside any epic, whose body holds its own Problem and Goals and a **Design authority:** line, and whose cites resolve in its own file. A tooling-only story the user asks for outside the backlog (design authority *none*) opens with a short Problem and Goals of its own.

## Definition of Ready
<a id="definition-of-ready"></a>
<!-- when: task=check-ready, write-epic, write-story -->

An epic and a story each pass their own gate before the next step builds on them.

### A ready epic
<a id="a-ready-epic"></a>
<!-- when: task=check-ready, write-epic -->

An **epic** is ready when all of these hold:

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
- For a story in an epic: the epic is `READY` and has a priority, and every epic on the epic's **Depends on:** line has landed.
- For a [lone story](#a-plan-for-a-lone-story): its body has a **Design authority:** line and no open decision the user must settle.
- Its body has a top-level `## Definition of Done` section of bullets ([how a story is built](#what-a-plan-holds)); a refill story's list is its standing epic's `### Definition of Done` under `## Refill` ([ready and next](backlog.md#ready-and-next)).


The runner takes its stories from the product backlog, the one queue ([the backlog](backlog.md)). A story's priority there is the user's word that it is to be built. The runner writes no plan for it: each phase of the story is one [phase owner](queues.md#the-phase-owner) session, and phase 1's owner maps the story in its handoff; a standing epic's refill story takes its work from the epic's `## Refill` section ([standing epics](standing-epics.md)). A story that reaches the [phase cap](queues.md#the-loop) parks.

A phase owner that meets a decision the user must settle reports it, and the runner parks the story in the [store](backlog.md#story-state-files) ([a parked story](queues.md#a-parked-story)); nothing is committed on `main`. The story is not ready while the park has an open decision. The user answers with `npm run backlog -- decide` ([lifting a park](queues.md#lifting-a-park)).

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: task=check-ready, write-epic -->

A **story** is done when all of these hold:

- Every item of its `## Definition of Done` holds, and its run has merged into `main` with `--no-ff` after a passing verify.
- Its handoff and its run state are deleted.
- The retro has run, was skipped by the gate, or was skipped because the story's record says so, as `npm run backlog -- skip-retro <id> on` sets it ([the loop](queues.md#the-loop), step 7). A retro or optimize failure is logged and does not hold the story back.

An **epic** is done when every part of it is in a story and its last story is done. It is then deleted, since the grammar pages and meta notes own the result, and each done story keeps naming it.

## Sizing a story
<a id="phases"></a>
<!-- when: task=size-story -->

A story's **`size`** is its forecast in phases ([the `size` field](backlog.md#frontmatter-fields)). A phase is one owner's session, and it ends when the Definition of Done holds, when the [context hook](queues.md#the-context-hook) warns, or when a decision is the user's. So a story that one context holds is one phase, and a larger one is as many phases as its clusters need contexts. No check reads `size`: refinement compares it with the phases the story ran. The runner prices nothing: its one budget check is [the ceiling check](queues.md#the-window) before each phase. A story that reaches the phase cap parks for the user ([the loop](queues.md#the-loop)).

**The owner does the work itself**, and a subagent earns its cold start only where it keeps files out of the owner's context or a rule needs a fresh one:

- **A leaf**, a cluster that shares no file with the rest, whose files the owner then never reads.
- **A specialist** by rule: a `checkpoint-writer` that may not have read later pages ([what you may read](drill-generation.md#execute)), or a `style-editor` that made none of the changes it reviews.
- **A read-only search** whose conclusion is all the owner needs, in `Explore` or `researcher`.

Splitting one cluster between agents costs more than it saves: each agent reads the same files again, and the owner pays to brief and to read back.

### The leaf cap
<a id="the-unit-cap"></a>
<!-- when: task=size-story; edits=scripts/lib/unit-cap.ts; runs=unit-cap -->

A phase owner runs at most the machine's **leaf cap** of leaves at once ([leaves and specialists](conducting.md#running-with-subagents)): the `MAX_WORKERS` environment variable, or the tools' default when it is unset or empty. `npm run -s unit-cap` prints the cap the tools will use, so check it with that, not by reading the variable. The cap is set by memory. A full `verify` takes several times the memory of a scoped check (`verify --changed`), and the heavy lock keeps scoped checks from running beside a full verify in the same checkout, so one phase peaks at the larger of one full verify and its leaves' scoped checks. Heavy builds (a full verify, a build, a full `npm test`, an `engine-diff` run that does not reuse its record, and the `npm ci` the [queue runner](queues.md#the-loop) runs when a checkout's packages are out of step) also share `HEAVY_SLOTS` slots (default 1) across every checkout of the clone, so however many [run worktrees](runs.md#running-in-a-worktree) are at work, the machine runs at most that many heavy builds at once, plus each phase's scoped checks; a further one waits for a slot to free. The default is one, because two full verifies beside several stories' phases ran the machine nearly out of memory.

A runner with `parallel` above `1` ([the settings](queues.md#the-settings)) runs up to 5 stories at once and gives each the whole cap, so the machine may run that many phases' scoped checks at once, but still no more than `HEAVY_SLOTS` full verifies. It logs that worst case; lowering `MAX_WORKERS` in `.env` is the lever when memory is short, and the `HEAVY_SLOTS` environment variable caps the full verifies.

The default is 4: one full verify and four scoped checks at once fit the cloud's memory. A machine with more memory raises it. Set it in the main checkout's `.env` (`.env.example` shows the line), or in the environment, which wins. The tools read the main checkout's `.env` from a run or unit worktree too, since a worktree has none of its own. Nothing plans to the cap: it only bounds how many leaves run side by side.

## Where the tokens go
<a id="where-the-tokens-go"></a>
<!-- when: task=size-story -->

- **Every call re-sends the whole context.** Earlier turns are a cached prefix, billed at a discount while the cache is warm, but sent again on every call. So a session's input grows with the square of its call count, and a phase ends at the context threshold rather than running on.
- **Separate contexts reading the same files pay for them each time.** One owner reads each file once, makes every change it needs ([close each file you open](../../../.claude/agents/phase-owner.md)), and passes the facts on in the handoff.
- **A later phase that reopens a closed file pays twice.** The retro pack's *File closure* counts each read by a later phase of a file an earlier phase closed, with its tokens; a handoff whose **Facts** held what the reader needed would have saved them.
- **Bulk output is the biggest waste.** Raw build output, whole-page reads, and per-link hand edits each add thousands of tokens that every later call pays for again. The tools in [quiet verification](conducting.md#quiet-verification) and [script bulk work](conducting.md#script-bulk-work) keep them out of the context.
- **Parallel leaves save time, not tokens.** Each one pays its own cold start.
- **Break-even for delegating a read.** What a long context reads is paid again, at the cache-read rate, on every later call, while a short subagent pays only its own cold start. So a large search whose conclusion is all that is needed is cheaper in an `Explore` subagent.
- **Measure it.** `npm run token-report` reports the spend of this project's transcripts, and narrows to one session or story's run down to its single tool calls; `npm run -s token-report -- --help` states its flags. It writes nothing but a long `--calls` listing, to `tmp/logs/token-report-calls.txt`.
