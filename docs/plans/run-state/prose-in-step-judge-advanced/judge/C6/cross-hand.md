# Cross-hand edits (leaf C6)

Teaching witnesses the `cross.tsv` cites need (each found by `grammar-rows --check` after the cross run; every text checked with `parse.mjs --check-lexicon`):

- `src/grammar/clause/modifiers.ts`, row `word.gl`: add `{ text: "glonumul zodozel", teach: true }` to `accept` (the inline code span of `singability.md#word-shapes-that-are-easy-to-sing`; parses `[gl-angry | z-dog]`).
- `src/grammar/speech/turns.ts`, row `force.a`: add `{ text: "zazozon vowurol. yal zalazun veruvol.", teach: true }` to `accept` (the example block of `singability.md#audible-start`).
- `src/grammar/joins/lists.ts`, row `joinlessRun`: add `{ text: "zedudal zogudal zul", teach: true }` to `accept` (the inline code span of `singability.md#speech-edges`; parses `[z-tea | z-coffee | z-not]`, as row `join.u`'s teaching witness does at line 185).
- `src/grammar/hooks/core.ts`, row `word.family.hook`: add `{ text: "zuvayal ul zazozon", teach: true }` to `accept` (the inline code span of `join-limits.md#constraints`; parses `z-family | except | z-Azozon`).
- `src/grammar/speech/turns.ts`, row `word.family.joinMarker`: add `{ text: "dogudal dedudal dal", teach: true }` to `accept` (the inline code span of `join-limits.md#allowed-joins-by-pos`; parses `[d-coffee | d-tea | d-and]`).

The cite on `word.family.joinMarker` quotes *a join has at most two vowels*, which no witness of the row proves yet; the engine already rejects a three-vowel join (word grammar, no rejection id):

- `src/grammar/speech/turns.ts`, row `word.family.joinMarker`: add `"zazozon zalazun zuaol vowurol."` to `reject` (fails: `word "zuaol": Expected [aeouhwdybgzmnvlr] but end of input found`), as `word.family.content`'s plain rejects do.

A `noTeaching` reason (the section shows no `/w/` slot):

- `src/grammar/joins/structure.ts`, row `joinDetail`: add `noTeaching: { "join-limits.md#allowed-joins-by-pos": "The section names the `/w/` slot only to send a `/w/` word to it; list-structure.md#respectively shows `wubam` before a join word." }`.

Run `npm run grammar-rows -- --check` after these: with `cross.tsv` applied it reports exactly these six `[teach]` findings and no other.
