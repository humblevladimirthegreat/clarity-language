# English helper model eval (editors)

For whoever runs a paid eval of the English helper. The free metrics, the worklist and the loop are on [English helper quality](english-helper.md); the script's `--help` gives its flags and the ablation variants.

| Task | Load it with `npm run -s procedure -- english-helper-eval <task>` when you |
|------|------|
| `run-eval` | run the paid model eval or an oracle ablation, or compare two batches |

## Model eval (paid)
<!-- when: task=run-eval; runs=english-helper-eval -->

`npm run english-helper-eval -- --n 40 --seed 1` has a small model write the Ageben for a sample of checkpoint items from the helper prompt, with each item's own answers held out of the examples, and has a stronger model judge each draft that is neither an accepted answer nor a no-parse. The report gives the miss rate by level, compares self-contained and not-self-contained items, and lists the closest answer's unused words with their coverage label. Drafts and verdicts are cached by prompt, so a scoring fix reruns for free. It costs money: run it only when asked, and then run the smallest eval that answers the question. Reuse stored drafts as the baseline rather than rerunning it (`--only`, paired with `--compare`), start with a small balanced subset (20 items is usually enough), extend only when the result is ambiguous, and report the cost.

Run it every few rounds, or after a big grammar change, to check that *self-contained* still tracks real translation quality. If the two diverge, fix the metrics before going on.

A run writes over its own results file, and only the last run's drafts are reused. Copy `results.jsonl` aside before a run whose sample or prompt differs, if the old drafts are still wanted.

### Batches

A batch's numbers are in its report, not on this page. Two batches compare only when they share the sample, the prompt and the models: rerun a stored sample with `--only`, and pair the runs with `--compare`. Across a change of sample or models, read the direction only, and on 20 items a one-item difference is noise.

The batches led to the prompt's *common mistakes* block, which stopped drafts putting a comma between words.

### Oracle ablations {#oracle-ablations}

An ablation shows which kind of fix to build next. Each oracle variant adds one section to the prompt, built from the item's first accepted answer, and changes nothing else; `summaries` measures the section rules rather than finding the fix. Run a variant on the items of a stored plain run, naming them with `--only` (each row's `source` in `tmp/state/english-helper-eval/results.jsonl`), then `--compare`; the same `--n` and `--seed` give the same sample only while no checkpoint item has changed. A variant keeps its own results file and report, so the plain run is not paid for twice.

What the oracle ablations found, and what was built from it:

- **Self-contained measures the right thing, for half the problem.** Given the words, the not-self-contained items fall to the self-contained items' miss rate, and the self-contained items do not move under either oracle.
- **The missing words are closed forms, not roots.** Given the whole plan as a gloss, drafts still left out closed forms the prompt never spelled, which led to the prompt's closed-forms section.
- **What remains is order inside a construction.** With every word given, most misses put the words in the wrong order, which led to the [order rule](english-helper.md#decisions).

No ablation has been rerun since the closed-forms section and the order rule landed.
