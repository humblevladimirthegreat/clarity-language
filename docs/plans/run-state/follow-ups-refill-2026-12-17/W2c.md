# follow-ups-refill-2026-12-17 W2c: the language engine (grammar rows)

## Groups

### grammar rows: the no-spelling wording of reserved and rejection rows

kind `other`, tier `review` (it changes output: the generated list `docs/meta/unassigned-reserved.md` and the row blocks of four grammar pages, `docs/grammar/`), cloud yes, after `grammar-exceptions-audit` (may add fields to `src/grammar/types.ts`)

- 2026-12-16 (`rulings-speech-dependents`, phase 3): `entryLine` in `src/grammar/render-reserved.ts` (about line 263) writes *No spelling: the rule rejects a shape.* for every `noSpelling` row, which is wrong for a reservation of a reading whose spellings parse (`reserved.firmLinker`, `reserved.roleHookedPart`); word it so both cases are true, in the row blocks' line too (*no spelling: the rule rejects a shape, so the row has no witness*).

**State at the refill:** holds. `entryLine` (`src/grammar/render-reserved.ts:263`) pushes `"No spelling: the rule rejects a shape."` at line 270 for every `noSpelling` entry, and the file's header comment says the same at line 16. The row blocks' line is written twice in `src/grammar/render.ts`, for a rejection row at line 383 and for a word rule at line 412 (`"the rule rejects a shape, so the row has no witness"`). The field's doc comment (`src/grammar/types.ts:54`, `RejectionStatus.noSpelling`) says *it rejects a shape, not a form*. `reserved.firmLinker` (`src/grammar/dependents/linkers.ts:132`; its comment at line 129 says the reservation is of a reading whose spelling parses, `xugorol`) and `reserved.roleHookedPart` (`src/grammar/roles/core.ts:322`) are the rows the wording is false for. The tests pin the old text: `src/grammar/render-reserved.test.ts:66` and `src/grammar/render.test.ts:267` and `:271`. The row-block line shows on `beginner/firm-soft.md`, `beginner/predication.md`, `intermediate/tone-marks.md` and `intermediate/sentence-linkers.md`.

**The change.**
1. Use one wording that holds for a rejected shape and for a reserved reading: *No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness.* (one sentence for both sites, so the reserved list and the row blocks agree).
2. In `src/grammar/render-reserved.ts`, `entryLine` (line 263): push that sentence at line 270, and fix the header comment at line 16 to match.
3. In `src/grammar/render.ts`, the `fact("no spelling", …)` calls at lines 383 and 412: the value `the row rejects a shape or reserves a reading, not a form, so it has no witness`.
4. In `src/grammar/types.ts:54`, the doc comment of `noSpelling`: *The row has no spelling to write down (it rejects a shape, or reserves a reading, not a form), so it has no witness.*
5. Update the expected lines in `src/grammar/render-reserved.test.ts:66` and `src/grammar/render.test.ts:267` and `:271`.
6. Regenerate: `npm run unassigned-rows -- --write` (the reserved list, `docs/meta/unassigned-reserved.md`) and `npm run grammar-rows -- --render --write` (the row blocks of the four pages).

**Files:** `src/grammar/render-reserved.ts`, `src/grammar/render.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.test.ts`, `src/grammar/render.test.ts`, `docs/meta/unassigned-reserved.md` (generated), `docs/grammar/beginner/firm-soft.md`, `docs/grammar/beginner/predication.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/sentence-linkers.md` (row blocks, generated). It shares `sentence-linkers.md`'s generated blocks with *grammar rows: prose verdicts and notes*, and `src/grammar/types.ts` and `src/grammar/render.test.ts` with *grammar rows: the row shape name*.

**Proof:**
- `npm test -- src/grammar/render-reserved.test.ts src/grammar/render.test.ts`
- `grep -rc 'the rule rejects a shape' src/grammar docs/meta/unassigned-reserved.md docs/grammar` prints 0 for every file
- `npm run grammar-rows -- --render` reports no stale block

### grammar rows: prose verdicts and notes the rows now back

kind `other`, tier `review` (a cite added to a row changes the row blocks its pages render, `docs/grammar/`), cloud yes, after none

- `src/grammar/topic.ts`: the pending verdict on `topic.md#topic`'s *It never follows a clause join and never sits inside a dependent or an aside.* names only `linkerMidSentence`; the row `asideTopic` (`src/grammar/spans/words.ts`) now runs its aside part, so the sentence can become a further cite of both rows and the verdict can go (found in `rulings-spans-causation`).
- 2026-12-17 (`prose-in-step-judge-beginner`, phase 2): the prose `pending` entries of `src/grammar/clause/core.ts` on name order and adverb order may now be backed: the summary judging added the witnesses that prove them.
- 2026-12-17 (`prose-in-step-judge-beginner`, phase 3, leaf C9b): three prose `pending` entries of `src/grammar/restrictors/core.ts` on `restrictors.md#always-hual` may now be backed, since `word.reading.restrictor`'s `solve` states those clashes.
- 2026-12-18 (prose-in-step-judge-intermediate-1 phase 1): the `edge:tone` note in `src/grammar/feelings/more.ts:27` still says every sentence-start free-standing tone (`ToneRecord.initial`) is a whole-clause frame; since leaf C11d it is not when a later free-standing mark cuts it short or a word's own mark interrupts it.

**State at the refill:**
- Item 17: holds. `src/grammar/topic.ts:207` is the prose `pending` entry on the quote, naming only `linkerMidSentence` (`src/grammar/dependents/linkers.ts:14`, whose cites, from line 21, already hold the agent-summary form of the rule, `topic.md#topic` *Place: sentence start …*, at line 28). `asideTopic` (`src/grammar/spans/words.ts:161`) rejects a topic word inside an aside (`zazozon vowurol th(xodozel zalen gamezem).`) and cites the summary form at its `cite` (line 167); its `noTeaching` already holds a reason for `topic.md#topic`.
- Item 86: holds. The two `pending` entries are `src/grammar/clause/core.ts:423` (a name takes no part, `zazozon thevemem vowurol.` = `thevemem zazozon vowurol.`) and `:424` (an ordinary adverb never takes part). `sentence.unit.hCoord` (`src/grammar/clause/modifiers.ts:181`) now holds both as `same` pairs (`["zazozon thevemem vowurol.", "thevemem zazozon vowurol."]` and `["hadurom thevemem zazozon vowurol.", "thevemem hadurom zazozon vowurol."]`) and cites their summary forms (*A name brings nobody new in …*, *Ordinary `/h/` adverbs never take part.*).
- Item 90: holds. The three prose `pending` entries on `restrictors.md#always-hual` are `src/grammar/restrictors/core.ts:259` to `:261`. `word.reading.restrictor` (line 28) states the MAY-under-`hual` rules and their clashes in its `solve` (lines 44 to 48, `when: "hualMay"`), and its `cite` already holds the summary forms of the same three sentences (lines 81 and 82). The fourth entry (line 262, bare `hur`) stays pending: no row reads an `-r` restrictor.
- Item 103: holds. The `edge:tone` form note (`src/grammar/feelings/more.ts:25`; the item's line 27 has moved) says *a free-standing tone at the start of its sentence (`ToneRecord.initial`), a whole-clause frame*. Since C11d (`8e74dda55`) and `61aa8c869`, `initial` is set only when the mark opens its sentence or follows only its `/y/` turn words and no later free-standing mark cuts it short (`src/parse/enforce-word.ts:103`), and dropped when a word's own mark takes a word from it (line 112); the field's doc (`src/parse/types.ts:709` to `:715`) says so. The note renders on no page.

**The change.**
1. Item 17: add the cite `{ anchor: "topic.md#topic", quote: "It never follows a clause join and never sits inside a dependent or an aside." }` to `linkerMidSentence` (`src/grammar/dependents/linkers.ts:21`, after its `topic.md#topic` cite at line 28) and to `asideTopic` (`src/grammar/spans/words.ts:167`, after its `topic.md#topic` cite). Delete the `pending` entry at `src/grammar/topic.ts:207`. When `--teaching` flags the new cite on `linkerMidSentence`, give it a `noTeaching` reason as `asideTopic`'s (the section shows no clause-join or dependent example).
2. Item 86: add the two quotes of `src/grammar/clause/core.ts:423` and `:424` as cites of `sentence.unit.hCoord` (`src/grammar/clause/modifiers.ts:181`, after its *Ordinary `/h/` adverbs never take part.* cite), and delete the two entries.
3. Item 90: add the three quotes of `src/grammar/restrictors/core.ts:259` to `:261` as cites of `word.reading.restrictor` (line 28, after its cite at line 82), and delete the three entries; keep the `hur` entry.
4. Item 103: reword the `edge:tone` note (`src/grammar/feelings/more.ts:25`) to name what `initial` means today: *a free-standing tone that colors its whole sentence (`ToneRecord.initial`: it opens the sentence or follows only its `/y/` turn words, no later free-standing mark cuts it short, and no word after it has a mark of its own), a whole-clause frame …; any other free-standing tone, a frame on each word it colors …*.
5. Re-render the row blocks the new cites change: `npm run grammar-rows -- --render --write topic.md clause.md restrictors.md sentence-linkers.md quote-contents.md`.

**Files:** `src/grammar/topic.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/spans/words.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/feelings/more.ts`, and the row blocks of `docs/grammar/intermediate/topic.md`, `docs/grammar/beginner/clause.md`, `docs/grammar/beginner/restrictors.md`, `docs/grammar/intermediate/sentence-linkers.md`, `docs/grammar/intermediate/quote-contents.md` (generated blocks and stamps, as `npm run grammar-rows -- --render` names them).

**Proof:**
- `npm run grammar-rows -- --check src/grammar/topic.ts src/grammar/dependents/linkers.ts src/grammar/spans/words.ts src/grammar/clause/core.ts src/grammar/clause/modifiers.ts src/grammar/restrictors/core.ts src/grammar/feelings/more.ts`
- `npm run grammar-rows -- --prose topic.md clause.md restrictors.md` (no sentence without a verdict, no stale pending quote)
- `npm run grammar-rows -- --teaching topic.md clause.md restrictors.md`
- `npm run grammar-rows -- --render` reports no stale block

### grammar rows: the scoped row check's family context

kind `other`, tier `review`, cloud yes, after `grammar-quote-normalize-once` (edits `src/grammar/check.ts` and `src/grammar/check.test.ts`)

- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): `npm run grammar-rows -- --check src/grammar/knowing/core.ts` reports 3 findings on "family stance member channel caseCites" (attitude, mirative, sake), already there at the story's fork (leaf C11e).

**State at the refill:** holds, and only in a scoped run. `npm run grammar-rows -- --check src/grammar/knowing/core.ts` prints `1 files, 13 rows, 3 findings (3 field)`: *family stance member channel [field] caseCites cites a case with attitude* (and *mirative*, *sake*) *, which its traits derive no case with*. The full `npm run grammar-rows -- --check` prints `75 files, 1172 rows, 0 findings`. The cause: `checkGrammarFiles` (`src/grammar/check.ts:96`) builds `families` from the checked files only (line 109) and passes it to `checkTraitCites` (line 167, defined at line 730), whose `groundCases(f, m, families)` (line 736) can derive a case only with a family in view; the attitude, mirative and sake families sit in other files. `scripts/grammar-rows.ts:333` is the one caller outside tests.

**The change.**
1. Add an optional `families?: readonly FamilyRow[]` to `CheckDeps` (`src/grammar/check.ts:93`): every family row of the grammar, for the checks that read other files' families. In `checkGrammarFiles`, use `deps.families ?? files.flatMap(…)` at line 109, so the tests that pass fixture families alone keep their result.
2. In `scripts/grammar-rows.ts:333`, pass `families: GRAMMAR_FILES.flatMap((file) => file.families ?? [])` (the full list the unscoped run reads) beside `tables` and `readPage`.
3. Test in `src/grammar/check.test.ts` (beside the `caseCites` tests near line 403): a member whose `caseCites` names a family that only `deps.families` holds gives no finding, and the same file checked without `deps.families` still gives the finding.

**Files:** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `scripts/grammar-rows.ts`.

**Proof:**
- `npm run grammar-rows -- --check src/grammar/knowing/core.ts` prints 0 findings
- `npm run grammar-rows -- --check` prints 0 findings
- `npm test -- src/grammar/check.test.ts`

### grammar rows: hook and number row fields

kind `other`, tier `review` (a changed row field restamps the row blocks of `docs/grammar/` pages; item 118 confirms a section stamp), cloud yes, after none

- 2026-12-17 (`gap-classes-row-checks`, phase 4, leaf C6K): in `src/grammar/hooks/core.ts`, `sentence.hookUnit.ExtraNoun`'s placement `hook` position names only `parser.EXTRA_NOUN_HOOKS`, so it leaves out the titling `-n` hook its slots now take (a `choice` would state both); and `sentence.hookUnit.Hook` (about line 75) holds the item-hook witness `zodozel om blazozor zal vowurol.`, which belongs to `sentence.npCoordPart.itemHook`
- 2026-12-17 (`gap-classes-row-checks`, phase 4, leaf C2N): `numeric.body.parts` (`src/grammar/numeric-prefixes.ts` about line 375) also matches exponent bodies (`+5e-1`, `-3e3`), overlapping `numeric.body.partsExponent` and `numeric.body.privativeLong`; `plain: true` would part them, checked against its approximate witness `zramomxaram`
- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): `number.groups` (`src/grammar/numbers/core.ts`) could take the `same` pair `["zogozelx g+5,860 vuzuvem.", "zogozelx g+5860 vuzuvem."]`, which equal readings now read alike, with a stamp confirm of `digit-strings.md#digit-strings` (leaf C11g).
- 2026-12-18 (`prose-in-step-judge-advanced`, phase 1, leaf C3): the reservation row `number.reserved.labelStackReversed` in `src/grammar/numbers/markers.ts` names `#_` "the label below zero" with its symbols in what looks like the wrong order; unchecked, low confidence.

**State at the refill:**
- Item 84: holds. `sentence.hookUnit.ExtraNoun` (`src/grammar/hooks/core.ts:196`) has two slots at line 200 (`parser.EXTRA_NOUN_HOOKS`, and `{ kind: "hook", job: ["extraNoun"], endings: ["n"] }` for the titling `-n` hook), but its placement's `hook` position (line 204) names only the set. The witness `zodozel om blazozor zal vowurol.` sits in the `accept` of `sentence.unit.hookUnit` (line 64, witness at line 80; the item's `sentence.hookUnit.Hook` is the discourse row of `src/grammar/hooks/discourse.ts:153`, which does not hold it). `sentence.npCoordPart.itemHook` (`src/grammar/joins/structure.ts:180`) already holds the same shape, `zazozon zodozel om blazozor zal vowurol.` (line 203).
- Item 85: holds. `numeric.body.parts` (`src/grammar/numeric-prefixes.ts:390`) has the slot `{ family: ["x"], body: { markers: ["ra", "ru"], digits: { min: 1, max: 1 }, tails: [] } }` (line 392); `digits` counts no exponent digit (`src/grammar/types.ts:296`), so an exponent body with one mantissa digit matches it as well as `numeric.body.partsExponent` (line 655, slot line 657) and `numeric.body.privativeLong` (line 709, second slot line 711). The body field `plain` (`src/grammar/types.ts:307`: one group of digits alone, no exponent, point, percent or tail) is the field that parts them.
- Item 118: holds. `number.groups` (`src/grammar/numbers/core.ts:129`) has one `same` pair (line 141) and a `differ` pair of digit strings (line 139). Both forms of the pair parse to the same value (`[z-cat-x | g-5,860] | v-exist` and `[z-cat-x | g-5860] | v-exist`), and `number-markers.md` (*Body*, line 381) and D-91 state that both writings are one value.
- Item 128: holds, as a wrong comment only. The row (`src/grammar/numbers/markers.ts:285`) rejects `g#_1` and its advice gives `_-` (`g_-1`), as D-92 rules (`docs/meta/design-decisions.md:89`): *a stack writes its base marker first and `-` second (`+-`, `#-`, `_-`), and `#_` would near-mirror the calendar ordinal `_#`*. The comment at line 288 calls `#_` *the label below zero with its symbols in the wrong order*, but `#_` holds no `-` at all: it is the calendar ordinal `_#` reversed. The parser agrees with the row (`g#_1` is refused under `number.reserved.labelStackReversed`, `g_-1` reads `g-negative-label-1.short`, `g_#1` parses).

**The change.**
1. Item 84: in `sentence.hookUnit.ExtraNoun` (`src/grammar/hooks/core.ts:204`), make the `hook` position a `choice` of its two slots, as the row's `slots` (line 200) state them: `{ choice: [{ name: "hook", slot: { set: "parser.EXTRA_NOUN_HOOKS", job: ["extraNoun"] }, min: 1, max: 1 }, { name: "hook", slot: { kind: "hook", job: ["extraNoun"], endings: ["n"] }, min: 1, max: 1 }] }` (the `choice` shape of `src/grammar/numeric-prefixes.ts:740`). Delete the witness `zodozel om blazozor zal vowurol.` from `sentence.unit.hookUnit`'s `accept` (line 80); add nothing to `sentence.npCoordPart.itemHook`, which holds the same shape already, so the group leaves `src/grammar/joins/structure.ts` alone.
2. Item 85: add `plain: true` to the body of `numeric.body.parts`' slot (`src/grammar/numeric-prefixes.ts:392`). Its witnesses, `zramomxaram` among them, must still match (`--check`).
3. Item 118: add `["zogozelx g+5,860 vuzuvem.", "zogozelx g+5860 vuzuvem."]` to `number.groups`' `same` (`src/grammar/numbers/core.ts:141`), then confirm the section stamp: `npm run grammar-rows -- --confirm digit-strings.md#digit-strings` after reading the comparison it prints.
4. Item 128: reword the comment at `src/grammar/numbers/markers.ts:288` to D-92's reason: *Shorthand: the stack `#_` for a label below zero (D-92): a stack writes its base marker first and `-` second, so the label is `_-`, and `#_` would near-mirror the calendar ordinal `_#`.* Keep the row's id.
5. Re-render the blocks the changed rows stamp: `npm run grammar-rows -- --render --write` with the pages `--render` names.

**Files:** `src/grammar/hooks/core.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/markers.ts`, and the row blocks and stamps `--render` names (among them `docs/grammar/beginner/digit-strings.md`).

**Proof:**
- `npm run grammar-rows -- --check src/grammar/hooks/core.ts src/grammar/numeric-prefixes.ts src/grammar/numbers/core.ts src/grammar/numbers/markers.ts`
- `npm run grammar-rows -- --render` reports no stale block or stamp
- `npm run engine-diff -- --diff` shows no reading change (items 84 and 85 change match fields only)

### grammar rows: the row shape name `reach`

kind `other`, tier `review` (it changes the first line of every row block that shows such a row, on `docs/grammar/` pages), cloud yes, after `grammar-quote-normalize-once` (edits `src/grammar/check.ts` and `src/grammar/check.test.ts`), `grammar-exceptions-audit` (may add fields to `src/grammar/types.ts`)

- 2026-12-18 (`trait-tables-reach-scale`, phase 1): the row `Shape` value `reach` (`src/grammar/types.ts:93`, about 30 rows, printed on each row block's first line) still names the rows that state `dependsOn`, so after `ConstructionRow.reach` became `dependsOn` the word *reach* still means two things (`trait-tables.md#reach-scale`); renaming the shape (`dependsOn` or `binding`) restamps each block that shows one of those rows.

**State at the refill:** holds. `Shape` (`src/grammar/types.ts:93`) is `"word" | "partner" | "placement" | "reach" | "predicate"`. 18 rows in 11 row files state `shape: "reach"` (`src/grammar/topic.ts`, `pronouns/tags.ts`, `pronouns/resume.ts`, `knowing/channels.ts`, `knowing/holder.ts`, `residue/core.ts`, `hooks/joined.ts`, `joins/universals.ts`, `relations/as-of.ts`, `roles/core.ts`, and more in tests: `src/grammar/expand.test.ts:199`, `render.test.ts:115`, `check.test.ts:484`, `:486`, `:521`); the golden `src/grammar/fixtures/expand-rows.jsonl` holds 18 `"shape":"reach"`. They are the antecedent rows (`resolve.topic.bound`, `resolve.content.bound`, `resolve.content.unbound`, …): 9 state `dependsOn`, 2 `bind`, and `check.ts:606` says *bind goes on a reach or predicate row*. A row block prints the shape (`row resolve.topic.bound | reach | allowed`, `docs/grammar/intermediate/topic.md:141`; `src/grammar/render.ts:355`); 6 grammar pages show such rows. The word *reach* also names the trait scale (`TRAIT_REACHES`, `docs/meta/grammar-tables.md:24`).

**The change.**
1. Rename the shape `binding`, not `dependsOn`: the rows are the antecedent-binding rules (each id is `resolve.<kind>.bound`, `.unbound` or `.each`, and `bind` goes on them), half of them state no `dependsOn`, and a shape named after a field would give `dependsOn` two meanings in its turn.
2. `src/grammar/types.ts:93`: `"binding"` in place of `"reach"`. Every `shape: "reach"` in the row files and tests listed above becomes `shape: "binding"` (a scripted rename over `src/grammar/`, then `grep -rn 'shape: "reach"' src/grammar` prints nothing); `src/grammar/check.ts:606`: `row.shape !== "binding"`, message *bind goes on a binding or predicate row*.
3. Rewrite the golden: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` (the shape field changes, the same rows in the same order), and check its diff holds only that field.
4. Re-render the row blocks: `npm run grammar-rows -- --render --write` (the pages it names stale). No page under `docs/meta/` lists the shape values, so no prose changes.

**Files:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/topic.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/residue/core.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/joins/universals.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/roles/core.ts`, `src/grammar/expand.test.ts`, `src/grammar/render.test.ts`, `src/grammar/check.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`, and the row blocks of the six pages `--render` names. It shares `src/grammar/types.ts` and `src/grammar/render.test.ts` with *grammar rows: the no-spelling wording*, `src/grammar/topic.ts` with *grammar rows: prose verdicts and notes*, and `src/grammar/check.ts`, `src/grammar/check.test.ts` with *grammar rows: the scoped row check*: one story holds all four.

**Proof:**
- `grep -rn '"reach"' src/grammar/types.ts src/grammar/check.ts` and `grep -rc 'shape: "reach"' src/grammar` print no shape use
- `npm run grammar-rows -- --check`
- `npm test -- src/grammar/expand-rows.test.ts src/grammar/expand.test.ts src/grammar/render.test.ts src/grammar/check.test.ts`
- `npm run grammar-rows -- --render` reports no stale block

### page contracts: the read-by comment guard

kind `tooling`, tier `review`, cloud yes, after `hygiene-dead-code-tooling` (edits `scripts/lib/page-readers.ts`)

- 2026-12-17 (`prose-in-step-table-generate`, phase 1): a page contract's `requires` text that holds `-->` (as `` `<!-- /generated -->` `` did in the new `generatedTable` contract, `src/page-contracts.ts`) closes each page's `<!-- read-by … -->` comment early, and the rest of the block shows on the page as prose; only `grammar-rows --prose` caught it, as an unjudged sentence. Have `scripts/page-readers.ts` refuse a contract whose `requires` or `label` holds `-->`, with a test.

**State at the refill:** holds. `generatedTable` (`src/page-contracts.ts:202`) now says *its closing `/generated` marker*, so no contract holds `-->` today, but nothing refuses one. A page's block opens with `READ_BY_HEADER` and closes with `READ_BY_CLOSE = "-->"` (`scripts/lib/page-readers.ts:25`, `:26`, `renderBlock` at line 85); each contract's line in it is `shapeLine` (line 174), which writes `partLabel(info.contract)` (line 166, the contract's `label`) and `info.contract.requires`. The CLI is `scripts/page-readers.ts`; the tests are `scripts/lib/page-readers.test.ts` (`shapeLine` imported at line 12).

**The change.**
1. In `shapeLine` (`scripts/lib/page-readers.ts:174`), the one writer of a contract's text into a page's comment, throw when `info.contract.requires` or `partLabel(info.contract)` holds `-->`: *page contract `<name>`: its requires (or label) holds `-->`, which would end each page's read-by comment early; write it another way*. Throw rather than escape, so the contract's text is fixed at its source.
2. Test in `scripts/lib/page-readers.test.ts`: `shapeLine` throws on a contract whose `requires` holds `-->` and on one whose `label` does, and still returns the line for the contracts of `src/page-contracts.ts`.

**Files:** `scripts/lib/page-readers.ts`, `scripts/lib/page-readers.test.ts`.

**Proof:**
- `npm test -- scripts/lib/page-readers.test.ts`
- `npm run page-readers` (check mode) passes on today's contracts

## Urgent

- *grammar rows: the scoped row check's family context*: untagged, but it makes a check fail on `main`: `npm run grammar-rows -- --check src/grammar/knowing/core.ts`, the scoped check a story names as its proof for a row of that file, fails with 3 findings the full check does not have.

## Dropped

None.

## Ideas

`docs/backlog/ideas/agent-created/act-words-with-no-body.md`:

- 2026-12-17 (`rulings-realizer-unread-forms`, phase 1): a pair of act words with no body (`yal yal.`, `yal yel.`) and `yer.` alone still parse with no page reading, beside the new rejection `actNoBody` in `src/grammar/speech/turns.ts` (raised by `enforceResult` in `src/parse/enforce.ts`) for one statement, command or prohibition word alone. Rejecting the pair breaks 65 inline mentions that name a pair by itself (`more-turn-words.md`, `cheat-sheets/talking.md`), which the docs lint parses as sentences, so the lint needs a way to read a mention as a form first; `reading.bareQuestion` in `src/grammar/questions/core.ts` leaves `yer` out with no reason given, though `questions.md#question` words its rule for any question with no body.

`docs/backlog/ideas/agent-created/knowing-rows-rulings.md`:

- 2026-12-17 (`rulings-pages-and-data`, phase 6): no page says whether a feeling word in a later sentence, under a NOTIONAL that only carries (`zalazun theyum vudurul. zazozon vowurol thawethumam.`), is part of the imagined scene or the speaker's feeling now. The `feeling` member of the sake family row escapes a carried frame (`src/grammar/sakes/core.ts`), `evidentiality.md#carry-forward` says so of a channel's frame (*the feeling stays yours, outside it*), and `notional.md#follow-up-endings-notional` now states only the one-clause pair, where an earlier NOTIONAL covers the feeling. A ruling would state the carried case on `notional.md` and have the reader's `carriedFrame` link follow it.
- 2026-12-17 (`gap-classes-row-checks`, phase 4, leaf C6H): five rejection rows of `src/grammar/knowing/holder.ts` (`holderSeamW` about line 128, `holderSeamSpeaker` 143, `reserved.holderSeamPointer` 216, `reserved.holderSeamTag` 252, `reserved.holderSeamSpeaker` 264) put `endings: ["l", "m", "r"]` beside `parser.HOLDER_HOST_KINDS`, which reads the holder's own ending (`-n` in `theyomazozon`), not its seam's grade; the parser runs these slots, so dropping the field needs a ruling on what each then picks out (`word.xFamily.holder` dropped it in phase 4)

`docs/backlog/ideas/agent-created/signed-offset-on-other-words.md` (an idea already open; its subject is every word that is no channel taking a signed offset, and this item is one more case of it, which its *Problem* table can take as a row: `zazozon th+70 blugorum grugel vowurol.` parses as `z-Azozon | [th-70-percent-likely | [bl-hour | g-minus-three]] | v-walk`):

- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): a numeric-prefix `/th/` word keys as `slot:th` too, and the speaker-attitude slot `offsetHost` gained (`src/grammar/knowing/core.ts`, `{ letters: ["th"], family: ["content"], reading: ["ordinary"] }`) does not reach it, so such a word before a signed offset is not checked (leaf C11e).

## Clusters

None.
