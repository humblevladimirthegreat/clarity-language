---
{
  "epic": "follow-ups.md",
  "after": [
    "grammar-quote-normalize-once",
    "grammar-exceptions-audit"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes the scoped row check that fails on `main` first (Part 1, the item a checker called urgent: `npm run grammar-rows -- --check src/grammar/knowing/core.ts` gives 3 findings the full check does not), then settles the grammar rows' follow-ups: the no-spelling wording, the row shape `reach`, prose verdicts and cites the rows now back, row fields, a percent rejection row, two page wordings, the prefer check's witnesses, the summary splitter, the point-back hook data and the speech-act sentence build. It runs at `xhigh` because Part 8 judges about 65 `noTeaching` reasons one by one and Part 5 adds a rejection row with its parser field, where a wrong call passes every check.

Parts, in order: 1, grammar rows: the scoped row check's family context; 2, grammar rows: the no-spelling wording of reserved and rejection rows; 3, grammar rows: the row shape name `reach`; 4, grammar rows: prose verdicts and notes the rows now back; 5, number rows; 6, grammar rows: hook and number row fields; 7, page wording; 8, row cites and witnesses; 9, prefer witnesses; 10, summary sentence splitter; 11, closed words data; 12, parser sentence build.

## Part 1: grammar rows: the scoped row check's family context

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): `npm run grammar-rows -- --check src/grammar/knowing/core.ts` reports 3 findings on "family stance member channel caseCites" (attitude, mirative, sake), already there at the story's fork (leaf C11e).

**State at the refill:** holds, and only in a scoped run. `npm run grammar-rows -- --check src/grammar/knowing/core.ts` prints `1 files, 13 rows, 3 findings (3 field)`: *family stance member channel [field] caseCites cites a case with attitude* (and *mirative*, *sake*) *, which its traits derive no case with*. The full `npm run grammar-rows -- --check` prints `75 files, 1172 rows, 0 findings`. The cause: `checkGrammarFiles` (`src/grammar/check.ts:96`) builds `families` from the checked files only (line 109) and passes it to `checkTraitCites` (line 167, defined at line 730), whose `groundCases(f, m, families)` (line 736) can derive a case only with a family in view; the attitude, mirative and sake families sit in other files. `scripts/grammar-rows.ts:333` is the one caller outside tests.

**The change.**
1. Add an optional `families?: readonly FamilyRow[]` to `CheckDeps` (`src/grammar/check.ts:93`): every family row of the grammar, for the checks that read other files' families. In `checkGrammarFiles`, use `deps.families ?? files.flatMap(…)` at line 109, so the tests that pass fixture families alone keep their result.
2. In `scripts/grammar-rows.ts:333`, pass `families: GRAMMAR_FILES.flatMap((file) => file.families ?? [])` (the full list the unscoped run reads) beside `tables` and `readPage`.
3. Test in `src/grammar/check.test.ts` (beside the `caseCites` tests near line 403): a member whose `caseCites` names a family that only `deps.families` holds gives no finding, and the same file checked without `deps.families` still gives the finding.

**Files:** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `scripts/grammar-rows.ts`.

## Part 2: grammar rows: the no-spelling wording of reserved and rejection rows

**Items** (`docs/backlog/follow-ups.md`):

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

## Part 3: grammar rows: the row shape name `reach`

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`trait-tables-reach-scale`, phase 1): the row `Shape` value `reach` (`src/grammar/types.ts:93`, about 30 rows, printed on each row block's first line) still names the rows that state `dependsOn`, so after `ConstructionRow.reach` became `dependsOn` the word *reach* still means two things (`trait-tables.md#reach-scale`); renaming the shape (`dependsOn` or `binding`) restamps each block that shows one of those rows.

**State at the refill:** holds. `Shape` (`src/grammar/types.ts:93`) is `"word" | "partner" | "placement" | "reach" | "predicate"`. 18 rows in 11 row files state `shape: "reach"` (`src/grammar/topic.ts`, `pronouns/tags.ts`, `pronouns/resume.ts`, `knowing/channels.ts`, `knowing/holder.ts`, `residue/core.ts`, `hooks/joined.ts`, `joins/universals.ts`, `relations/as-of.ts`, `roles/core.ts`, and more in tests: `src/grammar/expand.test.ts:199`, `render.test.ts:115`, `check.test.ts:484`, `:486`, `:521`); the golden `src/grammar/fixtures/expand-rows.jsonl` holds 18 `"shape":"reach"`. They are the antecedent rows (`resolve.topic.bound`, `resolve.content.bound`, `resolve.content.unbound`, …): 9 state `dependsOn`, 2 `bind`, and `check.ts:606` says *bind goes on a reach or predicate row*. A row block prints the shape (`row resolve.topic.bound | reach | allowed`, `docs/grammar/intermediate/topic.md:141`; `src/grammar/render.ts:355`); 6 grammar pages show such rows. The word *reach* also names the trait scale (`TRAIT_REACHES`, `docs/meta/grammar-tables.md:24`).

**The change.**
1. Rename the shape `binding`, not `dependsOn`: the rows are the antecedent-binding rules (each id is `resolve.<kind>.bound`, `.unbound` or `.each`, and `bind` goes on them), half of them state no `dependsOn`, and a shape named after a field would give `dependsOn` two meanings in its turn.
2. `src/grammar/types.ts:93`: `"binding"` in place of `"reach"`. Every `shape: "reach"` in the row files and tests listed above becomes `shape: "binding"` (a scripted rename over `src/grammar/`, then `grep -rn 'shape: "reach"' src/grammar` prints nothing); `src/grammar/check.ts:606`: `row.shape !== "binding"`, message *bind goes on a binding or predicate row*.
3. Rewrite the golden: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` (the shape field changes, the same rows in the same order), and check its diff holds only that field.
4. Re-render the row blocks: `npm run grammar-rows -- --render --write` (the pages it names stale). No page under `docs/meta/` lists the shape values, so no prose changes.

**Files:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/topic.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/residue/core.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/joins/universals.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/roles/core.ts`, `src/grammar/expand.test.ts`, `src/grammar/render.test.ts`, `src/grammar/check.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`, and the row blocks of the six pages `--render` names. It shares `src/grammar/types.ts` and `src/grammar/render.test.ts` with *grammar rows: the no-spelling wording*, `src/grammar/topic.ts` with *grammar rows: prose verdicts and notes*, and `src/grammar/check.ts`, `src/grammar/check.test.ts` with *grammar rows: the scoped row check*: one story holds all four.

## Part 4: grammar rows: prose verdicts and notes the rows now back

**Items** (`docs/backlog/follow-ups.md`):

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

## Part 5: number rows

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`grammar-follow-ups-2026-12-16`, phase 1): `measures-and-percent.md#percent-and-percentage-points` says *Inside the number word the order is fixed: the integer digits, then `ye` and the fractional digits if there are any, then `yo` or `yu`, then the ending*, and the parser accepts `yo` on a digit group that is not the last: `zogozelx g+2%,300 vehohel.` parses as `g-2yo,300`. The new row `number.percentGroups` (`src/grammar/numbers/measures.ts`) refuses only a second `yo` or `yu` group. Rule 1 of `grammar-tables.md#settling` would reject it with a row beside it; no `NumberBody` field says which group has the percent, so it needs one (as `percentGroups` counts them, `src/parse/number-body.ts`).

**State at the refill:** holds. `node scripts/parse.mjs 'zogozelx g+2%,300 vehohel.'` prints `[z-cat-x | g-2yo,300] | v-sit`. The page sentence is `docs/grammar/intermediate/measures-and-percent.md:222`. The row `number.percentGroups` is `src/grammar/numbers/measures.ts:111` (`body: { percentGroups: { min: 2 } }`, line 115). `NumberBody` is `src/grammar/types.ts:289` (`percentGroups?` at line 317); `BODY_FIELDS` is `src/parse/number-body.ts:11` and the `percentGroups` test at line 172. The body tests are `src/parse/number-body.test.ts:76-80`, the rejection cases `src/parse/invalid-forms.test.ts:348-349` and `src/parse/enforce-rows.test.ts:574`.

**The change.**
1. Add `percentNotLast?: true` to `NumberBody` (`src/grammar/types.ts:289`), documented *some digit group other than the last has `yo` or `yu`*, and to `BODY_FIELDS` (`src/parse/number-body.ts:11`); test it beside `percentGroups` (line 172): `stem.groups.slice(0, -1).some((group) => group.percent)`. A boolean rather than a group index, since the page's rule is only *the percent comes last*.
2. Add the row `number.percentNotLast` after `number.percentGroups` (`src/grammar/numbers/measures.ts:111`) in the same shape (`shape: "word"`, `slotsList: "rejected"`, `slots: [{ family: ["number", "x"], body: { percentNotLast: true } }]`), message *`yo` or `yu` goes on the last digit group (`g+2,300%`)*, cite the quote *then `yo` or `yu`, then the ending* on `measures-and-percent.md#percent-and-percentage-points`, accept `zogozelx g+2,300% vehohel.`, reject `zogozelx g+2%,300 vehohel.`. Regenerate `src/grammar/ids.generated.ts` with `npm run grammar-sets -- --write` (`scripts/grammar-sets.ts`; the rejection id list at line 219).
3. Add the body case to `src/parse/number-body.test.ts` (beside line 76) and the pair to `src/parse/invalid-forms.test.ts` (beside line 348).

**Files:** `src/grammar/types.ts`, `src/parse/number-body.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/ids.generated.ts`, `src/parse/number-body.test.ts`, `src/parse/invalid-forms.test.ts`.

## Part 6: grammar rows: hook and number row fields

**Items** (`docs/backlog/follow-ups.md`):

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

## Part 7: page wording

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-realizer-doc-residue`, phase 2): the table rows `thahum blar`, `thovam blar` and `thohem blar` of `fill-ask-jobs.md` (why, what for, under what condition) are glossed as questions but stand with no `yel`, so each row read alone is the unspecified member (*because of something*), not the blank; the sentences beside the table carry `yel`.
- 2026-12-17 (`prose-in-step-witness-examples`, phase 2): the new example `zodozel zogozel zal gamahum vowurol.` on beginner `joins.md#right-close` puts a shared adjective after the join, which only `list-structure.md` explains; check that the section's prose covers it or move the example.

**State at the refill:**
- Item 70: holds. The table is `docs/grammar/beginner/fill-ask-jobs.md:173-177`, under `<!-- cheat-sheet: talking -->` (line 172). `node scripts/parse.mjs 'thahum blar'` prints `[th-because | bl-something]`; `'yel thahum blar'` prints `y-question | [th-because | bl-wh]` (the same for `thovam`, `thohem`).
- Item 74: holds. The example is `docs/grammar/beginner/joins.md:327` (English *A challenging dog and a challenging cat walk*); the prose before it (line 325) says only that two items of one role need a join. It is the teaching witness of the row `sentence.npJoinClose.sharedAfterJoin` (`src/grammar/joins/lists.ts:428`, witness at line 437), which homes at `joins.md#right-close` and cites only *The join applies to every item right before it* (line 435), a sentence about the join, not the adjective.

**The change.**
1. Write each Ageben cell of the table at `docs/grammar/beginner/fill-ask-jobs.md:175-177` with its `yel`: `` **`yel thahum blar`** ``, `` **`yel thovam blar`** ``, `` **`yel thohem blar`** ``. Adding `yel` rather than rewording the English, since the English column is the question and the sentences beside it (lines 156, 164, 179) carry `yel`.
2. Keep the example at `joins.md:327` where it is, since its row homes there and teaches it there, and add one sentence after its English line saying that a `/ɡ/` word right after the join describes every item before the join, as the English shows; no link forward to `list-structure.md` (an intermediate page). Then add that sentence as a second cite of `sentence.npJoinClose.sharedAfterJoin` (`src/grammar/joins/lists.ts:435`).
3. Leave the `talking` cheat-sheet block and the section stamps to the phase owner's regeneration.

**Files:** `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/joins.md`, `src/grammar/joins/lists.ts` (the one cite; the row-cites group below edits other rows of this file, so the synthesizer puts the two groups in one story).

## Part 8: row cites and witnesses

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`prose-in-step-witness-examples`, phase 2): about 80 `noTeaching` reasons give, per quoted cite, that the cited section comes before the forms a sentence of the row needs; such a cite quotes a general rule early (`clause.md`, `spans.md#writing`, `sakes.md#sake-inventory`, `as-of.md#as-of` for the `.th` overlays, `hooks.md#discourse-hooks` for `hook.em`, `hook.um`, `hook.ur`). Review whether each quote belongs on the section that teaches the row; in particular `sentence.gCoordPart.gJoinClose` cites only `joins.md#right-close` and likely belongs at `joins.md#negation-u` (`gamahum gul`), `sentence.npPackage.Citation` cites `proper-names.md#name-instance--ln` though no sentence there uses a bare name, and `sentence.bodyClause.topicMarker` at `topic.md#topic` and `tone.scope.island` at `tone-marks.md#showing-your-tone` quote the general rule rather than the row's form.
- 2026-12-18 (`prose-in-step-judge-intermediate-3`, phase 1, leaf C7): the prose `pending` entry on *You are never a holder yourself* (`want-and-decide.md#whose-intention`, in `prose` of `src/grammar/intention/core.ts`) could become a cite on `holderSeamSpeaker` in `src/grammar/knowing/holder.ts`, which already rejects the speaker as a holder; that row then needs a teaching witness (or a `noTeaching` reason) for `#whose-intention`.
- 2026-12-18 (`prose-in-step-judge-advanced`, phase 1, leaf C1): three prose `pending` entries on `stance-bars.md` in `src/grammar/comparatives/core.ts` say the sakes rows cite no sentence of that page; the summary cites this story added (`barKind`, `barCount`, `sentence.zCoordPart.bar` in `src/grammar/sakes/bars.ts`) now do, so those prose sentences may be backed by cites on the same rows.
- 2026-12-18 (`prose-in-step-judge-advanced`, phase 1, leaf C11c): `dependents.md#dependent-clauses` now says a `/ɡ/` word right after `darl` still describes it, but no row witness shows it with `darl`; `zazozon vayebel darl gamahum zalazun vowurol.` parses with `gamahum` on `darl` and could be a witness of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts`).

**State at the refill:**
- Item 73: holds. `src/grammar/` holds 113 `noTeaching` reasons, 65 of which say the cited section comes before the row's forms or that the row is taught later. The four named rows: `sentence.gCoordPart.gJoinClose` (`src/grammar/joins/lists.ts:580`, cites `joins.md#right-close` and `joins.md#unspecified-member-r-phrase`, its `noTeaching` for `#right-close` at line 591 says the joined `/ɡ/` list is taught at `joins.md#negation-u`); `sentence.npPackage.Citation` (`src/grammar/endings.ts:313`); `sentence.bodyClause.topicMarker` (`src/grammar/spans/words.ts:91`); `tone.scope.island` (`src/grammar/spans/islands.ts:164`).
- Item 126: holds. The `pending` entry is `src/grammar/intention/core.ts:316`; `holderSeamSpeaker` is `src/grammar/knowing/holder.ts:172`, its cites (line 179) all on `holder.md#what-the-holder-covers`.
- Item 129: holds. The three entries are `src/grammar/comparatives/core.ts:155-159` (*It covers only that pair*, `barCount`) and `:165-174` (*Only these stances set a value*, *A want sets the level wanted*, `reserved.barKind`). In `src/grammar/sakes/bars.ts`, `reserved.barKind` (line 236) now cites `stance-bars.md#limits-and-hopes`; `barCount` is line 267, `barKind` line 148, `sentence.zCoordPart.bar` line 16 (cites at lines 51-55 on `stance-bars.md`).
- Item 133: holds. `node scripts/parse.mjs 'zazozon vayebel darl gamahum zalazun vowurol.'` gives `[d-that-clause | g-challenge]`. `word.reading.standIn` is `src/grammar/dependents/stand-ins.ts:29`, its accept list at line 48; its cite at line 40 quotes the `darl` sentence of `dependents.md:151`.

**The change.**
1. Item 133: add `{ text: "zazozon vayebel darl gamahum zalazun vowurol.", teach: true }` to the accept list of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts:48`), and the sentence as an example on `docs/grammar/beginner/dependents.md#dependent-clauses` only if the section does not already show one (the teach mark needs the page to show it; else a plain witness).
2. Item 129: move each of the three `pending` entries at `src/grammar/comparatives/core.ts:155-159` and `:165-174` to a cite with the same anchor and quote, on `barCount` (`src/grammar/sakes/bars.ts:267`) for *It covers only that pair* and on `reserved.barKind` (line 236) for the two `#limits-and-hopes` sentences; then run `npm run -s grammar-rows -- --prose docs/grammar/advanced/stance-bars.md` and give each new cite the teaching witness or `noTeaching` reason the check asks for.
3. Item 126: move the `pending` entry at `src/grammar/intention/core.ts:316` to a cite on `holderSeamSpeaker` (`src/grammar/knowing/holder.ts:172`). The row is a rejection, so give it a `noTeaching` reason for `want-and-decide.md#whose-intention` unless that section shows a sentence the row's accept list can take.
4. Item 73: list the 65 reasons (`grep -rn -E '^\s+"[a-z-]+\.md#[^"]+": "[^"]*(taught|comes before|before the|later)' src/grammar --include='*.ts'`). For each, move the quote to the section that teaches the row's form when one says the same rule (a cite there, the `noTeaching` entry gone), and keep it with its reason when the early section is where the rule is stated. Do the four named rows first: `sentence.gCoordPart.gJoinClose` to `joins.md#negation-u` (`gamahum gul`), `sentence.npPackage.Citation` to the section that shows a bare name, and `topicMarker` and `tone.scope.island` to the sentence that shows the row's own form. Record in the handoff each reason kept, with one line on why.
5. Run `npm run -s grammar-rows -- --prose` on each page whose cites changed; leave the stamps and generated blocks to the phase owner's regeneration.

**Files:** `src/grammar/dependents/stand-ins.ts`, `src/grammar/comparatives/core.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/intention/core.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/joins/lists.ts`, `src/grammar/endings.ts`, `src/grammar/spans/words.ts`, `src/grammar/spans/islands.ts`, the other `src/grammar/` row files whose reasons step 4 moves (the phase's first unit lists them), and `docs/grammar/beginner/dependents.md` (step 1, if needed).

**Left to another story:** the `noTeaching` reasons of `src/grammar/questions/core.ts` (one on `ask.fillAsk`, line 72) stay as they are here: `realizer-follow-ups-2026-12-17` (Part 5) edits `ask.fillAsk` in that file, and two stories of one refill never edit the same file. Name them in the handoff as left.

## Part 9: prefer witnesses

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`prose-in-step-judge-beginner`, phase 2): `sentence.leftEdge.Force` backs the default-order sentences of `speech-moves.md` through `prefer.realize: actOrder`, but the prefer check proves only one preferred witness per row.

**State at the refill:** holds. `npm run -s round-trip -- --prefer speech/turns.ts` prints `sentence.leftEdge.Force [preferSlot, realize] ok (2 case(s), preferred `yol vowurol.`)`: only the command order is proved. `preferWitnesses` (`src/round-trip/prefer-witnesses.ts:67`) takes one preferred form per row, the first candidate that trips to itself (`candidates.find`, line 79), and builds cases only from it (lines 91-95). The row is `src/grammar/speech/turns.ts:304`, its `prefer` at line 348.

**The change.**
1. In `preferWitnesses` (`src/round-trip/prefer-witnesses.ts:67`), take every candidate that trips to itself as a preferred form (`candidates.filter`, line 79), not the first; build the `self` cases for each, and give each other accept witness a `toPreferred` case to the preferred form it reads the same as (`sameReadings`, line 91), so each meaning a row's `prefer` decides has its own proof. One preferred form per meaning rather than per row, since a `realize` function such as `actOrder` picks the order by the act, so one row has one preferred form per act.
2. Change `PreferRow.preferred` (line 25) to a list, and `preferLines` (line 102) to print each; update the header comment (lines 1-11).
3. Test it in `src/round-trip/prefer-witnesses.test.ts` with a `written` stub (the third parameter, line 67) where two witnesses of one row each trip to themselves and read differently: both are preferred, each with its own `self` case.
4. Run `npm run -s round-trip -- --prefer` on every file and fix each row the wider check now fails, or stop and report it if a row's fix needs a realizer change.

**Files:** `src/round-trip/prefer-witnesses.ts`, `src/round-trip/prefer-witnesses.test.ts`, `scripts/round-trip.ts` (only if it reads `preferred` as one string).

**Left to another story:** a row of `src/grammar/questions/core.ts` that the wider check fails is named in the handoff, not fixed here, since `realizer-follow-ups-2026-12-17` (Part 5) edits that file.

## Part 10: summary sentence splitter

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`prose-in-step-judge-advanced`, phase 1, leaf C3): the agent summary splitter of `grammar-rows --summaries` breaks a sentence at a `!` inside italics, so a fragment such as "(micro-residue)." stands as a sentence of its own and needs a verdict of its own; split only at a sentence end outside italics as well as outside code spans.

**State at the refill:** holds. `splitSentences` (`src/lint/grammar-absolutes.ts:211`) cuts after `.`, `?` or `!` and closing marks before a space and a capital, emphasis mark, backtick, paren or quote (line 215), masking only inline code (`maskCode`, line 204). The agent summary of `docs/grammar/advanced/special-values.md` (line 445) holds `` `yrumowul` *A trace remains!* (micro-residue). ``, which splits after `remains!*`. `summarySentences` (`src/lint/summary-verdicts.ts:13`) and the prose check (`sentences`, line 227) both use it.

**The change.**
1. In `src/lint/grammar-absolutes.ts`, mask italic spans as `maskCode` (line 204) masks code: a `*…*` or `_…_` run on one line has its inner `.`, `?` and `!` replaced by `x` before the cut at line 215, offsets kept, so a sentence never ends inside italics, as the item asks. A sentence whose last mark sits inside italics then joins the next one; say so in `splitSentences`'s doc comment (line 206).
2. Test in `src/lint/grammar-absolutes.test.ts`: `` `yrumowul` *A trace remains!* (micro-residue). Rank: x. `` gives two sentences, the first ending `(micro-residue).`
3. Remove the `summaries.noise` entry keyed by the fragment, `quote: "(micro-residue)."` (`src/grammar/numbers/special-values.ts:276`), whose `why` names the split; the joined sentence takes the verdict the sentence before it had, or a new one if `grammar-rows --summaries` asks.
4. Run `npm run grammar-rows -- --rulings --check --render --prose` and `npm run grammar-rows -- --summaries`, and settle each other sentence whose text the new split changed.

**Files:** `src/lint/grammar-absolutes.ts`, `src/lint/grammar-absolutes.test.ts`, `src/grammar/numbers/special-values.ts`.

## Part 11: closed words data

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`gap-classes-small-merges`, phase 1): `data/closed-words.csv` now has the kind `point-back-hook` for `aer`, `aor`, `uer`, but the plain point-backs `ar`, `er`, `ur`, `or` (`in-clause-hooks.md#hook-resume`: *in there*, *there*, *from there*, *for that*) have only their `discourse-hook` rows, so the kind is partial and the point-back table there still names `parser.POINT_BACK_HOOKS`. Add their point-back rows (the CSV's duplicate key is form plus English, so a second `er` row is allowed; check first that a flashcard note's `key`, which is the form, may repeat), then mark the table `closed.pointBackHook complete`.

**State at the refill:** holds. `data/closed-words.csv` has `point-back-hook` rows only for `aer`, `aor`, `uer` (lines 66-68); `ar`, `er`, `ur`, `or` are `discourse-hook` rows (lines 58-61). Both point-back tables of `docs/grammar/intermediate/in-clause-hooks.md` are `<!-- table-source: parser.POINT_BACK_HOOKS -->` (lines 273 and 344). The duplicate check keys on form plus English (`src/closed-words.ts:65`). A flashcard note's `key` is `row.form` (`src/flashcards.ts:257`) while its `guid` is form plus English (line 258). Hook word codes read both kinds (`HOOK_CODE_SETS`, `src/parse/word-codes.ts:138`; `hookWordCode`, used at `src/parse/classify.ts:762`). The model of a complete marker is `docs/grammar/intermediate/more-turn-words.md:220`.

**The change.**
1. Find every reader of a flashcard note's `key` (`grep -rn '\.key' src/flashcards*.ts scripts/*flashcard*`); if one assumes it unique, key closed notes on form plus English there, as the `guid` already is (`src/flashcards.ts:258`).
2. Check that `hookWordCode` and the `forms` map of `src/parse/word-codes.ts:94` give `ar`, `er`, `ur`, `or` the same code with a second row of another kind (one form, two kinds); if a form in both `closed.discourseHook` and `closed.pointBackHook` changes a code or a gloss, stop: which kind a lone `er` reads as is a ruling, and the item becomes an idea.
3. Add four `point-back-hook` rows after line 68 of `data/closed-words.csv`, with the English and the *points back to* wording of the table at `in-clause-hooks.md:276-279` (`ar`, *in there*, the inside of the place already named; `er`, *there*; `ur`, *from there*; `or`, *for that*), anchor `in-clause-hooks.md#hook-resume`, and a job id each in the style of `onIt` (`inThere`, `there`, `fromThere`, `forThat`).
4. Mark the table at line 273 `<!-- table-source: closed.pointBackHook complete -->`, and the table at line 344 the same, and regenerate what the build names stale (`src/grammar/sets.generated.ts`, `src/grammar/data-forms.generated.ts`, the `joins-hooks` cheat sheet).

**Files:** `data/closed-words.csv`, `docs/grammar/intermediate/in-clause-hooks.md`, `src/grammar/sets.generated.ts`, `src/grammar/data-forms.generated.ts`, `src/flashcards.ts` (step 1 only, if a reader needs it).

## Part 12: parser sentence build

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`speech-act-verb-rows`, phase 3): a speech-act verb inside the sentence after an earlier stand-in is rejected (`zazozon vayebel darl zalazun varn zahelan vehohel.`: `joinlessRun zazozon … zalazun`, also on `main` before the story): `splitUnits` (`src/parse/sentence-build.ts`, about line 309) looks for a speech-act verb over the whole unit list before it looks for a noun stand-in, so it splits at `varn` and leaves `darl` with no sentence; split at whichever stand-in comes first (run the verb loop only up to the first unit `standInIn` or `namedStandInIn` finds), with a case in `src/parse/parse.test.ts` beside *the sentence after a speech-act verb starts right after the verb*.
- 2026-12-17 (`rulings-pages-and-data`, phase 2): `startsContent` in `src/parse/sentence-build.ts` (near line 100) lets a speech-act verb take a verb phrase as its content when `allowsImpliedSubject` holds, but a verb right after such a verb is a joinless run (`zazozon vurn vehohel.` fails with `joinlessRun`, now a reject witness), so that half of the test looks unreachable for a `/v/` host; prove it and drop it from `splitUnits`, keeping it for the noun letters (`dorn vehohel`). Also `stand-in-roles.md#speech-act-verbs` says the content *has its own subject when the chosen content type requires one* without saying which types do (`daern vehohel` parses, `daorn vehohel` does not): a sentence naming them would help.
- 2026-12-18 (`rulings-realizer-variants-claims-frames`, phase 1): `buildNpCoord` in `src/parse/sentence-build.ts` runs the row `hookResumeNoun` (`enforceUnitListHook`, `src/parse/enforce-rows.ts`) on a hook pair inside a join-list member while it builds the tree, not in the enforce layer; the `npPackage` case of `structureVisitor` in `src/parse/enforce-structure.ts` is where the other structure rows run, so a tree built another way would skip the check. Move the call there.

**State at the refill:**
- Item 23: holds. `node scripts/parse.mjs 'zazozon vayebel darl zalazun varn zahelan vehohel.'` is refused (`darl … varn: two nouns of one role, or two verbs, in one clause close with a join word`). `splitUnits` (`src/parse/sentence-build.ts:323`) runs its speech-act verb loop (lines 324-332, `verbalDependentIn` at line 89) over every unit before it looks for a stand-in (line 334, `standInIn` at line 60, `namedStandInIn` at line 114), so it splits at `varn` and `darl` is left with no sentence. The pages state both halves: the sentence after `darl` is its content, and the sentence after a speech-act verb starts right after the verb (`stand-in-roles.md#speech-act-verbs`, line 153: *as after `darl`*), so the nested reading is the stated one.
- Item 27, first half: void. `zazozon vurn vehohel.` parses (`z-Azozon | v-prohibit | v-sit`): the user decision of 2026-12-17 accepted it and withdrew the `joinlessRun` witness (commit `7a76ad72d`), so the verb-phrase half of `startsContent` (line 106) is reachable for a `/v/` host and stays.
- Item 27, second half: holds. `docs/grammar/advanced/stand-in-roles.md:151` says the content *has its own subject when the chosen content type requires one* and names no type. The rule is `IMPLIED_SUBJECT_SERIES` (`src/parse/classify.ts:206`, the series `o`, `u`, `ae`, `ue`, `ua`), read by `allowsImpliedSubject` (line 209). Probes: `zazozon vaern vehohel.` and `zazozon vaorn vehohel.` both parse on `/v/` (the build marks the verb a stand-in); on a noun, `zazozon daorn vehohel.` parses as a plain object (`d-confirmation`), and `zazozon daern vehohel.` is refused as a short reply, since `daern` takes `vehohel` as its content and leaves the main clause no verb.
- Item 136: holds. `buildNpCoord` (`src/parse/sentence-build.ts:573`) calls `enforceUnitListHook` at line 587 on a list item's hook pair, then pushes the pair onto the last package's `adjs` (line 588). The `npPackage` case of `structureVisitor` (`src/parse/enforce-structure.ts:584`, the case at line 664) checks `asOfPerHost` and the hinge stack only. A package's `adjs` hold only `/ɡ/` packages besides that pair (`buildNpPackage`, line 403, builds them from `G` tokens through `buildGPackage`, line 389), so an adj whose word is on `/h/` with a `hosted` is that pair.

**The change.**
1. Item 23. In `splitUnits` (`src/parse/sentence-build.ts:323`), find the first stand-in index (the `findIndex` of line 334) before the verb loop, and run the verb loop (line 324) only over `i` below that index (all units when there is none). Add a case to `src/parse/parse.test.ts` beside *the sentence after a speech-act verb starts right after the verb* (line 284): `zazozon vayebel darl zalazun varn zahelan vehohel.` parses, `darl`'s sentence holds `zalazun varn …`, and `varn`'s holds `zahelan vehohel`.
2. Item 27. Add one sentence to `docs/grammar/advanced/stand-in-roles.md` after line 151 naming the content types that need no subject of their own, by the content names of the series in `IMPLIED_SUBJECT_SERIES` (`src/parse/classify.ts:206`), each by the content name the page gives its vowel, and say that every other type needs one. Leave `startsContent` as it is.
3. Item 136. Delete the `enforceUnitListHook` call and its comment at `src/parse/sentence-build.ts:586-587` (and its import, line 14, if nothing else uses it). In the `npPackage` case (`src/parse/enforce-structure.ts:664`), for each `adj` of `node.pkg.adjs` whose `word.pos === "h"` and that has a `hosted`, call `enforceUnitListHook({ word: adj.word, job: itemHookJob(adj.word), next: { letter: adj.hosted.bound.pos, bl: Boolean(adj.hosted.bound.bl) } }, tables)` (`itemHookJob` is `src/parse/hook-jobs.ts:154`), with the comment moved there.

**Files:** `src/parse/sentence-build.ts`, `src/parse/enforce-structure.ts`, `src/parse/parse.test.ts`, `docs/grammar/advanced/stand-in-roles.md`.

## Definition of Done

- Part 1: `npm run grammar-rows -- --check src/grammar/knowing/core.ts` prints 0 findings
- Part 1: `npm run grammar-rows -- --check` prints 0 findings
- Part 1: `npm test -- src/grammar/check.test.ts`
- Part 2: `npm test -- src/grammar/render-reserved.test.ts src/grammar/render.test.ts`
- Part 2: `grep -rc 'the rule rejects a shape' src/grammar docs/meta/unassigned-reserved.md docs/grammar` prints 0 for every file
- Part 2: `npm run grammar-rows -- --render` reports no stale block
- Part 3: `grep -rn '"reach"' src/grammar/types.ts src/grammar/check.ts` and `grep -rc 'shape: "reach"' src/grammar` print no shape use
- Part 3: `npm run grammar-rows -- --check`
- Part 3: `npm test -- src/grammar/expand-rows.test.ts src/grammar/expand.test.ts src/grammar/render.test.ts src/grammar/check.test.ts`
- Part 3: `npm run grammar-rows -- --render` reports no stale block
- Part 4: `npm run grammar-rows -- --check src/grammar/topic.ts src/grammar/dependents/linkers.ts src/grammar/spans/words.ts src/grammar/clause/core.ts src/grammar/clause/modifiers.ts src/grammar/restrictors/core.ts src/grammar/feelings/more.ts`
- Part 4: `npm run grammar-rows -- --prose topic.md clause.md restrictors.md` (no sentence without a verdict, no stale pending quote)
- Part 4: `npm run grammar-rows -- --teaching topic.md clause.md restrictors.md`
- Part 4: `npm run grammar-rows -- --render` reports no stale block
- Part 5: `node scripts/parse.mjs --rejections 'zogozelx g+2%,300 vehohel.'` prints `ERROR [percentNotLast]`
- Part 5: `npm test -- src/parse/number-body.test.ts src/parse/invalid-forms.test.ts src/parse/enforce-rows.test.ts`
- Part 6: `npm run grammar-rows -- --check src/grammar/hooks/core.ts src/grammar/numeric-prefixes.ts src/grammar/numbers/core.ts src/grammar/numbers/markers.ts`
- Part 6: `npm run grammar-rows -- --render` reports no stale block or stamp
- Part 6: `npm run engine-diff -- --diff` shows no reading change (items 84 and 85 change match fields only)
- Part 7: `node scripts/parse.mjs 'yel thahum blar' 'yel thovam blar' 'yel thohem blar'` glosses each with `bl-wh`
- Part 7: `npm run -s grammar-rows -- --prose docs/grammar/beginner/joins.md docs/grammar/beginner/fill-ask-jobs.md` says `0 with no verdict`
- Part 7: `npm run -s lint:ageben -- docs/grammar/beginner/joins.md docs/grammar/beginner/fill-ask-jobs.md`
- Part 8: `npm run -s grammar-rows -- --prose docs/grammar/advanced/stance-bars.md docs/grammar/intermediate/want-and-decide.md docs/grammar/beginner/dependents.md docs/grammar/beginner/joins.md` says `0 with no verdict` for each
- Part 8: `grep -c 'pending' src/grammar/comparatives/core.ts` is 3 fewer, and `src/grammar/intention/core.ts:315` is `pending: []`
- Part 8: `npm test -- src/grammar/check.test.ts`
- Part 9: `npm run -s round-trip -- --prefer speech/turns.ts | grep leftEdge.Force` names more than one preferred form
- Part 9: `npm test -- src/round-trip/prefer-witnesses.test.ts`
- Part 10: `npm test -- src/lint/grammar-absolutes.test.ts`
- Part 10: `npm run grammar-rows -- --rulings --check --render --prose`
- Part 11: `grep -c ',point-back-hook,' data/closed-words.csv` prints 7
- Part 11: `npm test -- src/closed-words.test.ts src/flashcards.test.ts src/forms/drill.test.ts`
- Part 11: `npm run engine-diff -- --diff` shows no change to a gloss or a reading
- Part 12: `node scripts/parse.mjs 'zazozon vayebel darl zalazun varn zahelan vehohel.'` prints a gloss, no `ERROR`
- Part 12: `npm test -- src/parse/parse.test.ts src/parse/discourse-hook-rulings.test.ts src/parse/invalid-forms.test.ts src/parse/enforce-rows.test.ts`
- Part 12: `npm run engine-diff -- --diff` shows only the item 23 sentence's change
- `npm run verify -- --changed`
