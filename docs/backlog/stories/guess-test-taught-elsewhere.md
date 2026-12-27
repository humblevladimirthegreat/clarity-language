---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Settles whether the guess test asks its readers about a proposed form whose word the pages already teach in another place, such as `yol.` alone, and builds the answer.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `guess-test-withheld-forms.md`, *Guess test: ideas that put a taught word in a new place*:

  > **Problem.**
  >
  > The guess test asks nobody about a form that its readers' summaries already hold, since the prompt would give the answer away. Many of the audit's ideas are such forms: the pages teach the word in one place, and the idea gives it a meaning in another. `yol.` alone (*Do it.*) is one, since the pages teach `yol` before a sentence. So 10 of the 36 ideas of the shortlist, 35 of the 357 strong ones and 50 of the 433 possible ones are never tested, and the shortlist loses most of its short, everyday forms: `yol.`, `yul.`, `yal yal.`, `xer`, `uor`, `uar`.
  >
  > For these the summaries don't hold the meaning asked about, only the word's other one. A learner would meet the form knowing that other meaning, which is the very thing they would guess from.
  >
  > **Sketch.**
  >
  > - Mark such an item in the items file (`"taughtElsewhere": true`, with the section that teaches the word), and ask about it with the summaries as they are.
  > - Report these forms apart from the rest: a reader who knows the word has more to go on than one who meets a new form, so their share isn't comparable with the taught forms' bar.

## Open decisions

1. **Whether to ask about these forms.** The test withholds each form its readers' summaries hold, so that the prompt never gives the answer away. For a form like `yol.` the summaries hold the word with another meaning than the one asked about.
   - (a) Ask, with the summaries as they are, and report these forms in a part of their own, with no bar to pass. You then learn what a reader makes of the short, everyday forms, 10 of the shortlist's 36. Each paid run of the shortlist asks about that many more forms, and costs more by their share.
   - (b) Ask, and score them with the rest. The report stays one list, and a form whose word the reader knows looks better than a new one for that reason alone.
   - (c) Don't ask, as today. Every number in the report means the same thing, and these ideas are judged by the audit's cost alone.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (a). A learner meets `yol.` knowing `yol`, so that is the guess worth measuring, and the shortlist loses its most useful forms without it. The part of its own keeps the other numbers comparable. Nothing is spent until you start a run, and the dry run shows the estimate first.

   **User decision (2026-12-27):** (a). A learner meets `yol.` knowing `yol`, so that is the guess worth measuring, and the shortlist loses its most useful forms without it. The part of its own keeps the other numbers comparable. Nothing is spent until you start a run, and the dry run shows the estimate first.

2. **Who marks a form as taught elsewhere.** This matters only under (a) and (b) of decision 1.
   - (a) The items file: `"taughtElsewhere": true`, with the section that teaches the word, written by whoever adds the item. A form the summaries hold with no such mark is still withheld.
   - (b) The test itself: any proposed form whose word the summaries hold counts as one. Nothing to write, and a form that the pages have come to teach since is asked about with its answer in the prompt.

   **Class:** autonomous, Code shape.
   **Recommendation (high):** (a). The mark is a person's word that the summaries hold another meaning, which the test cannot tell for itself, and a wrong guess there makes a paid answer worthless.

   **User decision (2026-12-27):** (a). The mark is a person's word that the summaries hold another meaning, which the test cannot tell for itself, and a wrong guess there makes a paid answer worthless.

## The change

Written for the recommended picks. An item may carry the mark and its section. `planCalls` then asks about it with the summaries as they are, and the leak check lets through that item alone. The report lists these forms in a part of their own, each with the section that teaches the word, and leaves them out of the bar the taught forms set. The marks for the audit's items are written once, from the list the dry run withholds today. `fresh-reader.md#guess-test` says what is asked and how to read the new part. Under 1 (b) the part of its own goes. Under 1 (c) the story adds one sentence to that section on why these forms are left out, and nothing else.

The story starts no paid run.

**What it does not wait on.** `hygiene-trim-solver-layout-pages` edits `fresh-reader.md` too, and has no priority.

**Files:** `scripts/lib/guess-test/ask.ts`, `scripts/lib/guess-test/items.ts`, `scripts/lib/guess-test/report.ts`, the audit's `guess-items.json`, `docs/meta/procedures/fresh-reader.md`, and the tests beside them

## Definition of Done

- The idea is built as decided, or listed under `## Dropped` with its reason
- A test shows that a marked item is asked about and reported apart, and that an unmarked one the summaries hold is still withheld
- `npm run guess-test -- --dry-run --set shortlist` lists the marked forms among those it would ask about
- `npm test`
- `npm run verify -- --changed`
