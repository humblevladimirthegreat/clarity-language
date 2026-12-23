---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-flip"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Step 3 for sound rules and lexicon notes, as designed in `summaries-from-rows.md#step-3-a-home-for-each-kind-of-noise-decision-2`: sound rows hold the rules of sound and singing as row content, and the root-shape rules render from the lexicon's columns and the rules `convert-word` reads. So the summaries of `phonology.md`, `phonotactics.md`, `letter-names.md`, `singability.md`, `place-name-roots.md`, `root-tails.md` and `tail-suffixes.md` are rendered from rows and data like the rest.

The sound rows are a grammar file of literals that no engine reads. The owner designs their fields, so that each states one rule of sound with its cites, as a construction row does. Their cites quote the pages' prose, examples or tables, as decision 5 of `summaries-from-rows.md#open-decisions` requires of every cite.

**The user's review.** Before the commit that deletes the owned text the rows and the lexicon replace, the owner writes the coverage report for the changed sentences under `tmp/` and parks with one decision: (a) accept the report, or (b) the sentences that keep their owned text.

## Definition of Done

- A sound row file exists under `src/grammar/`, literals only, which `npm run grammar-rows -- --lint` and `--check` pass, and whose cites the cite check reads.
- Each owned sentence of the sound or singing kind on the pages above is rendered from a sound row, and its owned text is gone.
- Each pending sentence on the alphabet or on a root's shape is rendered from a sound row, from the lexicon's `kind`, `shape` and `size` columns, or from the tail rules `convert-word` reads, and is no longer pending.
- The summaries of `root-tails.md` and `tail-suffixes.md` are rendered from the lexicon's columns and the tail rules, with no owned text left on those pages, apart from sentences the user kept.
- The review park has been answered, and each sentence the user kept is still owned text.
- [What a row holds](../../meta/grammar-tables.md#rows) states the sound rows: their fields, that no engine reads them, and that they back the sound pages' summaries.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
