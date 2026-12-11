---
{
  "epic": "simplify-hooks-relations.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The restatement part, `simplify-hooks-relations.md#restate`, with no reading change: the between-pair box (S7), the hook `-r` as one rule with `aor` named (S4), the hook `-m` as loose / indirect with `om` named (S3), the extra-noun, range and restrictor vowels as glosses of `vowel-series.md`, each ending table as a gloss of `ending-grades.md`, one landmark test that the other pages link, `closesFromTo` as a corollary on ranges, one carry rule for point-back, and here-there as hook grid × join grid. Before writing the between-pair box and the carry rule, probe that the A rules and the place / time registers agree; on a difference, stop and report it rather than unify.

Pages: hooks, extra-noun-hooks, in-clause-hooks, ranges, hook-compounds, hooked-joins, discourse-hooks, here-there, relations, of-relations, locative-relations, social-ties, as-of, same-role-words, restrictors, more-occasions; row glosses in `src/grammar/hooks/`, `src/grammar/relations/`, `src/grammar/restrictors/` where they say *zone*. It may add this cluster's own rows to `cheat-sheets/consonants.md` and `cheat-sheets/vowels.md`, kept small. A new learner-facing name in `docs/grammar/terminology.md` (outside the cluster) is a review-later decision.

## Definition of Done

- The A rules and the place / time registers are probed before the between-pair box and the carry rule are written; a difference is reported, not unified.
- The between-pair box (S7) is on its page.
- The hook `-r` is one rule with `aor` named (S4), and the hook `-m` loose / indirect with `om` named (S3).
- The extra-noun, range and restrictor vowels are glosses of `vowel-series.md`, and each ending table a gloss of `ending-grades.md`.
- One landmark test is stated, and the other pages link it.
- `closesFromTo` is a corollary on ranges.
- Point-back has one carry rule.
- Here-there is taught as hook grid × join grid.
- The row glosses in `src/grammar/hooks/`, `src/grammar/relations/` and `src/grammar/restrictors/` no longer say *zone*.
- The parser's accept / reject set is unchanged: `npm test -- src/parse/invalid-forms.test.ts` passes with the file untouched.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
