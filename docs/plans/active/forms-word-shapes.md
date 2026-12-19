**Status:** IN PROGRESS, 2026-12-19, phase 2 done (the runner's phase 1 after the split): the rows, the functions, the matcher and the page; the rows' checks are left.
**Landable cut:** C4: D1, D2, D3, D5 and D7 hold through it.

The story's handoff: what later phases need from phase 1, in the sections of the handoff (`conducting.md#consolidate`). The classification below is the phase 1 report the story asks for (D1); it carries the measurements later phases set their tests by.

## Work map

- D1: C1, holds (phase 1).
- D2: C2, holds (phase 2).
- D3: C2, holds (phase 2).
- D4: C3, open.
- D5: C2, holds (phase 2).
- D6: C3, open.
- D7: C4, holds (phase 2).
- D8: C5, open.
- D9: C5, open (each cluster also runs `verify --changed`).

- C1 (D1): landable (a handoff only; no code changed).
- C2 (D2, D3, D5): landable (new rows and a function table that only the matcher reads; the parser gains start rules only).
- C3 (D4, D6): landable (the rows' checks, green once the rows hold).
- C4 (D7): landable (the grammar-tables page states the rows).
- C5 (D8, D9): landable (the close: `engine-diff` and the full verify).

## Done items that hold

- D1: phase 1, the classification under **Facts**, measured by `tmp/scratch/order-probe.ts` (described there).
- D2, D5: phase 2, `src/grammar/shape-rows.ts` and `WORD_SHAPE_FNS`; each row passes `checkWordShape` (`src/parse/word-shape.test.ts`).
- D3: phase 2, `shapeRowMatches` lays the rows over words of each family, checks and hand-written rules included (`src/parse/word-shape.test.ts`).
- D7: phase 2, `docs/meta/grammar-tables.md#shape-rows` and *Functions that stay*.

## Closed files

- `src/grammar/types.ts`
- `src/grammar/check-word-shape.ts`
- `src/grammar/index.ts`
- `src/grammar/check.test.ts`
- `src/parse/word-shape.ts`
- `src/parse/word-shape-fns.ts`
- `src/parse/word-shape.test.ts`
- `src/generated/word-parser.js`
- `package.json`
- `src/grammar/shape-rows.ts` (closed, but C3 fixes a row there, under **Incidents**, where its checks show it wrong)

## Clusters left

In order. Sizes are `outline --cluster` on the files each reads, times its factor. The templates went to story `forms-shape-terms`, the differential harness to `forms-word-diff`, the generator to `forms-word-gen-compounds` and `forms-word-gen-words`, and the number body to `forms-number-shapes`; **Facts** keeps what phase 1 measured for them, and their bodies carry it too.

1. **C3 (D4, D6): the rows' checks.** A new `src/parse/shape-draw.ts` that draws strings from a shape with a fixed seed (a random walk of its parts: a set's member, a glyph, a rule's row, a hand-written rule's `samples`, a repeat 1 to 3 times), keeping a string only when `matchWordShape` lays the row over it, and marking every row a kept string passed through, so each row is reached (alone, or through a row that names its rule: `HookedJoinHook.1` needs the seam after it). A new `src/grammar/check-shape-rows.ts`, wired into `checkGrammarFiles` (`src/grammar/check.ts`, lines 97-193, beside the `wordShape` checks): each row passes `checkWordShape` with the rule names as its shapes; ids are `<rule>.<n>`, a rule's rows together and numbered from 1; priorities fall in file order; and the overlap check (D4): for two rows of one rule, a string drawn from either over which `wordShapeEnds` of both gives an end fails unless both state priorities that differ. A new `src/grammar/shape-rows.test.ts` (D6): each string drawn from a row parses with the row's rule as the start rule (an in-memory `peggy.generate` of `wordGrammarFor` the default inventory, `allowedStartRules: ["*"]`; a helper rule, `PlainRoot` or `CitedCompound`, is checked through its parents, which name it, or by the rules it names), and each string of the corpus (every string of length 3 or less over the 47 symbols, 4 or less over the 18 letters, and the grammar pages' code-span words, as `pageWords` in `src/grammar/word-shapes.test.ts` gives them) that the default parser accepts in library mode is matched by a row of its family, the first of `probe_writingSpan`, `probe_freeNumber`, `probe_hook`, `probe_prefixedWord`, `probe_citation` that accepts it. Split the corpus over tests under half a second each (**Facts**, *The differential test*). Then one sentence on these checks in `docs/meta/grammar-tables.md#shape-rows` (the open file below). ~45k.
2. **C5 (D8, D9): the close.** `npm run engine-diff -- --diff` (not run in phase 2; the parser gained start rules only) and the full verify.

**Forecast.** Phase 3 C3 and the close: **3 phases** with phase 1, as sized.


## Open files

- `docs/meta/grammar-tables.md`: C3 adds one sentence to *The shape rows* (after its first paragraph, before **Priorities.**) on the two checks: the rows check fails two overlapping rows of a rule that state no priority (D4), and the new shape-rows test lays the rows over the hand-written grammar (D6). The rest of the page is done.


## Facts

### What phase 2 built (C2)

- **The rows:** `grammar.wordShapes` of `src/grammar/shape-rows.ts` (registered in `GRAMMAR_SOURCES`, but no check in `check.ts` reads `wordShapes` yet), 76 rows: the 35 rules and `PlainRoot` (`(ClusterRoot / ContentRoot)`, in `plainContent.2` and `citation.4`) and `CitedCompound` (`citation.1`'s six compounds). Priorities stand on `prefixedWord.3`/`.4`, `PrefixedBody.3`/`.4`, `xWord.4`/`.5`, `HookedJoinHook.1`/`.2`, `joinMarker.1`/`.2`/`.3`, `PlainRoot.1`/`.2`, `citation.4`/`.5`, `CitedCompound.2`/`.3`, `RolePrefix.1`/`.2` and `NounEnding.1`/`.2` (2 over 1); the overlap check may find more.
- **The matcher** (`src/parse/word-shape.ts`): `shapeRules(rows): Map<string, WordShape>` (each rule as a choice of its rows), `shapeRowMatches(text, rows, rule, context?)` (the ids of the rule's rows that lay over the whole text), `wordShapeEnds(shape, text, context?)` (every end of the shape laid from 0, lookaheads reading the whole text), `ruleOf(row)`, `matchWordShape(shape, text, context?)`; `ShapeContext` is `{ shapes?, fns? }`. A `shape` part resolves to `context.shapes`, else to the `ends` of the `WORD_SHAPE_FNS` key of that name.
- **The functions** (`src/parse/word-shape-fns.ts`): `WordShapeFn` is `{ why, test?(text, at, parts: PartSpans), ends?(text, from), samples? }`; `grammarRead(rule, text, from)` gives `{ value, end }` of a start rule of the default parser in library mode, memoized. Hand-written keys (with `ends`, `samples`): `WritingNumberStem`, `SpeechNumberStem`, `PoslessNumberStem`, `BracketedPayload`, `ForeignPayload`, `hookCompound`, `GeneratedHookedJoinHook`. Checks: `spanNotBlank`, `endingAfterBody`, `citedNumberHasBody`, `numericBodyOk`, `bodyPosOk`, `blBodyOk`, `clusterRootOk`; field functions: `spanEnding`, `lastLetter`. A check reading a part's analysis gives false when the rule reads another extent there.
- **The start rules** added to `generate:word` (and so to `wordParserFor`'s parsers): `WritingNumberStem`, `SpeechNumberStem`, `PoslessNumberStem`, `BracketedPayload`, `ForeignPayload`, `hookCompound`, `GeneratedHookedJoinHook`, `PrefixedBody`. peggy 5.1.1 takes `allowedStartRules: ["*"]` for every rule.
- **Shape check of rows:** `checkWordShape(row.shape, field, names)` with `names` the rule names passes for every row; a `shape` naming a `WORD_SHAPE_FNS` key with `ends` needs no name in `names`.
- **The full verify in the run worktree** fails only `flashcards` (and `docs:publish`, which runs it): the worktree has no `.venv`, which the main checkout has.

### The classification (D1)

`src/parse/word.peggy` has 123 rules: 43 generated blocks (`// generated: forms <Name>`) and **80 structural rules**. Each is one of:

- **Frame (14):** written by the generator itself, from no row: `start`, `words`, `WS`, `EOF`, `WordEnd` (the anchor each row ends with), and the nine `probe_*` start rules.
- **Shape row (S):** a sequence of parts with the fields each fills, whose order against its neighbours does not matter.
- **Shape row with a priority (P):** as S, but another alternative of the same choice changes the result when it comes first.
- **Named function (F):** the whole rule stays hand-written in the template, since what it computes no part or field holds.

The vocabulary the S and P rows need (and the templates share, D3):

- **Parts:** a set, with an optional job filter (`SpeechMarker` only `label`, or all but `errorBound`, `labelRank`); a letter class (a form table's letters, or a glyph class such as `[0-9]`); a glyph literal (`[`, `'`, `%*`); another shape row by name (a sub-shape); optional; repeat (min, max, an optional separator part such as `,` or `the`); a lookahead, *followed by* or *not followed by* a part (`!CodeLetter`, `!BackVowel`, `&CompoundSeam`, `NumberBodyEnd`); text capture.
- **Fields:** a part's code; a constant (`gl: true`, `hasJa: true`, `leftRoots: []`, the family `kind`); a presence flag (`plural`); a list from a repeat (`rightRoots`); a part's letters as a list (a tag's `vowels`); concatenation, with a default for a missing part (a hook prefix's hook is its vowels then its zone, else `l`); a value a member carries (a spoken marker's written twin, `WRITTEN_MARKERS`; an exponent sign's `e` or `e-`; a writing mark's ending; `approx` from the `mx` seam; `calendarOrdinal` from the `labelRank` job); the first of several parts that fill one field, with a default (a writing mark's ending over the `Ending` part, else `l`); a sub-shape's fields taken over (a prefixed word copies its body's); empty fields dropped by one rule for every row (`makeWord`, `compactGroup`).
- **Names a function:** a predicate after a part, or a field a function computes; the function is a key with its reason.

**Word shapes (35 rules):**

| Rule | Class | Notes |
|------|-------|-------|
| `Word` | S | five top-level families; no two match one string |
| `writingSpan` | S | names `spanNotBlank`, `spanEnding` |
| `WritingMarks` | S | a glyph set, repeated |
| `freeNumber` | S | names `endingAfterBody`; the ending is the mark's, else the `Ending` part's, else `l` |
| `WritingEndingMark` | S | a glyph set whose members give an ending |
| `hook` | S | |
| `HookForm` | S | |
| `prefixedWord` | S | names `blBodyOk` (alt 2), `bodyPosOk` (alt 4) |
| `PrefixedBody` | P | see the probe below |
| `tagWord` | S | |
| `sayWord` | S | |
| `xWord` | P | see the probe below |
| `RolePointer` | S | |
| `RoleCompound` | S | |
| `HookPrefix` | S | |
| `HookPrefixVowels` | S | an alias of `SeriesVowels` |
| `SeamVowel` | S | an alias of `SeriesVowels` |
| `ValueCompound` | S | |
| `LateralCompound` | S | |
| `AbilityCompound` | S | |
| `CompoundHost` | S | |
| `NumericPrefix` | S | names `numericBodyOk` |
| `OrdinaryCompound` | S | |
| `hookedJoin` | S | |
| `HookedJoinHook` | P | see the probe below |
| `joinMarker` | P | see the probe below |
| `plainContent` | P | see the probe below |
| `citation` | P | see the probe below; alt 3 names `spanEnding` |
| `numberCitation` | S | names `citedNumberHasBody`, `endingAfterBody` |
| `RolePrefix` | P | see the probe below |
| `NounEnding` | P | see the probe below |
| `PluralSuffix` | S | |
| `ContentRoot` | S | the templates' `root` part |
| `ClusterRoot` | S | names `clusterRootOk` |
| `RootTail` | S | |

**The number body (22 rules):** the written and spoken number stems, story `forms-number-shapes`'s (decision 5 of `forms-from-rows.md#open-decisions`); its body holds their table. Here they stay hand-written in the template, named by the word-shape rows as three parts: `WritingNumberStem` (in `freeNumber` and `numberCitation`), `SpeechNumberStem` (in `freeNumber` and `numberCitation`) and `PoslessNumberStem` (in `NumericPrefix`, and the templates' `body` through `probe_numberStem`). Their classes, for the counts: 10 S, 12 P.

**Named functions, whole rules (9):** `BracketedPayload`, `SquareInner`, `SquareChar`, `RoundInner`, `RoundChar`, `OpaqueIsland`, `ForeignPayload` (key `spanPayload`: a span's payload is opaque text, any character, nested by bracket pairs, skipping `<>` islands and closed by a close-all `|`, so it needs any-character matching and lookahead over character sequences, which no part is), and `hookCompound`, `HookCompoundCite` (key `splitHookCompound`: the root's end is found by trying each extra-noun hook from the word's end, and a root part is greedy, so no sequence of parts finds it; the analysis, `leftRoot`, `leftEnding` and `hook`, is what the function returns).

**Named functions that rows name (11 keys, with the 2 of the whole rules):**

| Key | Named by | Reason |
|-----|----------|--------|
| `spanNotBlank` | `writingSpan` (both alts) | a `[]` or `()` span whose payload is `=` alone is no word: a test of the payload's text |
| `spanEnding` | `writingSpan`, `citation` alt 3 | the ending is picked by rank from a run of marks (`^@` before `@` before `~`, else `l`) |
| `endingAfterBody` | `freeNumber` alt 1, `numberCitation` alt 1 | a written number takes an ending only after a body: a test that ties two parts' presence |
| `citedNumberHasBody` | `numberCitation` alt 1 | a citation with no body is a word only with the blank mark `=` |
| `codeFieldsOk` | `WritingCodeBody`, `SpeechCodeBody` | a separator stands only between two digits or two letters: it compares the characters on either side of each separator |
| `numericBodyOk` | `NumericPrefix` | refuses the open cells of the numeric-prefix body (marker against exponent, decimal and percent), a test across several fields of the parsed stem |
| `foldDigitlessTail` | `WritingNumberStem`, `SpeechNumberStem`, `PoslessNumberStem` | folds a `0` or `1` mantissa, or a hyperbole's mantissa, into the digitless exponent, rewriting the analysis by its values |
| `foldBareExponent` | `SpeechNumberStem`, `PoslessNumberStem` | a lone exponent group becomes the digitless-exponent body |
| `bodyPosOk` | `prefixedWord` alt 4, `probe_prefixedX` alt 3 | a pointer body takes no `/h/`, and a role compound with an ability tail only `/ɡ/`: a filter on the PoS part by which body row matched |
| `blBodyOk` | `prefixedWord` alt 2 | hosted `bl-` takes no hook compound, and a join only with the endings it lists: a filter by the body row and its ending |
| `clusterRootOk` | `ClusterRoot` | a root with a consonant cluster somewhere and no `l` or `m` before `r`: a test of the root's letters as a whole |
| `spanPayload`, `splitHookCompound` | the rules above | as above |

`bodyPosOk` and `blBodyOk` could become row fields instead (each body row listing the prefixes it takes, a join row the endings it takes under `bl-`); the generator would then write the same predicate at the same place. C2 decides; either way the generated grammar must test at the same point, for the messages.

**Counts.** Of the 80: frame 14, shape rows S 37, shape rows with a priority P 20, named functions F 9; 13 function keys, 11 that rows name and the 2 of the whole rules. *Most rules fall to shape rows*: 57 of the 66 that are not frame. This story generates the 35 word-shape rules (27 S, 8 P) and holds 10 of the keys; the number body's 22 rules and its 3 keys (`codeFieldsOk`, `foldDigitlessTail`, `foldBareExponent`) are story `forms-number-shapes`'s.

### The order probe

`tmp/scratch/order-probe.ts` (scratch, not committed; its method is here so it can be rebuilt): for each of the 54 ordered choices with two or more alternatives outside a generated block, and each pair i < j (234 pairs), a variant grammar moves alternative j before alternative i; each variant parses a corpus and the strings whose analysis or rejection changes are counted. The corpus: the 4,697 words of the grammar pages' backtick spans (`scanWordTokens` on each span; 3,939 parse), every string of length 3 or less over the 47-symbol alphabet below, every string of length 5 or less over the 18 letters, and every string of length 4 or less over 21 number symbols (`g z b l n r e x 0 1 3 + - # _ % . , ~ @ =`): 2,301,196 strings, 33,162 accepted. 49 of the 234 pairs change some string, in 19 choices; the other 185 change none, and every variant compiles. Moving j before i jumps it over the alternatives between, so several pairs can show one overlap (`PrefixedBody`'s three pairs are all `plainContent` against `hookCompound`). The overlap behind each, with its shortest changed string:

- `WritingNumberStem`: the code `_` after the markers (`b_-`, `b_#`; `_` alone would commit).
- `WritingMarker`, `WritingPercent`, `WritingDigitlessExp`: longest first (`#-2`, `+%*`, `+e0`).
- `WritingCodeField`, `SpeechCodeField`: the mantissa before the code field (`_0`, `rebal`).
- `WritingNumberBody`: the digitless exponent before the digit group (`+e0`).
- `WritingMantissa`, `SpeechMantissa`: the longer mantissa first (`+0.`, `grazayedol`).
- `SpeechNumberStem`, `PoslessNumberStem`: the label's code body before the marker body (`rebul`, `zrebubadoxurahal`).
- `SpeechDigitGroup`: the group with `ya` before the one without (`growadoyagel`).
- `SpeechDigitGroups`, `SpeechCodeBody`: the empty alternative last; each is an optional repeat, so no priority between rows.
- `PrefixedBody`: `plainContent` before `hookCompound` (`verulal`, 146 strings).
- `xWord`: `ValueCompound` before `LateralCompound` (`guwathamam`, 54).
- `citation`: the plain root before the hook compound (`erulal`, 53).
- `RolePrefix`: hosted `bl-` before the bare PoS (`bl-`, 84).
- `NounEnding`: `-ln` before `-l` (`abaln`, 203).

**What the corpus misses.** A choice the probe finds free is free only on these strings. `(ClusterRoot / ContentRoot)` in `plainContent` and `citation` is free on the corpus, but with `ContentRoot` first `zabalbbal`, `zuvaldazon` and `ezabaglal` are rejected where they now parse as cluster roots: the overlap needs more letters than the exhaustive strings hold. So those two rules are P by hand, and the differential test needs the strings drawn from the shapes. `joinMarker` (alternatives 1 to 3 both match `arl` and `arth`, with one analysis) and `HookedJoinHook` (a listed hook and the fallback agree on the default inventory only) are P too: two rows match one string, which the overlap check (D4) fails without a priority.

**Anchoring.** A variant that adds `WordEnd` after each top-level alternative that lacks one (`freeNumber` alt 1; the plain-root alternatives of `plainContent` and `citation`) changes none of the 2,301,196 strings. So the generator anchors every top-level row, and a prefix match commits nowhere at the top level.

### The differential test

- **The word alphabet:** the 18 letters `a e o u b d g h l m n r v w x y z th` (`th` one symbol), the digits, and the 19 glyphs `+ - # _ % * . , ~ @ ^ = ' [ ] ( ) < > |`: 47 symbols.
- **Run time** (`peggy` 5.1.1, this machine under the runner's load): 149 µs a string through `parse` (a rejection builds peggy's error and its message), 7.9 µs through `parse(text, { peg$library: true })`, which builds no error. Compare accepts and rejects in library mode, and build the message only where both reject, to compare it.
- **The exhaustive length** the test cost budget allows (5 s a file, half a second a test; `docs/meta/testing.md#test-cost`): every string of length 3 or less over the 47 symbols (106,079) and of length 4 or less over the 18 letters (111,150), about 217k strings, about 3.5 s for two parsers; length 4 over all 47 symbols is 4.9M strings, about 80 s, and length 5 over the letters 1.9M, about 30 s. Split the strings over several tests under half a second each, or give the file a row in `scripts/lib/test-cost-allow.tsv` naming what it covers.
- **The longer strings** are drawn from the shape rows: a random walk of each row's parts with a fixed seed, so each row is reached, plus the corpus's doc words.
- **What is compared:** the start rule and each `probe_*` rule (`probeMorphWord` and `src/parse/ambiguity.ts` read the probes); on an accept the analysis, as `JSON.stringify` writes it (an alternative may leave `plural` undefined where another sets it); on a reject the peggy message, since `inspectErrorFrom` (`src/parse/inspect.ts`) shows the expected list and the CLI report the message (decision settled below).
- **The probes the generator must keep:** `probe_prefixedJoin` has no hosted `bl-` alternative, and `probe_prefixedX` and `probe_prefixedPlain` leave out `blBodyOk` and `bodyPosOk` where the body family makes them always true. A probe the generator writes from the prefix rows with a `bl-` alternative would add a `bodyJoin` hit for `blar`, which the ambiguity checker reads.

### What `engine-diff` records of a word rejection

`parse` and `sub` record a rejection by its id or error class, never the message (`scripts/lib/engine-diff-record.ts`, `parseValue`). `read` records a reader error's first line, but none of the 2,239 examples `docExamples()` gives fails with a `WordParseError` (`tmp/scratch/fws-word-errors.ts`). So a changed peggy message shows in the differential test, not in `engine-diff`.

## Decisions settled

- **The rows live in one file**, in priority order within each choice (Autonomous, code shape): the generator and the overlap check read one ordered list, and no family page owns a word shape's PEG order. Phase 2 named it `src/grammar/shape-rows.ts`, not `word-shapes.ts`: `src/grammar/word-shapes.test.ts` already tests the reservation rows' shapes, and would read as the rows' test.
- **The shape-row format** (Review later, medium; its own commit and ledger line, since the generator stories build on it): a row is `{ id: "<rule>.<n>", shape }`, one per alternative of a rule of `word.peggy`, `n` its place from 1; priority ranks the rows of one rule only, the higher first, and the rows stand in that order. An inline ordered choice whose order matters becomes a rule of its own (`(ClusterRoot / ContentRoot)` is `PlainRoot`, `citation`'s compound choice `CitedCompound`), which is the same PEG. A `shape` part names a reservation row, a rule of the shape rows, or a rule that stays hand-written, held in `WORD_SHAPE_FNS` under the rule's own name with its `ends` and `samples` (the number body's three, `BracketedPayload`, `ForeignPayload`, `hookCompound`). Field keys are paths into the analysis (`family.kind`), in the analysis's key order, inherited fields first; a shape whose analysis is one value states `value`; `{ given: part, field? }` reads what a `shape` part gives; `constant` may be `[]`; a glyph part's `carried` values are keyed by the glyph; a field that is missing or `false` is dropped; `raw` is the generator's frame. The word end, `WordEnd`, is `{ notFollowedBy: { rest: true } }`.
- **A check reads the parts' spans and the hand-written grammar's analyses** (Autonomous, code shape): a `check` part's test gets the spans of the parts its row has read, and a test that needs an analysis (a number stem's groups, a body's family) reads it from the default parser's rule in peggy's library mode, so the ported predicates (`numericBodyOk`, `bodyPosOk`, `blBodyOk`) take the same arguments as in the template; the rows check over the grammar (D6) catches a port that drifts.
- **Two shape rows overlap** (Autonomous, following the grammar): two rows of one rule both laid from the start of one string, each over some prefix of it, since a PEG choice commits to the first that matches a prefix; the strings are those drawn from the rule's rows.
- **Every top-level row is anchored** at the word's end (Autonomous, following the grammar): the anchor probe changed none of 2,301,196 strings.
- **A rejection is the same only with the same peggy message** (Autonomous, stated by an owner: the epic's **Design authority** line, *No spelling, reading, rejection or message changes*): the inspector shows the expected list. So each row mirrors its hand-written alternative part for part, and a predicate stays at the point it stands at today; restating a predicate as split rows (as `endingAfterBody` could be) would change the expected list (`g+l` today: *Expected "%", "%*", ".", …, "rl", "rm", "rn", or [0-9] but "l" found.*).
- **Decision 5 of `forms-from-rows.md#open-decisions`** (blocking, Scope; the user, 2026-12-19): (b), the number body is generated too.
- **The split** (blocking, Scope; the user, 2026-12-19): the story was split after phase 1 into `forms-shape-terms` (the shape terms and the templates, priority 1), this story (the word shapes, priority 2, after `forms-shape-terms`) and `forms-number-shapes` (the number body, priority 3, after this story).
- **The second split** (blocking, Scope; the user, 2026-12-19): the differential harness went to `forms-word-diff` (priority 3), the generator to `forms-word-gen-compounds` (the x-word families, priority 4) and `forms-word-gen-words` (the other 21 word-shape rules, priority 5); `forms-number-shapes` moved to priority 6, after `forms-word-gen-words`.
