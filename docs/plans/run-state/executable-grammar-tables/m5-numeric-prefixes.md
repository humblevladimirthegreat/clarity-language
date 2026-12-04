# M5: numeric prefixes (numeric-derivation.md) by engine and row shape

What this lists: every rule an engine applies to a numeric prefix (`PoS + NUM + {x|mx} + ROOT + ending`), with `file:line`, the row that would hold it, and what is missing; then the worklist for R8 (rows in `src/grammar/numeric-prefixes.ts`) and E4 (the parser reads them); then what the parser gives each spelling of `unassigned-reserved.md` § Numeric prefixes. Surveyed at commit `5794f463`. Read-only: no source changed. Every witness below was run through `node scripts/parse.mjs --check-lexicon` at that commit; the gloss or error it printed is quoted.

## The engines today

### Parser: the word shape is grammar, not a rejection id

No `ConstructionError` is raised for a numeric prefix. Every word-shape rule is a PEG alternative in `src/parse/word.peggy`; a spelling outside it fails as `WordParseError` (*no word*, `Expected … but … found`).

| rule | code |
|---|---|
| The whole shape: number body, `m`?, `x`, content root, more `x` roots, ending, plural `-x`? | `NumericPrefix` `word.peggy:785-801` (family `xFamily("numeric")`, fields `numberStem`, `rightRoots`, `approx`) |
| Tried as a mid-word `x` family after role pointers, role compounds, hook prefixes, value, lateral and ability compounds, before ordinary compounds | `xWord` `word.peggy:650-658`; as a citation (no role letter) `citation` `word.peggy:899-900` |
| Any role letter, `bl-` and `gl-` included (the letter comes from `prefixedWord`) | `prefixedWord` `word.peggy:577-` via `PrefixedBody` `:613-619` |
| The body is spoken only (`r` + marker vowel + digit syllables), never shorthand | `PoslessNumberStem` `word.peggy:547-559` |
| Marker vowel: `a` `u` `o` `e` and the stacked `oe` `ue` `uo` `ua` | `SpeechMarkerV` `word.peggy:468-469` |
| Digits: any number of groups (`the`-separated), each any length, with decimal `ye` and percent `yu`/`yo`; no digit-count limit | `SpeechDigitGroups` `:472-476`, `SpeechDigitGroup` `:487-510`, `SpeechMantissa`, `SpeechPercent` |
| `_` code body (`re`): digits and code letters | `SpeechCodeBody` `:479-481` |
| Digitless tails `mowa` `mowu` `bawa` `bawu` `wa` `wu` (`0e` `0e-` `1e` `1e-` `e` `e-`) | `SpeechDigitlessTail` `:539-545`, folded by `foldDigitlessTail` `:90-97` |
| A lone exponent group is a digitless-exp body (`rawage` = `+e3`, `rawubayamo` = `+0e-1`) | `foldBareExponent` `:99-112` |
| Seam: `x`, or `mx` (approximate); nothing else (`lx` `nx` `rx` no word) | `NumericPrefix` `:789` (`approx:"m"? "x"`) |
| Stem: content roots `V(CV)+` joined by `x`; a one-vowel stem is no word | `ContentRoot` `:975-978`, `RootTail` `:988-991` |
| Ending: `l` `m` `n` `r` `rl` `rm` `rn` (not `ln`) | `Ending` `:964-965` |
| Root-first shape (`…lr…`, `…mr…`) is no root | `ClusterRoot` `:984` (`!/[lm]r/`) |

After the grammar: the stem is what `-r` resumes (`resolve.ts:172-173`), the word's roots are `rightRoots` (`classify.ts:235-237`), it may be a topic `/x/` word (`linkers.ts:27`), and its reading is `number` (`classify.ts:655-659`).

### Construction ids

| id | anchor | raised by |
|---|---|---|
| `word.xFamily.numeric` | `numeric-derivation.md#numeric-derivation` (`constructions.ts:308-312`, entry `numeric`) | `construction-trace.ts:29` |
| `number.marker.*`, `number.digitless`, `number.groups`, `number.calendar`, `number.exp.*`, `number.exponent`, `number.decimal`, `number.percent`, `number.code` | anchored on the number pages, not here | `numberFeatures` `construction-trace.ts:53-66`, called at `:82` for `family.numberStem` |

No id says *approximate* (`mx`), and no rejection id in `REJECTIONS` is anchored on the page.

### Reader

- Class key: `wordKey` (`read-context.ts:40-80`) gives an `x` word a key `xFamily:*` only for holder, ability and pointer (`:61`); a numeric prefix falls to its reading, `number`, so its key is `lexReading:number` (`:72`; class `structure`, anchor `number-roles.md#number-as-verb-by-marker`, `classes.ts:54`). The row `"xFamily:numeric": { cls: "label" }` (`classes.ts:69`) is not reached (seen in code, not run).
- Values: `builtValues` (`read-context.ts:384-398`) sets `built: "numeric"`, `number` (the body in shorthand, `numberBody`) and `approx: "mx"`.

### Solver

No row. `zazozon dragemxezuyol vayebel.` writes `holds(ayebe(z(azozo),d(ezuyo)))` (`reading.mjs probe --case 2 --program`): the term is the stem alone; the number and `approx` are dropped.

### Realizer and glosser

| rule | code |
|---|---|
| A built word on `numeric`: `POS-LABEL[.about]-x-STEM` | `builtLeaf` `realize/built.ts:76-77` |
| Body → label: 12 digitless bodies → 8 labels (`infinity` `grain` `void` `quasi` `origin` `telos` `poly` `de`); `_N` → `_N`; else the plain number's label | `NUMERIC_KIND`, `numericLabel` `realize/numbers.ts:207-232` |
| A numeric prefix after a noun is an adjective written from its stem | `adjective` `realize/terms.ts:354-355`; own detail `:579` |
| Gloss: number label, `.about`, then the stem's senses | `morph-gloss-labels.ts:443-449`; label `numericKindLabel` `:240-254` (8 digitless labels, else `numberLabel`) |
| Inverse gloss: label → spoken body (`quasi` → `ruwu`, `two` → `rado`, `_1` → `reba`) | `NUMERIC_KIND`, `numericStem` `parse/gloss-built.ts:15-35` |
| No root sense may equal a digitless body's label (lexicon lint) | `DIGITLESS_MARKERS`, `builtFrontClashes` `parse/gloss-inverse.ts:267-280` |

The two `NUMERIC_KIND` tables (realize and gloss-built) are the same 8 labels written twice, one each way: one row set with `label` and `body` would feed both.

## Worklist for R8 and E4

Kinds: **W** WordRule, **C** construction row (shape `word`), **Q** reservation row (a `RuleException` / rejection row with `status` and `note` or `decision`), **U** construction row with `status: "unruled"` (accepted today with no reading on the page). E4 file for every W, C and Q row: `src/parse/word.peggy` (regenerate `src/generated/word-parser.js`), tests in `src/parse/word.test.ts`. Witnesses: *accept* prints a gloss, *reject* prints *no word*.

| # | rule | code | kind, fields | cite (anchor; quote) | accept | reject |
|---|---|---|---|---|---|---|
| N1 | Role letter, number body, `x`, content root, ending: one word, any role | `word.peggy:785-801`, `:650-658` | C `word.xFamily.numeric`: `slots[0].letters` (all ten), `seam: "x"`; needs an in-word template (body, seam, stem, ending) | `#numeric-derivation`; "In Ageben you write the role letter, a number body, **`x`**, then the content root and its ending." | `zrawaxolamal` | `zragexal` |
| N2 | `mx` makes the number approximate | `:789` | C variant of N1: `seam: "mx"`; reads `approx` (no field) | `#numeric-derivation`; "An `m` before the `x` makes the number approximate:" (ends in a colon before the example) | `dragemxezuyol` | `zragelxezuyel` |
| N3 | The body is spelled out, never shorthand | `:547-549` | W; `rejection` has no id (no word) | `#numeric-derivation`; "The Ageben columns below write the shape in shorthand (`+exROOT`), but a real word is always spelled out (`zrawaxolamal`): shorthand is for free numbers only." | `zragexezuyol` | `z+3xezuyol` |
| N4 | Ending `-l` `-m` `-n` `-r` on the whole word; no `-ln` | `Ending` `:964-965` | W `endings: ["l","m","n","r"]`; `-rl` `-rm` `-rn` as U (D5) | `#numeric-derivation`; "The number body has no role letter and no ending of its own; the role letter and one [word ending](/word-endings) belong to the whole word." | `zragexezuyom`, `zragexezuyon`, `zragexezuyor` | `zragexezuyeln` |
| N5 | Plural `-x` at the end | `:789` `PluralSuffix` | W (plural on, all letters as parsed today: `vragexezuyolx` parses) | `#numeric-derivation`; "A numeric-prefix noun takes plural `-x` at the end as usual: `zragexezuyolx` ([plurality](/plurality))." | `zragexezuyolx` | none checked |
| N6 | Stem: a content root or an ordinary `x` compound; the last root is the kind; one vowel is no stem | `:975-991` | W on the stem slot; `set` of content-root shape (none exists) | `#numeric-derivation-page`; "The root comes last, as in every `x` compound, so the word is a kind of the root." | `zragexolamaxezuyol` | `zragemxal` |
| N7 | Digitless limit bodies `+e` `+e-` `-e` `-e-` `#e-` `#e` `+` `-` | `:539-545`, labels `numbers.ts:208-221` | C, one row per body; reads the label | `#limit-polarity-stage`; "Before a root, they say what the kind is, not how many there are." | `zrawuxolamal`, `zruwaxevemul`, `zrowaxonom`, `vruxonom` | `zrowoxolamal`, `zrowawuxolamal` |
| N8 | Quasi-N `-e-1` `-e-2` | `foldBareExponent` `:99-112` | C | `#quasi-n`; "The word says the kind has that many parts only as if, not really." | `zruwudoxewum`, `zruwubaxadowem` | U: `zruwumoxaram`, `zruwugexezuyol` (accepted) |
| N9 | `+N` / `-N`: one digit, how many parts | `SpeechDigitGroups` `:472-476` | C; digit count has no field | `#scalar-digit-morphs-n-n`; "Write a one-digit plus body before the `x`: spoken, the marker then the digit (`ra`+`ba` for `+1`, spelled as in `zrabaxadowem`)." | `zragexezuyol`, `zrubaxadowem` | U: `zragegexezuyol` (accepted, D1) |
| N10 | `+0` / `-0` wiped or left over; `mx` = nearly | as N9 | C (same row as N9, digit 0) | `#null-anti-null-by-pos-0-0`; "A `+0` body treats ROOT as resettable or emptied; a `-0` body treats ROOT as resisting emptying (insistent residue)." | `vramoxodoram`, `zramomxaram` | none |
| N11 | Zero × exponent `+0e` `+0e-` `+0e-1` `-0e` `-0e-` `-0e-1` | `:539-545`, `:99-112` | C | `#zero-exponent-derivation`; "In Ageben the [zero × exponent](special-values.md#zero-exponent) bodies from free numbers do this before a root: they say the kind is wiped out, or leaves a residue, instead of naming an amount." | `vramowaxodoram`, `zrawubayamoxobevam`, `zruwubayamoxaram` | `zrumowadoxaram`; U: `zrawudoyamoxaram` |
| N12 | `#0e` rank annihilated | `:539-545` | C | `#rank-annihilated-morph-0e`; "A rank body can be wiped too, which makes a disqualified kind." | `zromowaxamahum` | none |
| N13 | `#N`: one digit, which rank | `:472-476` | C; digit count has no field | `#ordinal-digit-morphs-n`; "Write a one-digit rank body before the `x`: shorthand **`#NxROOT`**, spoken `ro` + digit, spelled as in `drobaxobewom`." | `drobaxobewom`, `zromoxaborom` | U: `zrobadoxobewom` (accepted, D1) |
| N14 | `_` and `_N`: a code is part of the kind | `SpeechCodeBody` `:479-481` | C | `#label-code-sense`; "Put the digit-string marker `_` before the `x`; its digits are the code." | `zrexubewal`, `zrebadoxohahal` | none |
| N15 | Hyperbole `+1e` `+1e-` `#1e` | `foldDigitlessTail` `:90-97` | C | `#hyperbole-sense`; "To exaggerate a kind for comic effect (*a gazillion-mess*, *an umpteenth attempt*), put a mantissa before a digitless exponent, as in free [hyperbole](special-values.md#hyperbole)." | `zrabawaxazulam`, `zrabawuxadevem`, `zrobawaxoguvol` | U: `zrubawaxazulam` (accepted, D4) |
| Q1 | Root-first shape: no word | `ClusterRoot` `:984`; no alternative matches | Q `closed`, `decision: "D-58"` | `unassigned-reserved.md#numeric-prefixes` + design-decisions D-58 (the page has no sentence on it) | `zrawaxolamal` | `zolamalrawal` |
| Q2 | `lx` after a body: no word | `:789` | Q `closed`, `decision: "D-57"` | as Q1, D-57 | `dragemxezuyol` | `zragelxezuyel` |
| Q3 | `nx` / `rx` after a body | `:789` | Q `open`, note | `unassigned-reserved.md#numeric-prefixes` | `zragexezuyol` | `zragenxezuyel`, `zragerxezuyel` |
| Q4 | One vowel and an ending after the seam | `:975-978` | Q `open` | as Q3 | `zragexezuyol` | `zragexal`, `zragemxal` |
| Q5 | Label reach or ability after the stem; nesting with a hook prefix; role-compound stem; a join after the seam | `:785-801`, `HookPrefix` `:715` | Q `open` (join: `closed`? design-decisions line 198 states it as a decision bullet, not a D id) | as Q3; join: design-decisions "Only hooks fuse with a join." | `zragexezuyol` | `zragexezuyethel`, `zragexezuyexal`, `guexragexezuyel`, `zragexuexavuvul`, `zwazragexezuyel`, `zragexual` |

No row (stays code, or another engine's row): the reader's key (`read-context.ts:61`, a classKey on N1 would need the parser's reading `number` to change: not P5a), the solver (no row exists; the number is dropped), the realizer and glosser labels (N7 rows could carry `label`, but no `Reads` field holds a body → label map; `NUMERIC_KIND` twice).

## Unassigned-reserved § Numeric prefixes: the parser today

| entry | spellings | parser |
|---|---|---|
| closed D-58 root-first | `zolamalrawal` | no word (agrees) |
| closed D-57 `lx` | `zragelxezuyel` | no word (agrees) |
| open `nx` / `rx` | `zragenxezuyel`, `zragerxezuyel` | no word (agrees) |
| open one-vowel stem | `zragexal`, `zragemxal` | no word (agrees) |
| open nesting | `zragexezuyethel`, `zragexezuyexal`, `guexragexezuyel`, `zragexuexavuvul`, `zwazragexezuyel` | no word (agrees) |
| open `+e0xROOT` | `zrawamoxolamal` | **accepts**: `z-+-e0-x-love` |
| open `+0e0xROOT` | `zrawamoyamoxolamal` (`zramowamoxolamal` is no word) | **accepts**: `z-0e0-x-love` |
| open `+Ne0xROOT` | `zrawamoyagexolamal` | **accepts**: `z-3e0-x-love` |
| open `#0e0xROOT` | `zrowamoyamoxolamal` | **accepts**: `z-#-0e0-x-love` |
| open `±0eNxROOT`, N≠1 | `zrawudoyamoxaram`, `zrawadoyamoxaram` | **accepts**: `z-0e-2-x-debt`, `z-0e2-x-debt` |
| open `-e-0xROOT` | `zruwumoxaram` | **accepts**: `z---e-0-x-debt` |
| open `-e-3xROOT`…`-e-9` | `zruwugexezuyol`, `zruwuzaxezuyol` | **accepts**: `z---e-3-x-speech`, `z---e-5-x-speech` |

The seven table cells say only *open* with no *Parser:* line, and the parser accepts every one: they are U rows today, not rejections.

## Differences seen (not hunted)

- **D1** digit count. Page `#numeric-derivation`: "A body with digits has one digit only: `+N` / `-N` (how many parts) or `#N` (which rank)." `zragegexezuyol` → `z-33-x-speech`; `zrobadoxobewom` → `z-12th-x-draft`.
- **D2** decimals, percent, groups. `zrabayebaxezuyol` → `z-1.1-x-speech`; `zrageyuxezuyol` → `z-3yu-x-speech`; `zragethegexezuyol` → `z-3,3-x-speech`; `zrebadothegexohahal` → `z-_12,3-x-house`.
- **D3** stacked markers. Page lists `ra` / `ru` / `ro` (and `re` for `_`). `zroebaxezuyol` → `z-_1-x-speech`; `zruabaxezuyol` → `z-plus-minus-1-x-speech`.
- **D4** exponent bodies the page does not list. `zrawagexolamal` → `z-+-e3-x-love`; `zrawubayazaxaram` → `z-5e-1-x-debt`; `zrubawaxazulam` → `z---1e-x-disorder`; `zrebawaxazulam` → `z-_1w-x-disorder` (read as code `1` + letter `w`).
- **D5** endings. Page shape: `{-l|-m|-n|-r}`. `zragexezuyerl` / `zragexezuyerm` / `zragexezuyern` → `z-three-x-ezuye` (stem `ezuye`, the `-rl`/`-rm`/`-rn` dropped from the gloss).
- **D6** the seven unassigned table cells, above.
- **D7** reader: `xFamily:numeric` (`classes.ts:69`, class `label`) is not reached; the word keys `lexReading:number` (class `structure`).
- **D8** solver: the number and `mx` are dropped from the term (`d(ezuyo)` for `dragemxezuyol`).
- **D9** `/th/`: `thragexezuyol` → `th-3-percent-likely-x-speech` (the stance number label). The page's role-letter tables list `/z/ /d/ /b/ /v/ /ɡ/ /h/ /w/ /y/`.
- **D10** gloss labels: only the 8 digitless bodies have a kind label; quasi-N glosses `z---e-2-x-reciprocity` (page: *quasi-pair*), zero × exponent `z-+-0e-x-score`.

## Fields missing

- **No rejection id for *no word*.** `WordRule.rejection: RejectionId` is required, but every numeric-prefix reject is a PEG failure (`WordParseError`), never a `ConstructionError`. N3 to N6 and Q1 to Q5 need either a rejection id per rule (in `REJECTIONS`, reserved) or a `noWord: true` / `rejection?: "noWord"` field.
- **No in-word template.** `SlotTemplate.scope` is sentence, clause, list or island, and a `Slot` matches a whole word. N1 needs positions inside one word: body, seam, stem roots (repeat), ending, plural. F1's combinators help only once a `word` scope exists whose positions are letter strings or sets.
- **No number-body slot.** A body is a marker vowel × digit syllables (count) × digitless tail. No set holds these (`sets.generated.ts`, reserved), and no field holds a digit count (N9, N13, D1).
- **No `approx` / body value in `Reads`** for N2 and N7 to N15 (the reader's `values.number`, `values.approx`), and no body → label map for the realizer and glosser.
- **Statuses.** `ConstructionRow.status` is `"allowed" | "open"` in `types.ts` today; the digest's `unruled` is assumed from F1.

## Counts

| kind | rows |
|---|---|
| W word rule | 4 (N3 to N6) |
| C construction | 11 (N1, N2, N7 to N15) |
| Q reservation (rejecting) | 5 (Q1 to Q5) |
| U unruled (accepted, no page reading) | 7 unassigned cells + D1 to D5 bodies and endings |
| no row | 3 (reader key, solver, realizer/glosser labels) |
