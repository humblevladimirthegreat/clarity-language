# Handoff: rulings-predication-questions

**Status:** IN PROGRESS, 2026-12-16, phase 1 (preflight: the work map, no edit yet).

Story `rulings-predication-questions.md`; design `grammar-rulings.md#predication-questions`, worked as `grammar-rulings.md#how` says, with decisions 5 and 8 of `grammar-rulings.md#open-decisions`. The baseline and the `engine-diff` start record were taken at `f88ab8849` (the branch's fork from `main`).

## Work map

Items are the epic's (`grammar-rulings.md#predication-questions`); clusters are below.

- D1 (every repro ran first, already-settled items recorded): holds, phase 1; outputs under **Facts**.
- D2 (item 1, `reserved.identityPlural`): C1, open.
- D3 (item 2, `reserved.identityEnding`): C1, open.
- D4 (item 3, the `/z/` and `/d/` second label): C1, open.
- D5 (item 4, `sentence.gPackage.B` and its key on one section): C1, open.
- D6 (item 5, `yel xazozon.` rejected): C2, open.
- D7 (item 7, `yel zar vowurol. zar.`): C3, open.
- D8 (item 9, `yel zazozon dar vayebel.`): C3, open.
- D9 (item 12, a lone `vul` reply traces `reading.shortReply`): C3, open.
- D10 (item 13, a reply does not reach past a quote): C3, open.
- D11 (item 14, D-80's advice): C3, open.
- D12 (item 15, Fix it 1): C3, open.
- D13 (item 16, `reading.bareQuestion`'s summary): C3, open.
- D14 (decision 5, check-backs with any act word): C2, open.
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

## Closed files

None yet.

## Clusters left

In order. Each commit names its cluster (`rulings-predication-questions C1: …`).

1. **C1, identity (items 1 to 4; D2, D3, D4, D5).** About 20k by `outline --cluster`.
   - `src/grammar/predication/core.ts`: the rows `reserved.identityPlural`, `reserved.identityEnding`, `reserved.identityLabelLetter`, `sentence.gPackage.B`.
   - `src/grammar/joins/lists.ts`: the row `joinlessRun` (line 622) gains the reject witness `zalazun gorel zazozon.` and a cite on `predication.md#identity`.
   - `src/grammar/fill-ask.ts`: the row `shortReplyNoSentence` gains the reject witness `zalazun gorel dazozon.` and a cite on `predication.md#identity`. The file stays open for C3.
   - `docs/grammar/beginner/predication.md` (`#identity`, lines 223 to 309), and the page that teaches item 1's reading (`docs/grammar/intermediate/label-reach.md#identity-endings` or `docs/grammar/intermediate/collectives.md#adjectives-g`).
   - `docs/grammar/beginner/clause.md` (`#extra-nouns`): the generated block of `sentence.gPackage.B` moves here when its home does.
   - `docs/grammar/intermediate/joins.md` (`#right-close`): the generated block of `joinlessRun`, its stamp.
   - Generated: `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md` if it changes.
   - `docs/backlog/agent-decisions.tsv`: a line when item 1 is settled `allowed`.
2. **C2, polar words and check-backs (items 5 and 6, decision 5; D6, D14).** About 45k.
   - `src/grammar/questions/polar.ts`: `reserved.topicOnlyQuestion` gains a rejection, a message and reject witnesses; a row for the check-back states each act's reading and its classification key; `checkBackBody`'s message no longer names only `yel`.
   - Parser: the topic-only question is rejected where `isLoneTopic` keeps a lone topic (`src/parse/verbless.ts:130`, `enforceVerbless` in `src/parse/enforce-structure.ts:760`); `src/parse/grammar/clause-rules.ts:114` (`leftEdgeTag`) already takes every act word.
   - Reader and solver: the check-back's act applied to the polar answer (`src/interpret/classes.ts`, `src/interpret/translate-links.ts` `talkOf`, the reader's link for `edge:polar`).
   - `docs/grammar/beginner/questions.md` (`#polar-particle`, lines 363 to 494); `docs/grammar/intermediate/polar-inventory.md` (`#check-backs`, lines 294 to 393).
   - `docs/meta/design-decisions.md` (D-31's *Parser:* id), `docs/meta/unassigned-reserved.md` (generated), the doc examples `find.mjs --from REV` lists.
3. **C3, fill-ask and replies (items 7, 9, 12, 13, 14, 15 and 16, decision 8; D7, D8, D9, D10, D11, D12, D13, D15).** About 90k; split at the seam between the reply engine (items 7, 12, 13, decision 8) and the text items (9, 14, 15, 16) if it will not fit, the engine half first.
   - `src/grammar/questions/core.ts`: `link.answer`, `reading.blankAnswer`, `reading.bareQuestion` (summary), the two `prose.pending` entries.
   - `src/grammar/fill-ask.ts`: `reading.shortReply`, `wReplyHostless` (advice), `shortReplyNoSentence` (the quote cite's witness), the `prose.pending` entries on `#what-kind` and a lone `vul`.
   - Parser and reader: `src/parse/construction-trace.ts` (lines 516 to 535, `addReadingConstructions`), `src/parse/resolve.ts` (`fillAnswers`, line 1316), `src/parse/verbless.ts`, `src/interpret/read-reply.ts`, `src/parse/construction-registry.test.ts`.
   - `docs/grammar/beginner/questions.md` (`#fill-ask`, lines 121 to 291; `#fill-all`, lines 330 to 362); `docs/grammar/beginner/fill-ask-jobs.md` (`#what-kind`, `#short-replies`, `#beginner-fix-it`).
   - `docs/meta/design-decisions.md` (D-80's example), `docs/meta/unassigned-reserved.md` (generated), `docs/backlog/agent-decisions.tsv` (item 9, and item 7 if it takes the intuitive branch).
4. **The close (D16, D17, D18, D19, D20, D21, D22).** `grammar-rows --check` on the three row paths, `unassigned-rows --write`, `engine-diff --diff`, `find.mjs --from REV`, the full `verify`, `npm run build`, and a style tail over the grammar prose the story changed.

## Open files

None yet: no file has been edited.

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

**Other facts:**

- The deleted rulings idea is `git show 4a88e3b3c^:docs/backlog/ideas/grammar-tables/grammar-tables-predication-questions-rulings.md`.
- `sentenceBeforeReply` is in `src/parse/verbless.ts:46`, not `resolve.ts`; its callers are `verbless.ts`, `resolve.ts:1354`, `enforce-structure.ts`, `construction-trace.ts` and `src/interpret/read-reply.ts:444`.
- `checkBackBody` already holds `zazozon vowurol. yol yael.` as an accept witness, and its message names `yel`.

## Decisions settled

None yet. Open at preflight, none of them the user's:

1. **Item 1, `gorelx`: `allowed` or `closed`.** Review later (*Meanings*: a reading for an open spelling). Leaning `allowed`: the collective `-x` on `/ɡ/` and IDENTITY are both taught, and the two together read as *the group, as one unit, is the same as the label*.
2. **Item 7, a join `-r` in the answer: rejected or allowed.** Review later if allowed (*New learning*); autonomous if rejected (rule 1 as written). Settled in C3, from what a join `-r` means outside a question.
3. **Item 9, a blank after a known word: allowed.** Review later (rule 1's intuitive branch, as the epic expects), with its ledger line.
4. **Decision 8, which blanks a one-noun citation can fill.** Autonomous (*Following the grammar*): the user's decision says *any blank whose role it can fill*; C3 states the test for that from what a noun's letters are.
5. **Item 13, the witness.** Autonomous: the engine already keeps a reply inside its quote, so C3 picks the witness that shows it.
