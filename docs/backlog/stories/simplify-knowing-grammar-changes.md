---
{
  "status": "todo",
  "epic": "simplify-knowing.md",
  "priority": null,
  "after": [
    "simplify-knowing-scope-restatements"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry out the user's rulings on the epic's open decisions D1 to D5 (`simplify-knowing.md#grammar-changes`): the intention stack order on `intermediate/want-and-decide.md` (and `beginner/intention.md` if it states one); LIVE with a zero offset on `intermediate/dated-channel.md`; MIRATIVE and `wemem` on `intermediate/mirative.md` and `advanced/universality.md`; `uom` + a speaker attitude on `intermediate/contrary-to.md`; and the universality page name. Each ruling lands with its grammar-page edit and its rows in `src/grammar/knowing/`, `src/grammar/residue/`, `src/grammar/intention/`.

Files beyond the cluster's pages, depending on the rulings: the parser's offset-sign, intention-order and `zoneKind` checks under `src/parse/` (D1 b, D2 b, D4 b); for D5 a, `git mv` of `docs/grammar/advanced/universality.md`, a redirect in `docs/grammar/.vitepress/` and every inbound link across `docs/grammar/` (`npm run page-refs -- universality.md`). Batch the `docs/meta/design-decisions.md` (D-35 for D3) and `docs/meta/unassigned-reserved.md` edits at the end of the story.

**Definition of Done:** each settled decision is on its grammar page, the parser and rows agree with it; `npm run verify -- --changed` passes; `npm run build` clean.
