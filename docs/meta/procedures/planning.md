# Planning (editors)

How an idea becomes an epic, an epic splits into stories, and phase owners build each story: what an epic and a story hold, when each is ready and when it is done, and how a story's cost is forecast in phases. Ideas are [ideas.md](ideas.md). Stories, and the product backlog that ranks them for the runner, are [the backlog](backlog.md). The folders each document sits in, and the rule against linking to one, are [folder and links](conducting.md#folder-and-links). Owning a phase (the work map, clusters, leaves, checks, commits, the handoff) is [conducting.md](conducting.md).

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
| **Status:** | `REFINING` or `READY`, the date, and a clause for each user decision with its date, which `decide` writes ([answering a decision](backlog.md#decide)). Each story that lands adds *story `x.md` landed <date>* ([a story that lands](conducting.md#a-plan-that-lands)). The decisions its phase owners settled for later review go on no Status line: the [agent decisions ledger](refinement.md#agent-decisions) holds them. |
| **Related:** | Links out to the grammar pages, meta notes, data, and code it touches. |
| **Depends on:** / **Order:** | Other epics that must land first, as backtick filenames. |
| **Areas:** | The areas of the repo its stories change in substance, each in backticks, such as `` `language`, `engine` `` ([`areas`](backlog.md#areas)); a story's own `areas` replaces it. An epic whose stories differ, such as a standing epic, leaves it out and gives each story its own. |
| **Parallel:** | Optional: `yes` lets the runner run its stories in [slots](slots.md#slots) at once, a second one only when no other story can start, unless the epic is the focus ([parallel epics](slots.md#parallel-epics)); `after` links still hold. |
| **Design authority:** | *none* (moves, retitles, tooling), or exactly which forms and readings it changes. |
| **Decisions:** | Optional, and only at the user's word: *audited* makes it an [audited epic](decisions.md#audited-runs), where the agent settles and logs most decisions for the user's later audit. |

The epic's **priority** is no header line: it is its record's in the [store](backlog-store.md#story-state-files), set with `npm run backlog -- priority <epic file> <n>`, and ranks it at [the top level](backlog.md#the-top-level). An epic with no priority is [not ready, and no error](backlog.md#no-priority-not-ready).

### Body and status

The **body sections** are Problem, Goals, Non-goals, then the design or the findings, then **Open decisions**. An epic's open decisions are only those the user settles (the blocking class of [decision classes](decisions.md#decision-classes)), each logged per [open decisions](decisions.md#open-decisions). An epic whose design authority changes a form gives, in its design, the number of doc examples the change breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` command that rewrites them ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)). It holds no work map, clusters, checks or commit plan: the phase owners of its stories work those out.

An epic's **Status:** keyword is `REFINING` while any item of its **Open decisions** has no **User decision** line, and `READY` when none is. The user answers each with `decide`, never by hand, and the answer that leaves none open sets the keyword to `READY` with the day's date in the same commit ([answering a decision](backlog.md#decide)); the file stays where it is. An epic whose Status has neither keyword blocks its stories. A decision the user must settle that a run's phase meets later parks the story, and the epic stays `READY` ([parks](backlog-store.md#story-state-files)). A story's cites still resolve, because they name the file and not the folder.

When a story lands, its last phase adds its clause to the epic's Status line. An epic whose rest nobody will build is cut back to an idea per [ideas.md](ideas.md#dropping-and-cutting-back); an epic with no part left outside a story is deleted once it is [done](#definition-of-done).

### A check for one epic's work
<a id="epic-only-checks"></a>

A warning an epic adds to runs every session makes (`npm test`, the build, a hook) that only its own stories are asked to act on is off by default behind a flag, and each story's Definition of Done sets it (`lean-tests.md#budgets`). A warning that blocks nothing is otherwise a [hygiene](../hygiene-checks.md) finding, which no run prints.

## How a story is built
<a id="what-a-plan-holds"></a>
<!-- when: task=write-story, size-story -->

A **story**, a part of an epic or a lone story, is built by **phase owners**, one session per phase, with no plan written ahead of the work. Phase 1's owner maps the story's open Definition of Done items into clusters and writes the map into the story's **handoff**, `docs/plans/active/<id>.md`; each owner works from the story and the handoff and rewrites it when it hands off, and the owner that finds the Definition of Done holding deletes it ([the handoff](conducting.md#consolidate)). The [queue runner](queues.md#the-phase-owner) starts each phase; the session the user talks to may own one itself ([in a session](conducting.md#in-session)). A story may be written for a settled part of a `REFINING` epic while another of its decisions is open; no phase starts until the epic is `READY`, since until then the epic's block keeps the story from being [ready](#a-ready-story) ([`epic`](backlog.md#frontmatter-fields)).

What the owners build from is the story's body, so it holds:

- **A `## Definition of Done` section** at the top level, one bullet per item. The [handoff check](queues.md#the-handoff-check) names the items `D1`, `D2`, … from these bullets in order, so an item that is not a bullet there is never checked. A story whose proof is a command (`npm run engine-diff -- --diff`, `npm run round-trip -- --check`) names it in an item. Give each result that can be checked a bullet of its own: one bullet that bundles several tests leaves the owners to split it, and a requirement of the body that no bullet names is checked only if an owner notices it. Once a run has started, add a bullet only at the end of the list, since an insertion renumbers the items the handoff names.
- **No number to reach.** An item names the change and the rule that decides it, never a number the result must reach (a time, a count, a ratio): a target draws owners into meeting the number rather than the rule, as a trim's count target drew leaves into merging tests. A measured result goes in the handoff, before and after. The handoff is deleted when the story lands ([a story that lands](conducting.md#a-plan-that-lands)), so a result the story wants kept names a place that outlives landing: its epic, or a report under `docs/meta/`. A check every change runs (a passing test, the per-test budget) is not a target; an epic's Goals may hope for a size of gain, and no item restates it as a bar.
- **Cites, not copies.** The story cites its epic's design as a backtick file and anchor, `` `name.md#id` ``, never a link; the owner reads the section it names, up to the next heading of the same or a higher level.
  - **A decision** is cited by its number: from another file, ``decision N of `epic.md#open-decisions` `` (or ``decisions 3, 11 and 12 of …``, ``decisions 5 to 10 of …``); within the file that holds it, *decision N*. Never write *open decision N*, nor *as the user settled it*: the item, its answer and its anchor stay the same once it is answered, so the citation does too. A Definition of Done item that builds a decision says only that, ``- Decision N of `epic.md#open-decisions` is built as its User decision says.``, and the owner reads the answer from the item.
  - `npm test`'s [story checks](backlog.md#story-checks) report a citation from another file whose number is no item of that file's **Open decisions**, and each *open decision N* outside an Open decisions section.
- **Measured breakage.** A story whose work changes a form gives the count of doc examples it breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` rewrite command ([rewriting examples after a grammar change](read-ageben.md#rewrite-examples)).
- **Rows reached.** A story that changes a grammar row starts its page and code list from `npm run grammar-rows -- --impact NAME…` on the rows it changes ([tools](../grammar-tables.md#tools)), then adds by hand what its new forms bring in. The report lists what today's rows reach; the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list.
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

A **story** is ready to run when every condition of [ready and next](backlog.md#ready-and-next) holds: among them a priority, which is the user's word that it is to be built, a top-level `## Definition of Done` section of bullets ([how a story is built](#what-a-plan-holds)), and, for a story in an epic, an epic that is `READY`. A [lone story](#a-plan-for-a-lone-story) also needs a **Design authority:** line and no open decision the user must settle in its body.

A standing epic's refill story takes its work from the epic's `## Refill` section ([standing epics](standing-epics.md)).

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

A story's **`size`** is its forecast in phases ([the `size` field](backlog.md#frontmatter-fields)). A phase is one owner's session, and it ends when the Definition of Done holds, when the [context hook](queues.md#the-context-hook) warns, or when a decision is the user's. So a story that one context holds is one phase, and a larger one is as many phases as its clusters need contexts. **Set it when the story is written** whenever its scope is known, that is, when its Definition of Done names each change, as a split's does: count its clusters and how many contexts they need. Leave it `null` only when the scope is open until phase 1 maps it (an audit that fixes what it finds, a sweep with no count yet), and set it once a refinement or a phase knows it. No check reads `size`: refinement compares it with the phases the story ran. A phase plan in a story's body (which phase builds what, or the close in a phase of its own) is a forecast in the same way: an owner whose Done items hold lands the story in that phase. The runner prices nothing: its one budget check is [the ceiling check](queues.md#the-window) before each phase. A story that reaches the phase cap is cut first: its final phase ends with the Definition of Done holding, or at a landable cluster end, where the branch merges with the Done items that hold and the rest moves into a new story ([the cut at the phase cap](final-phase.md#cap-cut)). It parks for the user only when no such cut is reached ([the loop](queues.md#the-loop)).

**Fixed phases** add to the clusters' count: one for the map when the work crosses more than one engine or its work list is a scan's count rather than a tool's verdict, and one for the close when the story changes grammar rows. **A story in a series** whose first story is done is sized from the phases that one ran, per item. `npm run backlog -- size-hint <id>` prints the done stories of the same epic, and those with the same areas and effort, each with its first estimate, its map forecast and the phases it ran; `new` prints the hint after writing the story.

**Against the runs.** A story's *first estimate* is the old size of its first `resize` event, or the new size that event set when the old one was `null`; with no `resize` event it is the story's `size`. A story *ran far from its size* when the phases it ran, counted as `size against spent` counts them (a rest phase included), differ from its first estimate by two or more, or are at least twice it; a story with no first estimate never does. Once the file is on `main`, `size` changes only through `npm run backlog -- resize` ([commands](backlog.md#commands-and-checks)). Phase 1's owner corrects its own story's size from its map, the *map forecast* ([owning a phase](conducting.md#phases)); from then on the [retro](queues.md#retro-and-optimize) keeps the other stories' sizes, resizing those like a story that ran far.

**The owner does the work itself**, and a subagent earns its cold start only where it keeps files out of the owner's context or a rule needs a fresh one:

- **A leaf**, a cluster that shares no file with the rest, whose files the owner then never reads.
- **A specialist** by rule: a `checkpoint-writer` that may not have read later pages ([what you may read](drill-generation.md#execute)), or a `style-editor` that made none of the changes it reviews.
- **A read-only search** whose conclusion is all the owner needs, in `Explore` or `researcher`.

Splitting one cluster between agents costs more than it saves: each agent reads the same files again, and the owner pays to brief and to read back.

### The leaf cap
<a id="the-unit-cap"></a>
<!-- when: task=size-story; edits=scripts/lib/unit-cap.ts; runs=unit-cap -->

A phase owner runs at most the machine's **leaf cap** of leaves at once ([leaves and specialists](conducting.md#running-with-subagents)): `MAX_WORKERS`, which `npm run -s unit-cap` resolves and prints, so check it with that, not by reading the variable. The cap is set by memory: the heavy lock keeps scoped checks from running beside a full verify in the same checkout, so one phase peaks at the larger of one full verify and its leaves' scoped checks. Its default fits one full verify and that many scoped checks in the cloud's memory; a machine with more memory raises it in the main checkout's `.env`, which a run or unit worktree reads too. Nothing plans to the cap: it only bounds how many leaves run side by side.

**Test runs share two slots.** Leaves start up to the leaf cap, whatever their work. A test run holds the memory, not the leaf that starts it, and `MEM_GUARD_MAX_MB` bounds one run, not the sum of several leaves'. So the runs of named test files share `TEST_SLOTS` test slots (default 2) across every checkout of the clone: while that many are under way, a further leaf's `npm test -- FILE` or `verify --changed` waits for a slot and says so (`waiting for a test slot`), and a run that holds its slot past `TEST_RUN_TIMEOUT_MS` (15 minutes) is stopped. A run that waited for its slot is logged to the heavy-run log, the main checkout's `tmp/state/heavy-runs.jsonl`, marked `"kind": "test"` so that the readers of heavy runs leave it out; a run that took a free slot at once is not logged. A session's line in `full-runs.jsonl` keeps its test-slot wait as `test_wait_ms`, beside the heavy lock's `heavy_wait_ms`. Lowering `TEST_SLOTS` is the lever when test runs crowd memory. The slots took the place of a rule that started such leaves two at a time: seven leaves whose work was running tests, started at once, ran a 32 GB machine out of memory and left empty object files in the clone's `.git`. After a crash, `find .git/objects -type f -empty` lists the damage: reset a branch that names one to the last good commit in its reflog, then delete them.

Heavy builds (a full verify, a build, a full `npm test`, an `engine-diff` run that does not reuse its record, and the `npm ci` the [queue runner](queues.md#the-loop) runs when a checkout's packages are out of step) also share `HEAVY_SLOTS` slots across every checkout of the clone, so however many [run worktrees](runs.md#running-in-a-worktree) are at work, the machine runs at most that many heavy builds at once; a further one waits for a slot. It defaults to one, because two full verifies beside several stories' phases ran the machine nearly out of memory.

A runner with `parallel` above `1` ([the settings](queues.md#the-settings)) gives each story the whole cap, so the machine may run that many phases' scoped checks at once. Lowering `MAX_WORKERS` is the lever when memory is short, `HEAVY_SLOTS` caps the full verifies, and `TEST_SLOTS` the runs of named test files.

## Choosing effort
<a id="choosing-effort"></a>
<!-- when: task=write-story, size-story -->

A story's **`effort`** ([the field](backlog.md#frontmatter-fields)) is how hard its phase owners think at each turn; `size` is how many contexts its work needs. **Effort follows the hardest judgment the story asks for, not how much work it is.** A large mechanical story stays at a lower effort and takes more phases; a small story that turns on one subtle call runs higher. Raising effort never fixes a phase that stops at the context threshold: that is a matter of `size` or a split.

Read the **Definition of Done** and take the first row that fits its hardest item:

| Effort | The hardest item | Such as |
|--------|------------------|---------|
| `max` | A design no row or page settles yet, or a story that already parked or was redone at `xhigh` for reasoning errors (not context). Only on the user's word. | a new subsystem's design |
| `xhigh` | A mistake would pass every check unseen or cost much to undo, or the owner settles an open decision its class allows. | a grammar row change with its parser, page, `unassigned-reserved.md` and `design-decisions.md` edits; reach and scope rules across families; a solver encoding; runner machinery on the [always-review](standing-epics.md#auditor) list; locks and concurrency |
| `high` | The design is settled and the owner chooses only how to build it. | a feature with its tests; grammar prose teaching a settled row; a Practice top-up |
| `medium` | Each item names its exact change, a script or a test decides when it holds, and no decision is left to the owner. | a rename or link retarget done by a tool; a data backfill; regenerated tables; a follow-up that tweaks one script under a test |

`low` is never a phase owner's: every owner writes a handoff and weighs what its checks report. It is for the read-only and mechanical subagents a phase owner starts ([model and effort](conducting.md#running-with-subagents)).

- **Choose it when the story is written**, from the Definition of Done, and revisit it whenever an item is added or changed.
- **One effort for every phase.** When one phase needs more than the rest, split the story there.
- **The model is chosen apart from the effort.** A story's [`model`](backlog.md#frontmatter-fields) is the model its phase owners run on, not how hard they think: leave it out, for the tier `deep` (its alias under [`modelOverrides`](queues.md#standing-keys)), unless the story has a reason for another, and name that reason in a sentence of its body. A harder judgment calls for a higher effort, never for another model.
- **Say why above `high`.** A story at `xhigh` or `max` names the item that needs it in one sentence of its body, so refinement can check the choice; `max` also needs the user's word.

## Where the tokens go
<a id="where-the-tokens-go"></a>
<!-- when: task=size-story -->

- **Every call re-sends the whole context.** Earlier turns are a cached prefix, billed at a discount while the cache is warm, but sent again on every call. So a session's input grows with the square of its call count, and a phase ends at the context threshold rather than running on.
- **Separate contexts reading the same files pay for them each time.** One owner reads each file once, makes every change it needs ([close each file you open](../../../.claude/agents/phase-owner.md)), and passes the facts on in the handoff.
- **A later phase that reopens a closed file pays twice.** The retro pack's *File closure* counts each read by a later phase of a file an earlier phase closed, with its tokens; a handoff whose **Facts** held what the reader needed would have saved them.
- **Bulk output is the biggest waste.** Raw build output, whole-page reads, and per-link hand edits each add thousands of tokens that every later call pays for again. The tools in [quiet verification](conducting.md#quiet-verification) and [script bulk work](conducting.md#script-bulk-work) keep them out of the context.
- **Parallel leaves save time, not tokens.** Each one pays its own cold start.
- **Break-even for delegating a read.** What a long context reads is paid again, at the cache-read rate, on every later call, while a short subagent pays only its own cold start. So a large search whose conclusion is all that is needed is cheaper in an `Explore` subagent.
- **Measure it.** `npm run token-report` reports the spend of this project's transcripts, down to one session's or story's single tool calls.
