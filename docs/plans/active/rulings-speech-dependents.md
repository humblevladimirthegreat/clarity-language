# rulings-speech-dependents: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 2 done: C1's items 1, 2 and 17 in; item 3 waits on the user (see Facts, *Item 3*); C2 and the Close left.

Story `rulings-speech-dependents.md`; epic `grammar-rulings.md#speech-dependents`, items 1 to 7, 9, 17 and 18, worked as `grammar-rulings.md#how` says. The `engine-diff` start record and the verify baseline are of the branch's fork from `main` (`verify --baseline --reuse --snapshot --harness` at each phase's start). `REV` for `find.mjs --from` is this handoff's first commit (*rulings-speech-dependents: preflight handoff…*), the commit before the first parser change. No item makes the parser reject a form it accepts today (items 2 and 17 only changed the id a rejection is raised under), so no doc example is measured to break; `find.mjs --from REV` at the close confirms it.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds (Facts: repro) |
| D2 | item 1 (rule 6): a reaction's turn word and `/ɡ/` package read as a reaction, not `edge:vocative` | C1 | holds (phase 2) |
| D3 | item 2 (Page, rule 4): `turnWordModifier` cited on *A call takes none*; the cheer and span rule raises an id of its own, with its witness | C1 | holds (phase 2) |
| D4 | item 3 (rule 5): `yol yel vabuvul dubogal zawan.` / `yol yel ? vabuvul dubogal zawan.` a `same` pair that reads alike | C3 | open: its premise is gone, and the choice is the user's (Facts, *Item 3*) |
| D5 | item 4 (rule 5): `?!zalazun dodozel vayebel.` / `!?zalazun dodozel vayebel.` a `same` pair that reads alike | C1a | holds (phase 1) |
| D6 | item 5 (rule 4): `darl` on a noun a reject witness of `joinlessRun`; `dependents.md#dependent-clauses` a further cite | C2 | open |
| D7 | item 6 (rule 6): `zazozon vowurol thezem blalazun.` not left `noRow` | C2 | open |
| D8 | item 7 (rule 4): D-64's letterless `ovam` a reject witness of the row that raises it; its hand entry generated | C2 | open |
| D9 | item 9 (rule 3): the firm `-l` linkers' reservation a row with `noSpelling`; its hand entry generated | C2 | open |
| D10 | item 17 (rule 4): the D-43, `welazem yel` and D-59 spellings reject witnesses of the rows that raise them, D-59's with an id; their hand entries generated | C1 | holds (phase 2; `welazem yel` held already) |
| D11 | item 18 (rule 8): `xodozexohahal` at the opener's slot has one reading; the page or comment that said otherwise reworded | C2 | open |
| D12 | `grammar-rows --check` passes for `src/grammar/speech/` and `src/grammar/dependents/`; `unassigned-rows --write` leaves no diff | each cluster, Close | open (speech passes after phase 2) |
| D13 | stamps confirmed for each section whose rows changed | each cluster | open (C1's are confirmed) |
| D14 | `find.mjs --from REV` lists no broken doc example | Close | open |
| D15 | `engine-diff --diff` against the start record shows only the items' changes | Close | open |
| D16 | the phase report names each item's rule, or that it was already settled | Close | open |
| D17 | `verify --changed` passes | each cluster | open (passed for C1) |
| D18 | `npm run build` clean | Close | open |

## Done items that hold

- D1: the repro below, run at preflight (phase 1).
- D2: `src/parse/construction-registry.test.ts` (*traces a reaction and what describes it under its own ids, never a call's*); the rows `sentence.leftEdge.reaction` and `sentence.reaction.{Interjection,gPackage,W,glAdj}` state `edge:interjection`, and `npm run grammar-rows -- --check` passes for the four speech files (phase 2).
- D3: `npm run -s rejection-of -- 'yrawagel gelazem.' 'welazem yalazun.'` → `reject turnWordBare`, `reject turnWordModifier`; the row `turnWordBare` carries the five witnesses (phase 2).
- D5: `tone.mark.stack` carries the `same` pair; `src/interpret/read.test.ts` (*a stack is one mark with both names, in one order however it is written*) (phase 1).
- D10: `rejection-of` → `reject actStackThird` for `yul yul yul vowurol.`, `reject shortReplyNoSentence` for `yohumal bazozon.` and `yalazun bazozon.`; the rows `actStackThird` (D-59) and `reserved.bOnTurnWord` (D-43) carry them, and § Turn words of `unassigned-reserved.md` has no hand entry left but D-77's (phase 2).

## Closed files

- `src/grammar/speech/tone.ts`
- `src/parse/enforce-word.ts`
- `docs/grammar/intermediate/tone-marks.md`
- `src/parse/construction-trace.ts`, `src/parse/construction-registry.test.ts`
- `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`
- `src/grammar/speech/turns.ts` (C2 opens it only if item 18 rewords `token.linker`'s summary)
- `src/grammar/clause/modifiers.ts`, `src/grammar/spans/core.ts`
- `src/realize/acts.ts`, `src/realize/claim.ts`, `src/realize/claim.test.ts`
- `docs/grammar/beginner/speech-moves.md`, `docs/grammar/beginner/left-bound-adjectives.md`, `docs/grammar/beginner/spans.md` (blocks regenerated, stamps confirmed)
- `docs/meta/design-decisions.md` (D-59's parser cell names `actStackThird`)

## Clusters left

1. **C2 dependents** (D6, D7, D8, D9, D11), not started, no file of it read:
   - rows: `src/grammar/dependents/hinges.ts` (`overlay.ezem.th` 48-70, `retiredPurposeHinge` 307-325), `src/grammar/dependents/linkers.ts`, `src/grammar/joins/lists.ts` (`joinlessRun` 621-656), `src/grammar/questions/core.ts` (`citationInClause` 181);
   - solver: `src/interpret/translate-although.ts`, `src/interpret/translate-conditions.ts` (`nounCondition` 349-355);
   - parser comments: `src/parse/linkers.ts` (23, 61), `src/parse/tokens.ts` (463);
   - pages: `docs/grammar/beginner/dependents.md` (`#dependent-clauses` 59-176, the sentence at 175; `#hinges` 177-371; `#so-that` 433-486), `docs/grammar/intermediate/sentence-linkers.md` (`#sentence-linkers` 172-354, the firm `-l` paragraph at 266), `docs/meta/unassigned-reserved.md` (§ Stand-ins and dependents, the D-64 hand entry; § Sentence linkers, the firm `-l` hand entry), `docs/meta/solver.md` (row 59, generated from the row);
   - their tests (`src/interpret/solve*.test.ts` for row 59, the golden programs).
2. **C3 item 3** (D4), only once the user has answered (Facts, *Item 3*): on (a) nothing is built and D4 is recorded as settled by the tree; on (b) `src/grammar/speech/more-turns.ts` (`sentence.leftEdge.ForceStack` gets the `same` pair), `src/parse/scope.ts` (the rest tones, about 740-770) or `src/interpret/read.ts`, `docs/grammar/intermediate/more-turn-words.md#stacked-acts` (the sentence that calls the pair the same), `src/interpret/read.test.ts`.
3. **Close** (D12, D13, D14, D15, D16, D17, D18): `npm run grammar-rows -- --check` for each file of both folders (the tool takes files, not a folder), `npm run unassigned-rows -- --write`, `grammar-rows --render --write`, `page-readers --write` and `--confirm`, `node scripts/find.mjs --from REV`, `npm run engine-diff -- --diff`, the full verify, `npm run build`.

**The owner of the next phase** does C2, then, with item 3 still open, reports `PARKED` with item 3 as its one open decision (the write-up is under Facts); it does not build item 3 on its own choice.

## Open files

- `src/grammar/speech/more-turns.ts`: closed for items 1, 2 and 17; reopened only for item 3 on answer (b).
- `docs/grammar/intermediate/more-turn-words.md`: the same.
- `docs/meta/unassigned-reserved.md`: § Turn words is done; C2 removes the two hand entries of its sections (the D-64 `ovam` line under § Stand-ins and dependents, the firm `-l` line under § Sentence linkers) once their rows generate them.
- `src/grammar/ids.generated.ts`, `scripts/lib/test-doc-reads.json`: tool-written (`npm run grammar-sets -- --write`; `npm run test-doc-reads -- --write FILE…` for each test C2 edits).
- `src/interpret/read.test.ts`: C1a's test is in; item 3 on (b) adds one.

## Facts

**Item 3: the premise is gone, and the choice is the user's (Scope: not building a Definition of Done item).** The epic's item quotes `more-turn-words.md#stacked-questions`: *`yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are the same request, and the second shows the raised voice.* That sentence was cut on 2026-12-11 by `7c4e82a78` (*simplify-speech-spans-turn-words C1*), four days before the epic was written from the older rulings idea; `grep -rn "same request" docs/grammar` finds it on no page, and `#stacked-acts` now says nothing about `?` in a stack. The reader's half of the repro still shows: the second sentence adds `(attitude edge:tone "" mark ? rest)` on the binder and each claim term. A plain question does the same: `yel zazozon vowurol.` and `yel ? zazozon vowurol.` differ by that frame, and `tone.mark.unsure` (`src/grammar/questions/core.ts`) holds `yel ? zazozon vowurol.` as an accept witness that reads `edge:tone`; `questions.md#question-tone` says only *You never need it*. The write-up for the park:

1. **Item 3: the `?` after two stacked act words.** No page calls `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` the same any more, so rule 5 has no sentence to rest on, while the Definition of Done still asks for the `same` pair.
   - (a) Record item 3 as settled by the tree: no page and engine disagree, the tone frame is the raised voice the mark shows (as on `yel ? zazozon vowurol.`), and nothing is built.
   - (b) Build it as written: `#stacked-acts` gains the sentence again, the row gets the `same` pair, and the reader drops a free-standing `?` after a stack that holds a question word; a plain `yel ? …` then still reads its tone frame, unless the questions family follows.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The frame is how every tone mark reads, and (b) makes the stack differ from the plain question it was said to follow.

**Repro (preflight, 2026-12-16), items not yet built.**

- Item 5: `zazozon vayebel dodozel darl zodozel veruvol.` → `ERROR dodozel darl: two nouns of one role … joins.md#right-close`; `reject joinlessRun`. The sentence to cite: `dependents.md:175`, *`darl` never goes on the noun*. No witness, no cite yet.
- Item 6: `zazozon vowurol thezem blalazun.` → `left t:0.0 noRow overlay:clause_hinge:th`; `zazozon vowurol thezem blozulul.` → no clash, program `holds(owuro(z(azozo)))`, `holds(ozulu)`, `holds(although(ozulu,owuro(z(azozo))))`. `nounCondition` returns nothing for a named thing (`t.named`).
- Item 7: `zazozon ovam vowurol.` → `ERROR … a word with no role letter fills no slot … questions.md#fill-ask`; `reject citationInClause`. No witness.
- Item 9: `zalazun veruvol. xugorol zazozon vowurol.` (and `xevewol`, `xavedal`) parse, `x-clock`, `x-film`, `x-fries`; the reader gives `link linker unit:linker "xugorol" -> t:0.0`. The hand entry says the parser rejects them, and `dependents/linkers.ts:107` holds *No other root makes a linker.* as `pending`.
- Item 18: `xodozexohahal zalazun veruvol.` → `link linker unit:linker "xodozexohahal"`, the same link `xodozel zalazun veruvol.` gets. `unit:linker`'s class note (`turns.ts`, the `token.linker` row) already says *On any other `/x/` word, a topic word or agenda number (`topic.md#topic`): links nothing to the claim*. The statement *an `x` compound … used as a topic word* is at `src/parse/linkers.ts:23` and `:61`. Which text is reworded is checked in C2.

**How a rejection under another row's id is written.** A witness with another row's id is `{ text, rejection }` (`Reject`, `src/grammar/types.ts`); a reservation row may carry `rejection:` of an id another row owns (`reserved.wOnActOrPolar`, `reserved.bOnTurnWord`, `reserved.loneBNoun`), with `predicate:` naming the function that raises it, and such a row is what makes an entry of `unassigned-reserved.md` generated: a closed row's entry is its `advice`, an open row's its `note` and `advice`. `noSpelling: true` stands for the reject witness on a reservation row with no form (`roles/core.ts:234`). The precedent for a rule 4 witness with a further cite is `joinlessRun`'s last cite and last reject. An `open` row a page sentence states keeps `open` with its cite (`wNoHost`, `turnWordModifier`).

**A new rejection id** (phase 2 added `turnWordBare` and `actStackThird`): the row's `id` and `rejection` are the id, with a `message`; then `npm run -s grammar-sets -- --write`. One raised from a failed parse is an `onFailure` row named in a `raiseFailure([...])` list of `diagnoseParseError` (`src/parse/enforce.ts`) with an entry in `FAILURE_DETAIL`.

**The trace's reaction ids (item 1).** `nodeRule` (`src/parse/construction-trace.ts`) names a `turnWord` node that holds an `Interjection` token `reaction`: a reaction traces `sentence.leftEdge.reaction`, `sentence.reaction.Interjection`, `.gPackage`, `.W`, `.glAdj` (key `edge:interjection`), and a call `sentence.leftEdge.turnWord`, `sentence.turnWord.Vocative`, `.gPackage`, `.glAdj` (key `edge:vocative`). `sentence.turnWord.W` and `sentence.turnWord.Interjection` no longer exist.

**The tone record (C1a).** `enforceTones` (`src/parse/enforce-word.ts`) records every stack in the key order of `TONE_MARKS`: `? % & ; !`. `toneStack(mark)` returns `{ mark, names }` in that order. A free-standing `?` after `yol yel` is the record `{ mark: "?", names: ["unsure"], scope: "rest" }`, with no `initial` since an act word stands before it.

**Code sites for C2.** Row 59's function is `although` (`src/interpret/translate-although.ts`), its noun obstacle `nounCondition` (`translate-conditions.ts:350`), which writes a common noun as its kind (`holds(ozulu)`).

**Checks.** A scoped `verify --changed` reads only uncommitted files: run it before the cluster's commit. After `grammar-rows --render --write`, run `npm run -s page-readers -- --write` too (the read-by blocks go stale with the row blocks), and confirm each section `grammar-rows --render` lists.

## Decisions settled

- **The one order of a mark stack** (D5, item 4; autonomous, following the grammar): the reader drops the written order and keeps the page's (`?!`, `%;`, `&!`).
- **A reaction's ids** (D2, item 1; autonomous, following the grammar and code shape): one id states one key, so the trace splits the turn word's ids by what the word is, as it already names a leading act word by its stack (`LEAD_FORCE_NAMES`); the key is `edge:interjection`, which the reader's frame already had, so no new key.
- **`glonumul yodozel.` is a reaction** (autonomous, stated by an owner): `speech-moves.md#interjections-reactions` says `-l` gives the reaction and `-n` the call, so `left-bound-adjectives.md`'s call example and summary now use `glonumul yalazun.`, and the call's row `sentence.turnWord.glAdj` its witnesses.
- **`turnWordBare`** (D3, item 2; autonomous, code shape and writing): the cheer and span rule's id and message (*a number cheer or a span under /y/ takes no gl-, /ɡ/, or /w/*); `turnWordModifier` keeps *`/w/` goes before a reaction, not a call* and stays `open` with its cite, as `wNoHost` does.
- **`actStackThird`** (D10, item 17; autonomous, pages and tools in line): a new id by rule 4's last sentence, since `turnMidSentence`'s message (*end the sentence before it with a period*) misleads where no body stands before the third act word; status `closed`, D-59, whose parser cell in `design-decisions.md` names it.
- **`reserved.bOnTurnWord`** (D10; autonomous, pages and tools in line): D-43's spellings under `shortReplyNoSentence`, the id that raises them, `closed`, D-43.

Open, each with its class:

1. **Item 3** (D4): blocking, Scope; the write-up is under Facts.
2. **The obstacle a name gives *although*** (D7): the row's own encoding, by rule 7. Autonomous (following the grammar), unless `solver.md#adding-a-row` makes the change the user's; read it before the edit.
3. **The reservation rows of items 7 and 9** (D8, D9): each takes the status and decision its hand entry states (`closed` D-64, `open`), under the id of the row that raises it. Autonomous (pages and tools in line).
4. **Which text item 18 rewords** (D11). Autonomous (writing).

## Decisions for the user

None while the story is not parked; item 3's write-up under Facts goes into the report that parks it.
