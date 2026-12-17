---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-section-stamp",
    "prose-in-step-summary-verdicts"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
Teaching witnesses, first half, as designed in `prose-in-step.md#teaching-witnesses`: the mark on a witness, the check that a teaching witness stands as an example in a section its row cites, the bulk command that marks what already matches, and a report of the rows left with none. The rule that every quoting `allowed` row has one is the next story's gate; here it only reports (`prose-in-step.md#reports-first`).

Code: `src/grammar/types.ts` (the mark, a literal), `src/grammar/check.ts` (the check), `src/grammar/render.ts` (the block shows which witnesses are teaching), `scripts/grammar-rows.ts`, `src/lint/free-english.ts` (`exampleBlocks`, read and not changed). Measured 2026-12-12 by a plain string match: 500 of 759 accept witness lines in the page blocks stand as text on their own page.

## Definition of Done

- A witness can be marked as a teaching witness by a literal on it, and `npm run grammar-rows -- --lint` still passes on every grammar file.
- The row check fails a teaching witness that is no example in a section its row cites: not in an example block as `exampleBlocks` reads them, and not in an inline code span of the section's prose outside generated blocks and comments.
- A test edits a page example in a fixture and shows the row that names it failing.
- One bulk command marks every accept witness that already stands as an example in a section its row cites; its commit holds nothing else, and the story's phase report gives the count marked.
- A row block shows which of its witnesses are teaching, and the blocks are rewritten with `npm run grammar-rows -- --render --write` in a commit of their own, with each changed section's stamp confirmed.
- A report flag of `grammar-rows` lists each `allowed` construction row that quotes a sentence and has no teaching witness in that sentence's section, per page, and fails nothing; the phase report gives its total and its count per band.
- `retie-docs` respells a teaching witness with its page example, shown by a test or by the existing retie tests covering the grammar files.
- `docs/meta/grammar-tables.md` states the two kinds of witness, the check and the bulk command.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
