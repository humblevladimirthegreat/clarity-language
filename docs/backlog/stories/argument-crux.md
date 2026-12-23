---
{
  "epic": "argument-map.md",
  "after": [
    "argument-page"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "engine",
    "learner"
  ]
}
---
What takes more than one step in an exchange, with the solver in the page: the crux, open steps, and the note to the writer alone (`argument-map.md#later`). It waits for a priority until the user has tried the first version.

## Definition of Done

- The page lists each smallest set of claims, taken from both people, that can't all hold, from the solver's `clashes`: `whole-kind`, `condition` and `link` of `argument-map.md#trial` each give theirs, with a test.
- A claim one of them denies is a crux whether or not the solver reads its sentence: `premise` gives one, with a test.
- A set with claims of one person only is never shown to the other.
- A reason that nobody has supported or challenged is listed as an open step.
- Before a turn is sent, a contradiction with the writer's own earlier claims is shown to them alone, with their exits: take the earlier claim back, say it held then and not now, narrow the new one, or send it as it is. It is found over that person's turns alone, so `self` names the first claim and not the other person's *yes*.
- The note leaves nothing in the exchange's text, its link or its file.
- What the solver left out (`left`) is shown as *not checked*, so silence never reads as no contradiction.
- The solver loads the first time it is needed, and the page answers typing while it runs, checked by hand in a browser.
- `docs/meta/argument-map.md` owns the crux, the open steps and the note.
- `npm run build` and `npm run verify -- --changed` pass.
