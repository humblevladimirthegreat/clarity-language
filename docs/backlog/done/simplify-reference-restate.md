---
{
  "epic": "simplify-reference.md",
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
The restatements of `simplify-reference.md#restate`, with no reading change: the reference pages' ending tables as glosses of the ending-grade principle and their pointer-vowel cues in the vowel-series labels; `-x` taught once on plurality#associative with collectives#where-x-sits as the one host table and the irreducible cases labelled (`awanx`, pointer `-x` over a joined list; not the counted-object apiece rule, which decision 7 (a) retires and story `simplify-reference-forms` rewrites); the participant-slot rule stated once; "stand-in goes last" stated once from direction on dependents#dependent-clauses with the backward contrast on stand-in-vowels#stand-in-back; linker `-r` as an ordinary resume; the note on tag-pronouns that `zalen` behaves as a tag recall.

Pages: `docs/grammar/beginner/{pronouns,plurality,dependents}.md`, `docs/grammar/intermediate/{resume-sense,tag-pronouns,topic,collectives,sentence-linkers,more-hinges,stand-in-vowels}.md`, `docs/grammar/advanced/{stand-in-roles,nested-dependents}.md`, and the notes of the matching rows in `src/grammar/pronouns/`, `src/grammar/topic.ts`, `src/grammar/plurality.ts` and `src/grammar/dependents/` where their wording restates a rule the page now states once. The `bagayul` line on dependents is `simplify-page-fixes`'s; leave it.

## Definition of Done

- The reference pages' ending tables are glosses of the ending-grade principle, and their pointer-vowel cues use the vowel-series labels.
- `-x` is taught once on `plurality#associative`, with `collectives#where-x-sits` the one host table and the irreducible cases labelled.
- The participant-slot rule is stated once.
- "Stand-in goes last" is stated once from direction on `dependents#dependent-clauses`, with the backward contrast on `stand-in-vowels#stand-in-back`.
- Linker `-r` is taught as an ordinary resume.
- tag-pronouns notes that `zalen` behaves as a tag recall.
- Every candidate in `simplify-reference.md#restate` is on its page, and no page or row note restates a rule it now cites.
- The parser's accept / reject behavior is unchanged.
- `npm run -s lint:forward-links` is clean.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
