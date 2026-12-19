---
{
  "epic": "design-search.md",
  "after": [
    "forms-word-grammar",
    "design-search-cost",
    "forms-word-drill"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The form space, as designed in `design-search.md#form-space`, with its pins (`design-search.md#pins`) and the hole finder (`design-search.md#holes`).

The model is generated from three things and nothing else: the inventories (`forms-from-rows.md#inventories`), the reservation rows, and the base parser's verdict on each spelling. It never reads the parser's code. A cell's state is one of live, open, closed, taken and free; get *taken* and *free* by asking the parser, in one batch per family.

Dimensions are what make a paradigm's rules countable. Take them from each member's set and job, from the set rows and from the traits; where a family states none, add them as a literal table beside its rows and check each addition against the family's accept witnesses. A family left without dimensions is *not searchable*, and the report names it.

The pins are data in one file. The Claritish forms are read from `data/claritish-keywords.csv`, never copied into the pins file.

## Definition of Done

- `npm run design-search -- --facts [FAMILY…]` writes the form space as Clingo facts: each cell with its letter, vowels, ending, position and state.
- Each cell's state is one of the five of `design-search.md#form-space`, and a test holds a sample of cells to the parser's own verdict.
- The hard constraints (phonotactics, the orthography invariants, no collision with a taken cell, the pins) are facts or rules of the program, and a test shows a candidate breaking each one refused.
- The pins of `design-search.md#pins` are data in one file the script reads, and the Claritish forms are read from `data/claritish-keywords.csv`.
- A move that would need a closed cell is reported as blocked, with the decision that closes it.
- Each family's dimensions are stated, from its inventories, set rows or traits, or in a literal table beside its rows that is checked against its accept witnesses; a family with none is listed as *not searchable*.
- `npm run design-search -- --holes` lists each open or free cell that its paradigm's rules predict, with the predicted reading in English and its cost terms.
- Once `data/job-frequency.csv` holds estimates, each hole also carries an estimated frequency for its predicted job.
- `docs/meta/design-search.md` states the form space, the cell states and the pins.
- `npm run verify -- --changed` passes.
