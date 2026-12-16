PARKED

Preflight only: every repro line ran, the work map and handoff are committed (`docs/plans/active/rulings-spans-causation.md`), and no row, page or engine file is changed. One decision is the user's, on item 2.

- Incidents: none. Item 5 is already settled in the reader (the `-r` inside the cite binds no antecedent; only its witness is left). Item 2's Done line (reject a capital outside the brackets) goes against `phonology.md`, which teaches that a capital reads as its lowercase letter, so it is put to the user. One nested island still parses (`{ hogugem { hogugem zazozon } dodozel } vayebel.`); settled with item 6 in the handoff.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 21 test files; 81s)
- Inefficient: the five row files (about 25k tokens) were read whole at preflight to build the map, and the next owner reads them again; the park came after that read, though the capitals finding needed only `phonology.md` and `span-scan.ts`.

## Open decisions

1. **Capitals outside a span's brackets.** Item 2's Done line has `zazozon D<kimchi> vayebel.` rejected under rule 1, from the sentence of `spans.md#loans` *Ageben letters outside the brackets are always lowercase*. But `phonology.md`, which owns the orthography, teaches: *Write native Ageben in lowercase. A capital means nothing extra, so read it as the same letter in lowercase.* The parser does that on purpose (`lowerNative`, `src/parse/span-scan.ts`, which cites the page): `Zazozon vayebel.`, `zazozon dodozeL vayebel.` and `zazozon D[azozon] vezuyol.` parse as their lowercase spellings do. So the two pages agree on how to write, and rejecting the capital would change what `phonology.md` teaches about reading one.
   - (a) Keep the capital read as lowercase, rule 1's intuitive branch: `spans.md#loans` says to write the letters outside the brackets in lowercase and that a capital there reads as its lowercase letter, as everywhere; the row that cites the sentence is `allowed`, with `zazozon D<kimchi> vayebel.` an accept witness and a `same` pair with the lowercase spelling. No parser change; the Done line for item 2 holds by the accept witness, not a reject witness.
   - (b) Reject every capital outside `<…>`: `phonology.md` changes to say a capital is no Ageben letter, the tokenizer rejects it under a new id, and text whose first letter a phone capitalised fails in every tool that parses typed Ageben.
   - (c) Reject a capital only on a span's own letter and marks, and keep reading every other capital as lowercase.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The owning page already teaches the reading and the parser follows it, so the learner loses nothing; (b) turns a harmless habit of English typing into an error, and (c) adds an exception with no gain.
