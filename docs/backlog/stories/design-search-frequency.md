---
{
  "epic": "design-search.md",
  "after": [
    "design-search-cost"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
Frequency estimates, as designed in `design-search.md#frequency`: `data/job-frequency.csv`, the paid run that fills it, the band prior, and the robustness test that reads its spread.

Model the run on the [English helper eval](../../meta/procedures/english-helper-eval.md): a script that prints its estimated cost before it calls anything, a dry run that calls nothing, and a procedure page that owns when to run it. Each key is estimated five times in separate calls with the key order shuffled, and the row keeps the median, the lowest and the highest.

This story builds the spending guard of `design-search.md#spending`, which every later paid step reuses: the estimate printed first, the $100 cap, the refusal above it. Build and test everything against a small fixture of keys, then make the one full run. Under the cap the owner makes it without asking; an estimate over the cap parks the story for the user, and the owner never passes `--over-cap`. Speaker cost in `--cost` reads the file once it exists.

## Definition of Done

- `data/job-frequency.csv` has the columns of `design-search.md#frequency`, one row per classification key, and `parseCsv` reads it with its required columns.
- A script estimates each key from its section's agent summary, its English gloss and its band, five times in separate calls with the order shuffled, and writes the median and the spread.
- One guard, which each paid step of the script calls, prints the step's estimated cost in dollars before any call, proceeds under the cap of `design-search.md#spending`, and refuses above it unless given `--over-cap`; the cap is one constant.
- The estimate is priced at the model's rates from the table `npm run token-report` uses, and after a run the step prints what it spent beside the estimate.
- The script's dry run calls no model.
- A key with no row takes its band's median, `--cost` lists it as *estimated by band*, and a missing row fails nothing.
- `--cost` weights speaker cost and listener cost by the rate, and its first line no longer says frequency is missing.
- A move is reported as robust only when it stays an improvement with every estimate it reads at its `low` and again at its `high`, and a test shows a move that flips being reported as not robust.
- An estimate for a job not yet in the language is made the same way from its English job and returned to the caller, not written to the file.
- The file holds one full run's estimates, made under the cap, and the handoff records the run's estimate and what it spent.
- A procedure page, `docs/meta/procedures/design-search.md`, owns the run, its cost and when to rerun it, and `AGENTS.md` has rows for the data file and the procedure.
- `npm run verify -- --changed` passes.
