# English helper model eval (editors)

For whoever runs a paid eval of the English helper. How the helper works, and what the free tests hold, is on [English helper quality](english-helper.md); the script's `--help` gives its flags.

| Task | Load it with `npm run -s procedure -- english-helper-eval <task>` when you |
|------|------|
| `run-eval` | run the paid model eval, or read or compare its results |

## Model eval (paid)
<!-- when: task=run-eval; runs=english-helper-eval -->

`npm run english-helper-eval -- --n 60 --seed 1` has a mid-size model write a gloss for a sample of [checkpoint items and wild sentences](english-helper.md#test-sets), spells each, and has a stronger model judge every one that is not an accepted answer. A checkpoint item's own answers are held out of its examples. A gloss that does not spell, or that the speller warns about, goes back once with the message, as a person would paste it back. It costs money: run it only when asked, and report the cost.

- **When:** after a change to the writing rules, the task text or the speller. A doc change needs none: the [coverage test](english-helper.md#regression-net) holds what it could break.
- **Tune on one seed, confirm on another.** `--seed 2 --skip 1` samples sentences the first sample did not hold. Numbers on the seed you tuned on flatter the change.
- **Leave the writer at its default.** The `fast` tier is not smart enough for this work: its misses are its own, and say little about the prompt.
- **Read the misses, not only the number.** `tmp/state/english-helper-eval/report.md` gives each miss with the judge's reason. On 60 sentences, a difference of two or three points is noise.
- **Nothing is paid for twice.** Each result is stored under its prompt, both models and the judge's instructions. A rerun spells the stored replies again, so it pays only for a sentence whose prompt changed, or whose gloss or warning a speller change made different.
- **The two sets answer two questions.** A checkpoint miss is the prompt's or the speller's: the grammar has the form, and the reference shows it. A wild miss may also be a word the lexicon lacks or a form no page teaches. Log those as gaps.

The reference goes in the system prompt, so after the first call the provider reads it from its cache, at a tenth of the price. The judge gets the same reference, so it knows what Ageben leaves unmarked (tense, gender, number) and how it says *he* or *my*.
