# R8: numeric prefix rows (`src/grammar/numeric-prefixes.ts`)

What this holds: the rows R8 wrote from M5's worklist (`m5-numeric-prefixes.md`), what fits and what does not, the differences between `numeric-derivation.md` and the engines (each rechecked with `node scripts/parse.mjs` on the P5b tree), and the fields still missing. Rows state what the parser does today.

## Rows before and after

Before: 0 rows (stub). After: 40 rows: 10 word rules, 30 construction rows.

| M5 item | kind | row(s) | fit |
|---|---|---|---|
| N1 the word shape | C | `word.xFamily.numeric` (`placement.scope: "word"`: PoS, NUM body, seam `x`/`mx`, repeated root + `x`, root, ending, plural) | yes, but `bl-` / `gl-` have no `Letter` |
| N2 `mx` | C | `numeric.approx` (`slots[0].seam: "mx"`, `reads.values.approx`) | yes |
| N3 spelled body | W | `numeric.spelledBody` | yes; reject fails with any error (see Fields 3) |
| N4 endings | W | `numeric.ending` (engine endings, `rl` `rm` `rn` included) + U `numeric.ending.r` | yes |
| N5 plural | W | `numeric.plural` | yes (no reject witness: none rejects) |
| N6 stem | W | `numeric.stem` (`root: true` in N1's template) | yes |
| N7 digitless limit bodies | C | 8 rows `numeric.body.{infinity,grain,void,quasi,origin,telos,poly,de}`, each with `reads.label` | yes |
| N8 quasi-N | C | `numeric.body.quasiN` | partly: the digit comes after the tail (Fields 2) |
| N9 + N10 `±N`, `±0` | C | `numeric.body.parts` (one row, three cites) | partly: `+0` and `+N` differ only by digit value (Fields 1) |
| N11 zero × exponent | C | `numeric.body.zeroExponent` | partly: digit value (vs hyperbole) and `±0e-1`'s exponent group |
| N12 `#0e` | C | `numeric.body.rankWiped` | partly: digit value (vs `#1e`) |
| N13 `#N` | C | `numeric.body.rank` | yes |
| N14 `_`, `_N` | C | `numeric.body.code` | yes |
| N15 hyperbole | C | `numeric.body.hyperbole` | partly: digit value (vs zero × exponent) |
| Q1 root-first | Q | `numeric.rootFirst` closed `D-58`, `noWord` | the check does not resolve `D-58` (Fields 4) |
| Q2 `lx` | Q | `numeric.seamLx` closed `D-57`, `noWord` | as Q1 |
| Q3 `nx` / `rx` | Q | `numeric.seamNxRx` open | yes |
| Q4 one-vowel stem | Q | `numeric.oneVowelStem` open | yes |
| Q5 nesting | Q | `numeric.nesting` open (reach, ability, hook nesting, role-compound stem) | yes |
| Q5 join after the seam | Q | `numeric.joinAfterSeam` closed, `decision: "design-decisions.md#hooked-joins"` (bullet *Only hooks fuse with a join.*) | yes; the decision has a section anchor but no D-id |
| D6 seven open cells | U | `numeric.reserved.{onesBand,zeroAtMagnitude,scaleAssert,rankZeroMagnitude,wipeAtScale,quasiZero,quasiMany}`, cited to the cell notes | yes, `unruled` (accepted today) |
| D1 to D4, D9 | U | `numeric.body.{manyDigits,decimalPercentGroups,stackedMarker,otherExponent}`, `numeric.letterTh` | partly: `otherExponent` and the reserved cells name only marker and tail |

Share of M5's rules that fit, by shape: W 4 of 4; C 6 of 11 fully (N1 with a letter gap), 5 partly (N8 to N12 and N15 lean on digit value or digit order); Q 5 of 5 as rows, 2 of them (Q1, Q2) left with a check finding; U 7 of 7 cells plus 6 rows for D1 to D5 and D9. No row (as M5): the solver (the number and `mx` are dropped), the realizer's and glosser's `NUMERIC_KIND` tables (the 8 rows now carry `reads.label`, but nothing reads it).

## Check results

- `grammar-rows --check src/grammar/numeric-prefixes.ts --page numeric-derivation.md`: 40 rows, 2 findings, both `decision design-decisions.md#D-5x: no such anchor` (Q1, Q2). Every cite and witness passes.
- Coverage: `word.xFamily.numeric` named; `class xFamily:numeric` named by no row (D7 below).
- `grammar-rows --lint`: 0. `grammar-rows --render numeric-derivation.md`: no error. `engine-diff --diff`: 0 differences.
- `verify --changed`: FAIL only on page readers (`numeric-derivation.md: read-by block stale`; `npm run page-readers -- --write` refreshes it).

## Differences (page vs engine), rechecked

Each line: page sentence, then the repro (`X vayebel.` through `node scripts/parse.mjs`) and what printed.

- **D1** digit count. "A body with digits has one digit only: `+N` / `-N` (how many parts) or `#N` (which rank)." `zragegexezuyol` → `z-33-x-speech`; `zrobadoxobewom` → `z-12th-x-draft`.
- **D2** decimals, percent, groups: `zrabayebaxezuyol` → `z-1.1-x-speech`; `zrageyuxezuyol` → `z-3yu-x-speech`; `zragethegexezuyol` → `z-3,3-x-speech`; `zrebadothegexohahal` → `z-_12,3-x-house`.
- **D3** stacked markers. "The marker gives the spoken vowel (`ra` / `ru` / `ro`)." `zroebaxezuyol` → `z-_1-x-speech`; `zruabaxezuyol` → `z-plus-minus-1-x-speech`.
- **D4** exponent bodies no section lists: `zrawagexolamal` → `z-+-e3-x-love`; `zrawubayazaxaram` → `z-5e-1-x-debt`; `zrubawaxazulam` → `z---1e-x-disorder`; `zrebawaxazulam` → `z-_1w-x-disorder`.
- **D5** endings. Shape `{-l|-m|-n|-r}`; `zragexezuyerl` / `…erm` / `…ern` → `z-three-x-ezuye`.
- **D6** the seven open cells of `unassigned-reserved.md` § Numeric prefixes all parse: `zrawamoxolamal` → `z-+-e0-x-love`, `zrawamoyamoxolamal` → `z-0e0-x-love`, `zrawamoyagexolamal` → `z-3e0-x-love`, `zrowamoyamoxolamal` → `z-#-0e0-x-love`, `zrawudoyamoxaram` → `z-0e-2-x-debt`, `zruwumoxaram` → `z---e-0-x-debt`, `zruwugexezuyol` → `z---e-3-x-speech`.
- **D7** reader: the class row `xFamily:numeric` (`classes.ts`, class `label`, anchored on this page) is not reached; `wordKey` gives `lexReading:number` (class `structure`), `lexReading:number:th` on `th`. The rows follow the engine, so page coverage leaves `xFamily:numeric` unnamed.
- **D8** solver: `zazozon dragemxezuyol vayebel.` writes `holds(ayebe(z(azozo),d(ezuyo)))` (M5; not rerun).
- **D9** `/th/`: `zazozon thragexezuyol vayebel.` → `th-3-percent-likely-x-speech`; the page's role-letter tables have no `/th/`.
- **D10** gloss labels: only the 8 digitless bodies have a kind label; quasi-N glosses `z---e-2-x-reciprocity` (page: *quasi-pair*).
- **D11** `/w/`, `/y/`, `bl-`, `gl-`, `x` numeric prefixes are words (each fails only on placement in `zazozon _ vayebel.`); the page's tables list `/w/` and `/y/` examples, none for `bl-` / `gl-` / `x`.

## Fields still missing

1. **Digit value.** `NumberBody.digits` is a count. `+0` / `-0` (N10) and `+N` (N9), `+0e` (N11) and `+1e` (N15), `#0e` (N12) and `#1e` differ only by the digit, so their rows have the same slot. Needed: `NumberBody.digit?: string[]` (the digit syllables allowed, `mo` for 0).
2. **Digit order in an exponent group.** A lone exponent group (`foldBareExponent`) puts digits after the tail: `ruwuba` (`-e-1`), `rawubayamo` (`+0e-1`), `rawage` (`+e3`). `NumberBody` lists markers, digits, tails with no order and no exponent digits. Needed: `NumberBody.exponent?: { sign?: "-"; digits: {min,max} }` or an ordered `parts` list.
3. **`noWord` on a cited word rule.** The check allows `noWord` only on `open` / `closed` rows, so N3, N4 and N6 (ruled, cited) cannot hold their rejects to *no word*; they pass with any error. Needed: `noWord` allowed on any row with reject witnesses (check.ts).
4. **A D-id as a decision.** `decision: "D-58"` resolves to `design-decisions.md#D-58`, which is no anchor: D-ids are rows of the § *By design* table. Needed: check.ts resolves a `D-NN` that is a row of that table (or the table rows get anchors).
5. **`bl` / `gl` letters.** `Letter` has no `bl` / `gl`; `prefixedWord` gives a numeric prefix either.
6. **A note on an `unruled` row.** The seven cells are *open* on `unassigned-reserved.md` and accepted by the parser; an `unruled` row cannot say so except in a code comment.
7. **`Reads.values` across rows.** Two rows whose `values` have different keys (`{ built: "numeric" }` on N1, `{ approx: "mx" }` on N2) fail `tsc` in `index.ts`: the inferred row union gives `approx?: undefined`, which `Record<string, string>` refuses. N1 therefore states `built: "numeric"` only in a comment. Needed: `values?: Partial<Record<string, string>>` (types.ts).
8. **No check reads `Slot.body` or a `word` template** against a parse (E4, B2), so the body rows' slots are unchecked beyond their witnesses parsing.
