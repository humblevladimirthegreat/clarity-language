# Handoff: rulings-comparatives-relations

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: the preflight and C1 (as-of). Phase 2 starts at C2.

Story `rulings-comparatives-relations.md`; design `grammar-rulings.md#comparatives-relations`, worked as `grammar-rulings.md#how` says. The `engine-diff` start record was saved by the phase 1 baseline (`--harness`), at the branch's fork from `main`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every repro ran first, batched per tool; items already settled recorded | preflight | holds (the repro under **Facts**) |
| D2 | item 1, rule 2: a person before `om` is an accept witness; `social-ties.md#genitive` says what it means | C2 | open |
| D3 | item 2, rule 2: `zazozon gegunum blalazun vowurol.` an accept witness; the page says the same of `gegunum` | C2 | open |
| D4 | item 3, rule 6: a likeness on `/h/` after a joined subject distributes | C3 | open |
| D5 | item 4, rule 6: a same-role word's B is a member of A's role in the reading | C4 | open |
| D6 | item 5, rule 1: an offset as a `/ɡ/` as-of snapshot is rejected | C1 | holds (C1) |
| D7 | item 6, rule 1: two as-of pairs on one noun are rejected | C1 | holds (C1) |
| D8 | item 7, rule 2: a bare person as the snapshot is an accept witness; `as-of.md#as-of` says why it is odd | C1 | holds (C1) |
| D9 | item 8, rule 1: a resume with nothing to resume, or of the other word | C1 | holds: already settled in the tree (**Decisions settled** 2); C1 added the witnesses |
| D10 | item 9, rule 2: a separate `h_#22,7` beside the pair is an accept witness; the page says it repeats the date | C1 | holds (C1) |
| D11 | item 11, rule 3: § *Closed-root endings* of `unassigned-reserved.md` drops the as-of hinges | C1 | holds (C1) |
| D12 | `grammar-rows -- --check` passes for both families; `unassigned-rows -- --write` leaves no diff | each cluster | open |
| D13 | each section whose rows changed has its stamp confirmed | each cluster | open |
| D14 | `find.mjs --from REV` lists no broken doc example | C1 | holds for C1: `REV` is the preflight commit (subject *rulings-comparatives-relations: preflight, …*; `661edac8a` before any rebase); `find.mjs --from REV --count` gave 0. No later cluster rejects a form |
| D15 | `engine-diff -- --diff` shows only the settled items' changes | each cluster, read at each phase's end | open |
| D16 | the phase report names each item's rule; item 10 confirmed unchanged | last phase | item 10 confirmed (see **Facts**) |
| D17 | `npm run verify -- --changed` passes | each cluster | open |
| D18 | `npm run build` is clean | each phase's full verify | open |

## Done items that hold

- D1: phase 1 preflight, the repro output under **Facts**.
- D6, D7 (items 5, 6): `asOfOffset` and `asOfPerHost` reject witnesses, `npm run -s grammar-rows -- --check src/grammar/relations/as-of.ts` (0 findings), phase 1.
- D8, D10 (items 7, 9): accept witnesses of `overlay.enam.h`, `overlay.unom.h` and `overlay.enam.th`, each citing the page's new sentence; `grammar-rows -- --prose` gives `as-of.md` 0 pending and 0 with no verdict, phase 1.
- D9 (item 8): already settled; its four sentences are witnesses of `asOfResumeUnbound`, phase 1.
- D11 (item 11): § *Closed-root endings* edited, phase 1; `unassigned-rows -- --write` left the page unchanged.
- D14: `node scripts/find.mjs --from REV --count`, `REV` the preflight commit, printed 0 after C1's parser change, phase 1.

## Closed files

- `src/parse/enforce-structure.ts`
- `src/grammar/relations/as-of.ts`
- `docs/grammar/advanced/as-of.md`
- `docs/meta/unassigned-reserved.md`
- `docs/meta/design-decisions.md`

## Clusters left

In order. C2 shares no file with the others; C3 and C4 share the reader and are taken one after the other. Every cluster ends with D12, D13, D15 and D17 for its own rows (`grammar-rows -- --check`, `unassigned-rows -- --write`, the confirmed stamps, `engine-diff -- --diff`, `verify -- --changed`); they hold for the story when C4 ends, with D16 (the report) and D18 (the build of the last full verify).

1. **C2, whose (items 1, 2; D2, D3; its part of D12, D13, D15, D17).** About 6k to read.
   - `src/grammar/relations/core.ts` (row `hookJob.genitive` at 265, the `pending` entries at 347 to 366)
   - `docs/grammar/beginner/social-ties.md` (the page lead at 30, § `#genitive` at 151 and its summary at 33, § `#social-relations` at 171 and its summary, the practice at 339 to 373 where it rests on the old sentence); after the edit, `page-readers -- --write` for its read-by block
2. **C3, likeness on `/h/` (item 3; D4; its part of D12, D13, D15, D17).** Size from the map only: the slices below are about 8k; the solver and realizer sites are not yet sized.
   - `src/interpret/read.ts` (the SHARED `distribute` detail near 387 to 401)
   - `src/grammar/clause/core.ts` (row `overlay.ewem.h` at 210), `src/grammar/relations/core.ts` (rows `overlay.eham.h`, `overlay.anem.h`, `overlay.ewel.h`; cite `relations.md#likeness`, *Every hosted relation follows this rule.*)
   - `src/grammar/joins/structure.ts` (the SHARED rows near 240)
   - `src/interpret/translate.ts` (1173, 1255, 1292: the `distribute` details the solver encodes), `src/interpret/translate-helpers.ts` (321)
   - `docs/grammar/beginner/relations.md` (§ `#likeness`, the sentence at 144, the stamp), the reader's and the realizer's tests, the round-trip corpora
3. **C4, same-role B (item 4; D5; the last part of D12, D13, D15, D17, then D16 and D18).** Size from the map only.
   - `src/interpret/read.ts` (the `hookJob:clause` detail near 493), `src/interpret/classes.ts` (`lexReading:sameRole`), `src/interpret/read-reply.ts` (442)
   - `src/grammar/relations/same-role.ts` (rows `token.sameRole`, `sentence.unit.sameRolePair` and its two parts: `reads`, `reader`, `solve`)
   - `src/interpret/translate.ts`, `src/realize/` (`claim.ts`, `meaning.ts`, `details.ts`, `body-order.ts`: where a same-role word is written back)
   - `docs/grammar/intermediate/same-role-words.md` (§ `#same-role-words`, the stamp), `src/interpret/read.test.ts`, `src/round-trip/round-trip.test.ts`

## Open files

None.

## Facts

**The repro, 2026-12-16, at the fork from `main`** (`npm run -s rejection-of`, `node scripts/parse.mjs --check-lexicon`, `node scripts/reading.mjs`, one call each):

| Item | Sentence | Output |
|------|----------|--------|
| 1 | `zazozon om balazun vowurol.` | `reject hookPlainLandmark` (the epic's spelling; a plain `/b/` after a hook) |
| 1 | `zazozon om blalazun vowurol.` | `accept`, `[z-Azozon \| [used-by \| bl-Alazun]] \| v-walk` |
| 2 | `zazozon gegunum blalazun vowurol.` | `accept`, `[z-Azozon \| [g-ownership \| bl-Alazun]] \| v-walk` |
| 3 | `zazozon zalazun zal hewem vowurol.` | `claim verb vowurol \| z list zal(…)`, `detail likeness overlay:likeness:h hewem`: no model, no distribute (`heham`, `hanem` the same, as `detail relation`) |
| 3 | `zazozon zalazun zal gewem vowurol.` | `… shared distribute likeness overlay:likeness:g gewem`, `link shared shared:distribute "zal"` |
| 4 | `zazozon abam zahelan vowurol.` | `claim verb vowurol \| z zazozon (named)`, `detail hook hookJob:clause abam of zahelan (named)` |
| 4 | `zazozon ewem zalazun vowurol.` | the same shape, `ewem of zalazun` |
| 5 | `zalazun dohahal genam blrul vudurul.`, `… genam blazurom grugel vudurul.` | both `accept` |
| 6 | `zalazun dohahal genam bl_#22,7 gunom bl_#23,7 vudurul.` | `accept` |
| 7 | `zazozon henam blalazun vehohel.`, `zazozon hunom blalazun vehohel.`, `zazozon thenam blalazun thomam vehohel.` | all `accept` |
| 8 | `zalazun henar vudurul.`, `zalazun thunor thomam vudurul.`, `zalazun wenar gamahum vudurul.` | all `reject asOfResumeUnbound` |
| 8 | `zalazun henam bl_#22,7 vudurul. xazozon hunor vowurol.` | `accept` |
| 9 | `zazozon henam bl_#22,7 h_#22,7 vehohel.` | `accept`; `detail time … henam of number bl_#22,7`, `detail adverb lexReading:number h_#22,7` |
| 10 | `zazozon henam bl_#22,7 hual vozuyel.`, `zazozon hual henam bl_#22,7 vozuyel.`, `zazozon hual vozuyel helam henam bl_#22,7.` | each `frame occasion lexReading:restrictor "hual"` and `detail time overlay:clause_hinge:*:as-of.ledger henam of number bl_#22,7`: the pair is a time detail, not one of the occasions, as the page says. Confirmed unchanged. |
| 11 | `zazozon henal vowurol.` and the other five | `accept`, `h-ledger`, `h-bookmark`, `th-ledger`, `th-bookmark`, `g-ledger`, `g-bookmark` |

**Further probes for item 6** (`rejection-of`): `… dohahal genam bl_#22,7 genam bl_#23,7 …`, `… genam bl_#22,7 gelazem gunom bl_#23,7 …`, `… genam bl_#22,7 gunor …` and `… dohahal genar gunor …` are all accepted today; `zalazun wenam b_#22,7 wunom b_#23,7 gamahum vudurul.` is already a `SentenceParseError`. For item 5, `… dohahal gunom blral …` and `… genam blazurom gragel …` are accepted too; `… genam blazurom …` (no sign) stays accepted, as `zalazun henam blazurom vudurul.` is on `/h/`.

**Measured breakage** (`node scripts/find.mjs --batch … --count`): 5 doc examples hold a `/ɡ/` as-of pair, all in `as-of.md`, each with a date; none has an offset, and none has two as-of words on one noun. Items 5 and 6 break no doc example. 48 examples hold `om` before a `/b/` word; items 1 and 2 reject nothing.

**What C1 left, for the clusters to come.**
- The check per cluster, in this order, as C1 ran it: `grammar-rows -- --check FILE`, `grammar-rows -- --prose PAGE`, `lint:ageben -- PAGE`, `lint:agent-summaries`, `grammar-rows -- --render --write`, `grammar-rows -- --confirm PAGE#ID` (again after any later row edit), `page-readers -- --write` (a new cite changes the page's read-by count), `verify -- --changed`, then `engine-diff -- --diff` in the foreground.
- A slot with `set: "overlay.clauseHinge"` and no `root` adds a `form` line to the page's block for every hinge on each of its letters; give a new letter its own slot with a `root`.
- `engine-diff -- --diff` after C1: 164 differences, 160 `sub: added` (substitutions into the two new inline examples of `as-of.md`) and 4 `sub: accept to reject`, each a `/ɡ/` as-of word before a signed measure, now `asOfOffset` (item 5). Any other line in a later diff is that cluster's.
- The `pending` entries C2 clears, in `relations/core.ts`: *`om` never takes a person on the left…*, *`gegunum` never does either…* and the `#social-relations` sentence *…which never takes a person on its left.* The entry *`om` never names a feeling or trait either…* is no item of this story and stays.
- `gegunum` has no row in the relations family: it is a plain lexicon word hosting a `bl-` word. C2 chooses the row that carries item 2's witness, with a cite of the page's new sentence (rule 2, as C1 did for the person snapshot on `overlay.enam.h`).
- A new page sentence with *always*, *never*, *only*, *every* or *no* needs a verdict; C1 worded items 7 and 9 without one of them and cited both.
- The story touches grammar prose (`as-of.md` § `#as-of`, and C2's page), so the last phase ends with a style tail (`style-editor`) over the paragraphs the story changed, before its full verify.

## Decisions settled

1. **Item 1's witness is spelled `zazozon om blalazun vowurol.`** (autonomous, *following the grammar*). The story and the epic write `balazun`, which `hookPlainLandmark` has rejected since `simplify-hooks-relations-landmarks` (2026-12-11): a hook's landmark is a `bl-` word (`hooks.md#extra-noun`). The `pending` entry of `relations/core.ts` already quotes the `bl-` spelling, and that sentence still shows the difference, so rule 2 applies to it.
2. **Item 8 is already settled, and a resume of the other word stays accepted** (autonomous, *stated by an owner*). **Settled by owner:** `as-of.md#as-of`, *A resume takes the latest pair of its letter, `henam` or `hunom`, in any earlier sentence, by either speaker, until a new pair of that letter replaces it or a goodbye ends the conversation. Its own word says whether you claim the snapshot.* The row `asOfResumeUnbound` cites it and has `zalazun hunom bl_#22,7 vudurul. xazozon henar vowurol.` as an accept witness; the three repros with nothing to resume are rejected. The page sentence the item was logged against is gone, so no difference is left; C1 only adds the item's four sentences as witnesses of that row.
3. **Item 5 takes rule 1's rejecting branch** (autonomous, *following the grammar*): D-10 already says an offset in as-of `/b/` is allowed only on stance as-of, and the page's reason (it would date the thing without saying how you know the date) holds of a noun as of a clause.
4. **Item 6 counts a noun's as-of words, a resume included** (autonomous, *following the grammar*): the clause count (`enforceUnitList`) already counts a resume as a pair, so `… dohahal genam bl_#22,7 gunor …` is rejected with `asOfPerHost`, as two pairs are. The row's message now names the noun.
5. **Items 7 and 9 put their witnesses on the as-of word's own rows** (autonomous, *code shape*): `overlay.enam.h`, `overlay.unom.h` and `overlay.enam.th` cite the page's sentence on a person as the snapshot, and `overlay.enam.h` the sentence on the repeated date.
