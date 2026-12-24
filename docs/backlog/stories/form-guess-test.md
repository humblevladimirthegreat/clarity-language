---
{
  "epic": null,
  "after": [],
  "related": [
    "page-parser-differences"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Written at the user's request of 2026-12-24, from the method described to them that day. The user put off the audit's blind guess for a later pass over all forms, taught ones included. This story builds the command for that pass. It makes no paid call.

**Design authority:** none; the command reports, and no form gains, loses or changes a reading.

## Problem

The audit of unassigned forms (`docs/backlog/ideas/unassigned-audit/00-summary.md`) rated 357 ideas strong. Each rating came from an agent that already had a meaning in mind, so it answers *could this form mean X?* The question that decides whether a form is intuitive is *would you guess X?*, and nothing in the repo asks it. The fresh-reader test (`npm run fresh-reader`) is another question again: a model reads the section that teaches a form, then predicts which sentences the parser accepts.

A share of right guesses also says nothing alone. If readers guess 40% of the new forms, that is poor when they guess 80% of the taught ones and good when they guess 30%.

## Goals

- For any form, taught or proposed, the user sees what readers who were never told its meaning take it to mean.
- The taught forms set the bar that the proposed ones are read against, and the ones nobody guesses show up too.
- A better meaning that the readers agree on is found, not only a pass or a fail.

## Design

The command is `npm run guess-test` (`scripts/guess-test.ts`, its library in `scripts/lib/guess-test/`).

### An item

An item is one form in one sentence, with what the sentence means:

| Field | Holds |
|---|---|
| `form` | the word to guess, as it stands in the sentence: `vwuver` |
| `sentence` | `zazozon valamal. zalazun vwuver.` |
| `english` | *Azozon laughs. Alazun does so too.* |
| `meaning` | *does so too* |
| `spellings` | every spelling that counts as right when a reader has to say it |
| `from` | the row and its section for a taught form, the report file and rating for a proposed one |

- **Taught items** are made from the grammar rows at run time, never stored. A row gives one when a [teaching witness](../../meta/grammar-tables.md#teaching-witnesses) of it holds a word whose pattern no earlier section of the reading path shows; that word is the form. A pattern is the word with its content root taken out, so `vowurol` is not new after `vezuvel`. The English is the page's own, under the example. A row that gives none is counted, with the reason.
- **Proposed items** are in an items file that the command is given, `--items FILE`. This story writes the audit's, `docs/backlog/ideas/unassigned-audit/guess-items.json`. The reports' **Best** paragraphs give a sentence and its English for 312 of the 357 strong ideas and 361 of the 433 possible ones, by a script on 2026-12-24. The missing sentences of strong ideas are written by hand from their reports. A possible idea with none, and a strong one that no sentence can show, is listed in the file with the reason.

### What a reader sees

- **What a learner knows by then:** the agent summaries of the reading path (`summariesDump`, `throughPages`). For a taught form they stop before the section that teaches it. For a proposed one they run to the end of the path.
- **The sentence, and the English of each content root in it,** the form's own root included. A reader who fails should fail on the grammar, not on a word they were never given.
- **Nothing that gives the answer away.** The command refuses to send a prompt whose summaries hold the form, and names the item. Two forms from one section, or from one report, never share a call, since `vwuver` explains `gwuger`. A reader is not told that some forms are taught and some proposed.
- **No repo.** Calls go through the [model providers](../../meta/model-providers.md), whose contract gives a call no tools and no project files.

### Two directions

- **Reading it:** the reader gives the English of the sentence, what the form means, how sure they are (*sure*, *fairly sure*, *a guess*, *no idea*), and which words or rules they went by.
- **Saying it:** other readers get the English and the sentence with a gap where the form goes, and fill the gap. Code scores it against `spellings`. An accepted word that is not one of them is listed as *another way to say it*, apart from the wrong answers.

Each direction has three readers a form (`--readers N`), each a call of its own, and no reader gets the same form both ways.

### Judging a guess

A second model, on a higher tier than the readers, compares each reading with the item. It sees the two English meanings, and the gloss of each accepted word one letter away from the form. It is not told whether the form is taught. It answers *same*, *different*, or *the meaning of WORD*, and says which of the different ones agree with each other.

The judge is checked in every run. Pairs with a known answer are mixed in: a sentence's literal and natural English from one page (*same*), and the English of two forms of one section (*different*). The report opens with the pairs it got wrong.

### What the report says of a form

| Readers | Verdict |
|---|---|
| most give the item's meaning | **guessed** |
| most give the meaning of an accepted word | **mistaken for** that word |
| most agree on some other meaning | **another meaning**, quoted |
| anything else | **split**, with each guess quoted |

The order of the report: the judge's misses; the share guessed among taught and among proposed forms, by band, and by how sure the readers were; the forms by verdict; what each reader said and went by. It also lists the taught forms that were not guessed, for the user's own look at them. It recommends nothing: a form is assigned only by the user.

**Forms known from memory.** The language's pages may be in a model's training data. Each taught form is also read once with no summaries at all. One that is guessed that way is left out of the bar and listed.

### Sets and cost

- `--set shortlist|strong|possible|taught`, `--band B`, `--form WORD…`. `shortlist` is the audit's shortlist, a dozen ideas it rated weak, and as many taught forms as both together, spread over the bands and the kinds of word by a fixed rule, so a rerun takes the same ones.
- **It is paid, and the user decides every run.** It refuses under `npm run verify`, and inside a run too, by the fresh-reader test's rule (`refusal`), with one exception: `--story ID`. That story's file on `main` must have a `**Paid runs:**` line that says the user authorized them and names the set. The command reads the file from `main`, so a phase owner can't authorize its own run by editing the story on its branch.
- **The estimate comes first,** through `guardSpend`, and what was spent after the last call. Above the cap it needs `--over-cap`, which a phase owner passes only when the same line covers it.
- **A run that stops** carries on from the replies it recorded.
- `--dry-run` prints each prompt and the estimate, and calls nothing.
- **Calls are batched** by the summaries they need, several forms to a call, since the summaries are nearly all of the cost: about 44,000 tokens at the end of Beginner and 140,000 at the end of the path.
- Replies are recorded in `tmp/state/guess-test/` by model, prompt and reader, so scoring again costs nothing. The fresh-reader test's `recordedCaller` keys on model and prompt alone, and would give all three readers the first one's reply. The report goes to `--out FILE`, by default in the same folder.

### After this story

`form-guess-runs.md` runs the test on the suggested forms, with the paid runs the user authorized on 2026-12-24. It runs `shortlist` first, which shows whether the test tells good forms from bad ones at all: the taught forms should come out well ahead of the ideas rated weak. The larger sets are worth paying for only then. A model spots patterns better than most learners do, so a form that fails here is likely to fail with people, while one that passes still wants a try with a few of them.

## Definition of Done

- `npm run guess-test -- --set shortlist --dry-run` prints each prompt and the estimate, and makes no call.
- Taught items come from the rows by the pattern rule, and the command prints how many rows gave none, by reason.
- `docs/backlog/ideas/unassigned-audit/guess-items.json` holds an item, or a reason for none, for each strong and possible idea of the reports' tables, and the weak ideas that `shortlist` uses. A test checks the file against the tables.
- A test shows that a prompt whose summaries hold the form is refused, that no call holds two forms of one section or report, and that each reader's reply is its own.
- A test shows that no prompt to a reader or the judge says whether a form is taught.
- Both directions, the judge, its known pairs and the memory check are tested from recorded replies, with a case for each verdict of the table and for *another way to say it*.
- The command refuses under `npm run verify`, inside a run without a story whose `**Paid runs:**` line on `main` names the set, and above the spending cap without `--over-cap`, each with a test. One test has the line on the branch and not on `main`, and is refused.
- `docs/meta/procedures/fresh-reader.md` has a task for running the guess test and reading its report, and says how the two tests differ; the row of `AGENTS.md` that names that page covers both.
- No paid call is made by the story, its tests or the build.
- `npm run verify -- --since origin/main` passes.
