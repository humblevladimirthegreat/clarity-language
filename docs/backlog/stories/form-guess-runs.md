---
{
  "epic": null,
  "after": [
    "form-guess-test"
  ],
  "related": [
    "page-parser-differences"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ]
}
---
Written at the user's request of 2026-12-24: run the guess test that `form-guess-test.md` builds on the forms the audit suggested meanings for, and write up what the readers made of them.

**Paid runs:** authorized by the user on 2026-12-24, in their words *I authorize all paid runs for that*. It covers `npm run guess-test` on the sets `shortlist`, `strong` and `possible`, the taught forms `shortlist` compares them with, the judge's calls, and a set whose estimate is over the spending cap. It covers no other command, and not the set `taught`.

**Design authority:** none; no form gains, loses or changes a reading. What a form means is the user's to decide, from this story's results.

It isn't safe for the cloud, since each reply is paid for and recorded under `tmp/`, which a later phase needs.

## Problem

The audit of unassigned forms suggested meanings for hundreds of them, and rated 357 strong and 433 possible (`docs/backlog/ideas/unassigned-audit/00-summary.md`). Each agent rated its own ideas, knowing the meaning it had in mind. Nobody knows yet which of them a person would guess.

## Goals

- The user has the suggested forms ranked by what readers took them to mean, not by what their authors thought.
- Where the readers agree on a better meaning than the one suggested, the user sees it.

## Design

### The order of the runs

1. **`shortlist`.** It shows whether the test can tell good forms from bad ones. Read the judge's misses first, then compare the taught forms with the ideas rated weak.
2. **`strong`, then `possible`,** only when `shortlist` passes. Each is its own run.

`shortlist` fails, and the story parks for the user with its report, when the weak ideas are guessed at least as often as the taught forms, or the judge gets more than one in ten of its known pairs wrong. The larger sets would then cost money and say nothing. Changing the prompts and running `shortlist` again is allowed once; the report then gives both results.

### Cost

Worked out on 2026-12-24 from the size of the summaries (about 140,000 tokens at the end of the path), 15 forms to a call, three readers each way, and the price of the tier `standard`, with no saving from the prompt cache:

| Set | Suggested forms | Estimate |
|---|---|---|
| `shortlist` | 36, with as many taught forms | about $35 |
| `strong` | 357 | about $85 |
| `possible` | 433 | about $105 |

The judge adds a few dollars. The command's own estimate, printed before each run, is the better figure. An estimate more than twice the one here means that something is wrong with the batches: find out what before running it.

The calls also use the account's weekly window, which the runner checks only between phases. So read the window before each set, and hand off to a next phase at the runner's [ceiling](../../meta/procedures/queues.md#the-window). A run that stops carries on from the replies it recorded, and pays for none twice.

### What is kept

- **`docs/backlog/ideas/unassigned-audit/guess-results.md`** has the results of the three sets: the bar, the shares by rating and by band, and each suggested form with its verdict, how many readers of each direction got it, and any other meaning they agreed on. It says which models read and judged, and what each set was estimated at and cost.
- **`00-summary.md`** gets a new shortlist, picked from the results and put above the old one: the forms that most readers understood, those that most readers could also say first. Below it go the forms whose readers agreed on another meaning, with that meaning. The audit's own ratings stay beside the results, so the user can see where they differ.
- **Taught forms that nobody guessed** are listed in `guess-results.md` under a heading of their own, for the user's pass over all forms. The story changes none of them.

Read the guesses behind a verdict before you put a form on the new shortlist. A form whose sentence gave its meaning away was not guessed; leave it out and say so.

## Definition of Done

- `shortlist` ran, and its result decided whether `strong` and `possible` did, by the rule of *The order of the runs*.
- `strong` and `possible` ran in full, or the story parked with the report of `shortlist`.
- `docs/backlog/ideas/unassigned-audit/guess-results.md` holds what *What is kept* names, with each set's estimate and its cost.
- `docs/backlog/ideas/unassigned-audit/00-summary.md` opens with the new shortlist and the forms with another meaning, and no longer says that no meaning was tried on a reader.
- No paid call was made that the **Paid runs** line does not cover.
- No grammar page, row or engine changed.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **What to do now that the shortlist failed its check.** The story runs `strong` and `possible` only when the taught forms are guessed more often than the weak ideas. They were not: 5 of 25 taught forms (20%) against 3 of 9 weak ideas (33%). The fault is in the comparison. A taught form is asked just before the section that introduces it, so it often holds a stem or a rule its readers had no way to know, while an idea is made only of parts already taught. The judge is sound (none of 24 known pairs wrong), and strong ideas were guessed far more often than weak ones (13 of 17). Still, that second comparison was not the check set before the run, and its groups are small. The results are in `docs/backlog/ideas/unassigned-audit/guess-results.md`.
   - (a) Make the bar fair, then check again. This story changes the command so that `shortlist` compares the ideas only with taught forms made of parts that earlier sections teach, and runs it again. The replies on the ideas are recorded, so only the new taught forms are paid for: at most about $60 by the estimator. `strong` and `possible` run only when it passes the same rule.
   - (b) Run `strong` and `possible` now, with no taught bar. The estimates are $147 and $165; `shortlist` cost about 70% of its own. The ideas are then ranked only against each other.
   - (c) Stop here. The story lands with the results of `shortlist` alone, and the 705 other ideas stay untested.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (a). It costs about a fifth of the two larger sets, and it tells you what share of guesses is good for this language, which (b) never does. (b) is defensible, since strong and weak ideas already come apart. The rule for passing stays as written, so a second failure would end the paid runs.

   **User decision (2026-12-24):** (a). It costs about a fifth of the two larger sets, and it tells you what share of guesses is good for this language, which (b) never does. (b) is defensible, since strong and weak ideas already come apart. The rule for passing stays as written, so a second failure would end the paid runs.
