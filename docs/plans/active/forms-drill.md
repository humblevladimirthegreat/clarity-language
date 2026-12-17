# forms-drill handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1); phase 2 starts at C2.

## Work map

- **D1** (respeller): C1, holds.
- **D2** (totality test over doc examples and row witnesses): C1, holds.
- **D3** (`npm run forms -- --drill [SET…]`, one line per set): C2, C3.
- **D4** (members held back, with the row that says why): C2.
- **D5** (what each set's members are made of, measured): C2.
- **D6** (first full run as the baseline, here and in a saved file): C3.
- **D7** (`npm run forms -- --help`, the command named in grammar tables' tools): C3.
- **D8** (`npm run engine-diff -- --diff` zero): C4; 0 differences at the end of phase 1.
- **D9** (`npm run verify -- --changed`): C4.

## Done items that hold

- **D1**: `src/forms/respell.ts` (`respellWord`, `respellText`), phase 1.
- **D2**: `src/forms/respell.test.ts` passes: all 2389 distinct words of 2213 doc examples, 2776 accept and 1205 reject witnesses spell back (122 reject-witness words that do not parse are skipped), 0.8 s, phase 1.

## Closed files

- `src/forms/parts.ts`
- `src/forms/respell.ts`
- `src/forms/corpus.ts`
- `src/forms/respell.test.ts`

## Clusters left

1. **C2, the drill** (D3, D4, D5). New `src/forms/drill.ts` and `src/forms/drill.test.ts`: per set, the traded inventory (member i takes member i+1's spelling), the corpus texts that use the set respelled with `respellText`, the engines on the original under the default and on the respelled text under the traded inventory (parse gloss or rejection id, reading text, solver verdict, realization, as `scripts/lib/engine-diff-shard.ts` computes them), each reject witness still rejected with the same rejection; the held-back members and the row that says why; the made-of measure. Reads: `scripts/lib/engine-diff-shard.ts`, `src/parse/classify.ts:439-470` (`createClassifyTables` takes the lexicon texts: the one place an engine takes an inventory today, so tables built from a traded `data/lexicon-overlays.csv` text carry an `overlay.*` trade), `src/parse/default-tables.ts`, `src/grammar/sets.generated.ts:1100-1111` (`membersOf`, `GRAMMAR_SETS`). Before building, find which rows give a member's spelling a second job (D4: an ending that also marks who is resumed): grep `src/grammar/` for rows naming a set member in a field (`toByMember`, `eachMember` set rows, `job`).
2. **C3, the command and its docs** (D3, D6, D7). New `scripts/forms.ts` (`defineCli`, `--drill [SET…]`, `--help` stating the modes, a compare with the saved baseline) and a `forms` script in `package.json`; a row for it in `docs/meta/grammar-tables.md#tools`; the first full run's report in this handoff and its per-set result saved.
3. **C4, the checks** (D8, D9). `npm run engine-diff -- --diff`, `npm run verify -- --changed`.

## Open files

none.

## Facts

- **Parts** (`src/forms/parts.ts`): `type WordPart = { slot: PartSlot; letters: string; value: string }`; `value` differs from `letters` only for a hook written short (letters `uo`, value `uol`). `PartSlot` = `pos | bound | root | seam | series | hook | stance | reach | part | pointer | horizon | locus | answer | tag | marker | leftEnding | ending | resumeSense | plural | endingMark | digits | span | foreign`; `bound` is the `l` of a `gl-`/`bl-` word; `OPAQUE_SLOTS` = `digits`, `span`, `foreign`. `wordParts(word: MorphWord): WordPart[]` throws `UnspelledWord` (`.word`, `.reason`).
- **Inventories** (`src/forms/respell.ts`): `type Inventory = { name: string; words: ReadonlyMap<string, string>; slots: Partial<Record<TradeSlot, ReadonlyMap<string, string>>> }`, `TradeSlot` = `PartSlot` less the opaque slots. The word-level rule (`words`) is tried first, on the whole word and on the word less its `pos`/`bound` prefix; then each part's `value` by its slot's map (a short-written hook re-shortened with `writtenHookForm`). `DEFAULT_INVENTORY`, `isDefaultInventory(inv)`, `spellParts(parts, word, to): string`, `respellWord(raw, from, to): string` (throws when `from` is not the default, `WordParseError` on a word that does not parse, `UnspelledWord`), `respellText(text, from, to): string` (keeps a word that does not parse as written), `textWords(text): { word; start }[]`.
- **Corpus** (`src/forms/corpus.ts`): `formsCorpus(): FormsText[]`, `FormsText = { kind: "doc"; text; page; line } | { kind: "accept" | "reject"; text; row; file }`; `formsSource(item)` gives `page.md:12` or `accept row-id`; also `docExampleTexts()`, `witnessTexts(files?)`.
- What the respeller cannot trade, for the drill's made-of report: a hook-compound citation (`awalalul`) parses as one content root at the `MorphWord` stage, since only `classify` splits off its hook (`LexWord.hookCompound`), so a `hook` trade does not reach it; the same for `stemHook` and for the scope, holder and landmark `x` families, which come from `classify`. A written number's unwritten `-l` (`z+3`) has no `ending` part. A span's contents are opaque.
- `parseWord` (src/parse/word.ts) gives a `MorphWord` with no offsets. A closed word or overlay sense parses as an ordinary word: `uwen` content root `uwe` + `n`; `habal` `h` + root `aba` + `l`; `yal` `y` + join series `a` + `l`.
- `GRAMMAR_SETS` holds 85 sets: 33 from the data files (members are whole words, `closed.*`, or sense forms less the role letter, `overlay.*`) and 52 `parser.*` (series, endings, hook forms, role letters, and sets of construction ids, kinds or English, which no word spells).
- Code under `src/` may not cite a backlog file (`lint meta docs`, cite-backlog): cite `docs/meta/grammar-tables.md` once C3 gives it the drill's section.
- `npm run spell-docs` lists 0 doc lines that do not spell (2026-12-17).

## Decisions settled

- **What the respeller spells from** (C1), review later, ledger `forms-drill-1`: the word's parts located from its parse, each tagged with its slot and spelled by it. The morph gloss leaf spelled by the gloss index cannot trade a `parser.*` set, since the index is built by running the parser; a structural writer cannot rebuild a number, whose parse keeps digits, not syllables.

Open, for the owner to settle as their cluster starts:

2. **Which letters a set's trade moves** (C2). A data-file set's member is the word less its role letter (the inventory's `words` rule); a `parser.*` letter set's member is a slot of the parse, bound by a stated table of the slots each set fills (the `slots` rule); a set whose members no word spells is reported as such. Class: review later.
3. **Where the baseline is saved** (C3). A committed file beside the drill, which `--drill --compare` reads. Class: autonomous (code shape).
