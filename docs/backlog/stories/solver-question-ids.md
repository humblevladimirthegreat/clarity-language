---
{
  "epic": "solver-testing.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Fixes a wrong answer with no report: the solver takes a sentence of the log for the question when the two have the same reading id. `readText` and `buildLog` both number from `t:0.0`, so a question read with `readText` has the id of the log's first sentence. `readQuestion` numbers from `q` and does not meet this, so the CLI is not affected; the solver's own tests ask with `readText`.

**Cause,** in two parts. `prepare` (`src/interpret/solve-questions.ts`) puts `?` before the question's own id and leaves the ids nested in it (`t:0.0/d`) as they are.

1. `isAsked` (`src/interpret/translate.ts`) therefore also takes the id without its `?`, which is the log's sentence. That sentence's *I* becomes the asker, and `withdrawUnread` is skipped for it.
2. A nested id of the question is looked up in `turnOf`, `byId` and `people`, which hold the log's reading of that id. This part is not in the follow-up that named the fault, and a fix of `isAsked` alone leaves it.

Found 2026-12-25 by `solver-truth-rest`, and run again the same day. Each question was asked once with the log's id and once read with `{ text: "q" }`; of 912 questions 21 differed, and narrowing `isAsked` alone left 8. With the asker `b`:

| Log | Asked | Same id | Own id, which is right |
|-----|-------|---------|------------------------|
| `zuwen vowurol.`, readings with no entries | the same | *yes* | *unknown* |
| `zuwen vowurol thahum blarl zazozon vozuyel.`, readings with no entries | `zuwen vowurol.` | *yes* | *unknown* |
| `zazozon vowurol thahum blarl zuwen vozuyel.`, said by `a` in a log with entries | the same | *yes* | *unknown*: the *I* is `a`'s in one and `b`'s in the other |

The other 7 that a narrower `isAsked` leaves ask the second sentence of a text alone, as in `zual vowurol. ul zuwen vowurol vul.` after `zual vowurol. ul zazozon.`. Its hook points at the question's own first sentence, whose id is the log's first sentence's too, so the two answers differ and neither is taken here as right.

**The fix** gives every reading of the question, nested ones and the links to them included, an id that no reading of the log can have, in `prepare`, so that `isAsked` compares with `options.asked` and what is nested in it, and no caller has to choose a text name. A link from the question to a log sentence keeps its target.

## Definition of Done

- Each row of the table above is a solver test with the answer in its last column.
- A test asks questions with a clause, a quote and a dependent nested in them with the log's ids and with their own, and the answers are the same.
- The question that asks a second sentence alone either answers the same with both ids, or is refused with an error that says so; a test holds which.
- `npm run engine-diff -- --diff` shows no change, or the handoff says why each one is right.
- `npm run verify -- --since origin/main` passes.
