# Design search: a helper that proposes language features and better slots for the ones we have

**Status:** READY, 2026-12-17. User decisions 2026-12-17: (1) the helper is a pipeline with a solver in the middle and the real parser as its oracle, not one solver that holds the whole grammar; (2) live assignments are in play, so it may propose swapping or evicting a feature that sits in a poor slot, and the work of a migration counts as no cost; (3) learner cost is the main consideration, exceptions above all, and speaker cost comes second; listener cost and singability are reported; (4) frequency comes from a model's estimates, since there is no corpus yet; (5) solver-searched moves are spelling, cell and exponent moves, and a structural move is proposed by a model and only verified; (6) the lexicon's roots are out of scope; (7) the pinned list of [what never moves](#pins); (8) a rejected alternative turned down for the language's aims is tagged and left out of the backtest; (9) it mines gaps but invents no psychological feature; (10) a suggestion becomes an idea file with a draft row change, on request, and nothing queues a language change; (11) paid model use is for finalists only, behind a flag; (12) the solver is Clingo, and no new solver library is added; (13) the helper audits the grammar as it stands and recommends changes with no particular change in view, and that audit is its main mode; (14) the first stage of the epic `forms-from-rows.md` lands first, so a move that only changes spellings is built and judged in one process and is unpaid; (15) a paid step whose printed estimate is under $100 runs without asking, a run's included, one above it refuses without a flag, and the first real dossier is the user's own command.

**Related:** [grammar tables](../../meta/grammar-tables.md) ([rows](../../meta/grammar-tables.md#rows), [functions that stay](../../meta/grammar-tables.md#functions-that-stay), [tools](../../meta/grammar-tables.md#tools), [changing a family with rows](../../meta/grammar-tables.md#changing)), [unassigned and reserved forms](../../meta/unassigned-reserved.md), [grammar exceptions](../../meta/grammar-exceptions.md), [design decisions](../../meta/design-decisions.md), [feature criteria](../../meta/feature-criteria.md), [solver](../../meta/solver.md), [realizer](../../meta/realizer.md), [retie](../../meta/procedures/retie.md), [fresh-reader test](../../meta/procedures/fresh-reader.md), [English helper](../../meta/procedures/english-helper.md), [ideas](../../meta/procedures/ideas.md), [phonotactics](../../grammar/intermediate/phonotactics.md), [singability](../../grammar/advanced/singability.md), the letter cheat sheets ([vowels](../../grammar/cheat-sheets/vowels.md), [consonants](../../grammar/cheat-sheets/consonants.md)); code `src/grammar/` (`types.ts`, `index.ts`, `expand.ts`), `src/interpret/solve-clingo.ts`, `scripts/engine-diff.ts`, `scripts/unassigned-rows.ts`, `scripts/grammar-exceptions.ts`; the row counter `count-rows.ts` and the audit `metrics.md` in the idea folder `grammar-simplification/`; the epic `trait-tables.md`.

**Order:** after stories `forms-word-grammar` and `forms-word-drill` of the epic `forms-from-rows.md`: each story here that reads the inventories or builds a candidate names the story it waits on. Nothing here waits on the word-shape stories (`forms-shape-terms` to `forms-number-shapes`), the fragment stories, or `forms-role-letter-readers`: the role letters are pinned, and a searched move on a set the drill does not report as row-driven is *not buildable* ([who builds a candidate](#building)).

**Areas:** `tooling`

**Design authority:** none. This epic builds tools and changes no form and no reading. What the tools suggest is an idea file, and a suggestion reaches the language only as an epic or story of its own that the user decides on.

## Problem

Where a new feature goes, and which spelling it takes, is decided by hand, one case at a time. Five questions come up in every such decision, and no tool answers any of them.

1. **Is it already sayable?** A feature may need no form at all, only a recipe. Nothing searches for the route.
2. **Which slots are free, and which fit?** The reservation rows list every spelling with no reading (108 open and 73 closed rows in the audit `metrics.md`, 2026-12-07), but nothing ranks them for a given job, and nothing spots an open cell whose neighbours already predict its reading.
3. **What would it cost?** There is no measure of what a design costs a learner or a speaker, so two options are weighed by feel. The audit's counter (`count-rows.ts`) counts rows, exceptions and functions per family, but it sits in an idea folder and scores no change.
4. **What would it break?** `npm run engine-diff` shows what a change did to the doc examples. It cannot judge a change that respells live forms, because every respelled example then counts as a difference.
5. **Are the slots we already use well spent?** Nothing looks for a frequent job on a long form beside a rare job on a short one, or for a paradigm that one swap would make regular.

The fifth question is the one nobody asks, because asking it takes a change to consider. A design that has grown one decision at a time holds choices that were right when made and are poor now, and only a pass over the whole grammar finds them.

## Goals

1. An audit of the grammar as it stands, run with no input and no change in view, that recommends changes: swaps, evictions, exceptions that could go, cells worth filling.
2. A cost report that scores the current language and any candidate change, in terms a learner and a speaker would feel.
3. An oracle that says what a candidate breaks, including a candidate that moves live spellings.
4. A feature mode that takes a feature the user names and returns the ways to implement it, the cheapest first.
5. A gap list of jobs the language says badly or not at all.
6. A dossier for each suggestion the user asks to see: an idea file with the scores, the oracle's result and a draft row change.

## Non-goals

- **The lexicon.** Roots keep their own generator and seeds ([lexicon](../../meta/procedures/lexicon.md)). A root is occupied space the search must not collide with, and never a thing it moves.
- **Inventing psychological features.** Whether a feature serves the language's aims is judged by a person against the [feature criteria](../../meta/feature-criteria.md). The tools find gaps and holes; they do not propose a new bias to mark.
- **Changing the language.** No tool here edits a row, a page or the parser on `main`, writes an epic, or sets a priority.
- **A solver that enumerates structure.** Order, hosting and reach live partly in functions the rows only name, so no solver searches them ([structural moves](#structural)).
- **A new solver library.** Clingo is already a dependency. A faster allocator is a later story, and only if the measured one is too slow.
- **A real corpus.** Frequency is estimated. The data file marks each row's source so corpus counts can replace estimates later.

## The pipeline
<a id="pipeline"></a>

One script, `npm run design-search`, with a mode per stage. Each mode's output is a report under `tmp/`, and only the [dossier](#dossier) writes a tracked file.

| Mode | Does | Paid |
|------|------|------|
| `--audit` | audits the whole grammar and ranks what it recommends ([the audit](#audit)) | no |
| `--cost` | scores the language, a family, or a candidate against its base ([cost](#cost)) | no |
| `--holes` | lists open cells whose neighbours predict a reading ([holes](#holes)) | no |
| `--gaps` | lists jobs said badly or not at all ([gaps](#gaps)) | no |
| `--moves FAMILY` | prints the moves the search finds on one family ([moves](#moves)) | no |
| `--facts [FAMILY…]` | writes the form space as Clingo facts ([the form space](#form-space)) | no |
| `--feature FILE` | returns the ways to implement a named feature ([feature mode](#feature)) | no |
| `--backtest` | holds the metric to past decisions ([backtest](#backtest)) | no |
| `--build N` | builds the top N candidates and runs the [oracle](#oracle) on each | only for a [structural move](#structural) |
| `--dossier ID` | writes a built candidate up as an idea file ([dossier](#dossier)) | yes |

The frequency estimates are a paid run of their own ([frequency](#frequency)). No paid step runs in the build or `npm test`, and the default of every mode calls no model.

### Spending
<a id="spending"></a>

Every paid step calls `claude -p` on the user's account, as the [English helper eval](../../meta/procedures/english-helper-eval.md) does, and all of them share one guard.

- **The estimate comes first.** A paid step prints its estimated cost in dollars before it calls anything, priced at its model's rates from the table `npm run token-report` already prices calls with.
- **Under the cap it proceeds.** An estimate under $100 runs without asking. This is the user's standing answer to the Spending decision for these steps, so a phase owner makes such a run inside a story without parking.
- **Over the cap it refuses,** naming the estimate, unless the call carries `--over-cap`. A phase owner never passes that flag: an estimate over the cap parks the story for the user.
- **The cap is one constant** the guard reads, so the user changes it in one place.
- **`--build` of structural moves takes its N from the caller.** It has no default, since its cost grows with N and no run has measured one build yet. The first builds record their real cost, and the estimate uses that from then on.
- **The fresh-reader test refuses inside a run** by its own rule ([fresh-reader test](../../meta/procedures/fresh-reader.md)), and nothing here changes that. So a real dossier is written by the user's own command, outside a run, once the stories have landed.
- **After a run,** the step prints what it spent beside what it estimated.

## The audit
<a id="audit"></a>

`npm run design-search -- --audit` takes no input. It reads the grammar as it stands and recommends changes nobody asked about. It is the helper's main mode, and the other modes are its parts run alone.

It makes five passes, and each recommendation names the pass it came from.

| Pass | Recommends |
|------|------------|
| **Slots** | each [move](#moves) the search finds on live readings: a cell swap, an exponent swap, an eviction |
| **Exceptions** | for each exception the [cost](#cost) counts, the cheapest change that would remove it ([below](#audit-exceptions)) |
| **Holes** | each [paradigm hole](#holes) whose predicted job has an estimated frequency worth a form |
| **Gaps** | each [gap](#gaps), as a job that could become a feature spec |
| **Structure** | only with `--structural`, and paid: a model's proposals for the families that cost most ([structural moves](#structural)) |

### Removing an exception
<a id="audit-exceptions"></a>

Exceptions are the term the cost ranks first, so the audit takes each one in turn and asks what would make it go. It tries three changes and reports each that the oracle's first step does not refuse:

- **Move it:** a slot move after which the paradigm's rules predict the cell.
- **Allow it:** give the excepted cell the reading its paradigm predicts. An exception that only closes a guessable form is the commonest case, and allowing an intuitive form needs no further reason.
- **Drop it:** remove the reading that departs from the rule, when another route says the same and the audit can name it.

An exception whose row is `closed` is reported with its decision and is never a recommendation: the audit says which decision keeps the exception, and what the exception costs.

### The report

- **One ranking.** The report opens with the recommendations of every family together, in the [order](#cost) the cost gives: improvements first, by the highest term each lowers, then trades, then moves that are not [robust](#frequency), then what a pin or a *closed* cell blocked.
- **Where the cost sits.** Next, the families ranked by each learner term, so the user sees which parts of the grammar carry the exceptions before reading what to do about them.
- **Its first line** gives the [backtest](#backtest)'s agreement, so nobody reads a ranking without knowing how well the metric fits the decisions already made.
- **Ids.** Each recommendation has an id that `--build` and `--dossier` take.
- **What is new.** The audit saves its recommendations under `tmp/state/`. A later run marks each recommendation the last run did not make, so an audit after a grammar change shows what that change opened.
- **Scope.** `--audit FAMILY…` audits only those families. With no family it audits all of them, and it names each family it skipped as *not searchable* with the reason.

The audit is unpaid and repeatable: the same tree and the same frequency file give the same report. Nothing runs it on a schedule; the user asks for it.

## Cost
<a id="cost"></a>

A design's cost is a list of terms, compared in a fixed order and never summed into one number.

| Order | Term | Counted from |
|-------|------|--------------|
| 1 | **Exceptions** | every entry of [grammar exceptions](../../meta/grammar-exceptions.md) (word-rule exceptions, partner and template-item `except`, pair exceptions); each key where a member row's traits differ from its family's; each cell of a paradigm that its paradigm's rules do not predict |
| 2 | **Rules** | construction rows as written, so a set row that writes out a whole paradigm counts once; word rules; each function a predicate row names, since a rule held as code is a rule no pattern states |
| 3 | **Inventory** | each new pairing of a letter, vowel or ending with a meaning, beyond those the letter cheat sheets and the vowel series already teach; each closed word |
| 4 | **Speaker cost** | syllables of each construction's form times its job's [frequency](#frequency) |
| — | Listener cost (reported) | pairs of live forms one sound apart in the same position, weighted by frequency |
| — | Singability (reported) | the measures [singability](../../grammar/advanced/singability.md) states, counted over the changed forms |

Terms 1 to 3 are the learner's cost and term 4 the speaker's.

- **An improvement** lowers a term and raises none above it. It is ranked by the highest term it lowers, then by how much.
- **A trade** lowers a term by raising one above it, such as a shorter form bought with an exception. A trade is never ranked among improvements. It is listed apart, with both sides shown.
- **The two reported terms** rank nothing. A candidate that worsens one says so in its line.

The counter starts from `count-rows.ts`, moved out of the idea folder with `git mv` into the script's library. `--cost` prints the terms for the whole language and per family. Given a candidate, it prints each term before and after.

A paradigm's **dimensions** are what make "predicts" countable: which exponent marks which value. They come from the inventories of the epic `forms-from-rows.md` (each member's set and job), and from the set rows and the traits where those state them. A family whose dimensions no row states is listed by `--cost` as *not searchable*, and its cells count under terms 2 and 3 only. The form-space story adds the dimensions for such a family as a literal table beside the rows, and each addition is checked against the family's accept witnesses.

## Frequency
<a id="frequency"></a>

Frequency is a model's estimate, held in `data/job-frequency.csv`, one row per classification key (the key every construction row already states).

| Column | Holds |
|--------|-------|
| `key` | the classification key |
| `rate` | the median estimate, as uses per 1,000 sentences of everyday talk and journal writing |
| `low`, `high` | the lowest and highest of the run's estimates |
| `source` | `model`, or `corpus` once counts exist |
| `model`, `date` | what estimated it, and when |

- **The run.** For each key the model gets its section's agent summary, its English gloss and its band, and answers with a rate. Each key is estimated five times in separate calls, with the key order shuffled. The row keeps the median and the spread.
- **The band prior.** The prompt states the band, since Beginner forms should be the cheapest to say. A key with no row takes its band's median and is listed by `--cost` as *estimated by band*. A missing row fails nothing.
- **The spread is used.** A move whose rank depends on a frequency is **robust** only when it stays an improvement with every estimate it reads set to its `low`, and again to its `high`. A move that is not robust is listed apart and never built.
- **A feature not yet in the language** has no key. Feature mode and the hole finder ask for its estimate in the same way, from its English job, and keep it with the candidate.

A procedure page owns the run, its cost and when to rerun it.

## The form space
<a id="form-space"></a>

The search reads a generated model of the closed forms, never the parser's code: the inventories of the epic `forms-from-rows.md`, the reservation rows, and the base parser's verdict on each spelling. `--facts` writes it as Clingo facts, family by family.

- **A cell** is one spelling in one position: its letter, its vowels, its ending, and where it sits.
- **A cell's state** is one of: *live* (an `allowed` row, with its key, band and frequency), *open* (an `open` reservation row), *closed* (a `closed` reservation row, with its decision), *taken* (a root, a compound, or any spelling the base parser accepts), or *free* (the base parser rejects it and no row names it).
- **Hard constraints,** which no candidate may break: [phonotactics](../../grammar/intermediate/phonotactics.md), the orthography invariants, no collision with a *taken* cell, and the pins.

### What never moves
<a id="pins"></a>

- The phonology and the orthography invariants.
- The ten part-of-speech letters and what each means.
- The root the language's name is tied to.
- Every form a Claritish lesson drops into English, read from `data/claritish-keywords.csv`, since each carries a sounds-like keyword.
- A *closed* cell. A move that would need one reports the decision in its way, such as *blocked by D-38*, and stops there. Reopening it is the user's.

The pins are data, in one file the script reads, so adding or lifting one is a one-line change.

### Paradigm holes
<a id="holes"></a>

`--holes` lists each *open* or *free* cell that a paradigm's rules already predict: every exponent it is built from has a meaning in that paradigm, and its neighbours along each dimension are live. Each line gives the predicted reading in English, the cell's cost terms (a predicted cell adds no exception and no inventory), and an estimated frequency for the predicted job. A hole is a candidate feature a learner could guess. Whether it is worth having is still the user's call.

## The oracle
<a id="oracle"></a>

The oracle judges one candidate. A **candidate** is an inventory: the closed spellings as the move would leave them (the epic `forms-from-rows.md`). A structural candidate is a branch in a unit worktree as well, since it changes code.

1. **Before any build,** it checks each new spelling against the base: the parser rejects it in the position it would take, `npm run unassigned-rows -- --taken` names no *closed* row for it, and it is no root or compound. The search calls this step on every candidate.
2. **Built,** each recorded sentence of `npm run engine-diff` is respelled from the base inventory to the candidate's with the respeller of `forms-from-rows.md#respeller`, the engines run on it under the candidate's inventory, and each sentence is compared with its own record. `engine-diff` gains a `--forms FILE` flag for this.

| Verdict | Means |
|---------|-------|
| *same* | the respelled sentence reads as the old one did |
| *changed* | it reads differently; a failure unless the candidate declares that reading change |
| *lost* | it no longer parses |
| *gained* | a sentence the base rejected now parses, outside the candidate's own accept witnesses |

3. **A sweep** then puts each new or moved form into every accept witness of its family and of each family that is its partner, and checks that each result parses to the one reading the candidate states or is rejected. The sweep runs to a time budget and prints how much of it ran, so a cut-short sweep never reads as a full one.

A candidate passes with no *changed*, *lost* or *gained* line it did not declare. The oracle prints the count per verdict, and five examples of each failure.

### Who builds a candidate
<a id="building"></a>

- **A searched move** (a fill, a cell swap, an exponent swap, an eviction) only changes spellings. Its candidate is an inventory in memory, and the script builds and judges it in one process, with no worktree and no model. The search loop calls this as often as it needs.
- **A structural move** changes code. A `worker` agent builds it in a unit worktree from the proposal, and the oracle runs there. This is the only paid part of `--build`.

Either way the oracle judges the result, and the search never trusts a build it did not check. Until every set passes the drill of `forms-from-rows.md#drill`, a searched move on a set that is not yet row-driven is reported as *not buildable*, with the set's name.

## Moves
<a id="moves"></a>

The [audit](#audit) and feature mode search the same moves. Clingo searches four of them.

| Move | Does |
|------|------|
| **Fill** | gives a job an *open* or *free* cell |
| **Cell swap** | two live readings of one paradigm trade spellings |
| **Exponent swap** | two values of a dimension trade the letter, vowel or ending that marks them, across the whole paradigm |
| **Evict** | a live reading gives its cell to another job and takes a *free* one |

- **The program.** For one family, the facts are its cells, its jobs with their frequencies, and the hard constraints. The solver chooses which cell each job takes and which rules describe the result: a rule pairs an exponent with a value, and a cell no chosen rule predicts is an exception. So one solve finds an assignment together with its shortest description.
- **The order.** The four ranked cost terms are four `#minimize` priority levels, exceptions highest, which is Clingo's own lexicographic order. No weight is set anywhere.
- **The neighbourhood.** A run searches one family, or two that share a position, with every other cell fixed. `clingo-wasm` fails on a program over about 1 MiB (`MAX_PROGRAM_BYTES`, `src/interpret/solve-clingo.ts`), and a run that would pass it is split and says so.
- **The check on the program.** The solver's cost for a family's current assignment equals what `--cost` prints for that family, and a test holds the two together.
- **The loop.** The solver proposes, the oracle's first step refuses, and each refusal goes back as a constraint until a candidate stands or none is left.

The audit searches every move but the fill, which needs a job to place; feature mode supplies one. Migration is no term of the cost, so a move is never held back because it respells many examples. The number of doc examples a move respells is printed for information, from `node scripts/find.mjs --count`.

### Structural moves
<a id="structural"></a>

A move that changes order, hosting, reach, or which word class carries a feature, or that merges or splits two paradigms, is not searched. With `--structural`, the audit asks a model for such moves on one family, given the family's rows, its cost terms and its exceptions. Each proposal is a candidate like any other: `--cost` scores it once it is built, and the oracle judges it. A structural proposal that was not built is marked *unverified* wherever it is printed.

## Backtest
<a id="backtest"></a>

The *Rejected alternatives* of [design decisions](../../meta/design-decisions.md) are past choices between a chosen design and one turned down. `--backtest` holds the metric to them.

- **Tags.** Each rejected alternative is tagged in a data file: `measurable` when it was turned down for a cost the terms could see (a collision, an exception, a longer form), `aims` when it was turned down for compassion, rationality or empowerment, and `not encodable` when no candidate can state it. Only `measurable` ones are scored.
- **The score.** For each, the chosen design and the rejected one are scored as candidates. The backtest **agrees** when the chosen one costs no more, by the [order](#cost).
- **A miss** is reported with both lists of terms. It means one of two things, and the report does not pick: the metric lacks a term, or the decision deserves a second look. A miss changes neither the metric nor the decision without the user.

The [audit](#audit) prints the backtest's agreement in its first line.

## Feature mode
<a id="feature"></a>

A **feature spec** is a small file the user writes or dictates: the English job in a sentence, three or more English examples, the values it contrasts when it is a paradigm, and its band. `--feature FILE` returns the routes, cheapest first.

1. **Already sayable.** The [English helper](../../meta/procedures/english-helper.md) suggests Ageben for each example, the parser and the reader confirm each suggestion, and the report gives each route's syllable count and the sections that teach it. A route here means the feature may be a recipe for the recipe track and no form at all.
2. **A hole.** Each [paradigm hole](#holes) whose predicted reading matches the job.
3. **A fill,** then **an eviction,** from the [moves](#moves), with the job's estimated frequency.

Each route carries its cost terms. The report ends with the [feature criteria](../../meta/feature-criteria.md) as an unanswered checklist, since those are the user's to judge.

### Gaps
<a id="gaps"></a>

`--gaps` lists jobs that could become feature specs, from four sources, each line naming its source:

- constructions the realizer cannot write (`gap` on a row, and the gaps `npm run round-trip` reports);
- English the helper failed on, from the last [English helper eval](../../meta/procedures/english-helper-eval.md) report on disk;
- recipes on the `say-*.md` pages whose Ageben runs much longer than their English, by syllables;
- *open* reservation rows, with their notes.

## Dossier
<a id="dossier"></a>

`--dossier ID` writes one built candidate as an idea file in `docs/backlog/ideas/`, per [ideas](../../meta/procedures/ideas.md). It holds:

- the move in a sentence, and the route that led to it;
- each cost term before and after, whether it is an improvement or a trade, and whether it is robust;
- the oracle's counts, and the sweep's coverage;
- the number of doc examples it respells and the exact `find.mjs` command that rewrites them;
- each design decision it touches, and each pin or *closed* cell near it;
- the draft: the candidate's inventory change and row change, and its branch name when it is structural;
- **the simulated learner.** A model drafts the paragraph and two examples the [easy to use](../../meta/feature-criteria.md#easy-to-use) criterion asks for, and the [fresh-reader test](../../meta/procedures/fresh-reader.md) runs on that draft in the candidate's worktree. The dossier gives the share of the candidate's witnesses the fresh reader predicted, and the draft itself;
- the feature criteria, unanswered.

The dossier is where the tools stop. Turning one into an epic is the user's word, as for any idea.

## What lands where

A new engine page, `docs/meta/design-search.md`, owns the cost terms, the form space, the pins, the oracle's verdicts and the moves. A new procedure page, `docs/meta/procedures/design-search.md`, owns running an audit, a feature search, the frequency run and a dossier. `AGENTS.md` gains their rows and the row for `data/job-frequency.csv`. Each story adds the part of those pages it builds.

## Stories

In build order; each story's `after` names what it waits on, in this epic or in `forms-from-rows.md`. Each cites its section above.

| Story | Builds |
|-------|--------|
| `design-search-cost` | [Cost](#cost): the counter moved and extended, the terms, `--cost` for the language, a family and a candidate; speaker cost unweighted until frequency lands |
| `design-search-frequency` | [Frequency](#frequency): the data file, the paid run and its procedure, the band prior, robustness |
| `design-search-oracle` | [The oracle](#oracle): `engine-diff --forms`, the check before a build, the sweep and its budget, a searched move built [in one process](#building) |
| `design-search-form-space` | [The form space](#form-space): the facts, the pins file, dimensions for families that state none, and `--holes` |
| `design-search-backtest` | [Backtest](#backtest): the tags, the encodable pairs, the report |
| `design-search-moves` | [Moves](#moves): the Clingo program, the loop with the oracle, the moves of one family printed |
| `design-search-audit` | [The audit](#audit): the five passes, [removing an exception](#audit-exceptions), the one ranking, the saved run, [gaps](#gaps), and [structural moves](#structural) |
| `design-search-feature` | [Feature mode](#feature) |
| `design-search-dossier` | `--build` for a [structural move](#building), the simulated learner, and the [dossier](#dossier) |

## Open decisions

None.
