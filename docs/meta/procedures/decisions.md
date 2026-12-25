# Decisions (editors)

How a phase owner, or a session that owns a phase, writes up a decision its work leaves open, which class it falls in and so who settles it, how each class is recorded, and what changes in an audited epic. Owning the phase, and parking a story on a decision that is the user's, is [conducting.md](conducting.md)'s.

| Task | Load it with `npm run -s procedure -- decisions <task>` when you |
|------|------|
| `settle-decision` | settle an open decision as the phase owner, or write one up for whoever settles it |
| `apply-user-decision` | apply the recommendations the user accepted, or record the user's answer in a parked story |
| `log-decision` | class a decision you leave open in a handoff or an epic |
| `audited-epic` | class or settle a decision of an audited epic, or write its ledger line |

## Open decisions
<a id="open-decisions"></a>
<!-- when: task=settle-decision, apply-user-decision -->

- A leaf settles no decision its prompt does not hand it. It writes the decision up, skips the item, and carries on with the rest. The owner sorts it into a [decision class](#decision-classes), which says who settles it.
- Each write-up states the problem, lists the options, and ends with a recommendation: the option the agent would pick and why, in a sentence or two, weighed by its effect on the learner. The recommendation saves whoever decides a round of analysis. When the agent has no basis to choose, it recommends *none*, says why, and names what would settle it. A write-up whose *If accepted* text adds a link on a stage page checks that link first with `npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID]`.
- **The shape.** An **Open decisions** section, under a `##` or `###` heading or a `**Open decisions:**` lead, holds only numbered items at column 0, or the single word *none*. Each item takes this shape:

  ```
  1. **Title.** The problem, in a sentence or more.
     - (a) …
     - (b) …

     **Class:** blocking, Weaker checks.
     **Recommendation (medium):** (a). Why, weighed by its effect on the learner.
     **Settled by:** what would settle it.
     **User decision (2026-12-14):** (b).
  ```

  - The **title** is a bold lead on the item's first line. `decide` finds the item by it.
  - The **options** are a list of lettered items, at least two. An item whose class is *Stated by an owner* writes **Settled by owner:** in place of options.
  - An option that makes the story wait on new work says who writes the new story and the `after` on `main`: the user, or `npm run backlog -- new` run from the main checkout. A story the owner writes on the run branch reaches `main` only with this story's merge, so the runner would relaunch the phase at once.
  - **Class:** names the class and, for a blocking decision, the test that makes it blocking, by its bold name in [decision classes](#decision-classes) or [audited runs](#audited-runs).
  - **Recommendation (confidence):** is the one spelling. It names one option letter, or *none* with a reason.
  - **Settled by:** is required when the confidence is low, and optional otherwise.
  - **User decision (date):** is the one spelling of an answer, and `decide` writes it. An answered item is checked only for its bold title and its one **User decision** line.
  - `npm test`'s story checks hold every epic, and every story not done, to this shape. The runner holds a phase report's Open decisions to it before it parks, and stops the story on one that departs from it ([a parked story](stops.md#a-parked-story)).
- Each recommendation states its confidence, **(high)**, **(medium)** or **(low)**, in its lead. The runner parses the shape into a park's decisions, and `decide --accept` takes the recommendation it reads.
  - **High:** the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.
  - **Medium:** a judgment call with a clear reason, where another option is still defensible.
  - **Low:** a slight lean only, because the options are close or the agent lacks something that would settle it. Name what that is.
- A settled reading goes on its grammar page. A rejection with a reason beyond *no reading yet* also gets an entry in [design-decisions.md](../design-decisions.md).
- **Applying recommendations.** When the user says to apply or accept the recommendations (*apply the recs*, *do what you recommend*), the instruction covers the recommendation of **every** open decision in the epic and the story, blocking ones included, even when the conversation just discussed only one. It is narrower only when the user names the decisions to apply or to leave out. What the agent does depends on where the decisions sit:
  - **In an epic or story still being written or refined** (no phase started): it answers them with `npm run backlog -- decide <id|epic file>`, never by hand: `<n> "<answer>"` for each decision the user changed, then `--accept-all` for the rest ([decide](backlog.md#decide)). It makes no code, parser, data or grammar change and runs no build or `verify`.
  - **In a park:** `npm run backlog -- decide <id|epic file> --accept-all`, or `<n> --accept` for each one named.
  - **In a story being built** (a handoff exists): it carries them all out in one pass, with one full `verify`, and records each under the handoff's **Decisions settled** as the user's.
- **Settling a parked story.** A story or epic the runner parked waits on decisions its park in the [store](backlog-store.md#story-state-files) holds (`npm run backlog -- show <id>`). Answer each with `npm run backlog -- decide`, never a hand edit: it commits the answer into the story or epic file on `main` and records it in the store, and the last answer lifts the park. While a decision is open, say which one in the reply ([lifting a park](stops.md#lifting-a-park)).

### Decision classes
<a id="decision-classes"></a>
<!-- when: task=settle-decision, log-decision, audited-epic -->

| Class | Who settles it | Record |
|-------|----------------|--------|
| **Autonomous** | the phase owner | the cluster's commit, the handoff's **Decisions settled** with its reason, and the grammar page or `design-decisions.md` entry |
| **Review later** | the phase owner; the user looks it over afterwards | its own commit and a line of the agent decisions ledger ([settling a decision](#settling-a-decision)) |
| **Blocking** | the user; the phase owner when its recommendation is high confidence ([accepted at high confidence](#high-confidence-blocking)) | when the owner accepts it, as review later, marked *flagged*; otherwise outside a run, the write-up under Open decisions in the epic, after which the epic's Status keyword is `REFINING`; in a run, under **Open decisions** in the phase report, which the runner records as the story's park in the [store](backlog-store.md#story-state-files), committing nothing on `main` ([settling a parked story](#open-decisions)) |

The handoff holds the first two classes; the epic holds only blocking ones. The class comes from what the decision touches, not from the confidence. The confidence decides only whether a blocking decision waits for the user ([accepted at high confidence](#high-confidence-blocking)), and an autonomous one is still settled when confidence is low. A story from an [audited epic](#audited-runs) moves most blocking and review-later decisions to the phase owner.

#### What each class holds

**Blocking** decisions:

- **Language goals.** It makes a parse ambiguous, touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md), or changes phonology, orthography or singability.
- **Contradiction.** It goes against a `design-decisions.md` entry.
- **Maintainability.** It adds a library or other dependency, or chooses between one and custom code.
- **Weaker checks.** It loosens a test, adds to an allowlist, turns off a lint rule, or leaves out a coverage row to get the tree green.
- **Process.** It changes a procedure page, an agent file, or this policy in a way the story does not spell out.
- **Public surface.** It changes a public URL or redirect, a sidebar group or a page name, or starts a deploy.
- **Spending.** It runs a paid eval or would take the window past the run's [ceiling](queues.md#the-window).
- **Scope.** It drops an epic item or a teaching section, rather than deferring it. Choosing between a general fix and one case at a time before the work starts is not scope: it is autonomous. Stopping a story under way for the general change is ([the approach check](conducting.md#approach-check)). A story's scope changes without the user in one case only: [the cut at the phase cap](final-phase.md#cap-cut), which this policy authorises ahead and which is recorded as review later.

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
- **General fix or case by case.** Whether to fix a cause once for all its cases or one case at a time, so long as the choice changes no spelling, no reading beyond what a page states, and weakens no check. Stopping a story under way for the general change stays blocking ([the approach check](conducting.md#approach-check)).

The last three stay autonomous at any confidence. A point inside such a write-up that needs a reading no page states, or that meets a blocking test (a stage page linking the recipe track, say), is split off and takes its own class.

#### Accepted at high confidence
<a id="high-confidence-blocking"></a>

A blocking decision whose recommendation is **(high)** ([open decisions](#open-decisions)) does not wait for the user, in a run or in a session. The phase owner accepts the recommendation and goes on, and the user looks it over afterwards:

- It lands as a review-later decision does ([settling a decision](#settling-a-decision)): its own commit, *`<id>`: decide <topic> (agent, high)*, and a line of the agent decisions ledger with the class `blocking`, marked *flagged* so `review` lists it first. The handoff names it under **Decisions settled** as accepted, and the phase report names its ledger line under **Incidents**; in a session, the owner tells the user each one it accepted.
- A **Spending** decision waits for the user at any confidence.
- A decision with a medium or low recommendation, or none, waits for the user as before: in a run it parks the story, and in a session it is asked at once ([in a session](conducting.md#in-session)). When a phase has both, the owner accepts the high ones first and waits on the rest.
- The confidence is the definition's: the grammar pages or a stated design goal point to one option, and the others cost the learner something clear. A recommendation the owner raised to high only to avoid asking is a medium one.

#### Breaking ties

Two rules break ties:

- When the class is unclear, take the stricter one, and say why in the write-up.
- When later clusters or phases would build on the decision, so that undoing it takes more than reverting its commit, move it up one class.

### Settling a decision
<a id="settling-a-decision"></a>
<!-- when: task=settle-decision -->

The phase owner settles autonomous and review-later decisions itself, and a blocking one with a high-confidence recommendation ([accepted at high confidence](#high-confidence-blocking)), so that one context keeps a phase's decisions consistent with each other, and the handoff carries them to the next phase.

- **High or medium confidence.** It takes the recommendation, unless something it knows from other clusters argues against it.
- **Low confidence.** It first starts a `researcher` whose prompt names the question, the options, and what would raise the confidence. Research uses the grammar pages, `design-decisions.md`, and batched probes with `parse.mjs`, `find.mjs` and `reading.mjs`, never the web. The report gives the evidence and the new confidence.
- **Still low after research.** It decides anyway and flags the decision. A flagged autonomous decision becomes review later.
- **A value a leaf can measure.** When the settled answer is a value a leaf can measure and the owner has not (a split point, a size, a count), the owner settles the rule and its bounds and lets the leaf pick the value by trying it.

Each decision lands the way a user's decision would: the settled reading on its grammar page, and a `design-decisions.md` entry for a rejection with a reason. An autonomous decision lands in the commit of the cluster it unblocks, and goes under the handoff's **Decisions settled** with its reason. A review-later decision also gets:

- **its own commit**, named *`<id>`: decide <topic> (agent, <confidence>)*, with the story's id, so the user can revert it alone
- **a line of the [agent decisions ledger](refinement.md#agent-decisions)**, `docs/backlog/agent-decisions.tsv`, appended in that commit: the decision and its reason, its confidence, whether it is flagged or load-bearing, and the commit by its subject (the form above), never its hash, since the runner rebases the branch between phases and before its merge. A later commit that carries the decision out may be added to the `commits` cell by its subject too, the items separated by `; `. The review cells stay `-` for the user. Its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts`, with the meaning of each on the type `AgentDecision`. The line stays where it is when the story lands; the handoff holds no copy of it.

At the end of the phase the owner names the phase's new ledger lines by id, flagged ones first, in its report's **Incidents** (in a session, it tells the user). A blocking decision that later clusters or phases build on is a [stop-and-alert](conducting.md#stop-and-alert) finding.

### Audited epics
<a id="audited-runs"></a>
<!-- when: task=audited-epic -->

An epic whose header has the line **Decisions:** *audited* is an audited epic. The user audits the whole grammar after the work the epic belongs to, so the phase owner of its stories settles nearly every decision about the language and logs it for that audit.

The user keeps what the audit cannot see or cannot undo. These stay **blocking**:

- **Weaker checks**, as in the classes. Changing or deleting a row's witness so that it passes is one of them. The audit relies on the checks.
- **Scope**, as in the classes. The audit reviews what exists and does not notice what was dropped.
- **Spending**, **Public surface** and **Process**, as in the classes.
- **Maintainability:** a library or other dependency, or a change to a format that removes or changes what other code reads. Adding a column or an optional field is autonomous.
- **Language identity:** it changes phonology, orthography or singability, or touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md).
- **Overriding the user:** it goes against a `design-decisions.md` entry or a design goal of [purpose.md](../../grammar/purpose.md) or [introduction.md](../../grammar/introduction.md).

[Stop and alert](conducting.md#stop-and-alert) is unchanged. An option that makes a parse ambiguous is never taken, so it is not a decision.

#### Ruling rules

Every other blocking or review-later decision is settled by the phase owner and logged under one of these rules. A ruling on what the language accepts or means lands on its grammar row, with the page and the engine changed to match ([settling a difference](../grammar-tables.md#settling)); the third column names the settling rule it applies.

| Rule | The decision | How it is settled |
|------|--------------|-------------------|
| `page-wins` | A page sentence rules out a form the parser takes, and the form is not one a learner would reach for. | The form becomes a `reject` witness of the row that cites the sentence, and the engine rejects it ([settling](../grammar-tables.md#settling) rules 1, 3 and 4). |
| `rule-covers` | The page is silent, or teaches a reading the engine leaves out, and a rule it teaches gives the form a reading. | The row states the reading (`reads` or `solve`, encoded as its same-meaning form is) with an `accept` witness, the engine gains it, and the page says so (rules 6 and 7). |
| `no-reading` | The page is silent and no taught rule gives the form a reading. | A reservation row with status `open` and a reject witness, rendered into [unassigned-reserved.md](../unassigned-reserved.md). It is `closed` only where an existing `design-decisions.md` entry already closes it. |
| `loosen-page` | The page's own rule bans a form a learner would reach for and names no cost, or the page disagrees with what it teaches elsewhere. | The row is `allowed` with the form as an `accept` witness, and the page changes (rules 1, 8 and 9). Always marked *flagged*. |
| `precedent` | It sets a general rule for a family of constructions. | As recommended, stated on the family row (its fields or traits). Always marked *load-bearing*. |
| `new-form`, `meaning`, `name`, `band` | The four review-later kinds: new learning, meanings, names, band. | As recommended; a `meaning` ruling follows settling rule 2. |

The two [tie-break rules](#breaking-ties) change:

- When the class is unclear, take the looser one and mark the ruling *flagged*.
- When later clusters or phases would build on the decision, mark it *load-bearing*. It does not move up a class.

#### Low confidence

No decision waits until its confidence reaches medium: the confidence is the agent's own report, and a question of taste never gets there. What the owner does follows from what the write-up names as settling the decision:

| What would settle it | What the phase owner does |
|----------------------|-------------------------|
| Evidence already in the repo: a page, a design note, a batch of probes | It starts one `researcher`, as [settling a decision](#settling-a-decision) describes, and then decides at whatever confidence results. It does not start a second. |
| Doing the work: the premise can be tested, such as the witnesses pass, `engine-diff` stays clean outside the target, or the pair composes | It proceeds, and marks the ruling *tentative*. Before the work starts, the write-up names the tripwire: the observation that would show the premise is faulty (*more than two exceptions needed*, *a reject witness parses*). |
| Nothing: the options are close | It does no research and takes the option that is cheapest to reverse. |

Every ruling settled at low confidence is marked *flagged*.

- **Cheapest to reverse** means allow over reject, *open* over *closed*, no new sense over a new one, and the page's wording over new wording.
- **When a tripwire fires,** the item is reverted, and the owner takes the other option or leaves the decision open. The ruling's ledger line goes with the revert.
- **A low-confidence load-bearing ruling** has the clusters that build on it taken last, so a tripwire that fires reverts one cluster. When it fires after a later phase has built on the ruling, that is a [stop-and-alert](conducting.md#stop-and-alert) finding.

#### The rulings ledger

Each logged decision is one line of [`src/grammar/agent-rulings.tsv`](../../../src/grammar/agent-rulings.tsv), in place of its own commit and its line of the [agent decisions ledger](refinement.md#agent-decisions). The line lands in the commit of the cluster that carries the decision out; a leaf's prompt gives it the line to append. Its cells are `RULING_COLUMNS` in `src/grammar/rulings.ts`, with the meaning of each on the type below it; a tentative line's note names its tripwire, and `reviewed` stays empty for the user's audit.

A decision that was already autonomous gets no line. The file merges by union, so parallel leaves each append; nobody reorders or rewrites a line. `npm run grammar-rows -- --rulings` checks the file and counts the unreviewed lines, and the build runs it.

At the end of the phase the owner names that count and any blocking decision in its report (in a session, it tells the user). The handoff leaves the ledger alone. In the audit, the user undoes a ruling by changing its row, not by reverting a commit.
