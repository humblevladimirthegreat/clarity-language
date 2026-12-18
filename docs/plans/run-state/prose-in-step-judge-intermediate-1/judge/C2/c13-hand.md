# Hand edits for rows outside C2's files

Each one is a teaching witness the row check asks for once the matching `c13.tsv` cite is on the row (`grammar-rows --check` lists the 5 `[teach]` findings until these are in). Each text is a page example, or a code span it fills whole, in the cited section, and parses (`parse.mjs --check-lexicon`, exit 0).

1. `src/grammar/restrictors/core.ts`, row `restrictor.always`: append `{ text: "zazozon godozel hual.", teach: true }` to `accept` (the cite on `label-reach.md#how-firmly-a-kind-holds`).
2. `src/grammar/joins/lists.ts`, row `joinSeries.u`: append to `accept`
   - `{ text: "zazozon godozel gul.", teach: true }` (cite on `label-reach.md#how-firmly-a-kind-holds`)
   - `{ text: "zalazun gorel blazozon gul.", teach: true }` (cite on `label-reach.md#identity-endings`)
   - `"zalazun gorem blazozon gul."` (plain; the same sentence's *`gorem` pair + `gul`* clause)
3. `src/grammar/joins/lists.ts`, row `joinSeries.a`: append `{ text: "zazozon zalazun zal vowurol.", teach: true }` to `accept` (cite on `collectives.md#associate-set-resolution`; today the text is only in a `differ` pair).
4. `src/grammar/pronouns/resume.ts`, row `resolve.content.bound`: append `{ text: "zazozon zalazun zal dazozor vayebel.", teach: true }` to `accept` (cite on `collectives.md#reciprocal`, where the text is an inline code span; it reads `d-←Azozon`).

`hookPlainLandmark` (closed) and `join.plural.v` (already teaches on `collectives.md#verbs-v`) need nothing.
