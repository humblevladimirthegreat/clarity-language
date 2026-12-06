# Rejection ids for words

**Status:** READY, 2026-12-06; planned by the run queue.
**Epic:** `after-the-tables.md`, part 1, rejection ids for words (`after-the-tables.md#words`), all of it: a `word` template on each reservation row, the matcher that lays it over a rejected word and reports the row, the fields a shape needs, and the check. Nothing is handed back.
**Related:** [grammar tables](../../meta/grammar-tables.md) ([statuses](../../meta/grammar-tables.md#statuses), [number bodies](../../meta/grammar-tables.md#number-body), [tools](../../meta/grammar-tables.md#tools)), [parser-pipeline.md](../../meta/parser-pipeline.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [code layout](../../meta/code-layout.md).
**Depends on:** none.
**Decisions:** *audited*

## Implementation plan

The design is `after-the-tables.md#words`, with its settled decisions `after-the-tables.md#words-decisions`: no generated `word.peggy`, one `word` template per row and a new matcher, and the pass also runs after a lexicon miss. **No form is newly accepted or rejected:** a word that failed before fails the same way, with the same error class, and now carries the row that states its shape. `npm run engine-diff -- --diff` stays at 0 in every phase. Its value for a failed word is the error's class name (`scripts/lib/engine-diff-shard.ts` 19 to 21), which does not change.

There are three phases. The budget is 21 phases and no story ran before this one. The size forecast is 2, but the order of the work needs three:

1. the fields and the matcher;
2. the pass and the check, which read the matcher;
3. the rows' shapes, which the check verifies, with the surfaces and the notes.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each unit writes what later units need to `docs/plans/run-state/word-rejection-ids/<unit-id>.md`: what it changed, the names and signatures it exported, and under **Fields** each rule it could not state with the fields it had. Later units are briefed from their item text and these files (`npm run brief -- … --notes docs/plans/run-state/word-rejection-ids`), never from another unit's report or diff.

### Findings

Measured on this worktree's fork of `main`, 2026-12-06, by seven read-only research units.

| What | Count, place |
|---|---|
| Rows with `noWord` | 56 in 17 grammar files. 18 are `wordRules` (9 in `hooks/joined.ts`, 9 in `numeric-prefixes.ts`) and 38 are `constructions`. 32 have `advice`. 50 have a plain-string reject (104 rejects in all). The 6 with none are `actFillAsk` (`speech/turns.ts`), `reserved.newToneMark` (`speech/tone.ts`), `reserved.identityEnding`, `reserved.identityPlural` and `reserved.identityLabelLetter` (`predication/core.ts`), and `reserved.topicOnlyQuestion` (`questions/polar.ts`). Status `allowed`: `number.writingMarkOne`, `number.resumeMarkAlone`, `number.labelUnsigned`. No status: `numeric.spelledBody`, `numeric.ending`, `numeric.stem`. |
| Rows by file | `numeric-prefixes.ts` 22; `hooks/joined.ts` 9; `numbers/markers.ts` 6; `predication/core.ts` 3; `speech/tone.ts`, `numbers/roles.ts`, `numbers/exponents.ts` 2 each; `joins/relations.ts`, `knowing/holder.ts`, `knowing/say.ts`, `clause/core.ts`, `speech/turns.ts`, `questions/polar.ts`, `spans/core.ts`, `roles/core.ts`, `roles/parts.ts`, `intention/ability.ts` 1 each (all under `src/grammar/`) |
| How the 104 plain rejects fail | 101 with `WordParseError`: 72 on plain syntax, 27 by the `numericBodyOk` predicate (`src/parse/word.peggy` 840), 1 by `ClusterRoot` (1039, `numeric.rootFirst`), and 1 by the writing-span guard (328, `reserved.spanResume`). 1 is a lexicon miss: `vanalul`, `reserved.hookCompound.threeLetterRoot`. 2 are a `SentenceParseError` with no rejection id at the word `wan`, `reserved.wJoinRelation`: `wan` parses as a word, so that row is neither a word failure nor a lexicon miss (Open decision 2). None is accepted. |
| The row types | `RejectionStatus` (`src/grammar/types.ts` 46 to 74; `noWord` 58, `advice` 60) is mixed into `WordRule` (294 to 308) and `ConstructionRow` (560; its `placement?: SlotTemplate` at 598 is read by `src/parse/enforce-rows.ts` for rows of shape `placement`). `TemplateScope` is at 441 and already has `word`. `TemplatePosition` (444 to 459) has the word parts `spell`, `root` and `body`. `TemplateItem` is at 470 to 476 and `SlotTemplate` at 479. `NumberBody` (251 to 285) has `markers`, `digits`, `tails`, `notTails`, `value`, `plain`, `special`, `decimal`, `percent`, `percentPoints`, `groups`, `groupCount` and `sign`. It has no `digit` field and no exponent field: `digits` counts no exponent digits, and `value` reads plain bodies only. The `numeric-prefixes.ts` 263 comment notes that no field can place exponent digits after a tail. |
| The 9 `word` templates | `hooks/joined.ts` 127, 156, 208; `numeric-prefixes.ts` 123; `compounds.ts` 54; `dependents/stand-ins.ts` 115; `clause/core.ts` 166; `numbers/measures.ts` 19; `pronouns/pointers.ts` 16. Only `render.ts` reads them: `itemString` (151 to 160) prints a `spell`, `root` or `body` part as `name:*`. `check.ts` checks no template part. No matcher exists for any template scope. |
| Number bodies | `bodyMatches(body, word)` and `bodyStem(word)` (`src/parse/number-body.ts` 85, 15; `BODY_FIELDS` 9, which refuses any other field) read only `word.family` (`kind: "number"`, `stem`). No test file names `bodyMatches`. In TypeScript, nothing reads a spoken body (`zrawamo…`) back into a `NumberStem`. The grammar reads it in `PoslessNumberStem` (`word.peggy` 600) and `SpeechNumberStem` (501), which `numericBodyOk` does not gate. The start rules are listed in `package.json` 7 (`generate:word`), and `tryStartRule` is at `src/parse/word.ts` 62. |
| The word grammar | `WordParseError` (`src/parse/word.ts` 6 to 17: `peggyError`, `word`) is thrown only at 36 (`parseWord`), through `parseWordStream` (`src/parse/tokenize.ts` 88) and `parseWithTables` (`src/parse/parse-core.ts` 15). `SentenceParseError` is at `src/parse/sentence-shapes.ts` 42. `ConstructionError` (`src/parse/enforce.ts` 76) carries `rejection`. The lexicon miss is `reading: "unknown"` (`src/parse/classify.ts` 730 to 769), collected by `unknownWordsWith` (`src/parse/unknown-words.ts` 19 to 56, `UnknownWord` 5 to 9). |
| Where the messages show | `describeError` / `describeUnknown` (`src/parse/cli-report.ts` 30, 24; `scripts/parse.mjs`; `src/parse/cli.ts` 64, 109, 113); `inspectErrorFrom` (`src/parse/inspect.ts` 181) and `glossFor` (197), on the site; `src/game/engine.ts` 63 to 76; `lintAgebenToken` (`src/lint/ageben-docs.ts` 133 to 183); `scripts/rejection-of.ts`. Tests: `src/parse/cli-report.test.ts`, `src/parse/inspect.test.ts`, `src/game/engine.test.ts`, `src/parse/word.test.ts`. |
| The checks today | `checkWitnesses` (`src/grammar/check.ts` 600 to 622; `acceptedWith` 584). A `noWord` row's reject fails the check if it is accepted, or if it fails with a `ConstructionError`. Any other failure passes. `src/parse/numeric-rows.test.ts` (44 lines) holds each `numeric-prefixes.ts` reject to `WordParseError`. `npm run grammar-rows -- --check` (`scripts/grammar-rows.ts` 129) runs the check on the real rows. |
| The corpus | No word list exists. `walkAgebenSpans` (`src/lint/ageben-docs.ts` 494, exported) and the private `spanWords` (319) give a page's code-span words, `listMarkdown` (`src/markdown-files.ts` 10) gives the pages, and `parseWord` (`src/parse/word.ts` 31) gives the words that parse. `rootsInUse` (`src/retie/drift.ts` 26) is the nearest loop. |
| File sizes | `types.ts` 877, `check.ts` 797, `render.ts` 455, `word.ts` 109, `inspect.ts` 758, `ageben-docs.ts` 665. The soft target is 800 and the ceiling 1500 ([code layout](../../meta/code-layout.md)). |
| Notes to update | `docs/meta/grammar-tables.md`: [statuses](../../meta/grammar-tables.md#statuses) (line 133, `noWord`), [number bodies](../../meta/grammar-tables.md#number-body) (184 to 204), [tools](../../meta/grammar-tables.md#tools), and line 251 of *What a batch changes*. `docs/meta/parser-pipeline.md`: *Stage 1 — Peggy* (79 to 94), [word slots](../../meta/parser-pipeline.md#word-slots) (254 to 260), and the repo layout (291 to 333). |

### Phases

- **P1 The fields and the matcher.** Units: F1, M1. Before the units, the conductor runs `npm run verify -- --baseline` and `npm run engine-diff -- --save` on HEAD. F1 edits the row types, their checks, the render and the number-body reader. M1 edits the word grammar's start rules and adds the matcher. No file is shared. M1 needs none of F1's output: it reads a body through `bodyMatches`, which reads whatever fields F1 adds. *After the merge* the conductor runs `npm run grammar-rows -- --render --write`, because F1's render of `word` parts changes the blocks of the nine `word` templates. Cut: P2 reads both units' exports.
- **P2 The pass and the check.** Units: E1, C1. E1 edits the parser's failure points and adds the row lookup. C1 edits the row check and adds the corpus test. No file is shared. Both read M1's `wordShapeMatches`, and neither reads the other's work. Cut: P3's row units verify their shapes with C1's check, and E2 reads E1's hit fields.
- **P3 The shapes on the rows, the surfaces, the notes.** Units: R1, R2, R3, R4, R5, E2, N1. R1 to R5 split the 17 grammar files, with no file in two lists. E2 edits the places that print a failure. N1 edits two meta notes. No file is shared. Each unit reads only P1's and P2's run-state files. *After the merge*, the conductor:
  1. turns on the coverage rule ([the checks](#checks));
  2. tightens any shape the merged check finds matching another row's reject;
  3. regenerates;
  4. runs the phase checks.

  This is the last phase.

### Units

**F1 The fields: `wordShape` on a reservation row, the exponent and the digit of a body, and their checks and render.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [number bodies](../../meta/grammar-tables.md#number-body), [code layout](../../meta/code-layout.md). Design: `after-the-tables.md#words`.
(1) Add these to `src/grammar/types.ts`:
- `wordShape?: SlotTemplate` on `RejectionStatus` (46 to 74), whose scope must be `word` (Open decision 1). Its doc comment says that it states the shape of the word the row rejects, that a word failing the word grammar or the lexicon is matched against it, and that it is read by nothing else.
- On `NumberBody` (251 to 285), the fields the `numeric.reserved.*` rows need (`numeric-prefixes.ts` 546 to 655; their rejects are in Findings):
  - `exponent`, an exponent part with its own digits: present, its `sign` (`+` for `wa`, `-` for `wu`), its `value {min?, max?}` and its `digits {min?, max?}`. It also reads exponent digits that follow a digitless tail (the comment at `numeric-prefixes.ts` 263).
  - `digit`, the value of the digits before or after an exponent, `{min?, max?}`, read on a body with an exponent too, where `value` reads plain bodies only.
  In a `wordShape`, `decimal`, `percent` and `percentPoints` read as had, as in a rejection row's slot, not as allowed, as a numeric-prefix template reads them. Read the new fields in `src/parse/number-body.ts` (`bodyMatches` 85, `BODY_FIELDS` 9). Test them in a new `src/parse/number-body.test.ts`, one case that holds and one that fails for each field, on stems from the rejects of `numeric.reserved.onesBand`, `quasiMany`, `rankExponent` and `wipeAtScale` (and its accepted twin `+0e-1`). Give the exact field text for each of the ten `numeric.reserved.*` rows in your run-state file, worked for R1.
(2) Checks and render. A new file `src/grammar/check-word-shape.ts` (`check.ts` is at 797, so keep the edit there to the call) checks a `wordShape`: its scope is `word`, every `spell` list is non-empty, each `body` goes through `checkBody` (`check.ts` 520) with the new fields, and its slots use `letters` only (M1's matcher reads no other slot field). It runs from `checkGrammarFiles` (`check.ts` 72) for word rules and constructions, with cases in `src/grammar/check.test.ts`. In `src/grammar/render.ts`:
- `itemString` (151 to 160) renders a `spell` part as its spellings, a `root` part as `root` and a `body` part with `bodyString` (118), which renders the new fields;
- `rowLines` (309) adds `fact("shape", …)` for a `wordShape`.
Add cases to `src/grammar/render.test.ts` (146, 166) for a `word` template. Check: `npm test` on the four test files, `npm run grammar-rows -- --check` and `--lint` at 0, then the engine checks of the digest.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check-word-shape.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/parse/number-body.ts`, `src/parse/number-body.test.ts`, `docs/plans/run-state/word-rejection-ids/F1.md`.

**M1 The matcher: a word template laid over a rejected string.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [parser-pipeline.md](../../meta/parser-pipeline.md). Design: `after-the-tables.md#words`, `after-the-tables.md#words-decisions` (decision 3).
(1) A body reader for a raw string (Open decision 5). In `src/parse/word.peggy`, add the start rule `probe_numberStem = s:PoslessNumberStem EOF { return s; }` (`PoslessNumberStem` 600). Add it to `--allowed-start-rules` in `package.json` 7 (`generate:word`), and regenerate with `npm run generate:word` (`src/generated/word-parser.js` and `.d.ts`). In `src/parse/word.ts`, export `parseNumberStem(text): NumberStem | undefined` beside `tryStartRule` (62). No other rule of the grammar changes, so every word parses as before. The probe reads the 27 bodies that `numericBodyOk` refuses, such as `rawamo` in `zrawamoxolamal`. Add cases to `src/parse/word.test.ts`.
(2) The matcher, a new `src/parse/word-shape.ts`:
- `matchWordTemplate(template: SlotTemplate, text: string): boolean` lays a `word` template over the whole string, backtracking. It reads:
  - `spell`, one of the listed spellings;
  - `root`, a content root `V(CV)+`, with `th` as one letter, as `isVcvRoot` reads it (`word.peggy` 179);
  - `body`, any substring that `parseNumberStem` reads and that `bodyMatches(body, {family: {kind: "number", stem}})` holds;
  - `slot`, its `letters` only (any other slot field throws);
  - `rest`, any remaining letters;
  - `min` and `max`, and the combinators `choice`, `group`, `optional` and `repeat`.
  `item` with `except` throws in `word` scope.
- `wordShapeMatches(text, rows: { id: string; wordShape?: SlotTemplate }[]): string[]` returns the ids of every row whose shape matches.
Test both in `src/parse/word-shape.test.ts` on templates given whole: a hook prefix with two hook vowels (`geaxavuvul`), a `numeric.reserved.onesBand`-like body (`zrawamoxolamal`) with the fields of today, and a near miss for each that does not match. Give the signatures in your run-state file. The digest's engine checks are at 0: the probe adds a start rule and changes no parse.
**May edit:** `src/parse/word.peggy`, `src/parse/word.ts`, `src/parse/word.test.ts`, `src/generated/word-parser.js`, `src/generated/word-parser.d.ts`, `package.json`, `src/parse/word-shape.ts`, `src/parse/word-shape.test.ts`, `docs/plans/run-state/word-rejection-ids/M1.md`.

**E1 The pass: a rejected word finds its row.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [parser-pipeline.md](../../meta/parser-pipeline.md#word-slots). Design: `after-the-tables.md#words` (the shape, lexicon misses, cost). Read `F1.md` and `M1.md` in the notes.
(1) A new `src/parse/word-shape-rows.ts`:
- `WordShapeHit = { id; status?; note?; decision?; advice? }`.
- The rows with a `wordShape`, loaded once from the expanded grammar files as `enforce-rows.ts` loads its rows. Check with `npm run deps` that no import cycle results.
- `wordShapeHit(text): WordShapeHit | undefined`, the first matching row in file order, through M1's `wordShapeMatches`.
No row has a shape until P3, so the tests in `src/parse/word-shape-rows.test.ts` give rows whole.
(2) Attach the hit where a word fails. Each attachment adds an optional field `shape?: WordShapeHit` and runs only after the failure, so a word that parses pays nothing:
- on `WordParseError` (`src/parse/word.ts` 6 to 17), at its throw (36) or where `parseWithTables` (`src/parse/parse-core.ts` 15) lets it through, whichever needs no import cycle;
- on `UnknownWord` (`src/parse/unknown-words.ts` 5 to 9) for a lexicon miss (decision 4);
- on a `SentenceParseError` (`src/parse/sentence-shapes.ts` 42) that carries no rejection id, from the first of its words that a shape matches (Open decision 2).
The error class, its `message` and every `ConstructionError` stay as they are. `checkWitnesses` and `numeric-rows.test.ts` hold the class, and `engine-diff` records it. Test each attachment in `src/parse/word-shape-rows.test.ts` with a fixture row whose shape matches `geaxavuvul`, `vanalul` and `wan`. In your run-state file, give the three field paths, worked for E2.
**May edit:** `src/parse/word-shape-rows.ts`, `src/parse/word-shape-rows.test.ts`, `src/parse/word.ts`, `src/parse/parse-core.ts`, `src/parse/unknown-words.ts`, `src/parse/sentence-shapes.ts`, `docs/plans/run-state/word-rejection-ids/E1.md`.

**C1 The check: each reject matches its own row, and no shape matches a word that parses.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [statuses](../../meta/grammar-tables.md#statuses), [read-by blocks](../../meta/grammar-docs.md#read-by-blocks). Design: `after-the-tables.md#words` (the check). Read `F1.md` and `M1.md` in the notes.
(1) The witness check. In `src/grammar/check-word-shape.ts`, add a check that runs from `checkWitnesses` (`src/grammar/check.ts` 600 to 622) on every row with a `wordShape`. For each of the row's plain-string rejects:
- some word of the reject (peeled with `peelWordChunk`, `src/parse/peel.ts` 14) matches the row's own shape, through M1's `wordShapeMatches`;
- no word of it matches another row's shape, among the rows the check was given.
Each failure names the reject, its word and the other row. The present `noWord` rules of `checkWitnesses` stay. Also write `wordShapeCoverage(rows)`: the `noWord` rows with a plain-string reject and no `wordShape`. It is not called yet, because the conductor turns it on in P3. Add cases to `src/grammar/check.test.ts`: a reject that matches its own row, one that matches no row, and one that matches another row.
(2) The corpus test, a new `src/grammar/word-shapes.test.ts`:
- Collect the distinct words of every page under `docs/grammar/` (`listMarkdown`, `src/markdown-files.ts` 10) through `walkAgebenSpans` (`src/lint/ageben-docs.ts` 494) and `spanWords` (319). Export `spanWords`; nothing else in that file changes.
- Keep the words that `parseWord` (`src/parse/word.ts` 31) reads.
- Assert that no row of the expanded grammar files has a `wordShape` that matches any of them. A failure names the word, its page and the row.
Assert the word count is above 4,000 (4,607 on 2026-12-05), so an empty walk fails, and give the count in your run-state file. Record the test's doc reads with `npm run test-doc-reads -- --write src/grammar/word-shapes.test.ts`.
**May edit:** `src/grammar/check.ts`, `src/grammar/check-word-shape.ts`, `src/grammar/check.test.ts`, `src/grammar/word-shapes.test.ts`, `src/lint/ageben-docs.ts`, `scripts/lib/test-doc-reads.json`, `docs/plans/run-state/word-rejection-ids/C1.md`.

**R1 Shapes: `numeric-prefixes.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [number bodies](../../meta/grammar-tables.md#number-body). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md` and `C1.md` in the notes.
(1) [A shape item](#shape-item) for the 22 `noWord` rows of `src/grammar/numeric-prefixes.ts`. These are the 9 `wordRules` (15 to 108) and the 13 constructions: `numeric.body.*` 437 to 457, and `numeric.reserved.*` 546 to 655. The ten `numeric.reserved.*` rows take the body fields `F1.md` gives, and their accepted twins (`+0e-1` beside `wipeAtScale`) match no shape. `npm test -- src/parse/numeric-rows.test.ts` still passes.
**May edit:** `src/grammar/numeric-prefixes.ts`, `docs/plans/run-state/word-rejection-ids/R1.md`.

**R2 Shapes: `hooks/joined.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md` and `C1.md` in the notes.
(1) [A shape item](#shape-item) for the 9 `noWord` rows of `src/grammar/hooks/joined.ts`: `reserved.hookCompound.threeLetterRoot` (16, the lexicon miss `vanalul`), `reserved.hookPrefix.*` (37 to 79) and `reserved.hookedJoin.*` (90 to 113). The file's three `word` templates (127, 156, 208) state what is allowed, so read them before you write a shape.
**May edit:** `src/grammar/hooks/joined.ts`, `docs/plans/run-state/word-rejection-ids/R2.md`.

**R3 Shapes: the number files.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [number bodies](../../meta/grammar-tables.md#number-body). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md` and `C1.md` in the notes.
(1) [A shape item](#shape-item) for the 10 `noWord` rows of these files, all under `src/grammar/`:
- `numbers/markers.ts`: `number.writingMarkOne` 108, `resumeMarkAlone` 121, `labelUnsigned` 131 (these three are status `allowed`), and `number.reserved.codeX` 148, `codeExponent` 165, `letterMarker` 181;
- `numbers/roles.ts`: `number.reserved.stackRao` 255, `stackRae` 273;
- `numbers/exponents.ts`: `number.reserved.wo` 61, `we` 73.
Many rejects are written forms (`d@~+3`, `g_1xzy`): spell them with `spell` parts.
**May edit:** `src/grammar/numbers/markers.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/exponents.ts`, `docs/plans/run-state/word-rejection-ids/R3.md`.

**R4 Shapes: seven files of one row each.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md`, `C1.md` and `E1.md` in the notes.
(1) [A shape item](#shape-item) for the `noWord` rows of these files, all under `src/grammar/`:
- `joins/relations.ts`: `reserved.wJoinRelation` 242. Its word `wan` parses, and a sentence that holds it fails with no id, so its shape is found through E1's sentence attachment (Open decision 2). Check that no word of the corpus test matches it.
- `knowing/holder.ts`: `reserved.holderSeamPointer.lateral` 200.
- `knowing/say.ts`: `reserved.sayN` 143.
- `clause/core.ts`: `reserved.leanL` 269.
- `speech/tone.ts`: `reserved.toneTilde` 213, and `reserved.newToneMark` 225, which has no reject (Open decision 4).
- `speech/turns.ts`: `actFillAsk` 357, which has no reject (Open decision 4).
- `spans/core.ts`: `reserved.spanResume` 218.
End with `npm run round-trip -- --check`: the realizer reads `joins/`, and a `wordShape` changes nothing it is handed, so the ratchet stays where it is.
**May edit:** `src/grammar/joins/relations.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/say.ts`, `src/grammar/clause/core.ts`, `src/grammar/speech/tone.ts`, `src/grammar/speech/turns.ts`, `src/grammar/spans/core.ts`, `docs/plans/run-state/word-rejection-ids/R4.md`.

**R5 Shapes: the role, ability, identity and question rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md` and `C1.md` in the notes.
(1) [A shape item](#shape-item) for the `noWord` rows of these files, all under `src/grammar/`:
- `roles/core.ts`: `reserved.roleReachAfterStem` 181.
- `roles/parts.ts`: `reserved.roleNonPart` 212.
- `intention/ability.ts`: `reserved.abilityStackedVowel` 182.
- `predication/core.ts`: `reserved.identityEnding` 173, `reserved.identityPlural` 187 and `reserved.identityLabelLetter` 201, none with a plain reject (Open decision 4).
- `questions/polar.ts`: `reserved.topicOnlyQuestion` 138, with no reject (Open decision 4).
**May edit:** `src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`, `src/grammar/intention/ability.ts`, `src/grammar/predication/core.ts`, `src/grammar/questions/polar.ts`, `docs/plans/run-state/word-rejection-ids/R5.md`.

**E2 The surfaces: the row reaches whoever sees the failure.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [reading Ageben](../../meta/procedures/read-ageben.md). Design: `after-the-tables.md#words`, `after-the-tables.md#problem-words`. Read `E1.md` in the notes.
(1) The text. Write one function, `describeShape(hit)`, in `src/parse/word-shape-rows.ts`. It gives the row's id and status, its note or its decision (`design-decisions.md#…`), and `Instead:` with its advice where it has one. Use it in:
- `describeError` and `describeUnknown` (`src/parse/cli-report.ts` 30, 24), after the present text, as in `` ERROR word "zrawamoxolamal": … — reserved shape numeric.reserved.onesBand (open): <note> ``, and the same for a sentence error with a `shape`;
- the `--llm-prompt` failure line (`src/parse/cli.ts` 64);
- `inspectErrorFrom` and `glossFor` (`src/parse/inspect.ts` 181, 197), which feed the site's cards;
- the game's error card (`src/game/engine.ts` 63 to 76), as its `anchor` where the row has a site or cite, else in its message;
- `scripts/rejection-of.ts`, which prints `WordParseError <row id>` in its value cell. The value `scripts/lib/engine-diff-shard.ts` records stays as it is (Open decision 3).
Update the expected text in `src/parse/cli-report.test.ts`, `src/parse/inspect.test.ts` and `src/game/engine.test.ts`, and add one case each with a fixture hit. The text says nothing when there is no hit. Check with `node scripts/parse.mjs` on `zrawamoxolamal geaxavuvul vanalul` that the output names the rows. This can only work once R1 to R5 have merged, so the conductor runs it after the merge; in the worktree, the fixture tests stand for it.
**May edit:** `src/parse/word-shape-rows.ts`, `src/parse/cli-report.ts`, `src/parse/cli-report.test.ts`, `src/parse/cli.ts`, `src/parse/inspect.ts`, `src/parse/inspect.test.ts`, `src/game/engine.ts`, `src/game/engine.test.ts`, `scripts/rejection-of.ts`, `docs/plans/run-state/word-rejection-ids/E2.md`.

**N1 The notes.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [doc-style.md](../../meta/doc-style.md). Design: `after-the-tables.md#words`. Read `F1.md`, `M1.md`, `E1.md` and `C1.md` in the notes.
(1) In `docs/meta/grammar-tables.md`:
- [statuses](../../meta/grammar-tables.md#statuses), line 133: a `noWord` row states its shape in `wordShape`, the pass reports it, and the check holds it;
- [number bodies](../../meta/grammar-tables.md#number-body): rows for `exponent` and `digit`, and the had reading in a `wordShape`;
- [tools](../../meta/grammar-tables.md#tools): what `rejection-of` prints for a word;
- line 251, *What a batch changes*: rejection ids for words have landed.
(2) In `docs/meta/parser-pipeline.md`:
- *Stage 1 — Peggy* (79 to 94): the `probe_numberStem` start rule, and the pass after a failed word, a lexicon miss or an id-less sentence error;
- [word slots](../../meta/parser-pipeline.md#word-slots): a word's rejection is a row's shape, not a rejection id raised;
- the repo layout (291 to 333): `word-shape.ts` and `word-shape-rows.ts`.
Cite no backlog file.
**May edit:** `docs/meta/grammar-tables.md`, `docs/meta/parser-pipeline.md`, `docs/plans/run-state/word-rejection-ids/N1.md`.

### A shape item
<a id="shape-item"></a>

For each `noWord` row the unit names, add a `wordShape` (scope `word`) that states the shape its note, decision or cite gives, using only the parts and fields `F1.md` and `M1.md` list. Write the shape the row states, not the reject letter by letter: a shape that matches only its own spelled rejects and nothing near them is too narrow. The rule `reserved.leanL` states, for example, is a role or PoS letter before `l`, not the six rejects.

A row with no plain reject (Open decision 4) gets a shape when its note, decision or cites state a word shape. Otherwise it gets none, and goes under **Fields** in your run-state file with the reason. The row's status, note, decision, advice, cites and witnesses do not change.

A shape that needs a field nobody has added also goes under **Fields**, with the field it would need, and the row has no shape. Never narrow a shape to a list of the rejects to get around a missing field.

Check, per file: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm test -- src/grammar/word-shapes.test.ts`, which must pass: no shape of yours matches a word on the grammar pages that parses. A shape that does match one is too wide, so narrow it. If it cannot be narrowed without dropping a reject, report it.

In your run-state file, list each row with its shape's rendered text (`npm run grammar-rows -- --render` output for the row, or `templateString`).

### Rule digest

> **The story.** A word that the word grammar or the lexicon rejects, and whose shape a reservation row states, is reported with that row's id, note or decision, and advice (`after-the-tables.md#words`). No form is newly accepted or rejected, and no reading changes. A failed word keeps its error class and message, and gains a field.
>
> - The decisions of `after-the-tables.md#words-decisions` are settled: no generated `word.peggy`, no regular expression per row, and no reliance on Peggy's failure point. Only M1 edits `word.peggy`, and it adds one start rule.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 adds a field to `src/grammar/types.ts`. A row unit changes no status, note, decision, advice, cite or witness. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped, and no test is loosened to pass. A test that fails for a reason other than your item is reported.
> - Engine items (F1, M1, E1, E2): run `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed` and then `npm run engine-diff -- --diff`, which must be 0, both in the foreground, never in the background with a wait loop. Row items and N1 run `npm run grammar-rows -- --check FILE`, `--lint FILE` and `npm run verify -- --changed`. In a unit worktree, read-by and `grammar-rows` blocks that go stale for the pages your rows cite are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`. Make a scripted edit from a script file, never a heredoc. Check a batch of words in one `node scripts/parse.mjs` call.
> - Source files: about 800 lines soft, with a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `src/grammar/check.ts` is at 797, so new checks go in `src/grammar/check-word-shape.ts`.
> - Your run-state file is `docs/plans/run-state/word-rejection-ids/<unit-id>.md`: what you changed, the names and signatures you exported, and **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` result where run, your run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), and files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1), `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/parse/word.peggy` and `package.json` (but for M1), `data/`, every file under `src/realize/`, `scripts/lib/engine-diff-shard.ts`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for N1's pages), every page under `docs/grammar/`.

### Checks
<a id="checks"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items and the digest name.
- **Phase**, after the merge:
  1. the conductor's hand edits;
  2. the regenerations: `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` and `npm run page-readers -- --write`, each alone in a commit and only where it changes a file;
  3. `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, and `npm run engine-diff -- --diff --save` at 0;
  4. one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite.
- **P3, the coverage rule:** after R1 to R5 merge, and before the checks, the conductor calls C1's `wordShapeCoverage` from `checkWitnesses`, so that a `noWord` row with a plain-string reject and no `wordShape` fails `grammar-rows -- --check`. That covers 50 rows. A row a unit left under **Fields** fails this rule. If the conductor can add the field it needs within the phase, it does; otherwise this is a stop-and-alert finding, because leaving the row out would drop scope. Once `grammar-rows -- --check` passes, run `node scripts/parse.mjs` on `zrawamoxolamal geaxavuvul vanalul zazozon wan vowurol.` (E2's check), and give the rows it names in the phase report.
- **The story's proof:** `grammar-rows -- --check` holds every reject to its own row and no other, and `src/grammar/word-shapes.test.ts` holds every shape off the pages' words. `engine-diff` is at 0 in every phase. P3's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work. No unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`; the regenerated row blocks are generated.

### Commits

- One commit for each unit after its scoped check: `word-rejection-ids <unit-id>: <what> [skip-cd]`.
- Before the units of any phase, in one commit: the conductor's notes and the run-state setup.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write` and `page-readers -- --write` alone, in any phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- In P3, the coverage rule and any shape the conductor tightens go in one commit, `word-rejection-ids: coverage rule [skip-cd]`. The landing goes in one commit: the epic's Status clause for this plan, and the plan and its run-state folder deleted.

## Open decisions

1. **Where a row's shape lives.** *Recommendation:* a new optional field, `wordShape?: SlotTemplate` (scope `word`), on `RejectionStatus`, so word rules and constructions both take it. Not `placement`: `enforce-rows.ts` reads `placement` on rows of shape `placement`. Code shape: autonomous; adding an optional field is autonomous under [audited epics](../../meta/procedures/conducting.md#audited-runs).
2. **`wan`.** The epic says the rejects of `reserved.wJoinRelation` pass the word grammar, so they would meet the pass after a lexicon miss (`after-the-tables.md#words`). In fact `wan` parses as a word, and the sentence fails with a `SentenceParseError` that carries no id. *Recommendation:* the pass also runs over the words of an id-less sentence error, and the error takes the first hit. This carries out the epic's own example, and an error with a rejection id is never touched. Following the design: autonomous.
3. **What `rejection-of` and `engine-diff` print.** *Recommendation:* `engine-diff`'s value stays the error's class name, so its record and the story's proof are unchanged. `scripts/rejection-of.ts` alone adds the row id, as `WordParseError <row id>`. Code shape: autonomous.
4. **The six `noWord` rows with no plain reject** (in Findings). *Recommendation:* a row gets a shape when its note, decision or cites state a word shape, and is logged under **Fields** otherwise. The coverage rule reaches only rows with a plain reject, so these six never fail it. No status or witness changes. Following the design: autonomous.
5. **How a raw string's body is read.** *Recommendation:* a new start rule over the grammar's own `PoslessNumberStem`, not a second speech reader in TypeScript, so the digits, exponent and marker are folded once. This is one rule added to `word.peggy`, not the generated grammar that decision 1 of `after-the-tables.md#words-decisions` puts off. Code shape: autonomous.
