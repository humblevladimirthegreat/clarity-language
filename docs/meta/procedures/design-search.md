# Design search (editors)

For whoever runs the design search's audit, a feature search, its builds and dossiers, or its paid frequency estimates. What the audit's passes do and what its report holds is on [the audit](../design-search.md#audit); how feature mode finds and orders its routes is on [feature mode](../design-search.md#feature); how a build runs and what a dossier holds is on [who builds a candidate](../design-search.md#building) and [dossier](../design-search.md#dossier); what the frequency file holds and how `--cost` reads it is on [frequency](../design-search.md#frequency); the spending guard every paid step shares is [spending](../design-search.md#spending); each script's `--help` gives its flags.

| Task | Load it with `npm run -s procedure -- design-search <task>` when you |
|------|------|
| `run-audit` | run an audit or `--gaps` and read the report, or ask for structural moves (paid) |
| `run-feature` | write a feature spec, run `--feature` on it and read its routes |
| `run-dossier` | build the audit's top candidates, write one up as a dossier, or decide what to do with a dossier |
| `run-frequency` | run the paid frequency estimates, rerun them, or estimate a job not yet in the language |

## Running an audit
<a id="audit-run"></a>
<!-- when: task=run-audit; runs=design-search -->

`npm run design-search -- --audit` takes under two minutes and calls no model. It changes no form: a recommendation reaches the language only as an [idea](../../../.runner/node_modules/story-runner/docs/ideas.md) the user decides on, which names the recommendation's id.

- **Read the first line first.** It gives how many of the backtest's measurable entries agree. Each miss is a place where the cost order and a past decision disagree, so weigh the ranking with it; `--backtest` prints the misses with their terms.
- **The ranking** is the report's body. An *improvement* lowers the first term that differs; a *trade* lowers a later term by raising an earlier one, and is the user's call; *not robust* is an improvement that does not hold on the low and high frequency estimates; *blocked* names the pin or the closed decision that stops it. An exceptions line says which of *move*, *allow* and *drop* it is: *allow* removes an exception so the rule holds, which needs no reason beyond the form being guessable.
- **Where the cost sits** ranks the families by each learner term, so you see where the exceptions are before reading what to do about them.
- **The lists after it** rank nothing: holes are forms the rules already predict, gaps are jobs that could become feature specs, and the lines a closed row keeps are never recommendations.
- **New** marks each recommendation the last run of the same scope did not make, so run the audit before a grammar change and again after it to see what the change opened.
- **Gaps alone.** `npm run design-search -- --gaps` prints only the gaps. When a source's report is missing, a note names the command that writes it; the English helper's eval is paid, by [its procedure](english-helper-eval.md).
- **Structural moves (paid).** `--audit --structural` also asks a model for structural moves on the three families that cost most. Under the [cap](../design-search.md#spending) it runs without asking, a phase owner's run included; over it, only the user passes `--over-cap`. Each proposal is printed *unverified* until it is built and passed ([building and writing a dossier](#dossier-run)).

## Searching for a feature
<a id="feature-search"></a>
<!-- when: task=run-feature -->

`npm run design-search -- --feature FILE` takes a feature you name and returns the ways to implement it, the cheapest first. It calls no model and changes no form; a route reaches the language only as an [idea](../../../.runner/node_modules/story-runner/docs/ideas.md) the user decides on, which names the route.

**The spec** is a small text file of `key: value` lines; a line starting with `#` is a comment.

```
job: Say that something moves toward a place already named.
band: intermediate
examples:
- The dog runs toward there.
- She walks toward it.
- They swim toward there.
values: toward, there
families: hooks
rate: 2 (low 1, high 3)
```

- **Required:** `job:`, the English job in one sentence; `band:`, `beginner`, `intermediate` or `advanced`; and `examples:`, with three or more English examples on `- ` lines under it.
- **When it is a paradigm,** `values:` lists the values it contrasts, in English, as the [holes](../design-search.md#holes) and the dimensions name them (`toward, there`). A fill then goes where a paradigm's dimensions hold those values.
- **`families:`** narrows the hole and fill search to those families; with none it searches every searchable one, which takes longer.
- **`rate:`** is the job's estimated uses per 1,000 sentences, from `npm run job-frequency -- --job "ENGLISH" --band BAND` ([below](#frequency-run)), with its spread as `(low L, high H)`. With none the report uses the band's median and says so.

**The report.**

- **The routes**, cheapest first by the [cost order](../design-search.md#cost), each with what it adds to every ranked term. *Already sayable* lists, for each example, the shortest Ageben the English helper suggests that the parser and the reader confirm, with its syllables and the sections that teach it: that route needs no form, only a recipe on the recipe track. A *hole* is a cell the rules already predict for the job; a *fill* gives the job a free or open cell; an *evict* moves a live reading to a free cell so the job takes its place. A fill with `+1` exceptions is a cell no rule predicts for the job.
- **The feature criteria** close the report as an unanswered checklist. The tool judges none of them; they are yours, by [feature criteria](../feature-criteria.md).

## Building and writing a dossier
<a id="dossier-run"></a>
<!-- when: task=run-dossier; runs=design-search -->

A dossier is where the design search stops. It writes up one built candidate as an [idea](../../../.runner/node_modules/story-runner/docs/ideas.md) for you to decide on. The tools never take it further: they set no priority and write no epic.

1. **Audit.** Run `npm run design-search -- --audit` (add `--structural` for the paid structural proposals). The audit saves its buildable candidates, ranked, for the build.
2. **Build.** Run `npm run design-search -- --build N`.
   - **Searched candidates.** With no N it builds the top 3, and calls no model.
   - **Structural candidates.** `--build N --structural` builds the top N structural proposals, and N is required. Each one is a paid `worker` agent in a unit worktree, which the build leaves in place for the dossier.
   - **The cap.** Under the [cap](../design-search.md#spending) the build runs without asking. Over it, only you pass `--over-cap`.
3. **Write it up.** Run `npm run design-search -- --dossier ID` with a build's id. It writes `docs/backlog/ideas/design-search-<id>.md`.
   - **The simulated learner.** Add `--learner` for [it](../design-search.md#dossier). This step is paid, under the same cap.
   - **Outside a run.** The learner refuses inside a run, so a real dossier is always your own command, never a phase owner's. A story builds and tests these steps against recorded replies only.

**What you do with a dossier.** Read it as you would any idea:

- **The cost terms and the oracle's counts** say whether the move is worth anything and whether it breaks a reading.
- **The touched decisions and nearby pins** say what it would reopen.
- **The simulated learner's share** says whether the draft teaches the form.
- **The feature criteria** at its end are yours to answer.

Then turn it into an epic, edit it, or drop it, by [ideas](../../../.runner/node_modules/story-runner/docs/ideas.md#dropping-and-cutting-back). Delete a structural build's worktree with `npm run unit-worktree -- remove build-<id>` once you no longer need its branch.

## Frequency run (paid)
<a id="frequency-run"></a>
<!-- when: task=run-frequency; runs=job-frequency -->

`npm run job-frequency` has a model estimate each classification key's rate, as uses per 1,000 sentences of everyday talk and journal writing, from its section's agent summary, its English gloss (its reader note and the jobs of the members it covers) and its band. Each pass shuffles the keys and asks for them in batches, so each of a key's five estimates comes from a separate call.

- **Dry run first,** with `--dry-run`, for the estimated cost.
- **The cost.** Under the [cap](../design-search.md#spending) the run proceeds without asking, a phase owner's included; over it, only the user passes `--over-cap`. The whole file costs about $3 at the default model.
- **A fixture.** Try a change to the prompt on a few keys before a full run, with `--keys` and `--out`.
- **A job not yet in the language.** `--job "ENGLISH" --band BAND` prints its rate and spread. Give it to a feature spec as its `rate:` line ([searching for a feature](#feature-search)). A [hole](../design-search.md#holes) takes its set's rate, and this is how to estimate its predicted job on its own.

### When to rerun

Rerun the whole file when the classification keys change by more than a few (a family's keys split or merge), when a key's section moves to another band, or when the prompt or the model changes; a key added since the run takes its band's median until then, and `--cost` lists it as *estimated by band*. A few new keys are estimated with `--keys`. Commit the file with the run's printed estimate and spend in the commit message.
