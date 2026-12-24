---
{
  "epic": "argument-map.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
What a person is taken to claim when they report, deny, confirm or call for something, for `argument-map.md#sides`. The standing table (`src/interpret/standing.ts`) passes the content of a say verb on as the writer's own claim, whatever the verb, and takes an act that ought to happen as one that happens. The solver reads the same sentences as the grammar pages do, so the two disagree. Effort is `xhigh` because every tool that asks whether a claim is made reads this table (structural search, the evaluator's default verdict, the knowledge store's entry types, the generic UI), and a wrong row changes their answers with no other check failing.

Reproduction, each sentence alone in a conversation file `F`, asked `yel zodozel vodozel.` with `npm run reading -- ask --grouped F` and with `npm run reading -- solve F`:

| Sentence | Search says | Solver says |
|----------|-------------|-------------|
| `zuwen vuorn zodozel vodozel.` | Asserted | no |
| `zazozon vezuyol darl zodozel vodozel.` | Asserted | unknown |
| `zazozon vuorn zodozel vodozel.` | Asserted | unknown |
| `zuwen vuarn zodozel vodozel.` | Asserted | unknown |
| `varn zodozel vodozel.` | Asserted | unknown |
| `zazozon vanam darl zodozel vodozel.` | Asserted | unknown |
| `zazozon vayebel darl zodozel vodozel.` | Asserted | unknown |
| `zazozon valewul dohol thobathem.`, asked `yel zazozon valewul dohol.` | Asserted | unknown |

`zuwen vaorn zodozel vodozel.` is right in both: Asserted, and yes. The test *a darl content: a denied telling says nothing about it, a plain one passes it on as said* (`src/interpret/standing.test.ts`) pins the behaviour this story changes for a plain telling.

## Definition of Done

- The content of a say verb is the writer's own claim only after `zuwen varn` or `zuwen vaorn`, and denied by the writer after `zuwen vuorn`, as `stand-in-roles.md#speech-act-verbs` says. After any other verb, or any other subject or none, it is not the writer's claim.
- When someone else is the one who says, knows, sees or denies it, the path names them, so a tool can say whose it is.
- An act called for by a sake word with `the` (`ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake`) is not a claim that the act happens, and its step says it ought to.
- Each new or changed row of the standing table cites the section it follows.
- Each row of the table above has a test on `commitment`, and one that `follows` never answers *unknown* or *no* where `commitment` gives `yes` for it.
- Structural search files each under a heading that says how it is put forward, never *Asserted*, with a test; `docs/meta/structural-search.md` lists the headings.
- The answers that change in the evaluator, the knowledge store's entry types and the generic UI are found, and each is either right by its owning page or fixed, with the list in the commit message.
- `docs/meta/interpreter.md#standing` says whose the content of a telling is.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run verify -- --changed` passes.
