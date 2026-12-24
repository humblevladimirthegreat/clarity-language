---
{
  "epic": "solver-testing.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
Builds `solver-testing.md#word-test`: a word the solver does not notice is reported, listed as harmless, or a failure. When it runs is `solver-testing.md#when`.

Effort is `xhigh` because a word wrongly listed as harmless hides a wrong answer from every later check.

The walk is `walkAccounting` (`src/interpret/accounting-walk.ts`), whose `whole` examples are the ones to try, and the text to compare is `ownProgram(translate(…).program)` with its comments left out. A sentence with a word taken away counts only when the parser accepts it.

## Definition of Done

- A build job takes each word away from each full example the translator takes whole, and swaps each closed word for every other member of its set in the same role. It fails on a sentence that still parses with the same program, unless the translation reports the part left out or the harmless list covers the word. A failure prints the sentence, the word and what it was swapped for.
- The harmless list is typed data: a `Slot`, whether it covers a removal, a swap or both, and a reason that quotes one or more whole sentences of a page. A test shows that an entry that covers nothing fails, and that a quote the page no longer holds fails.
- Every word that went unnoticed is on the harmless list, is now reported as left out by the translation, or is a line of `solver-testing.md#known` marked as known. A known line that comes right fails until its mark is taken off.
- A test shows that `zar` for `zal` in `zazozon zalazun zal vowurol.` is caught, and `haxal` for `hal` in `zazozon vozuyel hal blozulul.`.
- A test shows that an edit to a page's prose, with no example changed, does not run the job.
- `docs/meta/solver.md` says what the job checks, what the harmless list holds, and that a new row's words are tried with no case written.
- `npm run sweep -- --diff` shows no answer changed, only parts now reported left out.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
