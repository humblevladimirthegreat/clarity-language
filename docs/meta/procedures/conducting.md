# Conducting (editors)

How the conductor (the session the user talks to, or a `conductor` agent in a [run](runs.md)) carries out a plan in **`docs/plans/`**: stopping on a finding, running workers, commits, phases, resuming, and consolidating. Writing an epic or a plan (what each holds, when it is ready, phases and units) is [planning.md](planning.md). Grammar pages must **not** link here or mention `docs/backlog/` or `docs/plans/`. A loose spec that nobody has made an epic of yet is an **idea**, written per [ideas.md](ideas.md) without reading this page.

| Task | Load it with `npm run -s procedure -- conducting <task>` when you |
|------|------|
| `settle-decision` | settle an open decision as the conductor, or write one up for whoever settles it |
| `apply-user-decision` | apply the recommendations the user accepted, or record the user's answer in a parked story |
| `log-decision` | class a decision you leave open in a plan or an epic |
| `audited-epic` | class or settle a decision of an audited epic, or write its ledger line |
| `size-units` | size a plan's units, or decide when a worker gives way to a fresh one |
| `run-wave` | start a phase (the baseline, the worktrees, the launches), then act on each worker's report |
| `brief-units` | write the briefs of a phase's units |
| `merge-wave` | commit and merge a phase's units, and run the steps after the merge to the full `verify` |
| `commit` | commit under a plan with no units to merge, or fence a tool's large rewrite |
| `rebase` | rebase a plan's branch onto `main`, or settle a rebase conflict |
| `end-phase` | end a phase or stop one partway: its last steps and the consolidated plan |
| `land-plan` | carry out a plan's last phase, or end a plan for good with work left |
| `resume` | take up a plan at its next phase, or where a stop left it |
| `conduct-in-session` | conduct as the session the user talks to, which has no `conductor` agent file: the steps that file and `npm run brief` cover, read beside each stage's task. Also when you change a rule an agent file restates |

## Folders and links
<a id="folder-and-links"></a>
<!-- when: task=apply-user-decision, settle-decision, run-wave, end-phase, land-plan, resume -->

| Folder | Holds | Status keyword |
|--------|-------|----------------|
| `docs/backlog/ideas/` | loose specs ([ideas.md](ideas.md)) | `IDEA` |
| `docs/backlog/epics/refining/` | epics with a decision open that the user settles; a runner's blocking decision moves no epic here, but parks it in the [store](backlog.md#story-state-files) | `REFINING` |
| `docs/backlog/epics/ready/` | epics with no such decision open (the [Definition of Ready](planning.md#definition-of-ready)) | `READY` |
| `docs/backlog/rejected/` | ideas and epics turned down | `REJECTED` |
| `docs/backlog/stories/<id>.md` | stories not done, each a part of an epic or a lone story ([backlog.md](backlog.md)) | none |
| `docs/backlog/done/<id>.md` | done stories ([Definition of Done](planning.md#definition-of-done)) | none |
| `docs/plans/ready/` | plans that pass the [Definition of Ready](planning.md#definition-of-ready), no phase started | `READY` |
| `docs/plans/active/` | plans with a phase under way or stopped partway | `IN PROGRESS` |
| `docs/plans/run-state/<plan>/` | a plan's run state, kept between sessions ([runs.md](runs.md)) | none |

A story's status and priority, an epic's priority, and a run's state are in no tracked file: they are in the [store](backlog.md#story-state-files), written only by its commands. A file's Status keyword matches its folder. Move a file between folders with `git mv`, never by copying. When the first phase starts, the conductor moves the plan from `docs/plans/ready/` to `docs/plans/active/` and sets `IN PROGRESS`. An epic moves from `refining/` to `epics/ready/` when the user settles its last open decision, and back to `refining/` when a run finds a new one ([stop and alert](#stop-and-alert)).

**Do not link to epics or plans.** Files move between these folders; a markdown link to one will break. If another editor note must name one, use a backtick filename (`diphone-tts.md`) — never a markdown link whose target is a file under `docs/backlog/` or `docs/plans/`. The same rule applies in grammar, meta, examples, `AGENTS.md`, `TODO.md`, and **other epics and plans**. A plan cites its epic's design as a backtick file and anchor, `` `name.md#id` ``, which names the file and not its folder ([planning.md](planning.md)).

Epics and plans may link **out** to `docs/grammar/`, `docs/meta/`, `data/`, and code. They are not where a built design lives: what a plan lands is absorbed into grammar or meta, and the epic is deleted once every part of it has landed ([consolidate](#consolidate)), or rejected.

## Open decisions
<a id="open-decisions"></a>
<!-- when: task=settle-decision, apply-user-decision -->

- A worker settles no decision its brief does not hand it. It writes the decision up, skips the item, and carries on with the rest. The conductor sorts it into a [decision class](#decision-classes), which says who settles it.
- Each write-up states the problem, lists the options, and ends with a **Recommendation:** the option the agent would pick and why, in a sentence or two, weighed by its effect on the learner. The recommendation saves whoever decides a round of analysis. When the agent has no basis to choose, it says so and names what would settle it. A write-up whose *If accepted* text adds a link on a stage page checks that link first with `npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID]`.
- Each recommendation states its confidence, as **(high)**, **(medium)** or **(low)** right after **Recommendation:**. Each decision is numbered: the runner parses this shape into a park's decisions, and `decide --accept` takes the recommendation it reads.
  - **High:** the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.
  - **Medium:** a judgment call with a clear reason, where another option is still defensible.
  - **Low:** a slight lean only, because the options are close or the agent lacks something that would settle it. Name what that is.
- A settled reading goes on its grammar page. A rejection with a reason beyond *no reading yet* also gets an entry in [design-decisions.md](../design-decisions.md).
- **Applying recommendations.** When the user says to apply or accept the recommendations (*apply the recs*, *do what you recommend*), the instruction covers the recommendation of **every** open decision in the epic and its plan, blocking ones included, even when the conversation just discussed only one. It is narrower only when the user names the decisions to apply or to leave out. What the agent does depends on where the decisions sit:
  - **In an epic or story still being written or refined** (no plan yet): it only records them. Each goes on the epic's Status line as the user's decision, naming the story or unit that will carry it out, and leaves **Open decisions**. It makes no code, parser, data or grammar change and runs no build or `verify`. When that settles the epic's last open decision, it moves the epic to `docs/backlog/epics/ready/`.
  - **In a park:** `npm run backlog -- decide <id|epic file> --accept-all`, or `<n> --accept` for each one named.
  - **In a plan being conducted:** it carries them all out in one pass, with one full `verify`, and records each on the epic's Status line as the user's decision.
- **Settling a parked story.** A story or epic the runner parked waits on decisions its park in the [store](backlog.md#story-state-files) holds (`npm run backlog -- show <id>`). Answer each with `npm run backlog -- decide`, never a hand edit: it commits the answer into the story or epic file on `main` and records it in the store, and the last answer lifts the park. While a decision is open, say which one in the reply ([lifting a park](queues.md#lifting-a-park)).

### Decision classes
<a id="decision-classes"></a>
<!-- when: task=settle-decision, log-decision, audited-epic -->

| Class | Who settles it | Record |
|-------|----------------|--------|
| **Autonomous** | the conductor | the item's commit, and the grammar page or `design-decisions.md` entry |
| **Review later** | the conductor; the user looks it over afterwards | its own commit and a *Decided by agent* entry ([settling a decision](#settling-a-decision)) |
| **Blocking** | the user only | the write-up under Open decisions in the epic, which moves to `docs/backlog/epics/refining/`; in a run, under **Open decisions** in the phase report, which the runner records as the story's park in the [store](backlog.md#story-state-files), committing nothing on `main` ([settling a parked story](#open-decisions)) |

The plan's **Open decisions** hold the first two classes; the epic's hold only blocking ones. The class comes from what the decision touches, not from the confidence. A blocking decision stays blocking however sure the agent is, and an autonomous one is still settled when confidence is low. A plan built from an [audited epic](#audited-runs) moves most blocking and review-later decisions to the conductor.

**Blocking** decisions:

- **Language goals.** It makes a parse ambiguous, touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md), or changes phonology, orthography or singability.
- **Contradiction.** It goes against a `design-decisions.md` entry.
- **Maintainability.** It adds a library or other dependency, or chooses between one and custom code.
- **Weaker checks.** It loosens a test, adds to an allowlist, turns off a lint rule, or leaves out a coverage row to get the tree green.
- **Process.** It changes a procedure page, an agent file, or this policy in a way the plan does not spell out.
- **Public surface.** It changes a public URL or redirect, a sidebar group or a page name, or starts a deploy.
- **Spending.** It runs a paid eval or would make a run fail its [phase budget check](runs.md#phase-budget-check).
- **Scope.** It drops an epic item or a teaching section, rather than deferring it.

**Review later** decisions:

- **New learning.** It adds a form, an exception, or a distinction a learner has to learn.
- **Meanings.** It gives a reading to an open spelling, or moves an overlay to another anchor.
- **Names.** It sets a learner-facing English name in [terminology.md](../../grammar/terminology.md).
- **Band.** It places a form in a band within the gates of [learning-levels.md](../learning-levels.md). Changing a gate is blocking.

**Autonomous** decisions:

- **Combining readings.** How two readings combine, unless a blocking test applies.
- **Lexicon detail.** A root's sense, alias or gloss, and the `core` order.
- **Following the grammar.** How the parser, interpreter or solver carries out what the owning grammar section already says.
- **Writing.** Wording, example sentences, house cast choices, checkpoint content.
- **Code shape.** File splits, internal helpers, script flags, so long as no format that other code relies on changes.
- **Stated by an owner.** The owning page (the one `AGENTS.md` names for the subsystem) already states the rule or reading, and another page leaves it out or disagrees with it: add the owner's sentence there, with an example or a link, or bring the page in line. The write-up says **Settled by owner:** with the anchor and the sentence to add, in place of options.
- **Pages and tools in line.** A change that brings a page, its examples and the tools into line and states no reading that no page states: drop a statement that no form, reader row or design note supports and that the parser rejects; state that a form is allowed when the page's own rule already covers it, the parser and reader accept it, and no page gives a cost (this is not *new learning*); place an example on the first page where all its forms are taught, with a link from the page that mentions it; fix an anchor or gloss that lags behind the page.

The last two stay autonomous at any confidence. A point inside such a write-up that needs a reading no page states, or that meets a blocking test (a stage page linking the recipe track, say), is split off and takes its own class.

Two rules break ties:

- When the class is unclear, take the stricter one, and say why in the write-up.
- When later units would build on the decision, so that undoing it takes more than reverting its commit, move it up one class.

### Settling a decision
<a id="settling-a-decision"></a>
<!-- when: task=settle-decision -->

The conductor settles autonomous and review-later decisions itself, so that one context keeps a phase's decisions consistent with each other.

- **High or medium confidence.** It takes the recommendation, unless something it knows from other units argues against it.
- **Low confidence.** It first starts a research unit: a `worker` whose brief names the question, the options, and what would raise the confidence. Research uses the grammar pages, `design-decisions.md`, and batched probes with `parse.mjs`, `find.mjs` and `reading.mjs`, never the web. The report gives the evidence and the new confidence.
- **Still low after research.** It decides anyway and flags the decision. A flagged autonomous decision becomes review later.
- **A value the worker can measure.** When the settled answer is a value the next worker can measure and the conductor has not (a split point, a size, a count), the conductor settles the rule and its bounds and lets the worker pick the value by trying it, since a value named without measuring can fail and cost a continuation.

Each decision lands the way a user's decision would: the settled reading on its grammar page, and a `design-decisions.md` entry for a rejection with a reason. An autonomous decision lands in the commit of the item it unblocks. A review-later decision also gets:

- **its own commit**, named *`name.md`: decide <topic> (agent, <confidence>)*, with the plan's filename, so the user can revert it alone
- **an entry under *Decided by agent:*** on the plan's Status line: the date, the decision in a clause, its confidence, whether it is flagged, and the commit hash. Consolidation keeps these entries until the user has reviewed them. When the plan lands, the entries still unreviewed move to the epic's Status line ([when a plan lands](#consolidate)), and when the epic is deleted, to the [agent decisions](backlog.md#agent-decisions) log.

The items a decision unblocks then go to a fresh worker as usual. At the end of the phase the conductor tells the user the new *Decided by agent* entries, flagged ones first, and any blocking decisions. A blocking decision that later items or phases build on is a [stop-and-alert](#stop-and-alert) finding.

### Audited epics
<a id="audited-runs"></a>
<!-- when: task=audited-epic -->

An epic whose header has the line **Decisions:** *audited* is an audited epic, and each plan built from it copies the line. The user audits the whole grammar after the work the epic belongs to, so the conductor settles nearly every decision about the language and logs it for that audit. A plan without the line follows the [classes](#decision-classes) unchanged.

The user keeps what the audit cannot see or cannot undo. These stay **blocking**:

- **Weaker checks**, as in the classes. Changing or deleting a row's witness so that it passes is one of them. The audit relies on the checks.
- **Scope**, as in the classes. The audit reviews what exists and does not notice what was dropped.
- **Spending**, **Public surface** and **Process**, as in the classes.
- **Maintainability:** a library or other dependency, or a change to a format that removes or changes what other code reads. Adding a column or an optional field is autonomous.
- **Language identity:** it changes phonology, orthography or singability, or touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md).
- **Overriding the user:** it goes against a `design-decisions.md` entry or a design goal of [purpose.md](../../grammar/purpose.md) or [introduction.md](../../grammar/introduction.md).

[Stop and alert](#stop-and-alert) is unchanged. An option that makes a parse ambiguous is never taken, so it is not a decision.

Every other blocking or review-later decision is settled by the conductor and logged under one of these rules:

| Rule | The decision | How it is settled |
|------|--------------|-------------------|
| `page-wins` | The page states a rule, an engine differs, and following the page rejects a form the parser took. | The engine follows the page. |
| `rule-covers` | The page is silent and a rule it teaches gives the form a reading. | The form is allowed and the page says so. |
| `no-reading` | The page is silent and no taught rule gives the form a reading. | The form is rejected as *open* in [unassigned-reserved.md](../unassigned-reserved.md). It is *closed* only where an existing `design-decisions.md` entry already closes it. |
| `loosen-page` | The page's own rule bans a form a learner would reach for and names no cost, or the page disagrees with what it teaches elsewhere. | The page changes. Always marked *flagged*. |
| `precedent` | It sets a general rule for a family of constructions. | As recommended. Always marked *load-bearing*. |
| `new-form`, `meaning`, `name`, `band` | The four review-later kinds: new learning, meanings, names, band. | As recommended. |

The two tie-break rules change:

- When the class is unclear, take the looser one and mark the ruling *flagged*.
- When later units would build on the decision, mark it *load-bearing*. It does not move up a class.

**Low confidence.** No decision waits until its confidence reaches medium: the confidence is the agent's own report, and a question of taste never gets there. What the agent does follows from what the write-up names as settling the decision:

| What would settle it | What the conductor does |
|----------------------|-------------------------|
| Evidence already in the repo: a page, a design note, a batch of probes | It starts one research unit, as [settling a decision](#settling-a-decision) describes, and then decides at whatever confidence results. It does not start a second. |
| Doing the work: the premise can be tested, such as the witnesses pass, `engine-diff` stays clean outside the target, or the pair composes | It proceeds, and marks the ruling *tentative*. Before the work starts, the write-up names the tripwire: the observation that would show the premise is faulty (*more than two exceptions needed*, *a reject witness parses*). |
| Nothing: the options are close | It does no research and takes the option that is cheapest to reverse. |

Every ruling settled at low confidence is marked *flagged*.

- **Cheapest to reverse** means allow over reject, *open* over *closed*, no new sense over a new one, and the page's wording over new wording.
- **When a tripwire fires,** the item is reverted, and the conductor takes the other option or leaves the decision open. The ruling's ledger line goes with the revert.
- **A low-confidence load-bearing ruling** has the items that build on it scheduled last in the phase, so a tripwire that fires reverts one item. When it fires after later units have built on the ruling, that is a [stop-and-alert](#stop-and-alert) finding.

**The ledger.** Each logged decision is one line of [`src/grammar/agent-rulings.tsv`](../../../src/grammar/agent-rulings.tsv), in place of its own commit and its *Decided by agent* entry. The line lands in the commit of the item that carries the decision out, so a worker's brief gives it the line to append. The cells, tab-separated:

| Cell | Holds |
|------|-------|
| `date` | The day it was settled. |
| `plan` | The plan's filename. |
| `target` | The row id it changed, or `page.md#id` when no row holds it. |
| `rule` | A rule from the table above. |
| `confidence` | `high`, `medium` or `low`. |
| `marks` | Any of `flagged`, `load-bearing` and `tentative`, with commas, or empty. A tentative line's note names its tripwire. |
| `reviewed` | Empty. The user's audit fills in its date. |
| `note` | The decision in a clause. |

A decision that was already autonomous gets no line. The file merges by union (`.gitattributes`), so parallel units each append and the merge keeps every line; nobody reorders or rewrites a line. `npm run grammar-rows -- --rulings` checks the file and counts the unreviewed lines, and the build runs it.

At the end of the phase the conductor tells the user that count and any blocking decisions. Consolidation leaves the ledger alone. In the audit, the user undoes a ruling by changing its row, not by reverting a commit.

## Stop and alert
<a id="stop-and-alert"></a>

Skipping an item is for a decision that stays local to it. When a finding changes the plan itself, the run stops and the conductor tells the user. Such findings include:

- a premise of the epic no longer holds, such as a dependency not landed or a finding that the tree has already resolved
- later phases or units would need a different design, a different order, or different pages
- skipping the item would leave later items building on a broken or half-made state
- enough items are skipped that the epic's goals can no longer be met

Workers report such findings to the conductor and stop there; they do not work around them. The agent files restate this list ([running with workers](#running-with-subagents)); keep them in step. The conductor then:

1. Finishes no further items and starts no new unit.
2. Leaves the tree green. It commits work that is complete and green, per [commits](#commits). It reverts or leaves uncommitted any half-done item, and says which.
3. Records the finding and the point reached on the plan's Status line ([resuming](#resuming)).
4. Tells the user what it found, which phases it affects, and the options it sees, then waits for the user's decision before going on.

A blocking decision found while a plan is carried out is such a finding. Outside a run, the conductor tells the user as in step 4 and waits. In a run, step 4 is the phase report: the conductor writes the decision up under the report's **Open decisions** (each decision numbered, its options lettered, and a **Recommendation** line) and returns `BLOCKED`. It leaves the epic in `ready/` and edits neither the epic nor the story. The runner parks the story with the decision in the [store](backlog.md#story-state-files) and goes on with other stories; once the user has answered each decision with `npm run backlog -- decide`, the runner takes the story up at its next pick, with no `--resume` ([a parked story](queues.md#a-parked-story)).

## Phases
<!-- when: task=end-phase -->

What a **phase** and its **tail** are, why a plan has them, and where it cuts between them is [phases](planning.md#phases) in the planning page. Each phase starts in a fresh session that reads only the consolidated plan.

At the end of each phase the conductor:

1. Merges the phase's units, runs the steps after the merge, outside a run [rebases onto `main`](#rebasing-onto-main), and ends with the full `verify` ([commits](#commits)). A phase the conductor carries out with no unit worktrees rebases before its full `verify` the same way.
2. [Consolidates the plan](#consolidate), records the finished phase on the plan's Status line, and commits the plan. In the same commit it appends to `docs/backlog/follow-ups.md` each small fix the phase noticed outside the plan and left alone, its own and those under *Follow-ups* in the workers' reports: one item each, as [follow-ups](backlog.md#follow-ups) says. A fix the plan itself still needs is not a follow-up, and neither is a design question or a waste of tokens or time: those go to the plan, its **Open decisions** and the report's *Inefficient* in turn.
3. Stops. It tells the user what the phase settled, which open decisions wait on them, and the prompt that starts the next phase in a fresh session, such as *Carry out phase 2 of `name.md`*. It does not start the next phase in the same session, even when its context seems to have room.

When a phase runs over its budget and there is more than one unit left to do, the conductor ends it early at the next unit boundary, the same way, and the plan's Status line says where the phase stopped. The next session starts the rest as in [resuming](#resuming). In a run, the [phase report](runs.md#phase-report)'s outcome is then `PARTIAL`, and a [stop-and-alert](#stop-and-alert) finding makes it `BLOCKED`, with the finding under the report's **Open decisions**.

When the user asks for a whole plan in one session, a runner starts each phase in a separate conductor instead (a `claude -p` process), per [runs.md](runs.md). Nothing on this page changes for a one-phase session.

## Running with workers
<a id="running-with-subagents"></a>
<!-- when: task=conduct-in-session -->

The agent files under `.claude/agents/` (`worker`, `checkpoint-writer`, `style-editor`, and `conductor` for [runs](runs.md)) restate the parts of this page that most of their launches use, so that workers never read it: the [stop-and-alert](#stop-and-alert) findings, the stop line, reading slices, script files for scripted edits, quiet verification with the scoped `verify --changed`, the worktree rules for a unit ([step 9](#running-with-subagents)), and the report fields. A rule that only some units meet reaches the worker through its brief instead ([step 2](#running-with-subagents)). When you change one of those rules here, make the same change in every agent file and brief rule that restates it. They also start without `AGENTS.md` and restate the parts of it they use ([custom agents](../agents-md.md#custom-agents)).

### Step 1: short-lived workers
<a id="short-lived-workers"></a>
<!-- when: task=size-units -->

1. **Short-lived workers.** Give each worker one item, or two only when they read the same pages. Size a unit by the pages it reads, not by its item count: a unit that walks more than about six pages, or a whole sidebar group, splits (for example by band). More, smaller units make more, shorter phases ([phases](planning.md#phases)). Start a fresh worker when the next item reads different pages, or once its context passes the turn cap's size. A unit whose items edit several files, or a survey whose subjects read different code, splits as [the plan section](planning.md#the-plan-section) says. A unit of items that write one file carries in its brief probe output for every engine site its rows must match ([step 16](#running-with-subagents)). A brief states the turn cap as a call count and a context size, as `npm run brief` writes it (`TURN_CAP` in `scripts/brief.ts`); a brief that says only *the turn cap* gives the worker nothing to count. The call hook (`scripts/hooks/count-calls.mjs`) reminds each `worker` and `checkpoint-writer` at 40 calls and every 10 after, and says from the worker's context whether to go on or to stop at the next item boundary. The conductor briefs a fresh worker from the stopped worker's **left:** and **read:** ([step 12](#running-with-subagents)), so the continuation starts from the facts already found instead of reading the same files again. A code item whose first item boundary would come past 40 calls (a classification across a whole module, a new tree node) splits: the conductor probes the shapes first (`reading.mjs probe`, `parse.mjs`), or a probe unit maps them in an earlier phase, and the apply unit gets that output in its brief. Split by shared context, not by file: two items that read the same pages may share a worker; an item that needs new pages gets a new one. A unit that changes code whose design the plan does not settle (a new tree node, a new data shape) and also writes the prose that teaches the result splits in two: the code unit first, then a prose unit briefed from what the code produced (its forms, glosses and ids, checked with `parse.mjs`), since a code design redone midway leaves a context every prose turn would pay for again.

### Step 2: the brief file
<a id="the-brief-file"></a>
<!-- when: task=brief-units -->

2. **The item goes in a brief file.** The conductor writes each worker's brief to its own file in the session's scratchpad directory (`tmp/scratch/briefs/` when the session has none), and the prompt only names it: *Read your brief at `<path>` and follow it.*, after the [stub lines](#brief-item-and-files) when the unit has a stub. Every prompt the conductor sends stays in its context for the rest of the phase, while the worker reads the file once, at its cold start. Build the briefs with `npm run -s brief -- PLAN --phase ID --write DIR [--notes DIR]`, or `UNIT… --write DIR` for named units such as a continuation, and `--as` for a continuation under a sub-id ([step 12](#running-with-subagents)); its `--help` says what a brief holds and in what order, all taken from the plan in the shape [the plan section](planning.md#the-plan-section) fixes. After the rule digest, the brief writes each conditional rule of `scripts/lib/brief-rules.ts` whose condition the unit meets (its items, its **May edit** paths, or the plan's checks and digest name what the rule is about), so the worker gets a rule that only some units need without its agent file carrying it. The conductor writes only the notes: `<ID>.md` in the `--notes` folder, with the probe output and earlier units' results, which the brief carries under `## Conductor notes`. In a run, before writing the notes, it reads the **Inefficient:** line of each earlier phase report of the plan (`tmp/state/full-runs/<plan>-phase-*.md`) and copies into a unit's notes any that touches its files, fixtures or checks, since the earlier phase already paid to find it. It reads only the summary line per brief, never a finished brief. The warnings on that line:
   - `large`: more such files than `LARGE_MAX_FILES` in `scripts/brief.ts`; a line on stderr says what it asks of the planner
   - `survey`: two or more items, each naming `src/` or `scripts/` files that no other item names, none of them on **May edit**: a read-only survey whose subjects read different code ([the plan section](planning.md#the-plan-section))
   - `realize`: a reader or solver path on **May edit** with no `src/realize/` path ([the plan section](planning.md#the-plan-section))
   - `store`: `scripts/lib/backlog-schemas.ts` on **May edit** with no `scripts/lib/backlog-store-version.json`; a line on stderr asks for the version raise ([the store](backlog.md#story-state-files))
   - `shared`: a file on the lists of two units of the phase, so the phase must cut
   - `shape`: no **May edit** line, an agent line without `model` or effort, or an item that tells the worker to commit
   - `link`: a same-page link in the unit's paragraph to a section the plan does not have
   - `cite`: a cite that names no epic file or no section of it, or a procedure cite on the agent line whose page, task or id does not resolve ([cites](planning.md#cites))
   - `checks`: a step of the plan's *Checks* that runs `round-trip -- --check` after `--lower` of the same kind, or `npm test --` before the full `verify`: both repeat a check of the [commit order](#commits)

#### Step 2, what the brief carries: the item and its files
<a id="brief-item-and-files"></a>

   The brief carries everything the worker needs to start:
   - the item's own text, copied from the plan, and the epic sections it cites
   - the check or open decision that settles it, if any
   - the files it may edit (or *none*), and how to check its work when that is not the scoped `verify` of [step 5](#running-with-subagents). For a code unit whose plan names the field or type its change reads ([the plan section](planning.md#the-plan-section)), the conductor repeats the plan's grep before writing the brief when earlier phases have edited those files, and adds the files that now carry the value. For any code unit, it also checks the plan's list against the code: `npm run -s deps -- --importers FILE` on each file the change edits, and `grep -rl` on each symbol it changes across `src/parse/grammar/`, `src/lint/` and the tests, adding what they show, since a worker that stops on a file missing from its list costs a whole cold start. `npm run brief` runs neither check, so the conductor does. A site whose only caller sits in another unit's file belongs in that unit, or the two units go in different phases. When the unit fills a stub (a file on its **May edit** list that exists with at most 20 lines, such as an empty file from a setup commit), the brief opens with one line per stub, *Read `<wt>/FILE` now, before anything else.*, and the Agent call's prompt opens with the same lines before *Read your brief at `<path>` and follow it.* A Read at the worker's second call needs no recall at its fortieth: Write refuses a file not opened with Read, and the refused content is paid for in full. When the unit moves data into `src/parse` or `src/interpret`, the brief says how the data reaches the browser entries (the tables, or a generated module), since nothing they reach may read a file ([browser entries](../code-layout.md#browser-entries)). Within a phase, a file another unit already lists moves the two units into different phases
   - a **Reserved** list: every file another unit of the phase may edit, and the registry files that are the conductor's (the plan names them; by default `DEFAULT_RESERVED` in `scripts/brief.ts`). Outside it, a worker may edit a file its list misses when its change cannot work without it and the edit settles nothing new, and reports each one under *Edited beyond the brief* (`.claude/agents/worker.md`, *Scope*)

#### Step 2, what the brief carries: the rest
<a id="brief-rest"></a>
<!-- when: task=conduct-in-session -->

   - the turn cap as a call count and a context size ([step 1](#running-with-subagents))
   - for a unit that runs in a worktree, its worktree's absolute path as `npm run -s unit-worktree -- path <ID>` prints it, never a path built by hand, and the path rules of [step 9](#running-with-subagents)
   - a *Procedure* part: the procedure sections the unit's agent line cites ([cites](planning.md#cites)) and those whose `edits` or `runs` key the unit matches, one block per page, each closed by the page's left-out list. The worker opens no procedure page; it pulls a section a left-out list names with `npm run -s procedure -- PAGE#ID` when an item needs it. With no cite and no match, the part is one line that says so and names `AGENTS.md`'s *Procedures* table. A hook refuses a worker's Read of a Markdown page over 150 lines with no `limit`
   - the plan's rule digest (at most about 40 lines), with its report format
   - notes on what earlier units built, which also list the library helpers each used (a walker, a parse entry point, a constant), so the next worker calls them instead of searching `src/` for them; for a continuation, the **left:** and **read:** of the worker it continues
   - for a unit that writes about forms taught on other pages (a role letter, a marker, a code), the page and anchor where each is taught, one line each, so the worker does not search the grammar for them. Take them from the cite of the row that rules each form in `src/grammar/`, or from one `node scripts/find.mjs --batch` run with one query per form
   - links to the full rule sections it may open if the digest does not settle a question
   - for a `style-editor` unit, the pages or the `npm run changed-sections -- <rev>` list it reviews, and the labels earlier pages already gloss (the running list)
   - for a `checkpoint-writer` unit, its sittings in path order, the pack file that `node scripts/checkpoint-pack.mjs` writes (rebuilt right before the unit, since every unit claims roots and settings), and any construction left as an open decision

   With these, the brief is complete for every agent under `.claude/agents/` that a conductor launches; do not open an agent file to write its brief.

   It does not tell the worker to read the whole plan or the epic. Each plan holds one reusable digest, which the conductor copies into every brief; what the digest names is [the plan section](planning.md#the-plan-section)'s. When the digest names the source-file size limit, it gives the numbers: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../code-layout.md)). When the digest says how to check forms, it names `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` (one batched call, a gloss or an error per input), and keeps `--llm-prompt` for working out what a sentence means, since that prompt runs to pages per call ([reading Ageben](read-ageben.md#parsing)). A unit that writes examples on a stage page adds `--at <page>#<id>`, which also flags each construction taught after that point in the reading order. The digest always carries this standing line, which says what the call hook's reminder says ([step 1](#running-with-subagents)), because nothing else makes a running worker stop:

   > At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.

   The conductor starts a fresh worker for what is left, briefed from its **left:** and **read:**.

### Steps 3 and 4: read slices, move with tools
<a id="read-slices-and-tools"></a>
<!-- when: task=conduct-in-session -->

3. **Read slices.** A worker lists a page's headings first (`npm run -s outline -- <file>`, or `grep -n '^#'`; `npm run page-lines -- --headings` lists only a grammar page's taught H3s), then reads only the line ranges it edits. It never opens a whole long page to move one H3.
4. **Move with tools, not by hand.** Moves, peels, and hash rows go through `npm run move-heading` and `npm run peel-headings`, which cut the clusters, rewrite every `page.md#id` link, and write the hash rows. Never retarget links by hand. A worker's hand work is what the tools leave: Practice, the allowlist, prose seams, and placement.

### Step 5: quiet verification
<a id="quiet-verification"></a>
<!-- when: task=run-wave -->

5. **Quiet verification.** At the start of each phase the conductor starts `npm run verify -- --baseline --reuse` with `run_in_background` and a Bash timeout of 3600000 ms; its `--help` says when it reuses the last full run's keys and when it runs the full baseline. In a queue run the runner rebases the story onto `main` before each phase, so the full baseline runs in any phase whenever `main` has moved. Meanwhile the conductor reads the plan and writes the briefs, then runs `npm run unit-worktree -- add <ID>…` in the foreground with the default Bash timeout and launches the workers, without waiting for the baseline: `add` waits for nothing, and a unit's first scoped check reads the baseline from the parent checkout. Read the baseline's `BASELINE` line before the merge, as the phase's full verify needs it. When the conductor carries out a unit itself (a phase with no worker units, or a unit marked *conductor*), no `unit-worktree add` runs and the baseline builds the tree it is editing, so it makes no edit until the baseline's `BASELINE` line prints, and reads the plan's slices meanwhile.

   Workers check their work with `npm run verify -- --changed` (with `--allow-generate` where the brief says), plus `npm test -- FILE` for code they changed, instead of raw build and test runs, and never run the full `verify`. Its `--help` says what the scoped check runs, and which tests it leaves to the phase's full verify while unit worktrees exist. It runs one job at a time, which the [unit cap](planning.md#the-unit-cap) counts on. A change that adds or edits a test records it with `npm run test-doc-reads -- --write FILE…`. The conductor checks its own small edits between phases and after a rebase with `npm run verify -- --since REV` (`--since origin/main`). A stale generated block whose inputs the change touches counts as expected, because the conductor's `--write` runs after the merge refresh them; a worker never runs `--write`. The grammar-rows job's frame lines, the judged pages' `--prose` summaries among them, count as expected whatever changed, so a real finding comes back alone. The conductor runs the one full `verify` after the merge ([step 11](#running-with-subagents)).

   Each conductor runs one heavy run (a full `verify`, `npm run build`, or a full `npm test`) at a time, and a second one in its checkout waits for it. A scoped check in that checkout or one of its unit worktrees takes the same lock shared: scoped checks run side by side, a heavy run waits for the ones in progress, and a scoped check started during a heavy run waits for it. A heavy run also takes one of the `HEAVY_SLOTS` slots shared by every checkout of the clone, so a full verify in a [run worktree](runs.md#running-in-a-worktree) can wait for a slot that another run's heavy build holds ([the unit cap](planning.md#the-unit-cap), [overload](queues.md#overload)). A heavy run refuses to start inside a unit worktree, so only the conductor runs one, in its own checkout.

   A worker runs each long check (`verify`, `grammar-check`, `round-trip`, `npm test`) in its own Bash call. Its prompt cache lasts five minutes, and a call that runs past that makes the next call write the whole context again; `guard-long-output.mjs` blocks a chain in any subagent but the `conductor`. A worker whose plan has a harness diff runs `npm run engine-diff -- --save --reuse` before its first engine item: it keeps a record reusable on the fork commit (one that ran clean there or on the same engine-inputs key, read from the parent checkout or the clone's shared store) instead of running the engines, and inside a unit worktree with no record of its own it first waits for the parent's lock. When its checks name `npm run sweep -- --diff`, it runs `npm run sweep -- --save` in the same call, before its first edit: the sweep record carries no commit and is often from an older tree, so a `--diff` with no save shows moves it did not make. It runs `--save` only before a second engine item in the same unit. For the check, it runs `npm run verify -- --changed` and then `npm run engine-diff -- --diff`, each in the foreground in its own Bash call; inside a unit worktree, `--diff` refuses a record not saved on the fork commit. A worker has no safe way to wait on a background run: it cannot end its turn for the completion notice, and a wait loop on `pgrep -f` matches its own command line and runs to its timeout, so `guard-wait-loop.mjs` denies one.

   Nobody pastes raw build output into their context. When verify reports a new error, read only that line of `tmp/logs/verify-last.log`. A failed verify ends with a `rerun: npm test -- …` line naming every test file behind its new test errors; fix them all and check with that rerun before the next verify. `npm run verify -- --last` prints every new error of the last run again without building; never start another verify to see them. A job under *baseline only* failed before the phase began and has no new error; it is not the unit's to check. A raw `npm run build` or `npm test` ends with a failure footer that names each issue's `file:line` and fix; read that, not the full log, and never rerun a failed check before editing.

### Steps 6 to 8: the agent, the model, fresh workers
<a id="agent-and-model"></a>
<!-- when: task=conduct-in-session -->

6. **Use `worker` unless a specific agent fits.** Launch each worker with `subagent_type: "worker"` (`.claude/agents/worker.md`). It has only Bash, Read, Edit, and Write and a short standing brief, while the general-purpose agent carries every tool the session has, including web and MCP tools a unit never uses, and pays for them on every turn. Use a more specific agent when one exists for the unit's task, such as `checkpoint-writer` for Practice checkpoints, `style-editor` for style reviews, and `researcher` for a read-only research unit whose result is a written report. Add a new agent under `.claude/agents/` only when several units share a standing brief the generic one lacks.
7. **Smaller model for mechanical steps.** Rename scripts, hash-row backfills, redirect checks, and link retargets may run on a smaller model at low effort. Grammar judgment, teaching prose, Practice, placement, and audits stay on the strongest model. The plan names each unit's Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and `effort` (`low` to `max`), so the setting is not a judgment call at launch, and the conductor passes both on every launch. `worker` sets neither: an omitted `model` uses the configured default subagent model, which may not be the conductor's, and an omitted `effort` uses the default. Never write "main model", and never leave either out.
8. **Prefer fresh workers over forks.** Fork only early, while the conductor's context is still small and the fork needs most of it.

### Step 9: a phase's units at once
<a id="units-at-once"></a>
<!-- when: task=brief-units, run-wave -->

9. **Run a phase's units at once.** A phase holds up to the [unit cap](planning.md#the-unit-cap)'s units (`npm run -s unit-cap` prints it) that all start at once, each in its own worktree (`npm run unit-worktree -- add <ID>`; its `--help` gives the folder and branch, and `path <ID>` prints the path before or after `add`), plus at most one tail: a review (the style tail, an audit) that reads the merged units and runs after the merge in the conductor's checkout. A phase's units share no file and need none of each other's output. Registry files count as shared: the sidebar, redirects, the allowlist, level reviews, cheat sheets, the lexicon `core` column, the round-trip ratchet, and `AGENTS.md`. A unit that needs another's output goes in a later phase, and the conductor never reorders a phase's units or splits a phase itself. When `brief --phase` refuses a phase as over this machine's cap, stop and tell the user (a run's conductor reports `BLOCKED` and names it).

   A worker's `cd` does not carry over between its Bash calls, so the brief of a unit in a worktree gives the worktree's absolute path `<wt>` (from `unit-worktree path`, [step 2](#running-with-subagents)) and requires `cd <wt> && ` at the start of every Bash command and `<wt>/` on every Read, Edit and Write path. The conductor never `cd`s into a worktree, because a bare `cd` moves its whole session there; it uses `git -C <wt>` or a subshell (`( cd <wt> && … )`), and a hook refuses a bare `cd` into a worktree.

### Step 10: script bulk mechanical work
<a id="script-bulk-work"></a>
<!-- when: task=conduct-in-session -->

10. **Script bulk mechanical work.** Renames and the same edit across many files go in one script that a single worker writes, runs, and checks with one `verify`, not in one worker per row. A script that edits files goes in a file under `tmp/scratch/` (the Write tool, or a quoted `<<'EOF'` heredoc) and runs from there, so a fix-up is a small Edit, not the whole script again; `node -e` and `python -c` break on shell quoting. No hook enforces this, since a block would fire only after the script is written. Choose between the Edit tool and a script by the shape of the change, not by the task:
    - **Edit tool** when the text being replaced is short: a line, a sentence, a table row. The tool needs the exact old text, so it suits text that is cheap to quote. A script whose replacements quote the old text word for word is Edit calls in disguise, with escaping on top (backticks, `${`, `\b` in a template literal), so make those Edit calls instead, several in one response when they belong together.
    - **Script file** when whole sections are cut or replaced, or the same change repeats in many places. The script finds a section by its headings (from this heading up to that one), so it never has to reproduce the old text. Consolidating a plan is this kind of change. Have the script assert that each anchor matches exactly once, so that a miss stops it before it writes.

### Steps 11 and 12: a lean conductor, short reports
<a id="lean-conductor-and-reports"></a>
<!-- when: task=run-wave, merge-wave -->

11. **Keep the conductor lean.**
    - Read each report and `git diff --stat`, not whole diffs. Open a hunk only when a report flags it, a check fails, or the stat shows a file outside the item's list.
    - Trim command output (`2>&1 | tail -30`).
    - Run the full `verify` once per phase, after the merge ([commits](#commits)), with no `npm test` before it: its `test` job runs the same suite. Each unit is committed on its own scoped check ([step 5](#running-with-subagents)). Never repeat a green run: rerun only after the conductor's own edits (such as `AGENTS.md` Owns lines) or a fix.
12. **Ask for short, fixed-field reports** that hold only what the conductor acts on: what moved (with ids), files touched as a count, registry edits, `AGENTS.md` Owns lines to change, the `verify` line, skips with reasons, lexicon choices, anything the conductor must run or fix, **left:** the steps not done when the worker stopped at its turn cap, **read:** beside it (the file ranges it read and the facts it found there, one line each, at most about 10, which a continuation's brief copies), and **inefficient:** anything about the run that looked wasteful ([AGENTS.md](../../../AGENTS.md), end of run). *Done* is one line. The report never narrates edits page by page, restates the brief, or lists file names: the diff and `git status` hold those. Keep it to about 150 words, plus any forms, ids or worklist a later unit is briefed from. Every later conductor turn pays for the report again. When a stopped worker's **left:** holds several subjects that read different code and do not depend on each other, the conductor briefs one continuation per subject under the sub-ids `<ID>-B`, `<ID>-C` … (`brief --as`, [step 2](#running-with-subagents)) and launches them all in one message, within the unit cap less the units still running. Each continuation writes its own worklist file, named in its notes, and the next units read them all; no step joins them into one file. This is the one way a conductor splits a unit.

### Step 13: fresh contexts and style reviews
<a id="fresh-contexts"></a>
<!-- when: task=conduct-in-session -->

13. **Pay for a fresh context where it buys something**: a new set of pages, an independent audit, or a rule about what a writer may have read. Scope an audit to what the plan changed, plus close neighbors.
    - **Batch style reviews.** A grammar edit made mid-run, such as the sentence that settles an open decision, never gets a style review of its own. It joins the plan's [style tail](planning.md#the-plan-section), which reviews every changed section in one pass. When the plan has no style tail left and the phase's grammar edits come to more than a few sentences or add a section, the conductor adds a style tail to that phase.
    - **Small edits get a self-check.** When the phase's grammar edits total a few sentences and add no section, the one who wrote them checks them against the [checklist](../doc-style.md#checklist) in `doc-style.md` and no `style-editor` runs. A brief that writes grammar prose names that checklist, so the prose is right when it lands.

### Step 14: failures go back to the owner
<a id="failures-to-owner"></a>
<!-- when: task=run-wave, merge-wave -->

14. **Send failures back to the owner.** When a check fails, send it to the worker that made the change, if it is still under the turn and token limits in [step 1](#short-lived-workers). Otherwise start a fresh worker with the item, the failing `verify` lines, and the diff stat. A failure in the phase's full `verify` goes to the unit whose **May edit** list holds the file the error names. A failing test that names no file is narrowed by verifying the merge with half the units.

### Step 15: one writer for `AGENTS.md` and `.claude/`
<a id="one-writer"></a>
<!-- when: task=conduct-in-session -->

15. **Keep one writer for `AGENTS.md` and `.claude/`.** Workers never edit `AGENTS.md` or files under `.claude/`. They report each change those files need, such as an Owns line, as exact old and new text, and the conductor applies them at the end of the phase.

### Step 16: probe in batches
<a id="probe-in-batches"></a>
<!-- when: task=brief-units -->

16. **Probe in batches.** Research that tests many sentences (a triage of solver or parser gaps, a survey of what a construction reads as) costs turns, not reads, and every turn re-sends the context; a worker that probes one sentence at a time spends several calls per probe.
    - **The conductor probes what the workers share.** Before it splits the work, it runs every item through one `node scripts/reading.mjs probe` file, and pastes the compact result (each item's `left` reason or verdict) into the briefs. Items that two areas both touch go to one of them.
    - **The same for the engine code a unit must agree with.** When a code unit's rows or code must agree with engine code (spelling, parsing, a reader field, a solver or realizer site), whether or not the unit may edit it, the conductor runs one probe over 5 to 10 of the unit's samples before briefing it (for the realizer, `npm run realize -- spell` or `view`), and pastes the output into the brief. A failing probe on a layer the unit may not edit, or that is not built yet, makes the blocker its own unit, run first, instead of a discovery halfway through a worker's run. Before a brief names a fix's files from a research map, the conductor runs `npm run realize -- view` on one of its texts and checks that the `at` site it prints is in the unit's **May edit** list.
    - **The brief says to batch.** The worker writes all its probes into one `probe` file (cases separated by `---`), runs it once, and re-probes only what surprised it. It never adds `--program` to a batch: the program is for debugging one case or confirming a new row's terms, with `--case N` and `--terms a,b`. The brief asks `find.mjs` for `--all` only when the unit needs every example.
    - **Split by the pages read**, as [step 1](#short-lived-workers) says: each research worker gets the grammar pages of one area, and the brief carries the shared context (the note it extends, the decisions already settled) as a digest, not as files to read in full.

## Commits
<!-- when: task=merge-wave, commit -->

A plan carried out with workers is exempt from the usual rule that agents never commit. The conductor commits regularly, unless the plan forbids it:

- commit once per unit, after its check is green (for a unit in a worktree, its scoped check)
- start the message with the plan's name and the unit ID, then the co-author line
- stage only that unit's files, and never amend or force-push, except the `--force-with-lease` push that follows a [rebase onto `main`](#rebasing-onto-main)
- let only the conductor commit, never a worker
- give the expected commit count in the plan
- end each phase with a commit of the consolidated plan ([phases](#phases))

A unit whose items were all skipped makes no commit.

For a phase's units ([step 9](#running-with-subagents)), the conductor commits each unit in its own worktree as its worker reports. It stages only the files on the unit's **May edit** list and those its report names under *Edited beyond the brief*, after checking each one's diff against the rule for it ([step 2](#running-with-subagents)), and sends back one that settles something new or is on the unit's **Reserved** list (`git -C <wt> add …`, then `git -C <wt> commit`), and never commits generated output from a worktree: that stays uncommitted and goes with the worktree. Then `npm run unit-worktree -- merge <ID>… --generate <plan> --trailer "<trailer>"` cherry-picks the units' branches onto the phase branch; since the units share no file, the order of merges does not matter. After the last merge, in this order:

1. the generators, which `--generate` runs in order and commits, each one that writes anything alone as `<plan>: npm run <tool>` ([fence automated rewrites](#fence-automated-rewrites)): `generate:word` when a merged commit touched `src/parse/word.peggy`, then `grammar-sets -- --write`, `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write`, `cheat-sheet-blocks -- --write`, `realizer-tables -- --write`, and `english-helper-wordnet` when a merged commit touched a lexicon CSV it reads (`POST_MERGE_GENERATORS` in `scripts/unit-worktree.ts`). A generator that fails stops the run with its writes uncommitted: fix it, then run the rest by hand, each committed alone
2. the registry edits
3. `npm run round-trip -- --lower`. When the only question is whether anything rose, run `npm run round-trip -- --check` first: it makes the same comparison and writes no ratchet, only its log, `tmp/logs/round-trip-check.log`, with the failed trips behind each key that rose or is new. A unit that touches `src/realize/` or adds doc examples runs `--check` once before its report, since a worker in a worktree never writes the ratchet. When `--lower` names a key that rose, sort the rise now, while it is this phase's alone, from that log or `npm run round-trip -- --texts KEY`. A failing text on a page this phase changed and new in its diff is coverage: record it with `npm run round-trip -- --lower --accept KEY … --reason "coverage: PAGE"`, which refuses a key that is new or at 0. A text that was there before and now fails is a regression: send it back to its unit ([step 14](#running-with-subagents)), or record it on the plan's Status line as a stop-and-alert finding when no unit owns it. `npm run round-trip` names its saved log on its last line: grep that log, and never rerun round-trip with no edit to see another part of its output.
4. the tail, if the phase has one
5. outside a run, the [rebase onto `main`](#rebasing-onto-main); in a run the runner rebases between phases instead
6. the one full `verify` of the phase. Its `test` job runs the whole suite, which no unit's scoped check does: those skip the tests that reach a changed file only through another file, and anything after the merge's generator writes. So no separate `npm test` runs before it. When it fails, fix every error it prints, check them with its `rerun: npm test -- …` line, and run the full `verify` once more.

Then `npm run unit-worktree -- remove <ID>…` deletes the worktrees and their branches.

### The harness diff
<a id="harness-diff"></a>
<!-- when: task=run-wave, merge-wave -->

When the plan has a per-phase harness diff (`npm run engine-diff -- --diff --save`, or `npm run sweep -- --diff`), the conductor starts it in the background right before the full verify of [commits](#commits), step 6, and reads it after that verify; `--diff --save` writes the record only after a 0 diff, so on any difference the record stays at the phase's start. At the phase's start, after the commit that opens the phase and before `unit-worktree add`, it runs the start-of-phase save, `npm run engine-diff -- --save --reuse`, which keeps a record that ran clean on `HEAD` or on the same engine-inputs key, or takes one from the clone's shared store, and otherwise saves. It runs that save on a clean tree: it starts it after the start baseline has ended, and first runs `git status --short` and restores a generated file the baseline's build rewrote (`git checkout -- <file>`). A save on a tree with a tracked change records `clean: false`, so no unit can reuse it, and the first unit's `--save --reuse` then runs the engines under the conductor's lock while the other units wait. When a unit of the phase runs `engine-diff`, it runs the save in the foreground (Bash timeout 600000 ms) before `add`; otherwise it starts the save in the background and creates the worktrees and launches the units without waiting on it. A unit with no record of its own reads the parent checkout's, after waiting for a running save there (its `--save --reuse` first waits for the parent's lock), and its `--diff` refuses one that did not run on the commit the worktrees fork from. A continuation's notes say not to run `engine-diff -- --save --reuse`: once the conductor commits the first worker's edits in the worktree, `HEAD` is no longer the fork commit, so that command saves a new record and `--diff` refuses it. The conductor never waits on a background run with a loop: to block until a background harness diff ends, it runs `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) in the foreground.

### Rebasing onto main
<a id="rebasing-onto-main"></a>
<!-- when: task=rebase -->

Other work that lands on `main` meets a plan's work before the plan merges, not after it. Who rebases depends on what sits above the phase:

- **In a run**, the runner rebases ([rebase between phases](runs.md#rebase-between-phases); [running in a worktree](runs.md#running-in-a-worktree), step 5), and the conductor never rebases. Each phase's start baseline then already holds `main` as it stood, so the phase's full `verify` shows only the phase's own errors.
- **Outside a run**, the session conducting the phase rebases right before the full `verify` (or the check the plan names for a phase with no unit worktrees): `git fetch origin main` and, when `origin/main` has commits the branch lacks, `git rebase origin/main`. Gate it on a real count, as in `[ -n "$(git rev-list -1 HEAD..origin/main)" ] && git rebase origin/main`: chaining `… | wc -l && git rebase` always rebases, and a plain rebase flattens the branch's merge commits even when `main` is already an ancestor.

Whoever rebases settles each conflict the same way:

- **A file a tool writes** (`scripts/lib/test-doc-reads.json`, a file under `src/generated/`, a `*.generated.ts` realizer table, the round-trip ratchet), or a conflict inside a grammar page's generated block (`read-by`, `grammar-rows`, a cheat sheet's `<!-- generated: … -->` block): take `main`'s side and go on. During a rebase, git's *ours* is the branch being rebased onto, so `git checkout --ours FILE` takes `main`'s side of a whole file; inside a page's block, keep `main`'s lines of that hunk and settle the page's other hunks as hand-written. After the rebase, rerun each tool that writes such a file or block (`cheat-sheet-blocks --write`, `page-readers --write`, `grammar-rows --render --write`, `realizer-tables --write`, `test-doc-reads --write FILE…`, the baseline's `--write-baseline`, `round-trip -- --lower` and `--variants --lower`, with `--accept` again for any rise the branch had accepted) and commit its output alone ([fence automated rewrites](#fence-automated-rewrites)).
- **A file written by hand:** keep both sides' changes. When both sides changed the same rule, reading or teaching, so that keeping both means choosing between them, run `git rebase --abort` and stop: for a conductor it is a [stop-and-alert](#stop-and-alert) finding, and a runner, or the queue's run merger, stops the run for the user.

After a conductor's rebase, the check runs as usual. Its baseline predates the rebase, so an error in a file the phase did not change (outside `git diff --name-only origin/main...HEAD`) came from `main`: name it in the phase's report and leave it. Rerun any other check the plan names that reads what `main` changed. When the branch was pushed before the rebase, its next push is `git push --force-with-lease`, to the phase's own branch only, never to `main` or a branch someone else pushes to.

### Fence automated rewrites
<a id="fence-automated-rewrites"></a>
<!-- when: task=commit -->

When a script or tool is about to make a large automated change (`retie-docs --write`, `rename-language --write`, `find.mjs … --write` with `--map`, `--replace`, `--order`, `--insert-before`, `--insert-after` or `--delete` (and `--from REV`), `convert-word --all`, `peel-band --write`, `cheat-sheet-blocks --write`, a codemod), commit the hand-made work first, then commit the tool's output on its own, then continue by hand. The tool's commit holds only what the tool wrote, so a reviewer can skim it as mechanical and anyone can revert or rerun it without losing hand edits. Name the command in that commit's message. Hand fixes the tool's review list asks for go in the next commit, not the tool's.

## Resuming
<!-- when: task=resume -->

A run resumes from the git log and the plan's Status line, either at the next phase or at the point where a stop left it. After each unit's commit, the conductor records the finished unit IDs on the plan's Status line, and after each phase, the finished phase. The next session reads the consolidated plan, the epic only through the sections its units cite, and a decision settled in a run under **Open decisions** in the story's body (`docs/backlog/stories/<id>.md`), with its **User decision** line; it saves a fresh `npm run verify -- --baseline` and starts the next unit with a fresh worker.

### Consolidate
<a id="consolidate"></a>
<!-- when: task=end-phase -->

At the end of each [phase](#phases), and when the user says to stop partway, the conductor rewrites the plan before the session ends, so the next session reads only what it still needs. Consolidation applies to the plan only: the epic changes only by a user decision and by its Status line.

- delete finished units and items, and their findings; the git log holds them
- drop digest lines and check notes that only finished work needed
- move each settled decision to its grammar page or meta note, or to the plan's Status line with its date
- write into the remaining items what they build on from finished work: new ids and page names, audit findings still to act on, changed digest lines; this is input for later items, not a history
- keep the remaining phases, open decisions, and the point reached on the Status line
- when what is left leaves a phase holding a single worker unit, fold that unit into a neighboring phase ([phases](planning.md#phases)), and say so on the Status line

A plan has no Background section: its problem and goals are the epic's, and the plan does not copy them.

Commit the consolidated plan as the phase's last commit when the run commits ([commits](#commits)); otherwise leave it in the tree.

#### A plan that lands
<a id="a-plan-that-lands"></a>
<!-- when: task=land-plan -->

**When a plan lands**, its last phase adds *plan `x.md` landed <date>* to the epic's Status line, deletes the plan, and removes the plan's run-state folder, `docs/plans/run-state/<plan>/`, if it has one: `git rm` both in the phase's last commit, even where the plan's *Commits* section names *the consolidated plan*. The last phase does not consolidate the plan to a stub, and a run's conductor puts what the plan's Status line would have held in its phase report. The git log keeps them. The plan's *Decided by agent* entries the user has not reviewed move first to the epic's Status line, beside the *landed* clause, as they stand, under *Decided by agent* with the plan's filename, so the user still finds them. When nothing of the epic is left unplanned, it deletes the epic too; the grammar and meta docs then own the result. In a queue run the runner deletes the epic, not the conductor: it does so on the run branch of the epic's last story, in the commit of that story's done step, which reaches `main` with the merge ([finished epics](backlog.md#finished-epics)). Unreviewed entries on a deleted epic's Status line move to the [agent decisions](backlog.md#agent-decisions) log in the same commit, and never keep the epic. In a queue run the runner also removes a plan that its last phase left behind ([the loop](queues.md#the-loop)), so the conductor's rule is unchanged; for a lone story there is no epic Status line, so the unreviewed entries go in the phase report and, when the plan is removed, to the agent decisions log.

When the run stops for good with work left that nobody will plan (a later version, a deferred item), delete the plan and cut the epic down to an idea per [ideas.md](ideas.md): keep Problem, Sketch, and Open questions for what is left, set Status to `IDEA` with one clause naming what shipped and the doc that owns it, and `git mv` it to `docs/backlog/ideas/`. Remove the run-state folder as above; a cut-down idea that still needs one of its files names that file and keeps it, and the rest go.
