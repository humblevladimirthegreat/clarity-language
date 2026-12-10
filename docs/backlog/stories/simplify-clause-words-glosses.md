---
{
  "epic": "simplify-clause-words.md",
  "after": [
    "simplify-clause-words-reach-and-seams"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The cluster's ending and vowel tables rewritten as glosses of the principles from `ending-grades.md` and `vowel-series.md`, `simplify-clause-words.md#glosses` (audit candidates S3, S7, S8). No reading change. Vowel series become glosses of `phonology.md#vowels`: label-seams' reach vowels, roles' `u` / `o`, conversation-length's bid, and the root's middle vowel. The stacked `u`-first inversion and epic B's label for the pointer vowels are named as exceptions. Ending tables become glosses of epic A's principle, each with A's named exceptions: label-reach's identity endings, singability's voice and certainty, proper-names' `-n` / `-ln`, root-tails' tail consonants, and word-endings outside A's section. `proper-names.md#countries-traditions` reframes the country endings as a lexicon class under A's content scale. Phonology's other sections, phonotactics, letter-names, longer-chains, no-subject and place-name-roots only get a gloss or link where they restate a vowel or an ending. The cheat sheets owned by A and B (`cheat-sheets/consonants.md`, `cheat-sheets/vowels.md`) get this cluster's rows only.

Pages: `beginner/label-seams.md`, `beginner/roles.md`, `intermediate/conversation-length.md`, `intermediate/label-reach.md`, `advanced/singability.md`, `intermediate/proper-names.md`, `intermediate/place-name-roots.md`, `beginner/root-tails.md`, `beginner/word-endings.md` (outside A's section), `beginner/phonology.md` (outside B's section), `intermediate/phonotactics.md`, `intermediate/letter-names.md`, `intermediate/longer-chains.md`, `beginner/no-subject.md`.

## Definition of Done

- The vowel series on these pages (label-seams' reach vowels, roles' `u` / `o`, conversation-length's bid, the root's middle vowel) are glosses of `phonology.md#vowels`, with the stacked `u`-first inversion and epic B's label for the pointer vowels named as exceptions.
- The ending tables (label-reach's identity endings, singability's voice and certainty, proper-names' `-n` / `-ln`, root-tails' tail consonants, word-endings outside A's section) are glosses of epic A's principle, each with A's named exceptions.
- No ending or vowel table on these pages defines its values without citing the A or B principle.
- `proper-names.md#countries-traditions` frames the country endings as a lexicon class under A's content scale.
- Phonology's other sections, phonotactics, letter-names, longer-chains, no-subject and place-name-roots change only by a gloss or link where they restate a vowel or an ending.
- `cheat-sheets/consonants.md` and `cheat-sheets/vowels.md` gain this cluster's rows only.
- No example's parse changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
