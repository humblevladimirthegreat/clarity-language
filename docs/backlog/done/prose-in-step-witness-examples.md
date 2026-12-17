---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-teaching-witnesses",
    "rulings-sakes-restrictors",
    "rulings-compounds-pronouns",
    "rulings-close-tables-refactor",
    "rulings-knowing-frames",
    "rulings-hooks-and-joins",
    "rulings-pages-and-data",
    "rulings-checkpoint-order",
    "rulings-realizer-doc-residue"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null
}
---
Teaching witnesses, second half, as designed in `prose-in-step.md#teaching-witnesses`: the rule becomes a gate, each row the report of `prose-in-step-teaching-witnesses` lists gains an example on its page or a reason on its row, and a Fix it prompt's rejection must be one the page or an earlier page teaches.

Start from that story's report; its total sizes this one, and a total too large for the phases forecast here is a reason to split the story by band at preflight. Each new example goes in the section its row cites, parses, uses only forms taught by then (`npm run -s lint:ageben -- <pages>`), and carries its morph line and English ([glosses](../../meta/glosses.md)). Check every new example in one batched `node scripts/parse.mjs --check-lexicon` call per cluster.

## Definition of Done

- Every `allowed` construction row that quotes a sentence has a teaching witness in that sentence's section, or a reason on the row saying why it can have none.
- The rule fails the build: the report flag's list is empty, and no page has a record of findings left.
- Each example added to a page parses, uses only forms taught by its place in reading order, and carries a morph line and English.
- No page's prose warning count rises above its baseline without that baseline's diff recording why.
- When the parser rejects a Fix it prompt's wrong form, the check fails a rejection that no row teaches on that page or on an earlier page in reading order; each finding on the stage pages is fixed by changing the item, never the grammar.
- A test shows the Fix it check failing on a fixture whose wrong form raises a rejection taught on a later page.
- Each section whose rows or examples changed has its stamp confirmed and its agent summary still stating only what the section teaches (`npm run -s lint:agent-summaries`).
- `docs/meta/grammar-tables.md` and [marking Ageben](../../meta/grammar-docs.md#marking-ageben) state the rule; `docs/meta/translation-exercises.md` states the Fix it rule.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
