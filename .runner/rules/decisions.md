# Decisions: this project

## Writing up a decision here
<a id="write-ups-here"></a>
<!-- when: adds=open-decisions -->

- **The end user is the learner.** A recommendation is weighed by its effect on the learner.
- **A link on a stage page.** A write-up whose *If accepted* text adds a link on a stage page checks that link first with `npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID]`.
- **The story checks** run in `npm test`.
- **High confidence** means that the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.
- **Where the answer goes.** A settled reading goes on its grammar page. A rejection with a reason beyond *no reading yet* also gets an entry in [design-decisions.md](../../docs/meta/design-decisions.md), the record of design decisions.
- **Applying recommendations to an epic or story still being written or refined** makes no code, parser, data or grammar change and runs no build or `verify`. In a story being built, the one pass ends with one full `verify`.

## Where a decision is recorded here
<a id="records-here"></a>
<!-- when: adds=decision-classes -->

An autonomous decision is recorded on the grammar page or in a `design-decisions.md` entry, beside the cluster's commit and the handoff's **Decisions settled**.

## What each class holds here
<a id="classes-here"></a>
<!-- when: adds=what-each-class-holds -->

Each test has the general test's name, and says what it holds in this project. Where the two differ, this one decides.

**Blocking** decisions, which are the user's:

- **Language goals.** It makes a parse ambiguous, touches one of the psychological themes of [purpose.md](../../docs/grammar/purpose.md) or a test in [feature-criteria.md](../../docs/meta/feature-criteria.md), or changes phonology, orthography or singability.
- **Contradiction.** It goes against a `design-decisions.md` entry.
- **Scope.** It drops an epic item or a teaching section, rather than deferring it.

**Review later** decisions:

- **New learning.** It adds a form, an exception, or a distinction a learner has to learn.
- **Meanings.** It gives a reading to an open spelling, or moves an overlay to another anchor.
- **Names.** It sets a learner-facing English name in [terminology.md](../../docs/grammar/terminology.md).
- **Band.** It places a form in a band within the gates of [learning-levels.md](../../docs/meta/learning-levels.md). Changing a gate is blocking.

**Autonomous** decisions:

- **Combining readings.** How two readings combine, unless a blocking test applies.
- **Data detail.** A root's sense, alias or gloss, and the `core` order. No other data falls under it.
- **Following the design.** How the parser, interpreter or solver carries out what the owning grammar section already says.
- **Writing.** Wording, example sentences, house cast choices, checkpoint content.
- **Stated by an owner.** What the owning page states is a rule or a reading.
- **Pages and tools in line.** The change states no reading that no page states. It may do any of these:
  - drop a statement that no form, reader row or design note supports and that the parser rejects
  - state that a form is allowed when the page's own rule already covers it, the parser and reader accept it, and no page gives a cost (this is not *new learning*)
  - place an example on the first page where all its forms are taught, with a link from the page that mentions it
  - fix an anchor or gloss that lags behind the page
- **General fix or case by case.** The choice changes no spelling, no reading beyond what a page states, and weakens no check.

A point inside a write-up of one of the last three that needs a reading no page states, or that meets a blocking test (a stage page linking the recipe track, say), is split off and takes its own class.

## High confidence here
<a id="high-confidence-here"></a>
<!-- when: adds=high-confidence-blocking -->

A blocking decision is accepted at high confidence only when the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.

## Research and records here
<a id="settling-here"></a>
<!-- when: adds=settling-a-decision -->

- **Research** on a low-confidence decision uses the grammar pages, `design-decisions.md`, and batched probes with `parse.mjs`, `find.mjs` and `reading.mjs`, never the web.
- **Where a decision lands.** The settled reading goes on its grammar page, and a rejection with a reason gets a `design-decisions.md` entry.

## An audited epic here
<a id="audited-here"></a>
<!-- when: adds=audited-runs -->

The user audits the whole grammar after the work the epic belongs to, so the phase owner settles nearly every decision about the language and logs it for that audit. These tests of what stays blocking hold this here:

- **Weaker checks.** Changing or deleting a row's witness so that it passes is one of them.
- **Language identity.** It changes phonology, orthography or singability, or touches one of the psychological themes of [purpose.md](../../docs/grammar/purpose.md) or a test in [feature-criteria.md](../../docs/meta/feature-criteria.md).
- **Overriding the user.** It goes against a `design-decisions.md` entry or a design goal of [purpose.md](../../docs/grammar/purpose.md) or [introduction.md](../../docs/grammar/introduction.md).

An option that makes a parse ambiguous is never taken, so it is not a decision.

## The ruling rules here
<a id="ruling-rules-here"></a>
<!-- when: adds=ruling-rules -->

Every blocking or review-later decision of an audited epic that does not stay blocking is settled by the phase owner and logged under one of these rules. A ruling on what the language accepts or means lands on its grammar row, with the page and the engine changed to match ([settling a difference](../../docs/meta/grammar-tables.md#settling)); the third column names the settling rule it applies.

| Rule | The decision | How it is settled |
|------|--------------|-------------------|
| `page-wins` | A page sentence rules out a form the parser takes, and the form is not one a learner would reach for. | The page wins: the row and the engine change to reject the form ([settling](../../docs/meta/grammar-tables.md#settling) rules 1, 3 and 4). |
| `rule-covers` | The page is silent, or teaches a reading the engine leaves out, and a rule it teaches gives the form a reading. | The row states the reading (`reads` or `solve`, encoded as its same-meaning form is) with an `accept` witness, the engine gains it, and the page says so (rules 6 and 7). |
| `no-reading` | The page is silent and no taught rule gives the form a reading. | A reservation row with status `open` and a reject witness, rendered into [unassigned-reserved.md](../../docs/meta/unassigned-reserved.md). It is `closed` only where an existing `design-decisions.md` entry already closes it. |
| `loosen-page` | The page's own rule bans a form a learner would reach for and names no cost, or the page disagrees with what it teaches elsewhere. | The row is `allowed` with the form as an `accept` witness, and the page changes (rules 1, 8 and 9). Always marked *flagged*. |
| `precedent` | It sets a general rule for a family of constructions. | As recommended, stated on the family row (its fields or traits). Always marked *load-bearing*. |
| `new-form`, `meaning`, `name`, `band` | The four review-later kinds: new learning, meanings, names, band. | As recommended; a `meaning` ruling follows settling rule 2. |

## Low confidence here
<a id="low-confidence-here"></a>
<!-- when: adds=low-confidence -->

- **A premise the work can test** is one such as: the witnesses pass, `engine-diff` stays clean outside the target, or the pair composes. A tripwire is an observation such as *more than two exceptions needed* or *a reject witness parses*.
- **Cheapest to reverse** means allow over reject, *open* over *closed*, no new sense over a new one, and the page's wording over new wording.

## The rulings ledger here
<a id="rulings-ledger-here"></a>
<!-- when: adds=the-rulings-ledger -->

- **The file** is [`src/grammar/agent-rulings.tsv`](../../src/grammar/agent-rulings.tsv). Its cells are `RULING_COLUMNS` in `src/grammar/rulings.ts`, with the meaning of each on the type below it.
- **Its check.** `npm run grammar-rows -- --rulings` checks the file and counts the unreviewed lines, and the build runs it. The owner names that count at the end of the phase.
- **In the audit,** the user undoes a ruling by changing its row, not by reverting a commit.
