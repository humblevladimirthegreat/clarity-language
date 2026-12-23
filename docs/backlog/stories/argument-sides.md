---
{
  "epic": "argument-map.md",
  "after": [
    "argument-told-claims"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
The part of the argument map with no page: an exchange's text, what each person holds, and the lists, in `src/argument/`, with a command that prints them. The rules are the tables of `argument-map.md#sides` and `argument-map.md#lists`; `argument-map.md#trial` has the exchanges and what each should list.

## Definition of Done

- `src/argument/` is browser-safe and reads readings, never the parse tree. What a frame does to a claim it asks of `standing.ts`, and keeps no table of its own.
- An exchange reads from and writes to the text of `argument-map.md#exchange`: two names, turns, and a target as a turn and word positions in it. Reading what it wrote gives the same exchange, with a test.
- `npm run reading -- ask` still reads such a file, and does not take a target line for a turn. The conversation parser is in a module a browser page can import.
- Both people are known to the log from the first turn, so *we* and *you* in turn 1 name them. `we-plain` lists its claim under *You both accept*.
- For each claim of each turn it gives one row of the table in `argument-map.md#sides`, with a test for each row, a quote and a plan included.
- Two claims are the same by the rule of `argument-map.md#lists`, and `sameReadings` is not used for it.
- Each list of `argument-map.md#lists` has a test, *You disagree on why* among them, and each line carries both people's words and how each knows it.
- A denial of less than the claim is on no list (`narrower`), and a noun the second person brings in as new gives *Might be the same* (`another-dog`), never *You both accept*.
- A `yuol` to a whole sentence is on no list as a denial of one claim, and is reported as a no to the sentence.
- A claim with a frame no rule holds, or with words the reader could not place, is *not checked* and on no other list.
- Every exchange of `argument-map.md#trial` is a fixture with its expected lists. The two whose crux comes later, and `self`, expect what the first version shows.
- A command prints an exchange file's lists, in the shape of the repo's other commands (`docs/meta/code-layout.md`).
- `docs/meta/argument-map.md` owns what each person holds, the lists and the exchange's text; `AGENTS.md` has the page's editor-notes row, as `docs/meta/agents-md.md` allows.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run verify -- --changed` passes.
