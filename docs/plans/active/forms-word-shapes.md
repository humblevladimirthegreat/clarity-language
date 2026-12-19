**Status:** IN PROGRESS, 2026-12-19, phase 1 done (the classification); parked on decision 5 of `forms-from-rows.md#open-decisions` (the number body), below.
**Landable cut:** C1: D1 holds through it.

The story's handoff: what later phases need from phase 1, in the sections of the handoff (`conducting.md#consolidate`). The classification below is the phase 1 report the story asks for (D1); it carries the measurements later phases set their tests by.

## Work map

- D1: C1, holds (this phase).
- D2: C2, open.
- D3: C3, open.
- D4: C4, open.
- D5: C2, open.
- D6: C6, open.
- D7: C5, open (built before the generator, so the generator is written against it).
- D8: C8, open.
- D9: C6, open (checked again at C8).
- D10: C7, open.
- D11: C8, open.
- D12: C8, open (each cluster also runs `verify --changed`).

- C1 (D1): landable (a handoff only; no code changed).
- C2 (D2, D5): landable (new rows, types and the function table that nothing reads yet).
- C3 (D3): landable (the templates restated and the matcher reading both, the failed-word pass unchanged).
- C4 (D4): landable (a rows check over the shape rows, green on rows that state their priorities).
- C5 (D7): landable (the hand-written grammar copied under another name and the differential test comparing it with the live parser, both hand-written until C6).
- C6 (D6, D9): not landable (until the differential test passes on the generated grammar, the live parser is the generator's work in progress).
- C7 (D10): landable (the grammar-tables page states what C2 to C6 built).
- C8 (D8, D11, D12): landable (the close: the hand-written copy deleted, `engine-diff` and the full verify).

## Done items that hold

- D1: phase 1, the classification under **Facts**, measured by `tmp/scratch/order-probe.ts` (described there).

## Closed files

none: phase 1 changed no file but this handoff.

## Clusters left

In order. Sizes are `outline --cluster` on the files each reads, times its factor.

1. **C2 (D2, D5): the shape rows and the functions that stay.** Files: `src/grammar/types.ts` (a `WordShapeRow` type beside `SlotTemplate`, lines 270-330, and the `GrammarFile` field that holds the rows, near line 1103), a new grammar file of the shape rows (decision settled below: one file, `src/grammar/word-shapes.ts`), the function table with a reason per key (a new `src/parse/word-fns.ts`, modelled on `src/interpret/predicate-fns.ts` and its test), its test, `src/grammar/index.ts` (register the file). Reads `src/parse/word.peggy` whole (~11.6k tokens). ~56k, plus the rows written (about 100 rows under decision 5 (b), about 55 under (a)).
2. **C3 (D3): the templates in the same terms, one matcher.** The 51 `wordShape` templates (line ranges in `tmp/scratch/template-ranges.txt`; files: `src/grammar/speech/tone.ts`, `src/grammar/numeric-prefixes.ts` (20), `src/grammar/numbers/exponents.ts`, `src/grammar/spans/core.ts`, `src/grammar/intention/ability.ts`, `src/grammar/knowing/say.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/hooks/joined.ts` (9), `src/grammar/clause/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/markers.ts` (9), `src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`), rewritten by one script: each `spell` list becomes the set (and jobs) it spells. Then `src/parse/word-shape.ts` reads shape-row parts as well as template positions, `src/grammar/check-word-shape.ts`, `src/parse/word-shape.test.ts`. ~35k for the template slices, ~25k for the matcher files.
3. **C4 (D4): the overlap check.** `src/grammar/check.ts` (lines 60-140, where the word-shape checks are wired), a new check beside `src/grammar/check-word-shape.ts`, its test. ~17k.
4. **C5 (D7): the differential test.** The hand-written grammar copied to `src/parse/word-hand.peggy` with its compiled parser (a second `peggy` line in `package.json` beside `generate:word`), and a test that runs both parsers over the corpus in **Facts** (*The differential test*), its start rule and every probe rule, comparing the analysis, and on a rejection the peggy message. `src/parse/word.ts` (the probe lists, `parseOrError`), `src/parse/ambiguity.ts` (the probes' reader). ~20k.
5. **C6 (D6, D9): the generator.** `src/parse/word.peggy` becomes the template: the frame, the named-function rules and the generated blocks it has now, plus one marker pair the generator fills with the structural rules. `src/parse/word-blocks.ts` (`fillWordGrammar`) emits them from the shape rows, `scripts/grammar-sets.ts` writes them with `--write` and its check fails a stale file, `scripts/lint-form-literals.ts` (the structural rules are now generated text), `src/parse/word-grammar.ts` (in-memory generation for another inventory), `src/parse/word-blocks.test.ts`, `src/parse/word-grammar.test.ts`, `package.json`. ~96k before the iterations to zero differences; the riskiest cluster, so the phase that takes it takes nothing after it.
6. **C7 (D10): the page.** `docs/meta/grammar-tables.md`: *The word grammar* (lines 159-167) and *Functions that stay* (lines 51-57). ~36k.
7. **C8 (D8, D11, D12): the close.** Delete `src/parse/word-hand.peggy`, its parser and its `package.json` line in the story's last commit, after the differential test passes on the final generator; `npm run engine-diff -- --diff`; the full verify.

**Forecast.** Under decision 5 (a): phase 2 C2 and C3 (~150k), phase 3 C4 and C5, phase 4 C6, phase 5 C6's iterations and C7, phase 6 the close (the fixed close phase, since the story adds grammar rows): **6 phases**, the size this phase set. Under (b) the number body's ~45 more rows, its glyph sets and its folds grow C2 and C6 by about half: **8 phases**, the `phaseCap`. The epic's last comparable story, `forms-word-grammar`, ran 8 phases on an estimate of 3, through its drill rather than its generator.

## Open files

none.

## Facts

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

**The number body (22 rules):** the written and spoken number stems inside `freeNumber`, `numberCitation` and `NumericPrefix`, the templates' `body` part (read through `probe_numberStem`).

| Rule | Class | Notes |
|------|-------|-------|
| `NumberBodyEnd` | S | a lookahead part |
| `WritingNumberStem` | P | names `foldDigitlessTail` |
| `WritingMarker` | P | a glyph set, longest first |
| `WritingCodeBody` | S | names `codeFieldsOk` |
| `WritingCodeField` | P | |
| `WritingNumberBody` | P | |
| `WritingDigitGroup` | S | |
| `WritingExponent` | S | |
| `WritingMantissa` | P | |
| `WritingPercent` | P | a glyph set, longest first |
| `WritingDigitlessExp` | P | |
| `Digit` | S | a glyph class |
| `SpeechNumberStem` | P | names `foldDigitlessTail`, `foldBareExponent` |
| `SpeechDigitGroups` | S | an optional repeat with a separator |
| `SpeechCodeBody` | S | an optional repeat with a separator; names `codeFieldsOk` |
| `SpeechCodeField` | P | |
| `SpeechCodeLetter` | S | |
| `SpeechDigitGroup` | P | |
| `SpeechMantissa` | P | |
| `SpeechDigitSeq` | S | |
| `SpeechDigitlessTail` | S | |
| `PoslessNumberStem` | P | names `foldDigitlessTail`, `foldBareExponent` |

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

**Counts.** Of the 80: frame 14, shape rows S 37, shape rows with a priority P 20, named functions F 9; 13 function keys, 11 that rows name and the 2 of the whole rules. *Most rules fall to shape rows*: 57 of the 66 that are not frame. Under decision 5 (a) the 22 number-body rules stay hand-written in the template as the `body` part, leaving 35 word-shape rules to generate.

### The order probe

`tmp/scratch/order-probe.ts` (scratch, not committed; its method is here so it can be rebuilt): for each of the 54 ordered choices with two or more alternatives outside a generated block, and each pair i < j (234 pairs), a variant grammar moves alternative j before alternative i; each variant parses a corpus and the strings whose analysis or rejection changes are counted. The corpus: the 4,697 words of the grammar pages' backtick spans (`scanWordTokens` on each span; 3,939 parse), every string of length 3 or less over the 47-symbol alphabet below, every string of length 5 or less over the 18 letters, and every string of length 4 or less over 21 number symbols (`g z b l n r e x 0 1 3 + - # _ % . , ~ @ =`): 2,301,196 strings, 33,162 accepted. 49 of the 234 pairs change some string, in 18 choices; the other 185 change none, and every variant compiles. Moving j before i jumps it over the alternatives between, so several pairs can show one overlap (`PrefixedBody`'s three pairs are all `plainContent` against `hookCompound`). The overlap behind each, with its shortest changed string:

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

- **The rows live in one file**, `src/grammar/word-shapes.ts`, in priority order within each choice (Autonomous, code shape): the generator and the overlap check read one ordered list, and no family page owns a word shape's PEG order.
- **Every top-level row is anchored** at the word's end (Autonomous, following the grammar): the anchor probe changed none of 2,301,196 strings.
- **A rejection is the same only with the same peggy message** (Autonomous, stated by an owner: the epic's **Design authority** line, *No spelling, reading, rejection or message changes*): the inspector shows the expected list. So each row mirrors its hand-written alternative part for part, and a predicate stays at the point it stands at today; restating a predicate as split rows (as `endingAfterBody` could be) would change the expected list (`g+l` today: *Expected "%", "%*", ".", …, "rl", "rm", "rn", or [0-9] but "l" found.*).

## Decisions for the user

1. **The number body: shape rows, or the `body` part kept hand-written** (written to the epic as decision 5 of `forms-from-rows.md#open-decisions`; the user answers it there with `npm run backlog -- decide`). The 22 number-body rules (written and spoken stems, code bodies, mantissas, exponents, percents, digitless tails) can all be stated as rows: 12 of them need a priority, and they name 3 of the functions (`foldDigitlessTail`, `foldBareExponent`, `codeFieldsOk`). The reservation templates already treat a number body as one part, `body: NumberBody`, read through `probe_numberStem`.
   - (a) The number body stays hand-written in the template as two part kinds, the written and the spoken stem, which the word-shape rows (`freeNumber`, `numberCitation`, `NumericPrefix`) name as the templates name `body`; its 22 rules are listed with the functions that stay, with the reason that a number body is the templates' own `body` part, a sub-language of digits, glyphs and folds that no word-shape move reaches.
   - (b) The number body is generated too: about 45 more rows, form tables for its glyphs (written markers, writing marks, percents, exponent glyphs), the spoken-written twin of each marker as a member value, and its folds as named functions.

   **Class:** blocking, Scope (it keeps statable rules out of the generator, which the story's *Stopping short* allows only for named functions).
   **Recommendation (medium):** (a). A design-search move that needs a new word shape adds a compound family, a prefix or a body, never a new way to write a number; the number body holds 12 of the 20 priorities and the three folds, so it carries most of the risk of a generated grammar that differs on a string no example holds, and (a) saves about two phases. (b) makes a new number marker shape a row change, which nothing asks for yet.
