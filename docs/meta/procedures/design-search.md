# Design search (editors)

For whoever runs the design search's audit or its paid frequency estimates. What the audit's passes do and what its report holds is on [the audit](../design-search.md#audit); what the frequency file holds and how `--cost` reads it is on [frequency](../design-search.md#frequency); the spending guard every paid step shares is [spending](../design-search.md#spending); each script's `--help` gives its flags.

| Task | Load it with `npm run -s procedure -- design-search <task>` when you |
|------|------|
| `run-audit` | run an audit or `--gaps` and read the report, or ask for structural moves (paid) |
| `run-frequency` | run the paid frequency estimates, rerun them, or estimate a job not yet in the language |

## Running an audit
<a id="audit-run"></a>
<!-- when: task=run-audit; runs=design-search -->

`npm run design-search -- --audit` audits every searchable family in about 20 seconds, calls no model and needs no input; `--audit FAMILY…` audits only those. It changes no form: a recommendation reaches the language only as an [idea](ideas.md) the user decides on, which names the recommendation's id.

- **Read the first line first.** It gives how many of the backtest's measurable entries agree. Each miss is a place where the cost order and a past decision disagree, so weigh the ranking with it; `--backtest` prints the misses with their terms.
- **The ranking** is the report's body. An *improvement* lowers the first term that differs; a *trade* lowers a later term by raising an earlier one, and is the user's call; *not robust* is an improvement that does not hold on the low and high frequency estimates; *blocked* names the pin or the closed decision that stops it. An exceptions line says which of *move*, *allow* and *drop* it is: *allow* removes an exception so the rule holds, which needs no reason beyond the form being guessable.
- **Where the cost sits** ranks the families by each learner term, so you see where the exceptions are before reading what to do about them.
- **The lists after it** rank nothing: holes are forms the rules already predict, gaps are jobs that could become feature specs, and the lines a closed row keeps are never recommendations.
- **New** marks each recommendation the last run of the same scope did not make, so run the audit before a grammar change and again after it to see what the change opened.
- **Gaps alone.** `npm run design-search -- --gaps` prints only the gaps. Its realizer and English helper sources read reports under `tmp/state/`; when one is missing the report says so in a note and names the command that writes it (the eval is paid, by [its procedure](english-helper-eval.md)).
- **Structural moves (paid).** `--audit --structural` also asks a model for structural moves on the three families that cost most. It prints the estimate before any call; under the cap it runs without asking, a phase owner's run included, and above it refuses, and only the user passes `--over-cap`. Each proposal is printed *unverified*, since nothing has built it.

## Frequency run (paid)
<a id="frequency-run"></a>
<!-- when: task=run-frequency; runs=job-frequency -->

`npm run job-frequency` has a model estimate each classification key's rate, as uses per 1,000 sentences of everyday talk and journal writing, from its section's agent summary, its English gloss (its reader note and the jobs of the members it covers) and its band. Each pass shuffles the keys and asks for them in batches, so each of a key's five estimates comes from a separate call. It writes `data/job-frequency.csv`, one row per key with the median, the lowest and the highest.

- **Dry run first.** `npm run job-frequency -- --dry-run` prints the calls and the estimated cost, and calls no model.
- **The cost.** The guard prints the estimate before any call. Under the cap the run proceeds without asking, a phase owner's included; above it the run refuses, and only the user passes `--over-cap`. After the run it prints what it spent beside the estimate. The whole file costs about a dollar at the default model.
- **A fixture.** `--keys KEY…` estimates only those keys, and their rows replace theirs in the file; `--out FILE` writes elsewhere. Try a change to the prompt on a few keys before a full run.
- **A job not yet in the language.** `--job "ENGLISH" --band BAND` estimates it the same way from its English job, prints the rate and the spread, and writes nothing. Feature mode calls `estimateJob` for the same estimate. A [hole](../design-search.md#holes) takes its set's rate, and this is how to estimate its predicted job on its own.

### When to rerun

Rerun the whole file when the classification keys change by more than a few (a family's keys split or merge), when a key's section moves to another band, or when the prompt or the model changes; a key added since the run takes its band's median until then, and `--cost` lists it as *estimated by band*. A few new keys are estimated with `--keys`. Commit the file with the run's printed estimate and spend in the commit message.
