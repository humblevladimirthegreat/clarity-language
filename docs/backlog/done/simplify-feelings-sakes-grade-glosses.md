---
{
  "epic": "simplify-feelings-sakes.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Restate the sake, feeling, hinge and say-word pages in the settled vocabulary, with no reading change: `simplify-feelings-sakes.md#grade-glosses` (every ending table a gloss of the principle in `ending-grades.md`, met / motive / unmet as one *how long the effect lasts* scale, unmet `-m` kept as *can be changed*, each "when unsure, `-m`" a link; the *because* hinge's endings as decision 1 settles them), `#directed-urge` (the *directed* column in the urge table, thanks and sorry as the bare sake word) and `#scope-cites` (scope statements cite the `word-reach` glossary; *make* as CAUSE's own `/b/` job unless decision 5 removes it).

Pages: `beginner/sakes.md`, `beginner/ought-for-a-sake.md`, `intermediate/for-a-sake.md`, `beginner/how-you-feel.md`, `intermediate/feelings.md`, `beginner/thanks-and-sorry.md`, `beginner/causation.md`, `beginner/fault.md`, `intermediate/because-and-iff.md`, `intermediate/cause.md`, `intermediate/permission-consent.md`; the grammar-table rows whose cites quote a sentence this rewords (`src/grammar/sakes/`, `src/grammar/feelings/`, `src/grammar/causation/`).

## Definition of Done

- Every ending table on these pages is a gloss of the principle in `ending-grades.md`.
- Met / motive / unmet are taught as one *how long the effect lasts* scale, with unmet `-m` kept as *can be changed*.
- Each "when unsure, `-m`" is a link.
- The *because* hinge's endings are glossed as decision 1 settles them.
- The urge table has the *directed* column, and thanks and sorry are taught as the bare sake word.
- Scope statements cite the `word-reach` glossary, and *make* is CAUSE's own `/b/` job unless decision 5 removes it.
- The grammar-table rows whose cites quote a reworded sentence quote the new one.
- `npm run -s lint:forward-links` passes.
- No parse of any doc example changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
