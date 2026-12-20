---
{
  "epic": "structural-search.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
The search itself: a grouped result from a query and passages, its tests, the interpreter CLI's grouped view, and the meta page that owns it.

## Definition of Done

- `structural-search.md#result` is built in a new module `src/search/`, reached through a browser entry that `src/browser-entries.test.ts` bundles, and it adds no matching or frame rule of its own.
- Decisions 1, 2 and 3 of `structural-search.md#open-decisions` are built as their User decisions say.
- `structural-search.md#headings` is built: each heading, its order, and *Not settled* for a path with an unsettled pair or a frame no standing row holds, with a test that such a match is never filed under *Asserted*.
- `structural-search.md#worked-example` is a test: its five sentences in Ageben as one passage, built from the cues per `read-ageben.md` and checked in one `parse.mjs` call, the query *who paid Ana?*, and the table as the expected result.
- A test per mode heading of `structural-search.md#headings` that `standing.ts` gives a row (asked, directed, supposed, conditional, possible, aimed, former, ruled, scoped), and one each for *told by* and *held by*.
- A test that a fill question returns the term each blank binds, and that a yes/no question returns whether any match exists and under which headings.
- A test that a clause naming the query's thing by pronoun, and a clause inside a stretch whose topic it is, both match. A reader that resolves neither is logged as a follow-up with its reproduction line, and the item holds with the test for what the reader does resolve.
- A test that a sentence the interpreter does not read is listed under *Not read*, with what was not read.
- `structural-search.md#filters` is built, with a test for the source filter, the holder filter, and each count.
- The interpreter CLI's `ask` gains a flag that prints the grouped view (`structural-search.md#surfaces`, first bullet), in its `--help`, with a CLI test.
- `docs/meta/structural-search.md` owns the built design per `meta-docs.md`, and `AGENTS.md`'s editor notes table has its row.
- `npm run verify -- --changed` passes.
