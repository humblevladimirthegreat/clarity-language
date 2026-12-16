# Handoff: rulings-predication-questions

**Status:** IN PROGRESS, 2026-12-16, phase 3 done: C1 (identity), C2 (polar words and check-backs) and C3 (fill-ask and replies) are committed, and the full `verify` passes; the close (the style tail and the landing) is left.

Story `rulings-predication-questions.md`; design `grammar-rulings.md#predication-questions`, worked as `grammar-rulings.md#how` says, with decisions 5 and 8 of `grammar-rulings.md#open-decisions`. The baseline and the `engine-diff` start record were taken at `f88ab8849` (the branch's fork from `main`).

## Work map

Items are the epic's (`grammar-rulings.md#predication-questions`); clusters are below.

- D1 (every repro ran first, already-settled items recorded): holds, phase 1; outputs under **Facts**.
- D2 (item 1, `reserved.identityPlural`): C1, holds.
- D3 (item 2, `reserved.identityEnding`): C1, holds.
- D4 (item 3, the `/z/` and `/d/` second label): C1, holds.
- D5 (item 4, `sentence.gPackage.B` and its key on one section): C1, holds.
- D6 (item 5, `yel xazozon.` rejected): C2, holds.
- D7 (item 7, `yel zar vowurol. zar.`): C3, holds.
- D8 (item 9, `yel zazozon dar vayebel.`): C3, holds.
- D9 (item 12, a lone `vul` reply traces `reading.shortReply`): C3, holds.
- D10 (item 13, a reply does not reach past a quote): C3, holds.
- D11 (item 14, D-80's advice): C3, holds.
- D12 (item 15, Fix it 1): C3, holds.
- D13 (item 16, `reading.bareQuestion`'s summary): C3, holds.
- D14 (decision 5, check-backs with any act word): C2, holds.
- D15 (decision 8, citation answers to blanks): C3, holds.
- D16 (`grammar-rows --check` for the three row paths, `unassigned-rows --write` with no diff): holds after C3; the close runs it again after the style tail.
- D17 (stamps confirmed): holds after C3; the close confirms again each section the style tail changes.
- D18 (`find.mjs --from REV` lists no broken doc example): holds after C3.
- D19 (`engine-diff --diff` shows only the settled items): holds after C3; the close reads it once more.
- D20 (the phase report names each item's rule; item 6 confirmed unchanged): the last phase, from **Each item's rule** under **Facts**.
- D21 (`npm run verify -- --changed` passes): holds after C3 (the full `verify` passed); the close runs it after the style tail.
- D22 (`npm run build` is clean): the full `verify` of phase 3 built clean; the close builds again after the style tail.

## Done items that hold

- D1: phase 1 ran one `parse.mjs` call, one `rejection-of` call and one `reading.mjs` call over every item's repro. No item is already settled but item 6, which the epic marks *no change*.
- D2: phase 1, rule 3. `-x` on `gorel` is `allowed`; `grammar-rows --check` passes with `zalazun zazozon zal gorelx blagayulx.` an accept witness of `overlay.orel.g`. The row `reserved.identityPlural` is gone, not `allowed` as the Done item words it (see **Facts**).
- D3: phase 1, rule 3. `reserved.identityEnding` is `closed` under D-33 with `noSpelling`, and two `differ` pairs show `goren` and `gorer` do not read as IDENTITY.
- D4: phase 1, rule 4. `zalazun gorel zazozon.` is a reject witness of `joinlessRun` and `zalazun gorel dazozon.` of `shortReplyNoSentence`; `reserved.identityLabelLetter` is gone.
- D5: phase 1, Text. `sentence.gPackage.B` has no `taughtAt`, so it is homed on its first cite, `clause.md#extra-nouns`, its key's anchor.
- D6: phase 2, rule 3. `yel xazozon.` is a reject witness of `reserved.topicOnlyQuestion` (`closed`, D-31), which raises the new rejection id `topicOnlyQuestion`; `grammar-rows --check src/grammar/questions/polar.ts` passes, and `src/parse/invalid-forms.test.ts` holds the form.
- D14: phase 2, rules 6 and 7. The row `reading.checkBack` states the check-back for every act word, with its key `edge:force`; `polar-inventory.md#check-backs` teaches `yal`, `yol` and `yul`; `src/parse/scope.test.ts` and `src/parse/construction-registry.test.ts` hold it.
- D7: phase 3, rule 1's intuitive branch (ledger line `rulings-predication-questions-2`). `yel zar vowurol. zar.` is an accept witness of `reading.blankAnswer`, with a `differ` pair against the question said again; `questions.md#fill-ask` says the reply's `-r` is *someone*.
- D8: phase 3, rule 1's intuitive branch (ledger line `rulings-predication-questions-3`). `yel zazozon dar vayebel. dodozel.` is an accept witness of `reading.blankAnswer`, with the `same` pair `yel zazozon dar vayebel.` / `yel dar zazozon vayebel.`; `questions.md#fill-all` allows it.
- D9: phase 3, rule 6. `zodozer gelazem. vul.` traces `reading.shortReply` (`src/parse/construction-registry.test.ts`), an accept witness of the row, which now cites the three lone-`vul` sentences.
- D10: phase 3, rule 1 with no engine change. The `differ` pair `zazozon vowurol. zalazun d[hal.] varuyol.` / `zazozon vowurol. zalazun d[zazozon vowurol hal.] varuyol.` on `reading.shortReply`, the accept witness `zalazun d[zazozon vozuyel] varuyol. hal.`, and the test *a reply never reaches past a quote* in `src/interpret/read-reply.test.ts`.
- D11: phase 3, Text. The advice of `wReplyHostless` reads `zodozel vowurol. wal guzemel.`, and D-80's entry `zodozel vowurol. welazem gelazem.`
- D12: phase 3, rule 2. Fix it 1 of `fill-ask-jobs.md#beginner-fix-it` is `yel bar zalazun vezuvel.`, and its answer says what the wrong form means; `lint ageben` passes it (a Fix it wrong form keeps `lint: error` whether or not it parses, and one that parses must read differently from the correction).
- D13: phase 3, Text.
- D15: phase 3, rules 1 and 6. A one-noun citation after `zar`, `dar` or `bar` gets the answer link and traces `reading.blankAnswer`, never `reading.greeting`; `questions.md#fill-ask` and `fill-ask-jobs.md#what-kind` drop the `zar` / `dar` limit.
- D16, D17, D18, D19, D21, D22: phase 3's end. `grammar-rows --check` on `src/grammar/predication/core.ts`, `src/grammar/questions/core.ts`, `src/grammar/questions/polar.ts` and `src/grammar/fill-ask.ts`: 0 findings; `unassigned-rows --write`: unchanged; `find.mjs --from c1dae6d98 --count`: 0; `engine-diff --diff`: the 17 changed outputs are C2's check-backs, the rest added; the full `verify`: PASS, 0 new.

## Closed files

The grammar pages and row files the style tail may reword are under **Open files**.

- `src/realize/details-likeness.ts`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/beginner/clause.md`
- `src/grammar/render-reserved.ts`
- `src/parse/scope.ts`
- `src/parse/scope.test.ts`
- `src/parse/invalid-forms.test.ts`
- `src/parse/construction-trace.ts`
- `src/parse/resolve.ts`
- `src/parse/resolve.test.ts`
- `src/parse/verbless.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/construction-registry.test.ts`
- `src/interpret/read-reply.ts`
- `src/interpret/read-reply.test.ts`
- `docs/meta/design-decisions.md`
- `docs/meta/unassigned-reserved.md`
- `docs/backlog/agent-decisions.tsv`
- `docs/backlog/follow-ups.md`

## Clusters left

1. **The close (D16, D17, D18, D19, D20, D21, D22).** No code is left. In order:
   - A style tail (`style-editor`) over the grammar prose the story changed: `predication.md#identity`, `collectives.md#adjectives-g`, `topic.md#topic`, `polar-inventory.md#check-backs`, `questions.md#fill-ask` and `#fill-all`, `fill-ask-jobs.md#what-kind`, `#short-replies` and the Fix it 1 answer of `#beginner-fix-it`. Give it the sentences the rows quote (below), since a reworded one needs its cite changed with it.
   - After it: each cite whose sentence changed, `grammar-rows --check` on the four row files, `grammar-rows -- --prose` on the pages, `grammar-rows --render --write`, `unassigned-rows --write`, `page-readers --write`, `grammar-rows --confirm` for each section `--render` names, `lint:ageben` and `lint:agent-summaries`.
   - `engine-diff --diff`, `find.mjs --from c1dae6d98 --count`, the full `verify`, then the landing (`land-story`), whose report names each item's rule from **Each item's rule**.

## Open files

- `docs/grammar/beginner/questions.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/predication.md`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/intermediate/topic.md`, `docs/grammar/intermediate/polar-inventory.md`: wording only, from the style tail; no form, example or rule changes.
- `src/grammar/questions/core.ts`, `src/grammar/questions/polar.ts`, `src/grammar/fill-ask.ts`, `src/grammar/predication/core.ts`, `src/grammar/joins/lists.ts`: a cite's `quote` only, where the style tail rewords its sentence.

## Facts

**Repro, 2026-12-16, at `f88ab8849`** (`npm run -s rejection-of`, and `node scripts/parse.mjs --check-lexicon --constructions` for the traces):

- Item 1: `zalazun gorelx blazozon.` → accept, `z-Alazun | [g-IDENTITY-x | bl-Azozon]`. `-x` on `/ɡ/` is the collective (`word.plural.g`, `collectives.md#adjectives-g`: *the property holds of the noun's group as one unit*); `zalazun zazozon zal gorelx.` and `zalazunx gorelx blazozon.` parse too.
- Item 2: `zalazun goren blazozon.` → accept, `g-Oren`; `zalazun gorer blazozon.` → accept, `g-←coin`.
- Item 3: `zalazun gorel zazozon.` → reject `joinlessRun`; `zalazun gorel dazozon.` → reject `shortReplyNoSentence`.
- Item 4: `sentence.gPackage.B` has `taughtAt: "predication.md#identity"` and its first cite on `clause.md#extra-nouns`, the hand anchor of its key `slot:hosted`.
- Item 5: `yel xazozon.` → accept, `y-question | x-Azozon`; so are `yem xazozon.` and `yer xazozon.`. `yal xazozon.` and `xazozon.` are accepted, and no item rules on them.
- Item 6, confirmed unchanged: `yel zazozon zam.` → reject `shortReplyNoSentence`; `zahelan vowurol. yel zazozon zam.` → accept, with `reading.shortReply`. The advice of `reserved.topicOnlyQuestion` already says *after a sentence*.
- Item 7: `yel zar vowurol. zar.` → accept, `z-something`, with `reading.blankAnswer`; the reader links it (`link answer answer:answer "zar" -> t:0.0`, the claim `z list zar()`). `yel zar vowurol. zer.` → `z-anything`; `yel zar vowurol. yel zar.` and `yel zar vowurol. zazozon zar.` are accepted too.
- Item 8: `yel zar vowurol. azozon.` lists `reading.greeting` and no `reading.blankAnswer`; the reader gives it `link answer answer:answer "zar" -> t:0.0`. After `yel bar zahelan vowurol.` and `yel gar zodozel.`, `azozon.` reads `frame force reading:greeting` and links nothing.
- Item 9: `yel zazozon dar vayebel.` → accept, `y-question | z-Azozon | d-wh | v-see`. `yel zazozon vayebel dar.` is accepted too; `yel zazozon dar zar vayebel.` → `joinlessRun`, `yel zar zazozon dar vayebel.` → `leftFence`.
- Item 10 (decision 5): `yal yaol.`, `yol yael.`, `yul yuel.` → accept. After `zazozon vowurol.` the reader gives each `frame force edge:force "<act>"` and `link polar edge:polar "<polar>" -> t:0.0`; `yel yaol.` gives `frame force reading:bareQuestion "yel"` and the same link; a bare `yaol.` gives the link alone.
- Item 12: `zodozer gelazem. vul.` lists `join.u` and `word.reading.join`, no `reading.shortReply`; the reader does rebuild it (`pred list vul(gelazem)`).
- Item 13: `zazozon vowurol. zalazun d[hal] varuyol.` → accept; the reader gives the quote's `hal` the claim `verb -`, so it reaches no sentence outside the quote. `zalazun d[zazozon vozuyel] varuyol. hal.` → accept; the reply rebuilds the saying (`verb varuyol`), not the quoted clause. `zalazun d[zazozon vozuyel. hal] varuyol.` → accept; the quote's second sentence reads `verb -` (no rebuild inside a quote). `d[hal].` → reject `shortReplyNoSentence`. So no reply reaches past a quote today; the item needs its witness, and a ruling on the rebuild inside a quote is outside it.
- Item 14: `wal guzemel.` → reject `shortReplyNoSentence`; `zodozel vowurol. wal guzemel.` → accept.
- Item 15: `yol bar zalazun vezuvel.` → accept, `y-command | b-something | z-Alazun | v-sleep`. The item is Fix it 1 of `fill-ask-jobs.md#beginner-fix-it` (line 468), not of `questions.md#beginner-fix-it` as the story's Done item names it: `questions.md`'s Fix it 1 is `yol zazozon vumewel dogobal. yael.`
- Item 16: the summary of `reading.bareQuestion` reads `yol. / yom. with no body: Huh? / Hm?`.

**Phase 1, what C1 found:**

- An `allowed` row with the id `reserved.identityPlural` becomes a construction family no trace emits, and `lint ageben` fails it (*used nowhere*, no drill). So a reserved spelling that turns `allowed` loses its row, and its witnesses and cite go on the row that reads it, as `grammar-tables.md#changing` allows.
- `<!-- lint: error -->` is only for a Fix it prompt, so a prose sentence that teaches a rejection names no rejected spelling.
- The realizer dropped the collective `-x` on a relation word; `relationWord` (`src/realize/details-likeness.ts`) now writes it, and the `collectives.md` example round-trips. Still open, for `docs/backlog/follow-ups.md` at the close: `zagayulx gorelx bluvayal.` (a predicate `gorelx`, no list) realizes as `gorel` (`trip: different slot:newMember`, path `claim.predicate.0.details.0.values.plural`); no page example uses it.
- `engine-diff --diff` after C1: 62 differences, every one `added` (the new witness and example sentences); none changed.
- A changed row needs `grammar-rows --render --write`, `unassigned-rows --write`, `page-readers --write`, then `grammar-rows --confirm` for each section `--render` names.

**Phase 2, what C2 found and settled:**

- **Item 5.** The rejection id is `topicOnlyQuestion`, raised in `enforceVerbless` when the turn's act word (`actWord`, the outer of two stacked) is of series `e` (`yel`, `yem`, `yer`) and the first body is a lone topic (`isLoneTopic`, now exported from `src/parse/verbless.ts`), with an end mark. Rejected: `yel xazozon.`, `yem xazozon.`, `yer xazozon.`, `yel xazozor.`, `yel xevewom.`, `yel yal xazozon.`, `zahelan vowurol. yel xazozon.`. Still accepted: `xazozon.`, `yal xazozon.`, `yol xazozon.`, `yal yel xazozon.`, `yel xazozon zalen vowurol.`, `yel zazozon vowurol. xalazun.`. No doc example was a topic-only question (`find.mjs --seq 'raw=ye[lmr]' role=x`: 3 hits, each with a body). The row's first cite is `topic.md#topic`, so its block sits there, and `PLACEMENT` (`src/grammar/render-reserved.ts`) has the key `questions|topic.md#topic`.
- **Decision 5.** The solver already read each act as the decision says: `yal yaol.` gives the verdict of row 34, and `yel`, `yem`, `yol` and `yul` before a polar word stay left, as every question and command does. What changed is the reader and the trace: before a polar word `yel` / `yem` is an `edge:force` frame, no longer `reading:bareQuestion` (`edgeFrames`, `src/parse/scope.ts`), and the trace gives `reading.checkBack` for an act word and polar words with no body, `reading.bareQuestion` only with neither a body nor a polar word. `yal yaol.` and a bare `yaol.` are no `same` pair and no `differ` pair: equal readings leave out a written `yal`, so the check reads them alike.
- **A construction is homed where it is first used.** `reading.checkBack` with its first cite on `polar-inventory.md#check-backs` failed `lint ageben` (*learning order*: `questions.md`'s practice uses `yel yaol.`), so its first cite is `questions.md#polar-particle`.
- **Drill coverage follows the trace.** Once `yel yaol.` stopped tracing `reading.bareQuestion`, the beginner drill of `questions.md` no longer practiced it; the checkpoint was at its item cap, so one item was rewritten, not added. A C3 change to which sentences trace `reading.shortReply`, `reading.blankAnswer` or `reading.greeting` can do the same: read `lint ageben`'s *Drill coverage* in the scoped verify.
- **A two-word span must parse alone.** `yel zazozon zam.` in prose fails `lint ageben` (a short reply with no sentence), so the page writes `zalazun vowurol. yel zazozon zam.`
- `engine-diff --diff` after C2: 250 differences. Changed: 10 `read` and 7 `solve` outputs, every one a doc example with a `yel` / `yem` check-back (`reading:bareQuestion` → `edge:force`). The rest are `added` (new witnesses and examples) and 2 `sub: removed` (`yom vowurol zayan. yol yael.`, `zazozon vowurol. yal yaol.`, now sentences of the main corpus).
- `node scripts/find.mjs --from HEAD --count` before C2's commit: 0. `REV` for D18 is `c1dae6d98`'s rebased twin, the commit *rulings-predication-questions: handoff after phase 1 (C1 done)*, the last before the first parser change.
- For `docs/backlog/follow-ups.md`, written at this phase's end: the answer to a check-back is not used by the solver.

**Phase 3, what C3 found and settled:**

- **Decision 8.** `fillAnswers` (`src/parse/resolve.ts`) ties a one-noun citation to one blank that asks for a noun and stands alone: `zar`, `dar`, `bar`, or a range blank between two nouns. A blank with `bl` set (the `blar` after a hook) and an adjective, `/h/`, `/w/` or verb blank take none, and a citation there reads as before (a named one as a greeting). `citedLetter` and `cite` (`src/interpret/read-reply.ts`) fill `/b/` too. The trace gives `reading.blankAnswer` for every answer of form `citation`, with or without `yal`; `yel azozon.` (a guess) and `yul azozon.` get none.
- **Item 12.** `verblessClaim(clause, shared)` is exported from `src/parse/verbless.ts` and returns `"g"`, `"place"` or `undefined`; the trace gives a lone `vul` `reading.shortReply` after a sentence with a verb, after a short reply, and after a claim of kind `"g"` (`zodozer gelazem. vul.`, `zalazun gorel blazozon. vul.`), not after a place claim (`zodozel al blohahal. vul.`), which the reader does not rebuild.
- **Item 13.** A quote whose first sentence is a short reply does not parse as a cite's words, so the reader leaves the quote unread (`unread … (quoteParse)`, the quote term's `readings` empty) and nothing is carried from the sentence before it.
- **Item 15.** The prompt was `yol bar zalazun vezuvel.`, with a command word its answer never explained; it is now `yel bar zalazun vezuvel.`, one error, which the answer names (*for whom?*, not *where?*).
- **Pairs that do not read the same**, each a follow-up: a citation answer and the lettered one (`yel zar vowurol. azozon.` / `… zazozon.`); a reply rebuilt on a sentence with a quote and that sentence said whole; `zodozer gelazem. vul.` and `zodozer gelazem. zodozer gelazem gul.` (the pronoun binds differently, so the row's pair is `zazozon gamahum. vul.` / `zazozon gamahum. zazozon gamahum gul.`).
- **Sentences the rows quote in the sections the style tail reads** (`grammar-rows -- --prose PAGE` lists a judged sentence left with no verdict): in `questions.md#fill-ask`, *If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun …*, *The blank already gives the role, so the noun needs no letter.*, *It asks for a noun too, so one noun can be a citation again: …*, *A join `-r` in a reply is not a blank.*, *As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is \*Someone.\**; in `#fill-all`, *To ask \*who sees what?\*, put join `-r` in every role you want filled.* and *A blank can also stay where its word sits in a statement, after a known word: …*; in `fill-ask-jobs.md#what-kind`, *It keeps its `g`: a [citation](questions.md#fill-ask) with no letter is a noun, so it answers only a blank that asks for a noun.*; in `#short-replies`, the three lone-`vul` sentences and *A goodbye ends the conversation, and a quote is someone else's words, so a reply never reaches past either.*
- An agent summary names only forms its own section holds: `fill-ask-jobs.md#what-kind` has no `dar` or `bar`, and `#short-replies` no `dar`.
- `engine-diff --diff` after C3: 17 changed outputs (10 `read`, 7 `solve`), every one a check-back of C2; C3 changes no recorded output and adds its witnesses and examples.

**Each item's rule** (for the last phase's report, D20): item 1, rule 3 (`allowed`, the row gone); item 2, rule 3 (`closed` under D-33, `noSpelling`); item 3, rule 4; item 4, Text; item 5, rule 3 (`closed` under D-31, the new id `topicOnlyQuestion`); item 6, no change, confirmed; item 7, rule 1, the intuitive branch (allowed); item 8, decision 8, rules 1 and 6; item 9, rule 1, the intuitive branch (allowed); item 10, decision 5, rules 6 and 7; item 11, decision 8; item 12, rule 6; item 13, rule 1, already so in the engine, with its witness; item 14, Text; item 15, rule 2; item 16, Text.

**Other facts:**

- The deleted rulings idea is `git show 4a88e3b3c^:docs/backlog/ideas/grammar-tables/grammar-tables-predication-questions-rulings.md`.
- `sentenceBeforeReply` is in `src/parse/verbless.ts:46`, not `resolve.ts`; its callers are `verbless.ts`, `resolve.ts:1354`, `enforce-structure.ts`, `construction-trace.ts` and `src/interpret/read-reply.ts:444`.

## Decisions settled

- **Item 1, `gorelx` is `allowed`** (review later, medium; ledger line `rulings-predication-questions-1`): the collective `-x` on `/ɡ/` applied to IDENTITY, taught at `collectives.md#adjectives-g`.
- **Item 3, the page sentence** (autonomous, *Writing*): `predication.md#identity` says to keep the `bl-` on the second label, and both rows cite it.
- **Item 4, the home** (autonomous, *Pages and tools in line*): `clause.md#extra-nouns`, the section that teaches a hosted `bl-` word after any host.

- **Item 5, which act words** (autonomous, *Following the grammar*): the question series only, since D-31 names a question; a statement or command word before a lone topic was not ruled on and stays.
- **Item 5, the page** (autonomous, *Writing*): `topic.md#topic` teaches it, where the lone topic word is taught; `questions.md#polar-particle` is Beginner and has no topic word yet.
- **Decision 5, the reader's key** (autonomous, *Following the grammar*): every act word of a check-back is `edge:force`, so the four acts read by one rule; the user decision's readings are on the row's summary and cites.
- **Decision 5, the home** (autonomous, *Pages and tools in line*): `questions.md#polar-particle`, which first teaches the check-back.

- **Item 7, a join `-r` in the reply is allowed** (review later, medium; ledger line `rulings-predication-questions-2`): it reads as it does in any statement, and `fill-ask-jobs.md#when` already teaches `har.` as an answer.
- **Item 9, a blank after a known word is allowed** (review later, medium; ledger line `rulings-predication-questions-3`): blank-first stays the usual order.
- **Decision 8, which blanks a citation fills** (autonomous, *Following the grammar*): a citation is a noun, so it fills a blank that asks for a noun and stands alone; `fill-ask-jobs.md#where` and `#whose` teach the reply to a hooked `blar` as the hook and the `bl-` word, so a citation there fills nothing, as before.
- **Item 12, which claims** (autonomous, *Following the grammar*): the page teaches the lone `vul` after a claim for its `/ɡ/` word, and the reader rebuilds only that, so the trace follows the reader.
- **Item 13, the witness** (autonomous): a `differ` pair and a reader test, since no reject witness can name a sentence inside a quote.
- **Item 14, D-80's entry** (autonomous, *Writing*): its example shows the reply after a sentence too; the row's `message` is unchanged.
- **Item 15, the prompt** (autonomous, *Writing*): one error, the one the page teaches.
