# forms-drill handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- **D1** (respeller): C1.
- **D2** (totality test over doc examples and row witnesses): C1.
- **D3** (`npm run forms -- --drill [SET…]`, one line per set): C2, C3.
- **D4** (members held back, with the row that says why): C2.
- **D5** (what each set's members are made of, measured): C2.
- **D6** (first full run as the baseline, here and in a saved file): C3.
- **D7** (`npm run forms -- --help`, the command named in grammar tables' tools): C3.
- **D8** (`npm run engine-diff -- --diff` zero): C4.
- **D9** (`npm run verify -- --changed`): C4.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the respeller** (D1, D2). New files under `src/forms/`: `parts.ts` (a word's located parts: each field of its `MorphWord` parse found at its place in `raw`, tagged with its slot; joined they give the word; a word with a field it cannot place throws, naming the word), `respell.ts` (an inventory as set → member spellings; `respellWord`, `respellText` by parse under the first inventory and spelling under the second), `corpus.ts` (the doc examples as `scripts/engine-diff.ts` `docExamples` builds them, and the accept and reject witnesses of `GRAMMAR_FILES` through `expandFiles` and `witnessText`), `respell.test.ts` (totality). Reads: `src/parse/types.ts:40-260`, `src/find/rewrite.ts:81-308` (`spliceWord`, the letter-slot locator the parts follow), `src/find/query.ts` (the slot accessors), `src/grammar/expand.ts:53-133`, `src/lint/free-english.ts` (`exampleBlocks`).
2. **C2, the drill** (D3, D4, D5). New `src/forms/drill.ts` (+ test): per set, the trade (member i takes member i+1's spelling), the respelled witnesses and examples that use the set, the engines on both (parse gloss or rejection, reading text, solver verdict, realization, as `scripts/lib/engine-diff-shard.ts` computes them), the held-back members, and the made-of measure. Reads: `scripts/lib/engine-diff-shard.ts`, `src/parse/classify.ts:439-470` (`createClassifyTables` takes the lexicon texts, the one place an engine takes an inventory today), `src/grammar/sets.generated.ts:1100-1111` (`membersOf`, `GRAMMAR_SETS`).
3. **C3, the command and its docs** (D3, D6, D7). New `scripts/forms.ts` and a `forms` script in `package.json`; `docs/meta/grammar-tables.md#tools` names it; the first full run's report in this handoff and its per-set result saved.
4. **C4, the checks** (D8, D9). `npm run engine-diff -- --diff`, `npm run verify -- --changed`.

## Open files

none.

## Facts

- `npm run spell-docs` lists 0 doc lines that do not spell (2026-12-17): the gloss index already spells every doc gloss, so it gives no list to start from.
- `parseWord` (src/parse/word.ts) gives a `MorphWord` with no offsets. A closed word or overlay sense parses as an ordinary word: `uwen` content root `uwe` + `n`; `habal` `h` + root `aba` + `l`; `yal` `y` + join series `a` + `l`. A number stem keeps digits, not its syllables (`zragemxezuyel` has mantissa `3`).
- `GRAMMAR_SETS` holds 85 sets: 33 from the data files (members are whole words, `closed.*`, or sense forms less the role letter, `overlay.*`) and 52 `parser.*` (series, endings, hook forms, role letters, and sets of construction ids, kinds or English, which no word spells).
- `src/find/rewrite.ts` `spliceWord` already locates the series, hook form, marker, scope, answer, stance, pointer and locus slots of a parsed word in its `raw`.

## Decisions settled

none yet. Open, for the owner to settle as their cluster starts:

1. **What the respeller spells from** (C1). Options: (a) the word's parts located from its parse, each spelled by its slot; (b) the morph gloss leaf spelled by the gloss index; (c) a structural writer that rebuilds the letters from the `MorphWord` alone. Class: review later (code shape that later stories build on). Lean (a): (b) cannot trade a `parser.*` set, since the index is built by running the parser, and (c) cannot rebuild a number, whose parse keeps digits, not syllables.
2. **Which letters a set's trade moves** (C2). A data-file set's member is the word less its role letter; a `parser.*` letter set's member is a slot of the parse, bound by a stated table of the slots each set fills; a set whose members no word spells is reported as such. Class: review later.
3. **Where the baseline is saved** (C3). A committed file beside the drill, which `--drill --compare` reads. Class: autonomous (code shape).
