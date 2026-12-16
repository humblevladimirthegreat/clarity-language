# Handoff: rulings-predication-questions

**Status:** IN PROGRESS, 2026-12-16, phase 2 done: C1 (identity) and C2 (polar words and check-backs) are committed; C3 is left.

Story `rulings-predication-questions.md`; design `grammar-rulings.md#predication-questions`, worked as `grammar-rulings.md#how` says, with decisions 5 and 8 of `grammar-rulings.md#open-decisions`. The baseline and the `engine-diff` start record were taken at `f88ab8849` (the branch's fork from `main`).

## Work map

Items are the epic's (`grammar-rulings.md#predication-questions`); clusters are below.

- D1 (every repro ran first, already-settled items recorded): holds, phase 1; outputs under **Facts**.
- D2 (item 1, `reserved.identityPlural`): C1, holds.
- D3 (item 2, `reserved.identityEnding`): C1, holds.
- D4 (item 3, the `/z/` and `/d/` second label): C1, holds.
- D5 (item 4, `sentence.gPackage.B` and its key on one section): C1, holds.
- D6 (item 5, `yel xazozon.` rejected): C2, holds.
- D7 (item 7, `yel zar vowurol. zar.`): C3, open.
- D8 (item 9, `yel zazozon dar vayebel.`): C3, open.
- D9 (item 12, a lone `vul` reply traces `reading.shortReply`): C3, open.
- D10 (item 13, a reply does not reach past a quote): C3, open.
- D11 (item 14, D-80's advice): C3, open.
- D12 (item 15, Fix it 1): C3, open.
- D13 (item 16, `reading.bareQuestion`'s summary): C3, open.
- D14 (decision 5, check-backs with any act word): C2, holds.
- D15 (decision 8, citation answers to blanks): C3, open.
- D16 (`grammar-rows --check` for the three row paths, `unassigned-rows --write` with no diff): each cluster, then the last phase.
- D17 (stamps confirmed): each cluster.
- D18 (`find.mjs --from REV` lists no broken doc example): C2 and C3, the clusters that change the parser.
- D19 (`engine-diff --diff` shows only the settled items): each cluster, then the last phase.
- D20 (the phase report names each item's rule; item 6 confirmed unchanged): the last phase; item 6 is confirmed under **Facts**.
- D21 (`npm run verify -- --changed` passes): each cluster.
- D22 (`npm run build` is clean): the last phase.

## Done items that hold

- D1: phase 1 ran one `parse.mjs` call, one `rejection-of` call and one `reading.mjs` call over every item's repro. No item is already settled but item 6, which the epic marks *no change*.
- D2: phase 1, rule 3. `-x` on `gorel` is `allowed`; `grammar-rows --check` passes with `zalazun zazozon zal gorelx blagayulx.` an accept witness of `overlay.orel.g`. The row `reserved.identityPlural` is gone, not `allowed` as the Done item words it (see **Facts**).
- D3: phase 1, rule 3. `reserved.identityEnding` is `closed` under D-33 with `noSpelling`, and two `differ` pairs show `goren` and `gorer` do not read as IDENTITY.
- D4: phase 1, rule 4. `zalazun gorel zazozon.` is a reject witness of `joinlessRun` and `zalazun gorel dazozon.` of `shortReplyNoSentence`; `reserved.identityLabelLetter` is gone.
- D5: phase 1, Text. `sentence.gPackage.B` has no `taughtAt`, so it is homed on its first cite, `clause.md#extra-nouns`, its key's anchor.
- D6: phase 2, rule 3. `yel xazozon.` is a reject witness of `reserved.topicOnlyQuestion` (`closed`, D-31), which raises the new rejection id `topicOnlyQuestion`; `grammar-rows --check src/grammar/questions/polar.ts` passes, and `src/parse/invalid-forms.test.ts` holds the form.
- D14: phase 2, rules 6 and 7. The row `reading.checkBack` states the check-back for every act word, with its key `edge:force`; `polar-inventory.md#check-backs` teaches `yal`, `yol` and `yul`; `src/parse/scope.test.ts` and `src/parse/construction-registry.test.ts` hold it.

## Closed files

- `src/grammar/predication/core.ts`
- `src/grammar/joins/lists.ts`
- `src/realize/details-likeness.ts`
- `docs/grammar/beginner/predication.md`
- `docs/grammar/intermediate/collectives.md`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/beginner/clause.md`
- `src/grammar/questions/polar.ts`
- `src/grammar/render-reserved.ts`
- `src/parse/scope.ts`
- `src/parse/scope.test.ts`
- `src/parse/invalid-forms.test.ts`
- `docs/grammar/intermediate/polar-inventory.md`
- `docs/grammar/intermediate/topic.md`

## Clusters left

In order. Each commit names its cluster (`rulings-predication-questions C3: …`).

1. **C3, fill-ask and replies (items 7, 9, 12, 13, 14, 15 and 16, decision 8; D7, D8, D9, D10, D11, D12, D13, D15).** About 90k; split at the seam between the reply engine (items 7, 12, 13, decision 8) and the text items (9, 14, 15, 16) if it will not fit, the engine half first.
   - `src/grammar/questions/core.ts`: `link.answer`, `reading.blankAnswer`, `reading.bareQuestion` (summary, line 60), the two `prose.pending` entries.
   - `src/grammar/fill-ask.ts`: `reading.shortReply`, `wReplyHostless` (advice), `shortReplyNoSentence` (the quote cite's witness), the `prose.pending` entries on `#what-kind` and a lone `vul`.
   - Parser and reader: `src/parse/construction-trace.ts` (`addReadingConstructions`, lines 513 to 540), `src/parse/resolve.ts` (`fillAnswers`, line 1316), `src/parse/verbless.ts`, `src/interpret/read-reply.ts`, `src/parse/construction-registry.test.ts`.
   - `docs/grammar/beginner/questions.md` (`#fill-ask`, lines 121 to 291; `#fill-all`, lines 330 to 362); `docs/grammar/beginner/fill-ask-jobs.md` (`#what-kind`, `#short-replies`, `#beginner-fix-it`).
   - `docs/meta/design-decisions.md` (D-80's example), `docs/meta/unassigned-reserved.md` (generated), `docs/backlog/agent-decisions.tsv` (item 9, and item 7 if it takes the intuitive branch).
2. **The close (D16, D17, D18, D19, D20, D21, D22).** `grammar-rows --check` on the three row paths, `unassigned-rows --write`, `engine-diff --diff`, `find.mjs --from REV`, the full `verify`, `npm run build`, a style tail over the grammar prose the story changed (`predication.md#identity`, `collectives.md#adjectives-g`, `topic.md#topic`, `polar-inventory.md#check-backs`, and C3's sections), and the follow-up under **Facts**.

## Open files

- `src/grammar/fill-ask.ts`: C1 added the reject witness `zalazun gorel dazozon.` and a cite on the identity section to `shortReplyNoSentence`. C3's edits remain: `reading.shortReply`, `wReplyHostless` (advice), the quote witness, the `prose.pending` entries.
- `docs/grammar/beginner/fill-ask-jobs.md`: C1 only re-rendered the `#short-replies` block and confirmed its stamp. C3's edits remain (`#what-kind`, `#short-replies`, `#beginner-fix-it`).
- `docs/grammar/beginner/questions.md`: C2 re-rendered the `#polar-particle` block (the row `reading.checkBack` is homed there, `reserved.topicOnlyQuestion` left it), confirmed its stamp, and rewrote Ageben → English item 1 of `#beginner-practice` as a bare question (`zahelan dogobal vayebel. yem.`). C3's edits remain: `#fill-ask` (lines 121 to 291), `#fill-all` (lines 330 to 362).
- `src/parse/construction-trace.ts`: C2 changed line 516 only (`reading.checkBack` before `reading.bareQuestion`). C3's edits remain in the same function: `reading.blankAnswer` for a citation answer (the `isGreeting` branch) and `reading.shortReply` for a lone `vul` (the `isLoneDenial` branch).
- `src/parse/verbless.ts`: C2 only exported `isLoneTopic`. C3's edits remain.
- `src/parse/enforce-structure.ts`: C2 added the `topicOnlyQuestion` check at the top of `enforceVerbless`'s body loop (line 762). C3 edits it only if item 7 or decision 8 adds a rejection there.
- `src/parse/construction-registry.test.ts`: C2 added the sample `["zazozon vowurol. yal yaol.", "reading.checkBack"]`. C3 adds its samples (a lone `vul`, a citation answer).
- `docs/meta/design-decisions.md`: C2 changed D-31's *Parser:* ids. C3's edit remains (D-80's example).
- `docs/meta/unassigned-reserved.md`: generated; C3 writes it again.
- `docs/backlog/agent-decisions.tsv`: line `rulings-predication-questions-1`; C3 appends item 9's, and item 7's if it is allowed.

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

Still open, none of them the user's:

1. **Item 7, a join `-r` in the answer: rejected or allowed.** Review later if allowed (*New learning*); autonomous if rejected (rule 1 as written). Settled in C3, from what a join `-r` means outside a question.
2. **Item 9, a blank after a known word: allowed.** Review later (rule 1's intuitive branch, as the epic expects), with its ledger line.
3. **Decision 8, which blanks a one-noun citation can fill.** Autonomous (*Following the grammar*): C3 states the test from what a noun's letters are.
4. **Item 13, the witness.** Autonomous: the engine already keeps a reply inside its quote, so C3 picks the witness that shows it.
