# Design search frequency run (editors)

For whoever runs the paid frequency estimates of the design search. What the file holds and how `--cost` reads it is on [design search](../design-search.md#frequency); the spending guard every paid step shares is [spending](../design-search.md#spending); the script's `--help` gives its flags.

| Task | Load it with `npm run -s procedure -- design-search <task>` when you |
|------|------|
| `run-frequency` | run the paid frequency estimates, rerun them, or estimate a job not yet in the language |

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
