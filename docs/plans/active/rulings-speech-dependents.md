# rulings-speech-dependents: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: the preflight and C1a (item 4); C1, C2 and the Close left.

Story `rulings-speech-dependents.md`; epic `grammar-rulings.md#speech-dependents`, items 1 to 7, 9, 17 and 18, worked as `grammar-rulings.md#how` says. The `engine-diff` start record and the verify baseline were saved at `3acbd92f3` (`verify --baseline --reuse --snapshot --harness`). `REV` for `find.mjs --from` is this handoff's first commit (*rulings-speech-dependents: preflight handoff…*), the commit before the first parser change. No item makes the parser reject a form it accepts today (items 2 and 17 only change the id a rejection is raised under), so no doc example is measured to break; `find.mjs --from REV` at the close confirms it.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds (Facts: repro) |
| D2 | item 1 (rule 6): a reaction's turn word and `/ɡ/` package read as a reaction, not `edge:vocative` | C1 | open |
| D3 | item 2 (Page, rule 4): `turnWordModifier` cited on *A call takes none*; the cheer and span rule raises an id of its own, with its witness | C1 | open (the cite holds already) |
| D4 | item 3 (rule 5): `yol yel vabuvul dubogal zawan.` / `yol yel ? vabuvul dubogal zawan.` a `same` pair that reads alike | C1 | open |
| D5 | item 4 (rule 5): `?!zalazun dodozel vayebel.` / `!?zalazun dodozel vayebel.` a `same` pair that reads alike | C1a | holds (phase 1) |
| D6 | item 5 (rule 4): `darl` on a noun a reject witness of `joinlessRun`; `dependents.md#dependent-clauses` a further cite | C2 | open |
| D7 | item 6 (rule 6): `zazozon vowurol thezem blalazun.` not left `noRow` | C2 | open |
| D8 | item 7 (rule 4): D-64's letterless `ovam` a reject witness of the row that raises it; its hand entry generated | C2 | open |
| D9 | item 9 (rule 3): the firm `-l` linkers' reservation a row with `noSpelling`; its hand entry generated | C2 | open |
| D10 | item 17 (rule 4): the D-43, `welazem yel` and D-59 spellings reject witnesses of the rows that raise them, D-59's with an id; their hand entries generated | C1 | open (`welazem yel` holds already) |
| D11 | item 18 (rule 8): `xodozexohahal` at the opener's slot has one reading; the page or comment that said otherwise reworded | C2 | open |
| D12 | `grammar-rows --check` passes for `src/grammar/speech/` and `src/grammar/dependents/`; `unassigned-rows --write` leaves no diff | each cluster, Close | open |
| D13 | stamps confirmed for each section whose rows changed | each cluster | open |
| D14 | `find.mjs --from REV` lists no broken doc example | Close | open |
| D15 | `engine-diff --diff` against the start record shows only the items' changes | Close | open |
| D16 | the phase report names each item's rule, or that it was already settled | Close | open |
| D17 | `verify --changed` passes | each cluster | open |
| D18 | `npm run build` clean | Close | open |

## Done items that hold

- D1: the repro below, run at preflight (phase 1).
- D5: `tone.mark.stack` carries the `same` pair, and `npm run grammar-rows -- --check src/grammar/speech/tone.ts` passes (16 rows, 0 findings); `src/interpret/read.test.ts` (*a stack is one mark with both names, in one order however it is written*) holds both readings to `{ mark: "?!", names: "unsure strong" }`. Phase 1's `engine-diff --diff` showed 0 differences (no doc example writes a stack in another order) and its full verify passed.

## Closed files

- `src/grammar/speech/tone.ts`
- `src/parse/enforce-word.ts`
- `docs/grammar/intermediate/tone-marks.md` (blocks regenerated, stamp of `#showing-your-tone` confirmed)

## Clusters left

1. **C1 speech** (D2, D3, D4, D10), one owner's context, a commit per item (item 4, D5, was split off as C1a and is done; C1 is about 30k by `outline --cluster` before its tests):
   - rows: `src/grammar/speech/turns.ts` (`sentence.leftEdge.turnWord` 76-91, `sentence.turnWord.gPackage` 124-147, `turnMidSentence` 58), `src/grammar/speech/more-turns.ts` (`sentence.leftEdge.ForceStack` 35-66, `sentence.turnWord.W` 133-150, `turnWordModifier` and `reserved.turnWordModifier.numberOrSpan` 151-185, `reserved.wOnActOrPolar` 187, `reserved.betweenStackedActs` 202), `src/grammar/fill-ask.ts` (`shortReplyNoSentence` 112-140), `src/grammar/spans/core.ts` (242-258: a witness under `turnWordModifier`), `src/grammar/ids.generated.ts` (by `npm run grammar-sets`);
   - parser: `src/parse/enforce-structure.ts` (`enforceTurnWordMods` 660-685), `src/parse/enforce-act.ts` (the act words of the left edge; the third act word's id), `src/parse/enforce.ts` (`diagnoseParseError`, if the third act word is raised there), `src/parse/construction-trace.ts` (the turn word's trace ids), `src/parse/scope.ts` (`edgeFrames` 570-620, the rest tones 740-770);
   - reader: `src/interpret/classes.ts` (the `leftEdge.turnWord` pattern), `src/interpret/read.ts` (810-840), `src/interpret/equal.ts` if a pair is settled in the comparison;
   - pages: `docs/grammar/beginner/speech-moves.md` (`#interjections-reactions` 171-217, `#vocative`), `docs/grammar/intermediate/more-turn-words.md` (`#stacked-acts` 122-321, `#describe-turn-word` 351-424), `docs/meta/unassigned-reserved.md` (§ Turn words, 440-468: the two hand entries D-59 and D-43), `docs/meta/design-decisions.md` only if a message's reason changes;
   - their tests (`src/parse/enforce-failure.test.ts`, `src/parse/invalid-forms.test.ts`, `src/interpret/read.test.ts`, `src/parse/scope.test.ts`, `src/parse/construction-registry.test.ts`).
2. **C2 dependents** (D6, D7, D8, D9, D11):
   - rows: `src/grammar/dependents/hinges.ts` (`overlay.ezem.th` 48-70, `retiredPurposeHinge` 307-325), `src/grammar/dependents/linkers.ts`, `src/grammar/joins/lists.ts` (`joinlessRun` 621-656), `src/grammar/questions/core.ts` (`citationInClause` 181), `src/grammar/speech/turns.ts` only if `token.linker`'s summary is the statement item 18 rewords (then it moves into C1's pass);
   - solver: `src/interpret/translate-although.ts`, `src/interpret/translate-conditions.ts` (`nounCondition` 349-355);
   - parser comments: `src/parse/linkers.ts` (23, 61), `src/parse/tokens.ts` (463);
   - pages: `docs/grammar/beginner/dependents.md` (`#dependent-clauses` 59-176, the sentence at 175; `#hinges` 177-371; `#so-that` 433-486), `docs/grammar/intermediate/sentence-linkers.md` (`#sentence-linkers` 172-354, the firm `-l` paragraph at 266), `docs/meta/unassigned-reserved.md` (§ Stand-ins and dependents 424, § Sentence linkers 436), `docs/meta/solver.md` (row 59, generated from the row);
   - their tests (`src/interpret/solve*.test.ts` for row 59, the golden programs).
3. **Close** (D12, D13, D14, D15, D16, D17, D18; D12, D13 and D17 also checked in each cluster): `npm run grammar-rows -- --check` for both folders, `npm run unassigned-rows -- --write`, `grammar-rows --render --write` and `--confirm`, `node scripts/find.mjs --from REV`, `npm run engine-diff -- --diff`, the full verify, `npm run build`.

C1 and C2 share `docs/meta/unassigned-reserved.md` by section: its generated blocks are tool-written, and each cluster removes only the hand entries of its own section.

## Open files

- `src/interpret/read.test.ts`: C1a's test is in (the stack test near line 768); C1 adds its own for items 1 and 3 where the reader changes.
- `scripts/lib/test-doc-reads.json`: tool-written; run `npm run test-doc-reads -- --write FILE…` for each test C1 or C2 edits.

## Facts

**Repro (preflight, 2026-12-16).** `parse.mjs --check-lexicon` (and `--constructions` for item 1), `reading.mjs`, `reading.mjs probe` and `rejection-of`, one call each:

- Item 1: `yemel gelazem.` → constructions `sentence.leftEdge.turnWord`, `sentence.turnWord.Interjection`, `sentence.turnWord.gPackage`, `sentence.gPackage.G`, `token.yInterjection`; the reader's frame is already `frame attitude edge:interjection "yemel" {adjective slot:adj gelazem}`, and the probe leaves it `noRow edge:interjection`. The rows `sentence.leftEdge.turnWord`, `sentence.turnWord.gPackage` and `sentence.turnWord.W` state `classKey: "edge:vocative"` for a reaction too (the comment at `turns.ts:74` says so). Not settled: the ids' key, not the frame.
- Item 2: `welazem yalazun.` and `yrawagel gelazem.` → both `ERROR … /w/ goes before a reaction, not a call; a number cheer or a span under /y/ takes no gl-, /ɡ/, or /w/ — more-turn-words.md#describe-turn-word`; `rejection-of` → `reject turnWordModifier` twice. The row `turnWordModifier` already cites *A call takes none: the person you call is not more or less called.*, so the Page half holds; its status is `open`. Not settled: the cheer and span half (`reserved.turnWordModifier.numberOrSpan`, `rejection: "turnWordModifier"`) has no id of its own.
- Item 3: `yol yel vabuvul dubogal zawan.` reads two `edge:force` frames; `yol yel ? vabuvul dubogal zawan.` adds `(attitude edge:tone "" mark ? rest)` on the binder and each claim term. Not settled. The section is now `more-turn-words.md#stacked-acts` (`#stacked-questions` redirects to it).
- Item 4: `?!zalazun …` → `attitude edge:tone "" mark ?! word`; `!?zalazun …` → `mark !? word`. Settled in phase 1 (C1a, rule 5): both now read `mark ?!`.
- Item 5: `zazozon vayebel dodozel darl zodozel veruvol.` → `ERROR dodozel darl: two nouns of one role … joins.md#right-close`; `reject joinlessRun`. The sentence to cite: `dependents.md:175`, *`darl` never goes on the noun*. Not settled: no witness, no cite.
- Item 6: `zazozon vowurol thezem blalazun.` → `left t:0.0 noRow overlay:clause_hinge:th`; `zazozon vowurol thezem blozulul.` → no clash, program `holds(owuro(z(azozo)))`, `holds(ozulu)`, `holds(although(ozulu,owuro(z(azozo))))`. Not settled: `nounCondition` returns nothing for a named thing (`t.named`).
- Item 7: `zazozon ovam vowurol.` → `ERROR … a word with no role letter fills no slot … questions.md#fill-ask`; `reject citationInClause`. Not settled: no witness; the hand entry is `unassigned-reserved.md:424`.
- Item 9: `zalazun veruvol. xugorol zazozon vowurol.` (and `xevewol`, `xavedal`) parse, `x-clock`, `x-film`, `x-fries`; the reader gives `link linker unit:linker "xugorol" -> t:0.0`. Not settled: the hand entry at `unassigned-reserved.md:436` says the parser rejects them, and `linkers.ts:107` holds the sentence *No other root makes a linker.* as `pending`.
- Item 17: `yohumal bazozon.` and `yalazun bazozon.` → `reject shortReplyNoSentence`; `welazem yel.` → `reject turnMidSentence`; `yul yul yul vowurol.` → `ERROR found \`yul\` after \`yul\` in document; expected EOF` (`reject SentenceParseError`, no id). **Already settled:** the `welazem yel` spelling is the reject witness of `reserved.wOnActOrPolar` (`rejection: "turnMidSentence"`, `more-turns.ts:187`), and its entry in § Turn words is generated (*Spellings: `welazem yel zazozon vowurol.`, `welazem yaol.`; parser: `turnMidSentence`*). Not settled: D-43 and D-59, hand entries at `unassigned-reserved.md:466` and `468`.
- Item 18: `xodozexohahal zalazun veruvol.` → `link linker unit:linker "xodozexohahal"`, the same link `xodozel zalazun veruvol.` gets. `unit:linker`'s class note (`turns.ts:387`) already says *On any other `/x/` word, a topic word or agenda number (`topic.md#topic`): links nothing to the claim*. The statement *an `x` compound … used as a topic word* is at `src/parse/linkers.ts:23` and `:61` (no line of `dependents/linkers.ts` says it today). Not settled: which text is reworded, checked in C2.

**How a rejection under another row's id is written.** A witness with another row's id is `{ text, rejection }` (`Reject`, `src/grammar/types.ts:610`); a reservation row may carry `rejection:` of an id another row owns (`reserved.wOnActOrPolar`, `reserved.betweenStackedActs`), and such a row is what makes an entry of `unassigned-reserved.md` generated. `noSpelling: true` stands for the reject witness on a reservation row with no form (`roles/core.ts:234`). The precedent for a rule 4 witness with a further cite is `joinlessRun`'s last cite and last reject (`joins/lists.ts:636`, `654`).

**Code sites.** The call's and the reaction's frames are built in `edgeFrames` (`src/parse/scope.ts:582-602`). `enforceTurnWordMods` (`src/parse/enforce-structure.ts:666-679`) raises `turnWordModifier` for both halves, the cheer and span half by `throw new ConstructionError("turnWordModifier", word.raw)` at 679. Row 59's function is `although` (`src/interpret/translate-although.ts`), its noun obstacle `nounCondition` (`translate-conditions.ts:350`), which writes a common noun as its kind (`holds(ozulu)`).

**The tone record (C1a).** `enforceTones` (`src/parse/enforce-word.ts`) records every stack in one order, the key order of `TONE_MARKS`: `? % & ; !`, the order of the page's own stacks (`?!`, `%;`, `&!`). `toneStack(mark)` returns `{ mark, names }` in that order (it replaces `toneStackNames`), so a `ToneRecord`'s `mark` and `names`, and the `edge:tone` frame's `values.mark` and `values.names` (`src/interpret/tones.ts`), never keep the written order; an error message still quotes the mark as written. A free-standing `?` after `yol yel` (item 3) is the record `{ mark: "?", names: ["unsure"], scope: "rest" }`, with no `initial` since an act word stands before it.

**Checks.** A scoped `verify --changed` reads only uncommitted files: run it before the cluster's commit, or `npm run verify -- --since main` after it.

## Decisions settled

- **The one order of a mark stack** (D5, item 4; autonomous, following the grammar): the reader, not the comparison, drops the written order, and the order kept is the page's (`?!`, `%;`, `&!`, so `!` is read last), by rule 9, since the realizer writes the frame's `mark` and the page teaches those spellings. `tone-marks.md:230` already says the order does not matter, so no prose changed.

Open, each with its class; none is the user's:

1. **The key of a reaction's turn-word ids** (D2): `edge:interjection`, the key the reader's frame already has, so no new key; the ids that fire on both a call and a reaction take the key of the turn word they sit on. Autonomous (following the grammar: `speech-moves.md#interjections-reactions`).
2. **The id and message of the cheer and span rule** (D3). Autonomous (code shape and writing); the rule itself is the row's.
3. **Where a bare `?` after `yol yel` stops mattering** (D4): in the reader, so the readings are equal, not in the comparison, as item 4 was settled. Autonomous (following the grammar: the page calls the pair the same). Read the sentence in `more-turn-words.md#stacked-acts` that calls them the same before the edit; the epic's item names `#stacked-questions`, which now redirects there.
4. **The obstacle a name gives *although*** (D7): the row's own encoding, by rule 7. Autonomous (following the grammar), unless `solver.md#adding-a-row` makes the change the user's; read it before the edit.
5. **The reservation rows of items 7, 9 and 17** (D8, D9, D10): each takes the status and decision its hand entry states (`closed` D-64, `open`, `closed` D-43 and D-59), under the id of the row that raises it; D-59's third act word gets a new id. Autonomous (pages and tools in line).
6. **Which text item 18 rewords** (D11). Autonomous (writing).

## Decisions for the user

None.
