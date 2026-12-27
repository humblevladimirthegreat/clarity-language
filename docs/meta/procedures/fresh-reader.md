# Fresh-reader and guess tests (editors)

For whoever runs one of the two paid tests in which a model stands in for a learner. Each script's `--help` gives its flags.

- **The fresh-reader test** asks whether a section teaches its rule. A model reads the section as a learner does, predicts sentences the grammar accepts and rejects, and the parser scores the predictions. It is the one check that reaches a rule a section states softly, with no row citing it.
- **The guess test** asks whether a form can be guessed. Its readers have never been told what the form means, whether the language has it or an idea proposes it, and say what they take it for. No section that teaches the form is shown, and a second model judges the answers, since the parser can't say what a form with no reading would mean.

| Task | Load it with `npm run -s procedure -- fresh-reader <task>` when you |
|------|------|
| `run-test` | run the fresh-reader test on some sections, or read its report |
| `run-guess-test` | run the guess test on some forms, or read its report |

## Running the fresh-reader test
<!-- when: task=run-test; runs=fresh-reader -->

**When.** Only when the user asks for it: after a section's prose is rewritten, or when a section seems to teach more or less than its rows check. Name the sections, `npm run fresh-reader -- clause.md#adjective-detail-w`, or take those changed since a revision with `--changed REV` (the sections `npm run changed-sections` lists). Start with a few sections and widen only when the findings call for it.

**Who pays.** Each section is at least one `claude -p` call on the user's account, so the user decides each run and its size. The command refuses to run inside a run or under `npm run verify`, and nothing in the build or `npm test` calls it; an agent never starts it unasked. `--dry-run` prints each prompt and makes no call: run it first to see what the model reads. Replies are recorded by model and prompt under `tmp/state/fresh-reader/`, so a rerun after a change to the scoring costs nothing; `--fresh` calls again. The report ends with the calls made and what they cost, and the reply to the user gives that cost.

**What the model sees.** The agent summaries of the reading path up to the section, as [`outline --summaries`](../grammar-docs.md#agent-summaries) gives them, then the section's prose, tables and examples. It never sees the section's own summary or row block. A section on a page off the reading path has no such path, so the command refuses a named one and skips a listed one.

**Scoring.** The parser accepts or rejects each predicted sentence. A prediction that uses a word the lexicon lacks is dropped and asked for again, at most `--retries` times. The report, `tmp/state/fresh-reader/report.md`, lists each mismatch with the section sentence it rests on, and prints the English the model expected beside the parser's reading, for a person to compare; that comparison is not scored.

## What a fresh-reader finding means
<!-- when: task=run-test -->

A mismatch is a place to look, not a verdict. The prose is wrong, the engine is wrong, or the model misread; the report does not say which, and the command fixes nothing. Read the section sentence the prediction rests on:

- **The prose says more or less than the engine does.** The section is unclear or wrong: rewrite it under [agent summaries](../grammar-docs.md#agent-summaries) and the section's rows ([changing a family with rows](../grammar-tables.md#changing)), or record the disagreement as a `pending` verdict when the right reading is not settled.
- **The engine disagrees with a rule the page states plainly.** That is an engine bug: fix the engine to match the page, never the page to match the engine.
- **The model misread a clear sentence.** Nothing to fix. Several misreads of one sentence still point at wording a learner may trip on.

A finding that changes what the grammar accepts or rejects is a design question and goes to the user ([open decisions](decisions.md#open-decisions)).

## Running the guess test
<a id="guess-test"></a>
<!-- when: task=run-guess-test; runs=guess-test -->

**Who pays.** The user decides each run. Start with `--dry-run`, which makes no call: it prints the estimate, each prompt with a line in place of its summaries, and the file that holds the prompts whole. Then give the user the estimate and wait for their word. An estimate over the spending cap also needs `--over-cap`.

**Inside a run.** A phase owner may run it only for a story that the user authorized, with `--story ID`, on that story's own branch. The command reads the story's file from `main` and needs a line there that starts with `**Paid runs:**` and holds these words:

- *authorized by the user*;
- *`npm run guess-test` on the sets `shortlist`, `strong`* (or *on the set*), naming each set right there. A set the line names anywhere else is not covered;
- *and a set whose estimate is over the spending cap*, when `--over-cap` is to be allowed.

The user writes that line, or tells a session to. No phase owner writes one for its own story.

**What is asked.** `--set` takes `shortlist` (the audit's shortlist, some ideas it rated weak, and as many taught forms as there are ideas to ask without a mark, each made only of parts that its summaries show), `strong`, `possible` or `taught`; `--band` and `--form` narrow it. Taught forms are made from the grammar rows at each run, and the command prints how many rows gave none and why. Proposed forms come from the audit's items file, or from `--items FILE`.

**Forms whose word is taught elsewhere.** Some ideas give a taught word another meaning in a new place, such as `yol.` alone. The items file marks such an item with `"taughtElsewhere": true` and `"section": "page.md#id"`, the section that teaches the word. The test then asks about it with the summaries as they are, tells the reader that they may have met the form in another place, and names it with its section before the estimate.

Write the mark only when the summaries give the word another meaning than the one asked about. The test can't check that, and when they give the same meaning, the readers copy it and the paid answers are worth nothing. A mark whose section is gone, or no longer holds the form, stops the command before any call.

**Forms not asked.** The command names every other form that its summaries already hold, and asks nobody about it: they give its meaning, or say that it is no word. Such an idea has not failed; it is untested.

**Cost.** The summaries are nearly all of it; the judge's three rounds are a small part. Proposed forms share a call, up to 15 of them, since each is read with the whole path's summaries. A taught form can't share one: its summaries stop before the section that teaches it, and two forms of one section never go together. So the taught forms are most of what `shortlist` costs, and `taught` costs several times the other sets. For a set of over 100 calls, pass `--at-once 8`: the calls go out faster and cost the same.

**When it stops.** Give the same command again. It takes the recorded replies in `tmp/state/guess-test/` and pays only for the rest, and a rerun of a finished run costs nothing. `--fresh` pays for all of them again.

## Reading the guess test's report
<!-- when: task=run-guess-test -->

To look up or count forms, don't print or parse the report: give the same command again with `--json FILE`, which costs nothing once the set is finished, and query that file. It holds each form's result under the number that the report's heading then has.

Read the report in its own order:

1. **The judge's known pairs, and how often it changed its mind.** When the judge got more than one in ten pairs wrong, don't trust the verdicts below them. Few wrong is not enough: a judge can get every pair right and still contradict itself on the readings. So it compares each reading in three rounds, beside other forms each time, and the verdict is what most rounds gave. The report gives the share of readings on which the rounds differed, and *What each reader said* marks each one. When a few of those could move a share past the bar, the result is undecided.
2. **The share guessed.** The taught forms are the bar. In `shortlist` they are forms that a reader could work out, since a form with a new stem or letter only shows that it must be taught. A share among proposed forms means nothing alone, only beside theirs, and the weak ideas should come out well below. A taught form that a reader knew with no summaries is left out of the bar and listed.
3. **The forms by verdict.** *Guessed*, *mistaken for* an accepted word one letter away, *another meaning* that most readers agreed on, or *split*. Read what the readers went by before you rely on a verdict: a sentence can give a form's meaning away.
4. **Forms whose word is taught elsewhere.** They stand apart, each with the section that teaches the word, and count in no share above. Their readers knew the word, so they had more to go on than with a new form. Don't hold their share against the taught forms' or the other ideas'. Read what each reader took the form for: did the word's other meaning lead them to the new one, or away from it?
5. **Another way to say it.** The parser accepts each of these words in the gap, which doesn't mean that it says the same thing. Read its gloss.

A model spots patterns better than most learners do. So a form that fails here is likely to fail with people, while one that passes still wants a try with a few of them. The report recommends nothing: only the user gives a form a meaning, or changes a taught form that nobody guessed.
