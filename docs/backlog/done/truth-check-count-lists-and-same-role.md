---
{
  "epic": "full-check.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "fault",
  "audit": "review"
}
---
The truth check counts the wrong answer for 40 sentences in which a word that denies, closes or replaces meets a list, a same-role word (`abam`, `alam`) or *instead* (`el`): the solver answers as the pages say, and the count says *unknown*.

**Cases:** the shortest, from `npm run truth-check -- --sentences FILE` on a file that holds `zazozon el zalazun zal vowurol.` (*Alazun, and nobody else, walks instead of Azozon*):

```
zazozon el zalazun zal vowurol. ? zahelan vowurol.
  the solver: no; the count: unknown
  a world of the statement: zazozon not vowurol; zalazun vowurol; zahelan not vowurol
  rules: `{A} zal {P}.` at {B} of `{A} el {B} {P}.`
```

65 more questions fail, on 39 other sentences. One of each of the other shapes:

- `zazozon zul vowurol abam vozuyel.` ? `zazozon vowurol.`: the solver *no*, the count *unknown*. The word denies who acts, and not the act, so the rule for a denied shared part is not reached. The same with a denial in a later sentence or clause (`zual vowurol. ul zazozon abam zalazun vowurol vul.`, `… vul. yaol.`, `… vul. xugohul …`, `… xun zalazun abam zahelan vozuyel.`).
- `zazozon abam zalazun vowurol thebam thelom.` ? `zazozon vowurol.`: *no*, *unknown*. Something more than one word stands beside *not yet*: a channel, a second same-role word or a second act.
- `zazozon el zalazun vowurol thebam thelom.` ? `zalazun vowurol.`: *no*, *unknown*. The same beside *instead*.
- `zazozon zal vowurol thebam vozuyel vam.` ? `zalazun vowurol.`: *no*, *unknown*. The channel in the list is counted as part of the act that nobody else does.
- `zazozon zalazun zal el zuwen varn zahelan vowurol.` ? `zahelan vowurol.`: *yes*, *unknown*. The speaker takes the place of the two who are replaced, and the count still reads the verb as a report of someone else's words.

**Since:** `6a18a5f94`, the merge of `rulings-lists-before-instead`: none of the 66 fails just before it. That story gave the rows of lists, same-role words and *instead* new `truth` rules, and gave `src/truth-check/pairs.ts` one settled reading for each in place of two. It ran the default truth check, which asks none of these sentences.

**What the page says:** the solver's answer, in each shape.

- "Whatever the sentence says of that shared part, it says of each of the two. So when it denies the part, or says *almost* or *not yet*, neither of them does it" (`same-role-words.md#same-role-words`).
- "When the sentence denies the act, or says *not yet*, it says so of B alone and leaves A open" (`hooks.md#instead-el`).
- "When A is an *and* list, B takes the place of every item in it" (`hooks.md#instead-el`). This speaks of a list on the left. The closed list in the case above is on the right, where "closed `-l` says that item is the whole list" (`joins.md#standalone-phrase`).
- "When the sentence lists acts too, nobody else does any of them" (`joins.md#join-endings`), and a stance word is never an item of the list: it "says how you stand toward the whole claim" (`verb-and-stance-joins.md#vp-clause-forms`).
- "With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them" (`stand-in-roles.md#speech-act-verbs`).

**Where to look:** `inside` in `src/truth-check/pairs.ts`. `ONE_WORD` and `SHARED_ACT` let the same-role reading through only for a plain pair beside one word after the act. The line for a hook with an *and* list reads the list bare in either place, though the page's sentence is about the left one. This was read from the code and not tried, so phase 1 checks it first. A shape whose sentence no quote above settles goes to the user as a `question`, and the count is never changed only to agree with the solver.

**Files:** `src/truth-check/pairs.ts`, `src/truth-check/pairs.test.ts`

## Definition of Done

- `npm run full-check -- --check truth-check` passes, with no mark added to `src/truth-check/known.ts`
- `src/truth-check/pairs.test.ts` holds one case of each of the six shapes above, with the answer the page gives and the sentence quoted beside the code that reads it
- `npm run engine-diff -- --diff` changes nothing
- `npm run round-trip -- --check`
- `npm test`
