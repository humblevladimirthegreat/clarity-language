# Conducting (editors)

How the conductor (the session the user talks to, or a `conductor` agent in a [run](runs.md)) carries out a plan in **`docs/plans/`**: stopping on a finding, running workers, commits, phases, resuming, and consolidating. Writing an epic or a plan (what each holds, when it is ready, phases and units) is [planning.md](planning.md). Grammar pages must **not** link here or mention `docs/backlog/` or `docs/plans/`. A loose spec that nobody has made an epic of yet is an **idea**, written per [ideas.md](ideas.md) without reading this page.

## Folders and links
<a id="folder-and-links"></a>

| Folder | Holds | Status keyword |
|--------|-------|----------------|
| `docs/backlog/ideas/` | loose specs ([ideas.md](ideas.md)) | `IDEA` |
| `docs/backlog/epics/refining/` | epics with a decision open that the user settles | `REFINING` |
| `docs/backlog/epics/ready/` | epics with no such decision open (the [Definition of Ready](planning.md#definition-of-ready)) | `READY` |
| `docs/backlog/rejected/` | ideas and epics turned down | `REJECTED` |
| `docs/backlog/stories/<id>.md` | stories not done, each a part of an epic or a lone story ([backlog.md](backlog.md)) | none |
| `docs/backlog/stories/<id>.state.json` | a story's execution state | none |
| `docs/backlog/done/<id>.md`, `<id>.state.json` | done stories and their state ([Definition of Done](backlog.md#definition-of-done)) | none |
| `docs/plans/ready/` | plans that pass the [Definition of Ready](planning.md#definition-of-ready), no phase started | `READY` |
| `docs/plans/active/` | plans with a phase under way or stopped partway | `IN PROGRESS` |
| `docs/plans/run-state/<plan>/` | a plan's run state, kept between sessions ([runs.md](runs.md)) | none |

A file's Status keyword matches its folder. Move a file between folders with `git mv`, never by copying. When the first phase starts, the conductor moves the plan from `docs/plans/ready/` to `docs/plans/active/` and sets `IN PROGRESS`. An epic moves from `refining/` to `epics/ready/` when the user settles its last open decision, and back to `refining/` when a run finds a new one ([stop and alert](#stop-and-alert)).

**Do not link to epics or plans.** Files move between these folders; a markdown link to one will break. If another editor note must name one, use a backtick filename (`diphone-tts.md`) — never a markdown link whose target is a file under `docs/backlog/` or `docs/plans/`. The same rule applies in grammar, meta, examples, `AGENTS.md`, `TODO.md`, and **other epics and plans**. A plan cites its epic's design as a backtick file and anchor, `` `name.md#id` ``, which names the file and not its folder ([planning.md](planning.md)).

Epics and plans may link **out** to `docs/grammar/`, `docs/meta/`, `data/`, and code. They are not where a built design lives: what a plan lands is absorbed into grammar or meta, and the epic is deleted once every part of it has landed ([consolidate](#consolidate)), or rejected.

## Open decisions
<a id="open-decisions"></a>

- A worker settles no decision its brief does not hand it. It writes the decision up, skips the item, and carries on with the rest. The conductor sorts it into a [decision class](#decision-classes), which says who settles it.
- Each write-up states the problem, lists the options, and ends with a **Recommendation:** the option the agent would pick and why, in a sentence or two, weighed by its effect on the learner. The recommendation saves whoever decides a round of analysis. When the agent has no basis to choose, it says so and names what would settle it. A write-up whose *If accepted* text adds a link on a stage page checks that link first with `npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID]`.
- Each recommendation states its confidence, as **(high)**, **(medium)** or **(low)** right after **Recommendation:**.
  - **High:** the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.
  - **Medium:** a judgment call with a clear reason, where another option is still defensible.
  - **Low:** a slight lean only, because the options are close or the agent lacks something that would settle it. Name what that is.
- A settled reading goes on its grammar page. A rejection with a reason beyond *no reading yet* also gets an entry in [design-decisions.md](../design-decisions.md).
- **Applying recommendations.** When the user says to apply or accept the recommendations (*apply the recs*, *do what you recommend*), the instruction covers the recommendation of **every** open decision in the epic and its plan, blocking ones included, even when the conversation just discussed only one. It is narrower only when the user names the decisions to apply or to leave out. The agent applies them all in one pass, with one full `verify`, and records each on the epic's Status line as the user's decision. When that settles the epic's last open decision, it moves the epic to `docs/backlog/epics/ready/`.

### Decision classes
<a id="decision-classes"></a>

| Class | Who settles it | Record |
|-------|----------------|--------|
| **Autonomous** | the conductor | the item's commit, and the grammar page or `design-decisions.md` entry |
| **Review later** | the conductor; the user looks it over afterwards | its own commit and a *Decided by agent* entry ([settling a decision](#settling-a-decision)) |
| **Blocking** | the user only | the write-up under Open decisions in the epic, which moves to `docs/backlog/epics/refining/`; in a run, under **Open decisions** in the phase report, which the runner copies into the story's body on `main` |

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

The conductor settles autonomous and review-later decisions itself, so that one context keeps a phase's decisions consistent with each other.

- **High or medium confidence.** It takes the recommendation, unless something it knows from other units argues against it.
- **Low confidence.** It first starts a research unit: a `worker` whose brief names the question, the options, and what would raise the confidence. Research uses the grammar pages, `design-decisions.md`, and batched probes with `parse.mjs`, `find.mjs` and `reading.mjs`, never the web. The report gives the evidence and the new confidence.
- **Still low after research.** It decides anyway and flags the decision. A flagged autonomous decision becomes review later.

Each decision lands the way a user's decision would: the settled reading on its grammar page, and a `design-decisions.md` entry for a rejection with a reason. An autonomous decision lands in the commit of the item it unblocks. A review-later decision also gets:

- **its own commit**, named *`name.md`: decide <topic> (agent, <confidence>)*, with the plan's filename, so the user can revert it alone
- **an entry under *Decided by agent:*** on the plan's Status line: the date, the decision in a clause, its confidence, whether it is flagged, and the commit hash. Consolidation keeps these entries until the user has reviewed them, and when the plan lands, the entries still unreviewed move to the epic's Status line ([when a plan lands](#consolidate)).

The items a decision unblocks then go to a fresh worker as usual. At the end of the phase the conductor tells the user the new *Decided by agent* entries, flagged ones first, and any blocking decisions. A blocking decision that later items or phases build on is a [stop-and-alert](#stop-and-alert) finding.

### Audited epics
<a id="audited-runs"></a>
<a id="audited-proposals"></a>

An epic whose header has the line **Decisions:** *audited* is an audited epic, and each plan built from it copies the line. The user audits the whole grammar after the work the epic belongs to, so the conductor settles nearly every decision about the language and logs it for that audit. A plan without the line follows the classes above unchanged.

The user keeps what the audit cannot see or cannot undo. These stay **blocking**:

- **Weaker checks**, as above. Changing or deleting a row's witness so that it passes is one of them. The audit relies on the checks.
- **Scope**, as above. The audit reviews what exists and does not notice what was dropped.
- **Spending**, **Public surface** and **Process**, as above.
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

A decision that was already autonomous gets no line. The file merges by union (`.gitattributes`), so parallel units each append and the merge keeps every line; nobody reorders or rewrites a line. `npm run grammar-rows -- --rulings` checks the file and counts the unreviewed lines by rule and mark, and the build runs it. The full list goes to a log in the audit's reading order: load-bearing first, then flagged, then the rest by rule.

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

A blocking decision found while a plan is carried out is such a finding. Outside a run, the conductor tells the user as in step 4 and waits. In a run, step 4 is the phase report: the conductor writes the decision up under the report's **Open decisions** (each decision numbered, its options lettered, and a **Recommendation** line) and returns `BLOCKED`. It leaves the epic in `ready/` and edits neither the epic nor the story. The runner records the decision in the story's body on `main`, where the user settles it, and the run resumes with `--resume` ([a parked story](queues.md#a-blocked-epic)).

## Phases

A **phase** is the part of a plan that one conductor session carries out: its units, run at once, then an optional **tail**. Workers keep each unit's context small, but the conductor's own context still grows with every brief, report, diff stat, check, and exchange with the user, and every later turn pays for all of it again ([where the tokens go](planning.md#where-the-tokens-go)). Phases reset it: each phase starts in a fresh session that reads only the consolidated plan. Where a plan cuts between phases is [phases](planning.md#phases) in the planning page.

At the end of each phase the conductor:

1. Merges the phase's units, runs the steps after the merge, outside a run [rebases onto `main`](#rebasing-onto-main), and ends with the full `verify` ([commits](#commits)). A phase the conductor carries out with no unit worktrees rebases before its full `verify` the same way.
2. [Consolidates the plan](#consolidate), records the finished phase on the plan's Status line, and commits the plan. In the same commit it appends to `docs/backlog/follow-ups.md` each small fix the phase noticed outside the plan and left alone, its own and those under *Follow-ups* in the workers' reports: one item each, as [follow-ups](backlog.md#follow-ups) says. A fix the plan itself still needs is not a follow-up, and neither is a design question or a waste of tokens or time.
3. Stops. It tells the user what the phase settled, which open decisions wait on them, and the prompt that starts the next phase in a fresh session, such as *Carry out phase 2 of `name.md`*. It does not start the next phase in the same session, even when its context seems to have room.

When a phase runs over its budget and there is more than one unit left to do, the conductor ends it early at the next unit boundary, the same way, and the plan's Status line says where the phase stopped. The next session starts the rest as in [resuming](#resuming). In a run, the [phase report](runs.md#phase-report)'s outcome is then `PARTIAL`, and a [stop-and-alert](#stop-and-alert) finding makes it `BLOCKED`, with the finding under the report's **Open decisions**.

When the user asks for a whole plan in one session, a runner starts each phase in a separate conductor instead (a `claude -p` process during the pilot), per [runs.md](runs.md). Nothing on this page changes for a one-phase session.

## Running with workers
<a id="running-with-subagents"></a>

The agent files under `.claude/agents/` (`worker`, `checkpoint-writer`, `style-editor`, and `conductor` for [runs](runs.md)) restate parts of this page so that workers never read it: the [stop-and-alert](#stop-and-alert) findings, the stop line, reading slices, script files for scripted edits, quiet verification with the scoped `verify --changed`, the worktree rules for a unit ([step 9](#running-with-subagents)), and the report fields. When you change one of those rules here, make the same change in every agent file that restates it. They also start without `AGENTS.md` and restate the parts of it they use ([custom agents](../agents-md.md#custom-agents)).

1. **Short-lived workers.** Give each worker one item, or two only when they read the same pages. Size a unit by the pages it reads, not by its item count: a unit that walks more than about six pages, or a whole sidebar group, splits (for example by band). Small units mean more of them, which is fine: each costs the conductor only a few turns, and more units make more, shorter phases ([phases](planning.md#phases)). Start a fresh one when the next item reads different pages, or once a context passes about 100k tokens. A unit with more than two items over more than one file outside the editor notes (`docs/meta/`, `docs/backlog/`, `docs/plans/`) splits: items that edit different files launch as parallel units of one phase, when their lists share no file. Items that all write one file stay one unit, except a read-only survey or census whose items read different code and do not depend on each other: it splits into one unit per subject, each with its own worklist file ([the plan section](planning.md#the-plan-section)). A unit of items that write one file carries in its brief probe output for every engine site its rows must match ([step 16](#running-with-subagents)). A brief states the cap as a call count and a context size: *At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.* A brief that says only *the turn cap* gives the worker nothing to count, and workers then run to 70 or 90 calls. A `PostToolUse` hook (`scripts/hooks/count-calls.mjs`) counts each `worker` and `checkpoint-writer` call, reminds the worker at 40 and every 10 after, and reads the worker's context from its transcript. Under 100k, the reminder says to go on with the items whose files the worker has read; at 100k or more, to stop at the next item boundary. With no transcript, or no usage in it, the reminder says to stop at the next item boundary. The conductor briefs a fresh worker from the stopped worker's **left:** and **read:** ([step 12](#running-with-subagents)), so the continuation starts from the facts already found instead of reading the same files again. A code item whose first item boundary would come past 40 calls (a classification across a whole module, a new tree node) splits: the conductor probes the shapes first (`reading.mjs probe`, `parse.mjs`), or a probe unit maps them in an earlier phase, and the apply unit gets that output in its brief. Split by shared context, not by file: two items that read the same pages may share a worker; an item that needs new pages gets a new one. A unit that changes code whose design is not settled in the plan (a new tree node, a new data shape) and also writes the prose that teaches the result splits in two: the code unit first, then a prose unit briefed from what the code produced (its forms, glosses and ids, checked with `parse.mjs`). The prose needs the result, not the code's internals, and a code design that is redone midway leaves a context every prose turn would pay for again.
2. **The item goes in a brief file.** The conductor writes each worker's brief to its own file in the session's scratchpad directory (`tmp/scratch/briefs/` when the session has none), and the prompt only names it: *Read your brief at `<path>` and follow it.*, after the stub lines below when the unit has a stub. Every prompt the conductor sends stays in its context for the rest of the phase, while the worker reads the file once, at its cold start. Build the briefs with `npm run -s brief -- PLAN --phase ID --write DIR [--notes DIR]`. It writes `DIR/brief-<ID>.md` for each unit of the phase and its tail, and prints one line per brief: the path, its size in lines, and its warnings. `npm run -s brief -- PLAN UNIT… --write DIR` does the same for named units, such as a continuation. `npm run -s brief -- PLAN S3 --as S3-B --write DIR --notes DIR` briefs plan unit S3 under the sub-id S3-B, whose brief, notes (`S3-B.md`) and worktree (`npm run unit-worktree -- add S3-B`) are its own; the command refuses a sub-id that is a plan unit, and `--as` with `--phase` or with more than one unit. The command takes every part below from the plan, the **Reserved** list and the turn cap included, in the shape [the plan section](planning.md#the-plan-section) fixes, adds each section of the epic that a unit cites as `` `name.md#id` ``, and gets the units' worktree paths with one `npm run -s unit-worktree -- path <ID>…` call. The conductor writes only the notes: `<ID>.md` in the `--notes` folder, with the probe output and earlier units' results, which the brief carries under `## Conductor notes`. Without `--write` the command prints one brief to stdout, for a person; a conductor never prints a finished brief into its context. The warnings go on the summary line only, never into the brief: `split` (more than two items and more than one file outside the editor notes on **May edit**, or two reproduction lines and more than five such files, [step 1](#running-with-subagents)), `survey` (two or more items, each naming `src/` or `scripts/` files that no other item names, none of them on **May edit**: a read-only survey whose subjects read different code, [the plan section](planning.md#the-plan-section)), `realize` (a reader or solver path on **May edit** with no `src/realize/` path, [the plan section](planning.md#the-plan-section)), `shared` (a file on the lists of two units of the phase, so the phase must cut), `cite` (a cite that names no epic file or no section of it), and `shape` (no **May edit** line, or an agent line without `model` or effort). The brief carries everything the worker needs to start:
   - the item's own text, copied from the plan, and the epic sections it cites
   - the check or open decision that settles it, if any
   - the files it may edit (or *none*), and how to check its work when that is not the scoped `verify` of [step 5](#running-with-subagents). For a code unit whose plan names the field or type its change reads ([the plan section](planning.md#the-plan-section)), the conductor repeats the plan's grep before writing the brief when earlier phases have edited those files, and adds the files that now carry the value. For any code unit, it also checks the plan's list against the code: `npm run -s deps -- --importers FILE` on each file the change edits, and `grep -rl` on each symbol it changes across `src/parse/grammar/`, `src/lint/` and the tests, adding what they show. A worker that stops on a file missing from its list costs a whole cold start. When the unit fills a stub (a file on its **May edit** list that exists with at most 20 lines, such as an empty file from a setup commit), the brief opens with one line per stub, *Read `<wt>/FILE` now, before anything else.*, and the Agent call's prompt opens with the same lines before *Read your brief at `<path>` and follow it.* The stub stays in the worktree, and a Read at the worker's second call needs no recall at its fortieth: Write refuses a file not opened with Read, and the refused content is paid for in full. When the unit moves data into `src/parse` or `src/interpret`, the brief says how the data reaches the browser entries (the tables, or a generated module), since nothing they reach may read a file ([browser entries](../code-layout.md#browser-entries)). Within a phase, a file another unit already lists moves the two units into different phases
   - a **Reserved** list: every file another unit of the phase may edit, and the registry files that are the conductor's (the plan names them; by default the lexicon CSVs, `interpreter.md`, `design-decisions.md`, `unassigned-reserved.md`, the drill allowlist, level reviews, the round-trip ratchet, `scripts/lib/test-doc-reads.json`). Outside it, a worker may edit a file its list misses when its change cannot work without it and the edit settles nothing new, and reports each one under *Edited beyond the brief* (`.claude/agents/worker.md`, *Scope*)
   - the turn cap as a call count and a context size ([step 1](#running-with-subagents))
   - for a unit that runs in a worktree, its worktree's absolute path as `npm run -s unit-worktree -- path <ID>` prints it from the conductor's checkout, never a path built by hand, and the path rules of [step 9](#running-with-subagents)
   - the procedure file and headings the unit's agent line names ([the plan section](planning.md#the-plan-section)), each section read when the item that needs it starts. For a plan written without them, take the file from `AGENTS.md`'s *Procedures* table, printed by `sed -n '/^### Procedures/,/^## /p' AGENTS.md`. A hook refuses a worker's Read of a Markdown page over 150 lines with no `limit`
   - the plan's rule digest (at most about 40 lines), with its report format
   - notes on what earlier units built, which also list the library helpers each used (a walker, a parse entry point, a constant), so the next worker calls them instead of searching `src/` for them; for a continuation, the **left:** and **read:** of the worker it continues
   - for a unit that writes about forms taught on other pages (a role letter, a marker, a code), the page and anchor where each is taught, one line each, so the worker does not search the grammar for them. Take them from the cite of the row that rules each form in `src/grammar/`, or from one `node scripts/find.mjs --batch` run with one query per form
   - links to the full rule sections it may open if the digest does not settle a question
   - for a `style-editor` unit, the pages or the `npm run changed-sections -- <rev>` list it reviews, and the labels earlier pages already gloss (the running list)
   - for a `checkpoint-writer` unit, its sittings in path order, the pack file that `node scripts/checkpoint-pack.mjs` writes (rebuilt right before the unit, since every unit claims roots and settings), and any construction left as an open decision

   With these, the brief is complete for every agent under `.claude/agents/` that a conductor launches; do not open an agent file to write its brief.

   It does not tell the worker to read the whole plan or the epic. Each plan holds one reusable digest, which the conductor copies into every brief. When the digest names the source-file size limit, it gives the numbers: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../code-layout.md)). When the digest says how to check forms, it names `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` (one batched call, a gloss or an error per input), and keeps `--llm-prompt` for working out what a sentence means: that prompt runs to pages per call ([reading Ageben](read-ageben.md#parsing)). A unit that writes examples on a stage page adds `--at <page>#<id>`, which also flags each construction taught after that point in the reading order. A digest for units that add or move links on stage pages names `npm run -s lint:forward-links`, run after the link edits and before the scoped verify (it takes under a second), and its one-link query, `--from PAGE[#ID] --to PAGE[#ID]`, for a link not yet written. The digest always carries this standing line, which says what the call hook's reminder says ([step 1](#running-with-subagents)), because nothing else makes a running worker stop:

   > At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.

   The conductor starts a fresh worker for what is left, briefed from its **left:** and **read:**.
3. **Read slices.** A worker lists headings first (`npm run page-lines -- --headings`, or `grep -n '^#'`), then reads only the line ranges it edits. It never opens a whole long page to move one H3.
4. **Move with tools, not by hand.** Moves, peels, and hash rows go through `npm run move-heading` and `npm run peel-headings`, which cut the clusters, rewrite every `page.md#id` link, and write the hash rows. Never retarget links by hand. A worker's hand work is what the tools leave: Practice, the allowlist, prose seams, and placement.
5. **Quiet verification.** At the start of each phase the conductor starts `npm run verify -- --baseline --reuse` with `run_in_background` and a Bash timeout of 3600000 ms. When the commits since the last full verify, and the tracked changes in the tree, touch only `docs/backlog/`, `docs/plans/` and `tmp/`, it copies that run's error keys and ends in seconds (`verify: BASELINE reused from <sha>`). Otherwise it names why and runs the full baseline, which can pass 10 minutes cold; in practice that is only a plan's first phase. Meanwhile the conductor reads the plan and writes the briefs, then runs `npm run unit-worktree -- add <ID>…` in the foreground with the default Bash timeout and launches the workers, without waiting for the baseline. `add` takes no lock and copies neither the baseline nor the `engine-diff` record, so it returns at once; a unit's `verify --changed` (or `--since`) reads the baseline from the parent checkout when the unit has none, after waiting for a running baseline, and warns when the baseline's commit is not the commit the worktree forked from. Read the baseline's `BASELINE` line before the merge, as the phase's full verify needs it. A full baseline prints a start line at once, and `tmp/logs/verify-last.log` gains a status line as each build job finishes. Workers check their work with `npm run verify -- --changed` (with `--allow-generate` where the brief says), plus `npm test -- FILE` for code they changed, instead of raw build and test runs, and never run the full `verify`. The scoped check runs the cheap whole-site lints (`tsc` only when something other than Markdown or plain text changed), `lint ageben` on the changed grammar pages, and the tests of the changed code (each changed file's sibling test and the test files that import it directly), one job at a time, so each stays under 1 GB, which the [unit cap](planning.md#the-unit-cap) counts on. Inside a unit worktree, a hub file with more than ten importing tests (such as `src/parse/index.ts`) keeps only its sibling, and the summary line names it; tests that reach a changed file only through another file wait for the conductor's `npm test` before the full verify ([commits](#commits)). Outside a unit worktree (none exists) it also runs the tests recorded as reading a changed doc, in four shards; inside one those tests wait for the phase's full verify, because a page edit selects about 40 test files. The record is `scripts/lib/test-doc-reads.json`: `npm run test-doc-reads -- --write` runs each test file alone and logs the docs it reads. A test with no current record runs for any doc change, and the check's summary line counts those; record a new or edited test with `npm run test-doc-reads -- --write FILE…` in the change that adds it. `npm run verify -- --since REV` scopes the same check to what the branch has committed since REV, plus anything uncommitted. The conductor uses it for its own small edits between phases and after a rebase (`--since origin/main`). When the change touches checkpoint material (a page with a Practice section, the drill allowlist, a `core` column), `lint ageben` runs over the whole corpus instead (about 30 s, under 1 GB), so a checkpoint unit sees its allowlist, core-vocabulary and drill-coverage rows resolved without a site build. A stale generated cheat-sheet block counts as expected when the change touches its source's data or a grammar page and leaves its sheet alone, a page's read-by block when the change touches `src/` and leaves the page alone, and a grammar-rows block when it touches `src/grammar/` or an inventory input and leaves the page alone, each with its job's frame lines (for grammar rows, the judged pages' `--prose` summaries), because the conductor's `--write` runs after the merge refresh them; a worker never runs `--write`. The conductor runs the one full `verify` after the merge ([step 11](#running-with-subagents)). Each conductor runs one heavy run (a full `verify`, `npm run build`, or a full `npm test`) at a time, and a second one in its checkout waits for it. A scoped check in that checkout or one of its unit worktrees takes the same lock shared: scoped checks run side by side, a heavy run waits for the ones in progress, and a scoped check started during a heavy run waits for it (about 2 minutes). The lock belongs to the conductor's checkout, so a full verify in a [run worktree](runs.md#running-in-a-worktree) never waits on another run's builds. A heavy run refuses to start inside a unit worktree, so only the conductor runs one, in its own checkout.

   The recall check is paused ([the plan section](planning.md#the-plan-section)): skip this paragraph and the next, and run no recall check even when a plan names one.

   For a phase that runs the recall check, the conductor finds the commit that last wrote the helper's baseline (`git log -1 --format=%H -- src/generated/english-helper-baseline.json`). When `git log --oneline <that>..HEAD -- src/english-helper/ 'docs/grammar/say-*.md' docs/grammar/english.md` lists any commit, `main` has moved the helper's inputs since, so it starts `npm run english-helper-recall -- --check` in the background right after the units launch, not beside the baseline, and keeps its log when it ends (`cp tmp/logs/english-helper-check.log tmp/logs/english-helper-check-base.log`). The check takes a lock of its own, so a heavy run never waits on it, and `unit-worktree merge` waits for it if it is still running. With no such commit, it skips the start run, since drift is unlikely and an end failure is the phase's.

   At the end of the phase, the conductor starts the recall check in the background right before the phase's first full `verify`, runs the verify, then runs `npm run english-helper-recall -- --wait` before reading the log; `--wait` returns once no check is running, and is rerun when its Bash call times out. After a fix, it reruns the recall check only when the fix touches the helper's inputs (the paths of the `git log` test above). A metric that already failed at the start is drift: note it on the plan's Status line and leave it to `main`. Only a new failure is the phase's.

   A worker runs each long check (`verify`, `grammar-check`, `round-trip`, `npm test`) in its own Bash call. Its prompt cache lasts five minutes, and a call that runs past that makes the next call write the whole context again; `guard-long-output.mjs` blocks a chain in any subagent but the `conductor`. A worker whose plan has a harness diff runs `npm run engine-diff -- --save --reuse` before its first engine item: it reuses the record the conductor saved on the fork commit, read from the parent checkout, so it returns at once. It runs `--save` only before a second engine item in the same unit. For the check, it runs `npm run verify -- --changed` and then `npm run engine-diff -- --diff`, each in the foreground in its own Bash call (the diff takes about a minute; inside a unit worktree, `engine-diff` defaults to `--jobs 2`). A worker has no safe way to wait on a background run: it cannot end its turn for the completion notice, and a wait loop on `pgrep -f` matches its own command line and runs to its timeout, so `guard-wait-loop.mjs` denies one. Inside a unit worktree, `--diff` reads the parent's record, after waiting for a running save there, and refuses one that did not run on the commit the worktree forked from, since workers never commit and such a record is a stale copy.

   Nobody pastes raw build output into their context. When verify reports a new error, read only that line of `tmp/logs/verify-last.log`. A failed verify shows about 20 lines of new errors, then a `rerun: npm test -- …` line naming every test file behind its new test errors; fix them all and check with that rerun before the next verify. `npm run verify -- --last` prints every new error of the last run again without building; never start another verify to see them. A job under *baseline only* failed before the phase began and has no new error; it is not the unit's to check. A raw `npm run build` or `npm test` ends with a failure footer (each issue with `file:line`, then the summaries that name the fix); read that, not the full log in `tmp/logs/build-last.log` / `tmp/logs/test-last.log`, and never rerun a failed check before editing.
6. **Use `worker` unless a specific agent fits.** Launch each worker with `subagent_type: "worker"` (`.claude/agents/worker.md`). It has only Bash, Read, Edit, and Write and a short standing brief, while the general-purpose agent carries every tool the session has, including web and MCP tools a unit never uses, and pays for them on every turn. Use a more specific agent when one exists for the unit's task, such as `checkpoint-writer` for Practice checkpoints, `style-editor` for style reviews, and `researcher` for a read-only research unit whose result is a written report. Add a new agent under `.claude/agents/` only when several units share a standing brief the generic one lacks.
7. **Smaller model for mechanical steps.** Rename scripts, hash-row backfills, redirect checks, and link retargets may run on a smaller model at low effort. Grammar judgment, teaching prose, Practice, placement, and audits stay on the strongest model. The plan names each unit's Agent tool `model` value (`fable`, `opus`, `sonnet`, `haiku`) and `effort` (`low` to `max`), so the setting is not a judgment call at launch, and the conductor passes both on every launch. `worker` sets neither: an omitted `model` uses the configured default subagent model, which may not be the conductor's, and an omitted `effort` uses the default. Never write "main model", and never leave either out.
8. **Prefer fresh workers over forks.** Fork only early, while the conductor's context is still small and the fork needs most of it.
9. **Run a phase's units at once.** A phase holds up to the [unit cap](planning.md#the-unit-cap)'s units (`npm run -s unit-cap` prints it) that all start at once, each in its own worktree (`npm run unit-worktree -- add <ID>`, under `tmp/worktrees/`; from a run worktree the folder and branch are `<run>.<ID>`, under the main checkout, while every command still takes the plain ID; `path <ID>` prints that path, before or after `add`; `add` returns at once, even while the start baseline or save runs), plus at most one tail: a review (the style tail, an audit) that reads the merged units and runs after the merge in the conductor's checkout. A phase's units share no file and need none of each other's output. Registry files count as shared: the sidebar, redirects, the allowlist, level reviews, cheat sheets, the lexicon `core` column, the round-trip ratchet, and `AGENTS.md`. A unit that needs another's output goes in a later phase, and the conductor never reorders a phase's units or splits a phase itself. When `brief --phase` refuses a phase as over this machine's cap, stop and tell the user (a run's conductor reports `BLOCKED` and names it).

   A worker's `cd` does not carry over between its Bash calls, so the brief of a unit in a worktree gives the worktree's absolute path `<wt>` (from `unit-worktree path`, [step 2](#running-with-subagents)) and requires `cd <wt> && ` at the start of every Bash command and `<wt>/` on every Read, Edit and Write path. The conductor never `cd`s into a worktree, because a bare `cd` moves its whole session there; it uses `git -C <wt>` or a subshell (`( cd <wt> && … )`), and a hook refuses a bare `cd` into a worktree.
10. **Script bulk mechanical work.** Renames and the same edit across many files go in one script that a single worker writes, runs, and checks with one `verify`, not in one worker per row. A script that edits files goes in a file under `tmp/scratch/` (the Write tool, or a quoted `<<'EOF'` heredoc) and runs from there, so a fix-up is a small Edit, not the whole script again; `node -e` and `python -c` break on shell quoting. No hook enforces this: a block fires only after the script is written, so it cost more than the habit it caught. Choose between the Edit tool and a script by the shape of the change, not by the task:
    - **Edit tool** when the text being replaced is short: a line, a sentence, a table row. The tool needs the exact old text, so it suits text that is cheap to quote. A script whose replacements quote the old text word for word is Edit calls in disguise, with escaping on top (backticks, `${`, `\b` in a template literal), so make those Edit calls instead, several in one response when they belong together.
    - **Script file** when whole sections are cut or replaced, or the same change repeats in many places. The script finds a section by its headings (from this heading up to that one), so it never has to reproduce the old text. Consolidating a plan is this kind of change. Have the script assert that each anchor matches exactly once, so that a miss stops it before it writes.
11. **Keep the conductor lean.**
    - Read each report and `git diff --stat`, not whole diffs. Open a hunk only when a report flags it, a check fails, or the stat shows a file outside the item's list.
    - Trim command output (`2>&1 | tail -30`).
    - Run the full `verify` once per phase, after the merge ([commits](#commits)), with no `npm test` before it: its `test` job runs the same suite. Each unit is committed on its own scoped check ([step 5](#running-with-subagents)). Never repeat a green run: rerun only after the conductor's own edits (such as `AGENTS.md` Owns lines) or a fix.
12. **Ask for short, fixed-field reports** that hold only what the conductor acts on: what moved (with ids), files touched as a count, registry edits, `AGENTS.md` Owns lines to change, the `verify` line, skips with reasons, lexicon choices, anything the conductor must run or fix, **left:** the steps not done when the worker stopped at its turn cap, **read:** beside it (the file ranges it read and the facts it found there, one line each, at most about 10, which a continuation's brief copies), and **inefficient:** anything about the run that looked wasteful ([AGENTS.md](../../../AGENTS.md), end of run). *Done* is one line. The report never narrates edits page by page, restates the brief, or lists file names: the diff and `git status` hold those. Keep it to about 150 words, plus any forms, ids or worklist a later unit is briefed from. Every later conductor turn pays for the report again. When a stopped worker's **left:** holds several subjects that read different code and do not depend on each other, the conductor briefs one continuation per subject under the sub-ids `<ID>-B`, `<ID>-C` … (`brief --as`, [step 2](#running-with-subagents)) and launches them all in one message, within the unit cap less the units still running. Each continuation writes its own worklist file, named in its notes, and the next units read them all; no step joins them into one file. This is the one way a conductor splits a unit.
13. **Pay for a fresh context where it buys something**: a new set of pages, an independent audit, or a rule about what a writer may have read. Scope an audit to what the plan changed, plus close neighbors.
    - **Batch style reviews.** A grammar edit made mid-run, such as the sentence that settles an open decision, never gets a style review of its own. It joins the plan's [style tail](planning.md#the-plan-section), which reviews every changed section in one pass. When the plan has no style tail left and the phase's grammar edits come to more than a few sentences or add a section, the conductor adds a style tail to that phase.
    - **Small edits get a self-check.** When the phase's grammar edits total a few sentences and add no section, the one who wrote them checks them against the [checklist](../doc-style.md#checklist) in `doc-style.md` and no `style-editor` runs. A brief that writes grammar prose names that checklist, so the prose is right when it lands.
14. **Send failures back to the owner.** When a check fails, send it to the worker that made the change, if it is still under the turn and token limits in step 1. Otherwise start a fresh worker with the item, the failing `verify` lines, and the diff stat. A failure in the phase's full `verify` goes to the unit whose **May edit** list holds the file the error names. A failing test that names no file is narrowed by verifying the merge with half the units, about two extra runs for a phase of four and three for a phase of eight.
15. **Keep one writer for `AGENTS.md` and `.claude/`.** Workers never edit `AGENTS.md` or files under `.claude/`. They report each change those files need, such as an Owns line, as exact old and new text, and the conductor applies them at the end of the phase.
16. **Probe in batches.** Research that tests many sentences (a triage of solver or parser gaps, a survey of what a construction reads as) costs turns, not reads, and every turn re-sends the context. Per probe, a worker that probes one sentence at a time spends three or four calls (`find.mjs`, `reading.mjs`, a rerun).
    - **The conductor probes what the workers share.** Before it splits the work, it runs every item through one `node scripts/reading.mjs probe` file, and pastes the compact result (each item's `left` reason or verdict) into the briefs. Items that two areas both touch go to one of them.
    - **The same for the engine code a unit must agree with.** When a code unit's rows or code must agree with engine code (spelling, parsing, a reader field, a solver or realizer site), whether or not the unit may edit it, the conductor runs one probe over 5 to 10 of the unit's samples before briefing it (for the realizer, `npm run realize -- spell` or `view`), and pastes the output into the brief. A failing probe on a layer the unit may not edit, or that is not built yet, makes the blocker its own unit, run first, instead of a discovery halfway through a worker's run.
    - **The brief says to batch.** The worker writes all its probes into one `probe` file (cases separated by `---`), runs it once, and re-probes only what surprised it. It never adds `--program` to a batch: the program is for debugging one case or confirming a new row's terms, with `--case N` and `--terms a,b`. `find.mjs` lists ten examples unless asked for `--all`; the brief asks for `--all` only when the unit needs every one.
    - **Split by the pages read**, as step 1 says: each research worker gets the grammar pages of one area, and the brief carries the shared context (the note it extends, the decisions already settled) as a digest, not as files to read in full.

## Commits

A plan carried out with workers is exempt from the usual rule that agents never commit. The conductor commits regularly, unless the plan forbids it:

- commit once per unit, after its check is green (for a unit in a worktree, its scoped check)
- start the message with the plan's name and the unit ID, then the co-author line
- stage only that unit's files, and never amend or force-push, except the `--force-with-lease` push that follows a [rebase onto `main`](#rebasing-onto-main)
- let only the conductor commit, never a worker
- give the expected commit count in the plan
- end each phase with a commit of the consolidated plan ([phases](#phases))

A unit whose items were all skipped makes no commit.

For a phase's units ([step 9](#running-with-subagents)), the conductor commits each unit in its own worktree as its worker reports. It stages only the files on the unit's **May edit** list and those its report names under *Edited beyond the brief*, after checking each one's diff against the rule for it ([step 2](#running-with-subagents)), and sends back one that settles something new or is on the unit's **Reserved** list (`git -C <wt> add …`, then `git -C <wt> commit`), and never commits generated output from a worktree: that stays uncommitted and goes with the worktree. `unit-worktree merge` refuses, before it picks any commit, when a pending unit commit touches a `*.generated.ts` file. Then `npm run unit-worktree -- merge <ID>… --generate <plan> --trailer "<trailer>"` cherry-picks the units' branches onto the phase branch; since the units share no file, the order of merges does not matter. A merge done in several calls passes `--generate` on the last one only. After the last merge, in this order:

1. the generators, which `--generate` runs and commits ([fence automated rewrites](#fence-automated-rewrites)): `generate:word` when a merged commit touched `src/parse/word.peggy`, then `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write`, `cheat-sheet-blocks -- --write` and `realizer-tables -- --write`. Each one that writes anything is committed alone as `<plan>: npm run <tool>`, and the command prints one line per generator (*committed <sha>* or *nothing*). A generator that fails stops the run with its writes uncommitted: fix it, then run the rest by hand, each committed alone
2. the registry edits
3. `npm run round-trip -- --lower`. When the only question is whether anything rose, run `npm run round-trip -- --check` first: it makes the same comparison and writes nothing. A unit that touches `src/realize/` or adds doc examples runs `--check` once before its report, since a worker in a worktree never writes the ratchet. When `--lower` names a key that rose, sort the rise now, while it is this phase's alone: `npm run round-trip -- --texts KEY` lists its trips. A failing text on a page this phase changed and new in its diff is coverage: record it with `npm run round-trip -- --lower --accept KEY … --reason "coverage: PAGE"`. A text that was there before and now fails is a regression: send it back to its unit ([step 14](#running-with-subagents)), or record it on the plan's Status line as a stop-and-alert finding when no unit owns it.
4. the tail, if the phase has one
5. outside a run, the [rebase onto `main`](#rebasing-onto-main); in a run the runner rebases between phases instead
6. the one full `verify` of the phase. Its `test` job runs the whole suite, which no unit's scoped check does: those skip the tests that reach a changed file only through another file, and anything after the merge's generator writes. So no separate `npm test` runs before it. When it fails, fix every error it prints, check them with its `rerun: npm test -- …` line, and run the full `verify` once more.

Then `npm run unit-worktree -- remove <ID>…` deletes the worktrees and their branches.

When the plan has a per-phase harness diff (`npm run engine-diff -- --diff --save`, or `npm run sweep -- --diff`), the conductor starts it in the background right before step 6's full verify and reads it after that verify. After a 0 diff, `--diff --save` writes the record from the same run; on any difference it writes nothing and exits 1, so the record stays at the phase's start until a later save. At the phase's start, after the commit that opens the phase and before `unit-worktree add`, it runs the start-of-phase save, `npm run engine-diff -- --save --reuse`. When a unit of the phase runs `engine-diff`, it runs the save in the foreground (Bash timeout 600000 ms) before `add`; otherwise it starts the save in the background and creates the worktrees and launches the units without waiting on it. It never waits on a background save with a loop. To block until a background harness diff ends, it runs `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) in the foreground, which returns at once when no run is going and prints the run's exit line. The save prints `engine-diff: record reused (<sha>)` and exits at once when the saved record ran on `HEAD` with no tracked change and the tree is still clean; otherwise it saves as `--save` does. The save may still run when `add` runs: a unit's `--diff` reads the record from the parent checkout, after waiting for a running save, and refuses one that did not run on the commit the worktrees fork from. Outside a unit worktree, `--diff` ends with a line naming the record's commit and how many commits it is behind `HEAD`, and how many of those touch `docs/grammar/`, `src/` or `data/`.

### Rebasing onto main
<a id="rebasing-onto-main"></a>

Other work that lands on `main` meets a plan's work before the plan merges, not after it. Who rebases depends on what sits above the phase:

- **In a run**, the runner rebases the run branch between phases and at the run's end ([rebase between phases](runs.md#rebase-between-phases); [running in a worktree](runs.md#running-in-a-worktree), step 5), and the conductor never rebases. Each phase's start baseline then already holds `main` as it stood, so the phase's full `verify` shows only the phase's own errors.
- **Outside a run**, the session conducting the phase rebases right before the full `verify` (or the check the plan names for a phase with no unit worktrees): `git fetch origin main` and, when `origin/main` has commits the branch lacks, `git rebase origin/main`. Gate it on a real count, as in `[ -n "$(git rev-list -1 HEAD..origin/main)" ] && git rebase origin/main`: chaining `… | wc -l && git rebase` always rebases, and a plain rebase flattens the branch's merge commits even when `main` is already an ancestor.

Whoever rebases settles each conflict the same way:

- **A file a tool writes** (`scripts/lib/test-doc-reads.json`, a file under `src/generated/`, a `*.generated.ts` realizer table, the round-trip ratchet), or a conflict inside a grammar page's generated block (`read-by`, `grammar-rows`, a cheat sheet's `<!-- generated: … -->` block): take `main`'s side and go on. During a rebase, git's *ours* is the branch being rebased onto, so `git checkout --ours FILE` takes `main`'s side of a whole file; inside a page's block, keep `main`'s lines of that hunk and settle the page's other hunks as hand-written. After the rebase, rerun each tool that writes such a file or block (`cheat-sheet-blocks --write`, `page-readers --write`, `grammar-rows --render --write`, `realizer-tables --write`, `test-doc-reads --write FILE…`, the baseline's `--write-baseline`, `round-trip -- --lower` and `--variants --lower`, with `--accept` again for any rise the branch had accepted) and commit its output alone ([fence automated rewrites](#fence-automated-rewrites)).
- **A file written by hand:** keep both sides' changes. When both sides changed the same rule, reading or teaching, so that keeping both means choosing between them, run `git rebase --abort` and stop: for a conductor it is a [stop-and-alert](#stop-and-alert) finding, and a runner, or the queue's run merger, stops the run for the user.

After a conductor's rebase, the check runs as usual. Its baseline predates the rebase, so an error in a file the phase did not change (outside `git diff --name-only origin/main...HEAD`) came from `main`: name it in the phase's report and leave it. Rerun any other check the plan names that reads what `main` changed (such as recall `--check`). When the branch was pushed before the rebase, its next push is `git push --force-with-lease`, to the phase's own branch only, never to `main` or a branch someone else pushes to.

### Fence automated rewrites
<a id="fence-automated-rewrites"></a>

When a script or tool is about to make a large automated change (`retie-docs --write`, `rename-language --write`, `find.mjs … --write` with `--map`, `--replace`, `--order`, `--insert-before`, `--insert-after` or `--delete` (and `--from REV`), `convert-word --all`, `peel-band --write`, `cheat-sheet-blocks --write`, a codemod), commit the hand-made work first, then commit the tool's output on its own, then continue by hand. The tool's commit holds only what the tool wrote, so a reviewer can skim it as mechanical and anyone can revert or rerun it without losing hand edits. Name the command in that commit's message. Hand fixes the tool's review list asks for go in the next commit, not the tool's.

## Resuming

A run resumes from the git log and the plan's Status line, either at the next phase or at the point where a stop left it. After each unit's commit, the conductor records the finished unit IDs on the plan's Status line, and after each phase, the finished phase. The next session reads the consolidated plan, the epic only through the sections its units cite, and a decision settled in a run under **Open decisions** in the story's body (`docs/backlog/stories/<id>.md`), with its **User decision** line; it saves a fresh `npm run verify -- --baseline` and starts the next unit with a fresh worker.

### Consolidate
<a id="consolidate"></a>

At the end of each [phase](#phases), and when the user says to stop partway, the conductor rewrites the plan before the session ends, so the next session reads only what it still needs. Consolidation applies to the plan only: the epic changes only by a user decision and by its Status line.

- delete finished units and items, and their findings; the git log holds them
- drop digest lines and check notes that only finished work needed
- move each settled decision to its grammar page or meta note, or to the plan's Status line with its date
- write into the remaining items what they build on from finished work: new ids and page names, audit findings still to act on, changed digest lines; this is input for later items, not a history
- keep the remaining phases, open decisions, and the point reached on the Status line
- when what is left leaves a phase holding a single worker unit, fold that unit into a neighboring phase ([phases](planning.md#phases)), and say so on the Status line

A plan has no Background section: its problem and goals are the epic's, and the plan does not copy them.

Commit the consolidated plan as the phase's last commit when the run commits ([commits](#commits)); otherwise leave it in the tree.

**When a plan lands**, its last phase adds *plan `x.md` landed <date>* to the epic's Status line, deletes the plan, and removes the plan's run-state folder, `docs/plans/run-state/<plan>/`, if it has one: `git rm` both in the same commit. The git log keeps them. The plan's *Decided by agent* entries the user has not reviewed move first to the epic's Status line, beside the *landed* clause, as they stand, under *Decided by agent* with the plan's filename, so the user still finds them. When nothing of the epic is left unplanned, it deletes the epic too; the grammar and meta docs then own the result. In a queue run the runner deletes the epic, not the conductor: it does so in the done commit of the epic's last story ([finished epics](backlog.md#finished-epics)). An epic whose Status line still holds unreviewed entries stays until the user has reviewed them. In a queue run the runner also removes a plan that its last phase left behind ([the loop](queues.md#the-loop)), so the conductor's rule is unchanged; for a lone story there is no epic Status line, so the unreviewed entries go in the phase report.

When the run stops for good with work left that nobody will plan (a later version, a deferred item), delete the plan and cut the epic down to an idea per [ideas.md](ideas.md): keep Problem, Sketch, and Open questions for what is left, set Status to `IDEA` with one clause naming what shipped and the doc that owns it, and `git mv` it to `docs/backlog/ideas/`. Remove the run-state folder as above; a cut-down idea that still needs one of its files names that file and keeps it, and the rest go.
