# rulings-speech-dependents: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 3 done: C2 (items 5, 6, 7, 9 and 18) in; parked on item 3, the user's (Decisions for the user); C3 and the Close left.

Story `rulings-speech-dependents.md`; epic `grammar-rulings.md#speech-dependents`, items 1 to 7, 9, 17 and 18, worked as `grammar-rulings.md#how` says. The `engine-diff` start record and the verify baseline are of the branch's fork from `main` (`verify --baseline --reuse --snapshot --harness` at each phase's start, which also saves the sweep counts). `REV` for `find.mjs --from` is this handoff's first commit (*rulings-speech-dependents: preflight handoff…*), the commit before the first parser change. No item made the parser reject a form it accepted before, and `node scripts/find.mjs --from REV --count` gave 0 after C2.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds |
| D2 | item 1 (rule 6): a reaction's turn word and `/ɡ/` package read as a reaction, not `edge:vocative` | C1 | holds (phase 2) |
| D3 | item 2 (Page, rule 4): `turnWordModifier` cited on *A call takes none*; the cheer and span rule raises an id of its own, with its witness | C1 | holds (phase 2) |
| D4 | item 3 (rule 5): `yol yel vabuvul dubogal zawan.` / `yol yel ? vabuvul dubogal zawan.` a `same` pair that reads alike | C3 | open: its premise is gone, and the choice is the user's (Decisions for the user) |
| D5 | item 4 (rule 5): `?!zalazun dodozel vayebel.` / `!?zalazun dodozel vayebel.` a `same` pair that reads alike | C1a | holds (phase 1) |
| D6 | item 5 (rule 4): `darl` on a noun a reject witness of `joinlessRun`; `dependents.md#dependent-clauses` a further cite | C2 | holds (phase 3) |
| D7 | item 6 (rule 6): `zazozon vowurol thezem blalazun.` not left `noRow` | C2 | holds (phase 3) |
| D8 | item 7 (rule 4): D-64's letterless `ovam` a reject witness of the row that raises it; its hand entry generated | C2 | holds (phase 3) |
| D9 | item 9 (rule 3): the firm `-l` linkers' reservation a row with `noSpelling`; its hand entry generated | C2 | holds (phase 3) |
| D10 | item 17 (rule 4): the D-43, `welazem yel` and D-59 spellings reject witnesses of the rows that raise them, D-59's with an id; their hand entries generated | C1 | holds (phase 2) |
| D11 | item 18 (rule 8): `xodozexohahal` at the opener's slot has one reading; the page or comment that said otherwise reworded | C2 | holds (phase 3) |
| D12 | `grammar-rows --check` passes for `src/grammar/speech/` and `src/grammar/dependents/`; `unassigned-rows --write` leaves no diff | each cluster, Close | holds after C2; checked again at the Close if C3 builds |
| D13 | stamps confirmed for each section whose rows changed | each cluster | holds for C1a, C1 and C2; C3's on answer (b) |
| D14 | `find.mjs --from REV` lists no broken doc example | Close | holds after C2 (0); again at the Close if C3 builds |
| D15 | `engine-diff --diff` against the start record shows only the items' changes | Close | holds after C2 (Facts, *The engine diff*); again at the Close if C3 builds |
| D16 | the phase report names each item's rule, or that it was already settled | Close | open (Facts, *The rule of each item*) |
| D17 | `verify --changed` passes | each cluster | holds (passed for C1a, C1 and C2) |
| D18 | `npm run build` clean | Close | open |

## Done items that hold

- D1: the preflight's repro (phase 1); what is left of it is under Facts, *Item 3*.
- D2: `src/parse/construction-registry.test.ts` (*traces a reaction and what describes it under its own ids, never a call's*) (phase 2).
- D3: `npm run -s rejection-of -- 'yrawagel gelazem.' 'welazem yalazun.'` → `reject turnWordBare`, `reject turnWordModifier` (phase 2).
- D5: `tone.mark.stack` carries the `same` pair; `src/interpret/read.test.ts` (*a stack is one mark with both names, in one order however it is written*) (phase 1).
- D6: `rejection-of` → `reject joinlessRun` for `zazozon vayebel dodozel darl zodozel veruvol.`; the row `joinlessRun` carries the witness and the cite, and `sentence.npPackage.Odo` names the id on its own witness (phase 3).
- D7: `src/interpret/translate-although.test.ts` (*a name as the obstacle is the named one…*); `reading.mjs probe` leaves nothing for the sentence; `npm run sweep -- --diff`: `noRow overlay:clause_hinge:th` 75 → 69 (phase 3).
- D8: the row `reserved.sameRolePurpose` (`src/grammar/dependents/hinges.ts`), `rejection-of` → `reject citationInClause`; its entry under § Stand-ins and dependents is generated (phase 3).
- D9: the row `reserved.firmLinker` (`src/grammar/dependents/linkers.ts`, `noSpelling`); its entry under § Sentence linkers is generated (phase 3).
- D10: `rejection-of` → `reject actStackThird`, `reject shortReplyNoSentence`; the rows `actStackThird` and `reserved.bOnTurnWord` (phase 2).
- D11: `node scripts/reading.mjs 'xodozexohahal zalazun veruvol.' 'xodozel zalazun veruvol.'` gives both the same link, `link linker unit:linker` with no target; the two comments that called the compound a linker are reworded (phase 3).
- D12, D13, D14, D15, D17: phase 3's checks, after C2's commits.

## Closed files

- `src/grammar/speech/tone.ts`, `src/grammar/speech/turns.ts`
- `src/parse/enforce-word.ts`, `src/parse/construction-trace.ts`, `src/parse/construction-registry.test.ts`
- `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`
- `src/grammar/clause/modifiers.ts`, `src/grammar/spans/core.ts`
- `src/realize/acts.ts`, `src/realize/claim.ts`, `src/realize/claim.test.ts`
- `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/beginner/speech-moves.md`, `docs/grammar/beginner/left-bound-adjectives.md`, `docs/grammar/beginner/spans.md`
- `docs/meta/design-decisions.md`
- `src/grammar/dependents/hinges.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/joins/lists.ts`
- `src/interpret/translate-although.ts`, `src/interpret/translate-although.test.ts`
- `src/parse/tokens.ts`, `src/grammar/types.ts`
- `docs/grammar/beginner/dependents.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/intermediate/sentence-linkers.md` (blocks regenerated, stamps confirmed)
- `docs/meta/unassigned-reserved.md` (no hand entry of the story's items is left)

## Clusters left

1. **C3 item 3** (D4), by the user's answer (Decisions for the user): on (a) nothing is built and D4 is recorded as settled by the tree; on (b) `src/grammar/speech/more-turns.ts` (`sentence.leftEdge.ForceStack` gets the `same` pair), `src/parse/scope.ts` (the rest tones, about 740-770) or `src/interpret/read.ts`, `docs/grammar/intermediate/more-turn-words.md#stacked-acts` (the sentence that calls the pair the same), `src/interpret/read.test.ts`.
2. **Close** (D16, D18, and D12 to D15 again if C3 built anything): `npm run grammar-rows -- --check` for each changed file (the tool takes files, not a folder), `npm run unassigned-rows -- --write`, `grammar-rows --render --write`, `page-readers --write` and `--confirm`, `node scripts/find.mjs --from REV --count`, `npm run engine-diff -- --diff`, the full verify, `npm run build`, then the landing.

## Open files

- `src/grammar/speech/more-turns.ts`: closed for items 1, 2 and 17; reopened only for item 3 on answer (b).
- `docs/grammar/intermediate/more-turn-words.md`: the same.
- `src/interpret/read.test.ts`: C1a's test is in; item 3 on (b) adds one.
- `src/grammar/ids.generated.ts`, `scripts/lib/test-doc-reads.json`: tool-written (`npm run grammar-sets -- --write`; `npm run test-doc-reads -- --write FILE…` for each test a cluster edits).

## Facts

**Item 3.** The epic's item quotes `more-turn-words.md#stacked-questions`: *`yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are the same request, and the second shows the raised voice.* That sentence was cut on 2026-12-11 by `7c4e82a78` (*simplify-speech-spans-turn-words C1*), four days before the epic was written from the older rulings idea; `grep -rn "same request" docs/grammar` finds it on no page, and `#stacked-acts` now says nothing about `?` in a stack. The reader's half of the repro still shows: the second sentence adds `(attitude edge:tone "" mark ? rest)` on the binder and each claim term. A plain question does the same: `yel zazozon vowurol.` and `yel ? zazozon vowurol.` differ by that frame, and `tone.mark.unsure` (`src/grammar/questions/core.ts`) holds `yel ? zazozon vowurol.` as an accept witness that reads `edge:tone`; `questions.md#question-tone` says only *You never need it*.

**The rule of each item** (for the landing report, D16): item 1 rule 6; item 2 Page for the call half and rule 4 for the cheer and span half (`turnWordBare`); item 3 rule 5, or settled by the tree on answer (a); item 4 rule 5; item 5 rule 4; item 6 rule 6, its encoding by rule 7; item 7 rule 4; item 9 rule 3; item 17 rule 4 (`actStackThird` a new id by its last sentence); item 18 rule 8, where the reader already gave the compound the topic word's reading and two comments were reworded.

**The engine diff after C2** (73 differences against the fork's record, each an item's): 12 `SentenceParseError` → `actStackThird` (item 17); `glonumul yodozel.` replaced by `glonumul yalazun.` in parse, read, realize and solve, with 52 `sub` keys of the old sentence removed (item 1's call example); `solve: zazozon vowurol thezem blalazun.` → `no clash` (item 6). `npm run sweep -- --diff`: kept 5303 → 5310, `noRow edge:interjection` 38 → 37, `noRow overlay:clause_hinge:th` 75 → 69, nothing else.

**How a rejection under another row's id is written.** A witness with another row's id is `{ text, rejection }` (`Reject`, `src/grammar/types.ts`); a reservation row may carry `rejection:` of an id another row owns (`reserved.bOnTurnWord`, `reserved.sameRolePurpose`), and such a row is what makes an entry of `unassigned-reserved.md` generated: a closed row's entry is its `note` and `advice`, an open row's the same. `noSpelling: true` with `noWord: true` stands for the reject witness on a reservation of a reading (`reserved.firmLinker`). A new rejection id: the row's `id` and `rejection`, a `message`, then `npm run -s grammar-sets -- --write`.

**The tone record (C1a), for item 3 on (b).** `enforceTones` (`src/parse/enforce-word.ts`) records every stack in the key order of `TONE_MARKS`: `? % & ; !`. A free-standing `?` after `yol yel` is the record `{ mark: "?", names: ["unsure"], scope: "rest" }`, with no `initial` since an act word stands before it.

**Checks.** A scoped `verify --changed` reads only uncommitted files: run it before the cluster's commit. After `grammar-rows --render --write`, run `npm run -s page-readers -- --write` too, and confirm each section `grammar-rows --render` lists.

## Decisions settled

- **The one order of a mark stack** (D5, item 4; autonomous, following the grammar): the reader drops the written order and keeps the page's (`?!`, `%;`, `&!`).
- **A reaction's ids** (D2, item 1; autonomous, following the grammar and code shape): the trace splits the turn word's ids by what the word is; the key is `edge:interjection`, which the reader's frame already had.
- **`glonumul yodozel.` is a reaction** (autonomous, stated by an owner): `left-bound-adjectives.md`'s call example and summary use `glonumul yalazun.`.
- **`turnWordBare`** (D3, item 2; autonomous, code shape and writing): the cheer and span rule's id and message; `turnWordModifier` stays `open` with its cite.
- **`actStackThird`** (D10, item 17; autonomous, pages and tools in line): a new id by rule 4's last sentence; `closed`, D-59.
- **`reserved.bOnTurnWord`** (D10; autonomous, pages and tools in line): D-43's spellings under `shortReplyNoSentence`.
- **The obstacle a name gives *although*** (D7, item 6; autonomous, following the grammar, medium): the named one itself is `Cond` in row 59's marker, `although(alazu, owuro(z(azozo)))`, beside the event; no `holds(alazu)`, since no row claims that a name is there (a lone common noun is claimed as its kind, a name never). One of a name (`-ln`), a kind named as one and a described name stay left. `solver.md#adding-a-row` leaves it the owner's: no new predicate or inference, and the sweep shows only its own `noRow` cleared.
- **`reserved.sameRolePurpose`** (D8, item 7; autonomous, pages and tools in line): `closed`, D-64, under `citationInClause`, the id that raises it, as `reserved.sameRoleOtherRelation` holds the other roots; sited on `dependents.md#so-that`, which teaches no letterless form.
- **`reserved.firmLinker`** (D9, item 9; autonomous, pages and tools in line): `open`, `noSpelling`, cited on the sentence that names the three firm linkers; the page gains no sentence, and *No other root makes a linker.* stays `pending` for the linker inventory no row lists.
- **What item 18 rewords** (D11; autonomous, writing): the reader already reads an `/x/` compound as the topic word `xodozel` is read, and `unit:linker`'s class note says a topic word links nothing; the comments on `isLinkerWord` (`src/parse/tokens.ts`) and `WORD_KINDS` (`src/grammar/types.ts`) called it a linker and now name the slot.

## Decisions for the user

1. **Item 3: the `?` after two stacked act words.** No page calls `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` the same any more (the sentence was cut on 2026-12-11, before the epic was written), so rule 5 has no sentence to rest on, while the Definition of Done still asks for the `same` pair.
   - (a) Record item 3 as settled by the tree: no page and engine disagree, the tone frame is the raised voice the mark shows (as on `yel ? zazozon vowurol.`), and nothing is built.
   - (b) Build it as written: `#stacked-acts` gains the sentence again, the row gets the `same` pair, and the reader drops a free-standing `?` after a stack that holds a question word; a plain `yel ? …` then still reads its tone frame, unless the questions family follows.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The frame is how every tone mark reads, and (b) makes the stack differ from the plain question it was said to follow.
