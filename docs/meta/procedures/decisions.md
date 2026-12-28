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
- Each write-up states the problem, lists the options, and ends with a recommendation: the option the agent would pick and why, in a sentence or two, weighed by its effect on the end user. The recommendation saves whoever decides a round of analysis. When the agent has no basis to choose, it recommends *none*, says why, and names what would settle it.
- **The shape.** An **Open decisions** section, under a `##` or `###` heading or a `**Open decisions:**` lead, holds only numbered items at column 0, or the single word *none*. Each item takes this shape:

  ```
  1. **Title.** The problem, in a sentence or more.
     - (a) …
     - (b) …

     **Class:** blocking, Weaker checks.
     **Recommendation (medium):** (a). Why, weighed by its effect on the end user.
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
  - The [story checks](backlog.md#story-checks) hold every epic, and every story not done, to this shape. The runner holds a phase report's Open decisions to it before it parks, and stops the story on one that departs from it ([a parked story](stops.md#a-parked-story)).
- Each recommendation states its confidence, **(high)**, **(medium)** or **(low)**, in its lead. The runner parses the shape into a park's decisions, and `decide --accept` takes the recommendation it reads.
  - **High:** the project's design pages or a stated design goal point to one option, and the others cost the end user something clear.
  - **Medium:** a judgment call with a clear reason, where another option is still defensible.
  - **Low:** a slight lean only, because the options are close or the agent lacks something that would settle it. Name what that is.
- A settled decision goes on the page that owns its subject. A rejection with a reason beyond *not needed yet* also gets an entry in the project's record of design decisions.
- **Applying recommendations.** When the user says to apply or accept the recommendations (*apply the recs*, *do what you recommend*), the instruction covers the recommendation of **every** open decision in the epic and the story, blocking ones included, even when the conversation just discussed only one. It is narrower only when the user names the decisions to apply or to leave out. What the agent does depends on where the decisions sit:
  - **In an epic or story still being written or refined** (no phase started): it answers them with `npm run backlog -- decide <id|epic file>`, never by hand: `<n> "<answer>"` for each decision the user changed, then `--accept-all` for the rest ([decide](backlog.md#decide)). It makes no change to the code, the data or the pages that describe the product, and runs no build or check.
  - **In a park:** `npm run backlog -- decide <id|epic file> --accept-all`, or `<n> --accept` for each one named.
  - **In a story being built** (a handoff exists): it carries them all out in one pass, with one run of the `full` check, and records each under the handoff's **Decisions settled** as the user's.
- **Settling a parked story.** A story or epic the runner parked waits on decisions its park in the [store](backlog-store.md#story-state-files) holds (`npm run backlog -- show <id>`). Answer each with `npm run backlog -- decide`, never a hand edit: it commits the answer into the story or epic file on `main` and records it in the store, and the last answer lifts the park. While a decision is open, say which one in the reply ([lifting a park](stops.md#lifting-a-park)).

### Decision classes
<a id="decision-classes"></a>
<!-- when: task=settle-decision, log-decision, audited-epic -->

| Class | Who settles it | Record |
|-------|----------------|--------|
| **Autonomous** | the phase owner | the cluster's commit, the handoff's **Decisions settled** with its reason, and the page that owns the subject or the entry in the record of design decisions |
| **Review later** | the phase owner; the user looks it over afterwards | its own commit and a line of the agent decisions ledger ([settling a decision](#settling-a-decision)) |
| **Blocking** | the user; the phase owner when its recommendation is high confidence ([accepted at high confidence](#high-confidence-blocking)) | when the owner accepts it, as review later, marked *flagged*; otherwise outside a run, the write-up under Open decisions in the epic, after which the epic's Status keyword is `REFINING`; in a run, under **Open decisions** in the phase report, which the runner records as the story's park in the [store](backlog-store.md#story-state-files), committing nothing on `main` ([settling a parked story](#open-decisions)) |

The handoff holds the first two classes; the epic holds only blocking ones. The class comes from what the decision touches, not from the confidence. The confidence decides only whether a blocking decision waits for the user ([accepted at high confidence](#high-confidence-blocking)), and an autonomous one is still settled when confidence is low. A story from an [audited epic](#audited-runs) moves most blocking and review-later decisions to the phase owner.

#### What each class holds

**Blocking** decisions:

- **Language goals.** It makes an input ambiguous, touches a theme of the project's stated purpose or a test that a feature must pass to be let in, or changes the basics that everything else is built on.
- **Contradiction.** It goes against an entry of the project's record of design decisions.
- **Maintainability.** It adds a library or other dependency, or chooses between one and custom code.
- **Weaker checks.** It loosens a test, adds to an allowlist, turns off a lint rule, or leaves out a coverage row to get the tree green.
- **Process.** It changes a procedure page or the project's rules for one (`.runner/rules/`), an agent file or its source (`runner/agents/`, `.runner/agents/`, an `agent-rules.json`), or this policy in a way the story does not spell out.
- **Public surface.** It changes a public URL or redirect, a sidebar group or a page name, or starts a deploy.
- **Spending.** It runs a paid eval or would take the window past the run's [ceiling](queues.md#the-window).
- **Scope.** It drops an epic item or a section that explains the product to its users, rather than deferring it. Choosing between a general fix and one case at a time before the work starts is not scope: it is autonomous. Stopping a story under way for the general change is ([the approach check](conducting.md#approach-check)). A story's scope changes without the user in one case only: [the cut at the phase cap](final-phase.md#cap-cut), which this policy authorises ahead and which is recorded as review later.

**Review later** decisions:

- **New learning.** It adds a feature, an exception, or a distinction an end user has to learn.
- **Meanings.** It gives a meaning to something the project left open, such as a reserved name, or moves a meaning to another place.
- **Names.** It sets a name that end users see.
- **Band.** It places a feature in one of the levels the project sorts its features into, such as beginner and advanced, within the rules for each level. Changing such a rule is blocking.

**Autonomous** decisions:

- **Combining readings.** How two meanings or behaviours that the project already has combine, unless a blocking test applies.
- **Data detail.** The wording of one entry in the project's data, and the order of its entries.
- **Following the design.** How the code carries out what the owning page already says.
- **Writing.** Wording and examples.
- **Code shape.** File splits, internal helpers, script flags, so long as no format that other code relies on changes.
- **Stated by an owner.** The owning page (the one `AGENTS.md` names for the subsystem) already states the rule or meaning, and another page leaves it out or disagrees with it: add the owner's sentence there, with an example or a link, or bring the page in line. The write-up says **Settled by owner:** with the anchor and the sentence to add, in place of options.
- **Pages and tools in line.** A change that brings a page, its examples and the tools into line and states no meaning that no page states: drop a statement that no code or design note supports and that the code rejects; state that something is allowed when the page's own rule already covers it, the code accepts it, and no page gives a cost (this is not *new learning*); place an example on the first page where everything in it is explained, with a link from the page that mentions it; fix an anchor or a translation that lags behind the page.
- **General fix or case by case.** Whether to fix a cause once for all its cases or one case at a time, so long as the choice changes no name that end users write, no meaning beyond what a page states, and weakens no check. Stopping a story under way for the general change stays blocking ([the approach check](conducting.md#approach-check)).

The last three stay autonomous at any confidence. A point inside such a write-up that needs a meaning no page states, or that meets a blocking test (a changed public URL, say), is split off and takes its own class.

#### Accepted at high confidence
<a id="high-confidence-blocking"></a>

A blocking decision whose recommendation is **(high)** ([open decisions](#open-decisions)) does not wait for the user, in a run or in a session. The phase owner accepts the recommendation and goes on, and the user looks it over afterwards:

- It lands as a review-later decision does ([settling a decision](#settling-a-decision)): its own commit, *`<id>`: decide <topic> (agent, high)*, and a line of the agent decisions ledger with the class `blocking`, marked *flagged* so `review` lists it first. The handoff names it under **Decisions settled** as accepted, and the phase report names its ledger line under **Incidents**; in a session, the owner tells the user each one it accepted.
- A **Spending** decision waits for the user at any confidence.
- A decision with a medium or low recommendation, or none, waits for the user as before: in a run it parks the story, and in a session it is asked at once ([in a session](conducting.md#in-session)). When a phase has both, the owner accepts the high ones first and waits on the rest.
- The confidence is the definition's: the project's design pages or a stated design goal point to one option, and the others cost the end user something clear. A recommendation the owner raised to high only to avoid asking is a medium one.

#### Breaking ties

Two rules break ties:

- When the class is unclear, take the stricter one, and say why in the write-up.
- When later clusters or phases would build on the decision, so that undoing it takes more than reverting its commit, move it up one class.

### Settling a decision
<a id="settling-a-decision"></a>
<!-- when: task=settle-decision -->

The phase owner settles autonomous and review-later decisions itself, and a blocking one with a high-confidence recommendation ([accepted at high confidence](#high-confidence-blocking)), so that one context keeps a phase's decisions consistent with each other, and the handoff carries them to the next phase.

- **High or medium confidence.** It takes the recommendation, unless something it knows from other clusters argues against it.
- **Low confidence.** It first starts a `researcher` whose prompt names the question, the options, and what would raise the confidence. Research uses the project's pages, its record of design decisions, and probes with its own tools, never the web. The report gives the evidence and the new confidence.
- **Still low after research.** It decides anyway and flags the decision. A flagged autonomous decision becomes review later.
- **A value a leaf can measure.** When the settled answer is a value a leaf can measure and the owner has not (a split point, a size, a count), the owner settles the rule and its bounds and lets the leaf pick the value by trying it.

Each decision lands the way a user's decision would: the settled answer on the page that owns its subject, and an entry in the record of design decisions for a rejection with a reason. An autonomous decision lands in the commit of the cluster it unblocks, and goes under the handoff's **Decisions settled** with its reason. A review-later decision also gets:

- **its own commit**, named *`<id>`: decide <topic> (agent, <confidence>)*, with the story's id, so the user can revert it alone
- **a line of the [agent decisions ledger](refinement.md#agent-decisions)**, `docs/backlog/agent-decisions.tsv`, appended in that commit: the decision and its reason, its confidence, whether it is flagged or load-bearing, and the commit by its subject (the form above), never its hash, since the runner rebases the branch between phases and before its merge. A later commit that carries the decision out may be added to the `commits` cell by its subject too, the items separated by `; `. The review cells stay `-` for the user. The line stays where it is when the story lands; the handoff holds no copy of it.

At the end of the phase the owner names the phase's new ledger lines by id, flagged ones first, in its report's **Incidents** (in a session, it tells the user). A blocking decision that later clusters or phases build on is a [stop-and-alert](conducting.md#stop-and-alert) finding.

### Audited epics
<a id="audited-runs"></a>
<!-- when: task=audited-epic -->

An epic whose header has the line **Decisions:** *audited* is an audited epic. The user audits the whole design of the product after the work the epic belongs to, so the phase owner of its stories settles nearly every decision about that design and logs it for that audit.

The user keeps what the audit cannot see or cannot undo. These stay **blocking**:

- **Weaker checks**, as in the classes. Changing or deleting a test's example so that it passes is one of them. The audit relies on the checks.
- **Scope**, as in the classes. The audit reviews what exists and does not notice what was dropped.
- **Spending**, **Public surface** and **Process**, as in the classes.
- **Maintainability:** a library or other dependency, or a change to a format that removes or changes what other code reads. Adding a column or an optional field is autonomous.
- **Language identity:** it changes the basics that everything else is built on, or touches a theme of the project's stated purpose or a test that a feature must pass to be let in.
- **Overriding the user:** it goes against an entry of the project's record of design decisions or a stated design goal.

[Stop and alert](conducting.md#stop-and-alert) is unchanged. An option that makes an input ambiguous is never taken, so it is not a decision.

#### Ruling rules

Every other blocking or review-later decision is settled by the phase owner and logged under one of the project's ruling rules. The project's rules for this section list them, each with its name, the decision it covers and how that decision is settled. A ruling lands where the project states its design, with the page and the code changed to match.

The two [tie-break rules](#breaking-ties) change:

- When the class is unclear, take the looser one and mark the ruling *flagged*.
- When later clusters or phases would build on the decision, mark it *load-bearing*. It does not move up a class.

#### Low confidence

No decision waits until its confidence reaches medium: the confidence is the agent's own report, and a question of taste never gets there. What the owner does follows from what the write-up names as settling the decision:

| What would settle it | What the phase owner does |
|----------------------|-------------------------|
| Evidence already in the repo: a page, a design note, a batch of probes | It starts one `researcher`, as [settling a decision](#settling-a-decision) describes, and then decides at whatever confidence results. It does not start a second. |
| Doing the work: the premise can be tested, such as the tests pass, or the output stays the same outside the target | It proceeds, and marks the ruling *tentative*. Before the work starts, the write-up names the tripwire: the observation that would show the premise is faulty (*more than two exceptions needed*, *an input that must fail passes*). |
| Nothing: the options are close | It does no research and takes the option that is cheapest to reverse. |

Every ruling settled at low confidence is marked *flagged*.

- **Cheapest to reverse** means allow over reject, left open over ruled out, no new meaning over a new one, and the page's wording over new wording.
- **When a tripwire fires,** the item is reverted, and the owner takes the other option or leaves the decision open. The ruling's ledger line goes with the revert.
- **A low-confidence load-bearing ruling** has the clusters that build on it taken last, so a tripwire that fires reverts one cluster. When it fires after a later phase has built on the ruling, that is a [stop-and-alert](conducting.md#stop-and-alert) finding.

#### The rulings ledger

Each logged decision is one line of the project's rulings ledger, the file its rules for this section name, in place of its own commit and its line of the [agent decisions ledger](refinement.md#agent-decisions). The line lands in the commit of the cluster that carries the decision out; a leaf's prompt gives it the line to append. A tentative line's note names its tripwire, and `reviewed` stays empty for the user's audit.

A decision that was already autonomous gets no line. The file merges by union, so parallel leaves each append; nobody reorders or rewrites a line.

At the end of the phase the owner names the count of unreviewed lines and any blocking decision in its report (in a session, it tells the user). The handoff leaves the ledger alone. In the audit, the user undoes a ruling by changing the design it settled, not by reverting a commit.
