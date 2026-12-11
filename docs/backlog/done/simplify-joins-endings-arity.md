---
{
  "epic": "simplify-joins.md",
  "after": [
    "simplify-joins-one-join"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
The join endings, `-n` and the readings with one item or none, as glosses of one rule each, with no reading change: `simplify-joins.md#endings`. An *Endings on a join* box on joins.md glosses `ending-grades.md`'s traits for joins (pinned = exact and exhaustive, open = either dropped and the one to say when unsure, displaced = one unnamed member on one-vowel joins, designated = a fixed unit), with the per-vowel glosses as worked cells and plain `zem` / standalone `zuem` named as the two `-m` exceptions; the repeated "unsure → `-m`" and "`-r` one vowel only" lines elsewhere become links. `-n` is stated once on join-limits#allowed-joins-by-pos as *a fixed unit of its letter's kind*, with `x` + `-n` sequence the one override and `th` taking none; list-verbs, join-relations, clause-sequence and named-phrases keep a one-line gloss and a link. The arity rule goes on joins#standalone-phrase, and the cells come from one source in the join rows, rendered per page in that page's vowels, with the whole grid on join-limits#rare-arities-and-edge-readings.

Pages: `beginner/joins.md`, `beginner/clause-sequence.md`, `intermediate/rank-joins.md`, `intermediate/set-joins.md`, `intermediate/universals-domains.md`, `intermediate/verb-and-stance-joins.md`, `intermediate/list-verbs.md`, `intermediate/join-relations.md`, `advanced/join-limits.md`, `advanced/named-phrases.md`. Code: the arity grid's source is a field or table in `src/grammar/joins/` (`lists.ts`, `universals.ts`, `clauses.ts`) plus the block renderer that shows it; a change there changes what the realizer is handed, so run `npm run realizer-tables -- --write` and check the realizer's output for the join rows. The epic's own rows in `cheat-sheets/consonants.md` (`ending-grades.md`'s) may take a link to the joins box, kept small.

## Definition of Done

- joins.md has an *Endings on a join* box that glosses `ending-grades.md`'s traits for joins, with the per-vowel glosses as worked cells and plain `zem` / standalone `zuem` named as the two `-m` exceptions.
- The repeated "unsure → `-m`" and "`-r` one vowel only" lines elsewhere are links.
- `-n` is stated once on `join-limits#allowed-joins-by-pos` as *a fixed unit of its letter's kind*, with `x` + `-n` sequence the one override and `th` taking none; list-verbs, join-relations, clause-sequence and named-phrases keep a one-line gloss and a link.
- The arity rule is on `joins#standalone-phrase`, and its cells come from one source in the join rows, rendered per page in that page's vowels, with the whole grid on `join-limits#rare-arities-and-edge-readings`.
- No join page restates the ending grades, `-n` or an arity table outside its generated slice.
- The generated grid equals today's cells.
- `npm run realizer-tables -- --write` is run, and the realizer's output for the join rows is checked.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
