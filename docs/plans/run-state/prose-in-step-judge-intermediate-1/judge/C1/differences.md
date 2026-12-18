# Differences a rule of settling covers

## phonotactics.md#phonotactics, "content word = one lowercase word" (rule 1)
- Form: `Zazozon vowurol.` parses as `z-Azozon | v-walk` (checked with parse.mjs).
- Engine now: `lowerNative` (src/parse/span-scan.ts) lowers native text before the parse, so a capital outside a payload is read as its lowercase letter.
- Change, page side (recommended, low confidence; the form reads naturally and no page gives it a cost): the row `word.family.content` takes `Zazozon vowurol.` as an accept witness, and the page and summary say lowercase is how you write it and a capital reads as its lowercase letter. Engine side: the parser rejects a capital outside a payload, and `Zazozon vowurol.` becomes a reject of `word.family.content`.

## phonotactics.md#phonotactics, "Edge table = every word edge and every mid-word close" (rule 1)
- Form: `zarn vowurol.` parses as `z-statement | v-walk` (a kind of content on `-rn`, stand-in-vowels.md; `word.family.content`'s slot lists `rn`).
- Engine now: the word grammar ends a content word in `-rn`, which neither the prose table nor the summary lists.
- Change, page side (recommended, high confidence; the form is taught at stand-in-vowels.md): add `-rn` to the edge table and the summary's word-final list, and give `word.family.content` the accept `zarn vowurol.`; no engine change. The mid-word-close half stays pending (a root's shape, no field).

## proper-names.md#titled-phrases, "put `-n` on the hook, join or span …" and "Join: `-n` on the join word …" (rule 6)
- Form: `zalazun dogudal dedudal dan vayebel.` parses (`NAME[d-coffee | d-tea | d-and]` in the gloss); reading.mjs reads `d list dan(dogudal, dedudal)`, no name. A hook on `-n` is titled (`titleLeft`, src/interpret/read.ts) and an `@` span is named, so only the join differs.
- Engine now: a list on `-n` has no construction id and no name reading (joins/structure.ts header; set-joins.md#named-phrase-n has no row either).
- Change: a row for the named join (joins family, homed on set-joins.md#named-phrase-n, also citing proper-names.md#titled-phrases) states the reading in `reads`, with `zalazun dogudal dedudal dan vayebel.` as a teaching witness and a `differ` pair against `… dal vayebel.`; the reader gains a name reading for a join on `-n`, as `titleLeft` gives a hook; the page needs no change.
