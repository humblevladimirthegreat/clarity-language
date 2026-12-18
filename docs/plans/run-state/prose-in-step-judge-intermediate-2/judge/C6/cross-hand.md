# Cross-hand edits (leaf C6)

All in `src/grammar/numbers/core.ts`. The `cross.tsv` cites on these rows open new anchors, so each needs a teaching witness there. Tested in this worktree, then reverted: `npm run grammar-rows -- --adopt-examples src/grammar/numbers/core.ts --from tmp/scratch/judge/cross-adopt.tsv` writes exactly the four teaching witnesses below, and `grammar-rows --check src/grammar/numbers/core.ts` then has 0 findings.

## word.family.number

Add to `accept` (teaching witnesses, one per new anchor):

- `{ text: "gradomol", teach: true }`: number-markers.md#word-shape (inline `gradomol`)
- `{ text: "zahelan dodoralx gragel vayebel.", teach: true }`: number-markers.md#number-endings (example block)
- `{ text: "+12", teach: true }`: number-markers.md#writing-preferred-shorthand (inline `+12`, in its #marker-not-written-as-r-v subsection)

Recommended plain witnesses too, so the row proves the `-r` ending and the citations the summary names (each checked with `parse.mjs`): `"zalazun dragel vayebel. zazozon drager vayebel."`, `"#2"`, `"=+"`.

## number.digitless

Add to `accept`:

- `{ text: "gral", teach: true }`: stands as inline `gral` in both number-markers.md#word-shape and number-markers.md#marker-vowel-referential-identity

Recommended plain witnesses too, for the digitless forms the summary names (each checked with `parse.mjs`): `"zrul"`, `"grol"`, `"drel"`.

Adding these witnesses changes the stamps of numbers.md#counts (word.family.number's block) and numbers.md#more-than-one (number.digitless's block); both are in `confirm.txt`.
