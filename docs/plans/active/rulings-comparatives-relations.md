# Handoff: rulings-comparatives-relations

**Status:** IN PROGRESS, 2026-12-16, phase 3 done: C4 (same-role B), the last code cluster. Phase 4 runs the style tail and lands the story.

Story `rulings-comparatives-relations.md`; design `grammar-rulings.md#comparatives-relations`, worked as `grammar-rulings.md#how` says. The `engine-diff` start record is of the branch's fork from `main` (each phase's `--harness` baseline keeps it).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every repro ran first, batched per tool; items already settled recorded | preflight | holds (the repro under **Facts**) |
| D2 | item 1, rule 2: a person before `om` is an accept witness; `social-ties.md#genitive` says what it means | C2 | holds (C2) |
| D3 | item 2, rule 2: `zazozon gegunum blalazun vowurol.` an accept witness; the page says the same of `gegunum` | C2 | holds (C2) |
| D4 | item 3, rule 6: a likeness on `/h/` after a joined subject distributes | C3 | holds (C3) |
| D5 | item 4, rule 6: a same-role word's B is a member of A's role in the reading | C4 | holds (C4) |
| D6 | item 5, rule 1: an offset as a `/ɡ/` as-of snapshot is rejected | C1 | holds (C1) |
| D7 | item 6, rule 1: two as-of pairs on one noun are rejected | C1 | holds (C1) |
| D8 | item 7, rule 2: a bare person as the snapshot is an accept witness; `as-of.md#as-of` says why it is odd | C1 | holds (C1) |
| D9 | item 8, rule 1: a resume with nothing to resume, or of the other word | C1 | holds: already settled in the tree (**Decisions settled** 2); C1 added the witnesses |
| D10 | item 9, rule 2: a separate `h_#22,7` beside the pair is an accept witness; the page says it repeats the date | C1 | holds (C1) |
| D11 | item 11, rule 3: § *Closed-root endings* of `unassigned-reserved.md` drops the as-of hinges | C1 | holds (C1) |
| D12 | `grammar-rows -- --check` passes for both families; `unassigned-rows -- --write` leaves no diff | each cluster | holds (C1 to C4; again after the style tail if a cite's quote changes) |
| D13 | each section whose rows changed has its stamp confirmed | each cluster | holds (C1 to C4; again after the style tail) |
| D14 | `find.mjs --from REV` lists no broken doc example | C1 | holds: `REV` is the preflight commit (subject *rulings-comparatives-relations: preflight, …*); `find.mjs --from REV --count` gave 0. No later cluster rejects a form |
| D15 | `engine-diff -- --diff` shows only the settled items' changes | each cluster, read at each phase's end | holds for C1 to C4 (the counts under **Facts**); read once more after the style tail |
| D16 | the phase report names each item's rule; item 10 confirmed unchanged | last phase | open: the last phase's report names them; item 10 confirmed (see **Facts**); the rules are in this map |
| D17 | `npm run verify -- --changed` passes | each cluster | holds for C1 to C4; open for the style tail |
| D18 | `npm run build` is clean | each phase's full verify | phase 3's full verify passed; open for the last phase |

## Done items that hold

- D1: phase 1 preflight, the repro output under **Facts**.
- D2 (item 1, rule 2): `zazozon om blalazun vowurol.` is an accept witness of `hookJob.genitive`, which cites the page's new sentence; `grammar-rows -- --prose` gives `social-ties.md` 0 with no verdict, phase 2.
- D3 (item 2, rule 2): `zazozon gegunum blalazun vowurol.` is an accept witness of `sentence.gPackage.B` (`src/grammar/predication/core.ts`), with `social-ties.md#genitive` as a further cite, phase 2.
- D4 (item 3, rule 6): `node scripts/reading.mjs 'zazozon zalazun zal hewem vowurol.'` prints `detail distribute likeness overlay:likeness:h hewem` (`heham`, `hanem`, `hewel` the same); the test *relations.md#likeness: a hosted `/h/` relation with no `bl-` word after a joined subject…* in `src/interpret/read.test.ts`, phase 2.
- D5 (item 4, rule 6): `node scripts/reading.mjs 'zazozon abam zahelan vowurol.' 'zazozon ewem zalazun vowurol.'` prints `detail member time lexReading:sameRole abam of zahelan (named)` and `detail member likeness overlay:likeness:cite ewem of zalazun (named)`; the test *same-role-words.md#same-role-words: a same-role word reads by its own row…* in `src/interpret/read.test.ts`; the rows `token.sameRole` and `overlay.ewem.cite` state it in `reads.classNote` and cite the page's sentences, phase 3.
- D6, D7 (items 5, 6): `asOfOffset` and `asOfPerHost` reject witnesses, `npm run -s grammar-rows -- --check src/grammar/relations/as-of.ts` (0 findings), phase 1.
- D8, D10 (items 7, 9): accept witnesses of `overlay.enam.h`, `overlay.unom.h` and `overlay.enam.th`, each citing the page's new sentence, phase 1.
- D9 (item 8): already settled; its four sentences are witnesses of `asOfResumeUnbound`, phase 1.
- D11 (item 11): § *Closed-root endings* edited, phase 1; `unassigned-rows -- --write` left the page unchanged.
- D14: `node scripts/find.mjs --from REV --count` printed 0 after C1's parser change, phase 1.

## Closed files

- `src/parse/enforce-structure.ts`
- `src/grammar/relations/as-of.ts`
- `docs/grammar/advanced/as-of.md`
- `docs/meta/unassigned-reserved.md`
- `docs/meta/design-decisions.md`
- `src/grammar/relations/core.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/clause/core.ts`
- `docs/grammar/beginner/social-ties.md`
- `docs/grammar/beginner/clause.md`
- `docs/grammar/beginner/relations.md`
- `src/interpret/cli.ts`
- `src/realize/details-relation.ts`
- `src/interpret/read.ts`
- `src/interpret/read.test.ts`
- `src/round-trip/round-trip.test.ts`
- `src/grammar/relations/same-role.ts`
- `src/realize/details-range.ts`
- `src/realize/details-hinge.ts`
- `src/realize/details-likeness.ts`
- `docs/grammar/intermediate/same-role-words.md` (C4 changed only its generated blocks; the style tail has nothing of C4's to read there)

## Clusters left

1. **The style tail, then the landing (D16, D18; D12, D13, D15 and D17 once more if a cite's quote changes).** A `style-editor` over the paragraphs the story changed: `docs/grammar/advanced/as-of.md` § `#as-of` (C1's two sentences: a person as the snapshot, the repeated date) and `docs/grammar/beginner/social-ties.md` (the page lead, the paragraph *After a person, `om` says…* of § `#genitive`, the first paragraph of § `#social-relations`). C4 worded nothing on a page. A reworded sentence a row cites needs its cite's quote edited with it (`hookJob.genitive` in `src/grammar/relations/core.ts`, `sentence.gPackage.B` in `src/grammar/predication/core.ts`, the as-of rows in `src/grammar/relations/as-of.ts`), then the per-cluster check under **Facts**. Then the full verify, and the landing: the report names each item's rule from the work map (item 8 already settled, item 10 confirmed unchanged).

## Open files

None. The style tail edits wording only, in the paragraphs and the cite quotes named under **Clusters left**.

## Facts

**The repro, 2026-12-16, at the fork from `main`**, for the items no cluster changed and for C4:

| Item | Sentence | Output |
|------|----------|--------|
| 4 | `zazozon abam zahelan vowurol.` | `claim verb vowurol \| z zazozon (named)`, `detail hook hookJob:clause abam of zahelan (named)` |
| 4 | `zazozon ewem zalazun vowurol.` | the same shape, `ewem of zalazun` |
| 8 | `zalazun henar vudurul.`, `zalazun thunor thomam vudurul.`, `zalazun wenar gamahum vudurul.` | all `reject asOfResumeUnbound` |
| 8 | `zalazun henam bl_#22,7 vudurul. xazozon hunor vowurol.` | `accept` |
| 10 | `zazozon henam bl_#22,7 hual vozuyel.`, `zazozon hual henam bl_#22,7 vozuyel.`, `zazozon hual vozuyel helam henam bl_#22,7.` | each `frame occasion lexReading:restrictor "hual"` and `detail time overlay:clause_hinge:*:as-of.ledger henam of number bl_#22,7`: the pair is a time detail, not one of the occasions, as the page says. Confirmed unchanged. |

Items 1, 2, 3, 5, 6, 7, 9 and 11 showed their difference at the fork (phase 1's handoff, `git show 9ab5f6b0e:docs/plans/active/rulings-comparatives-relations.md` before any rebase, or the commit *handoff after phase 1*); C1 to C3 settled them.

**What the clusters left, for C4.**
- The check per cluster, in this order: `grammar-rows -- --check FILE`, `grammar-rows -- --prose PAGE`, `lint:ageben -- PAGE`, `lint:agent-summaries`, `grammar-rows -- --render --write`, `grammar-rows -- --confirm PAGE#ID` for each section it lists (again after any later row edit), `page-readers -- --write`, `unassigned-rows -- --write`, `test-doc-reads -- --write` for each test edited, `verify -- --changed`, then `engine-diff -- --diff` in the foreground.
- `engine-diff -- --diff` after C3: 237 differences. 232 `sub: added` (substitutions into the four new inline examples of `as-of.md` and `social-ties.md`), 4 `sub: accept to reject` (a `/ɡ/` as-of word before a signed measure, `asOfOffset`, item 5), and 1 `read: output changed`, `zazozon zalazun zal hewem vowurol.` (item 3). After C4: 250 differences, those and 13 more `read: output changed`, each a doc example with a same-role word (`zazozon abam zahelan vowurol.`, `yel abam zar zazozon vowurol.`, `zazozon vowurol erom vozuyel.`, `yel zar vowurol. zazozon ewem zahelan.` and the like); no `solve` or `realize` line. The style tail changes prose only, so a later diff adds at most `sub` lines for a reworded inline example.
- `node scripts/reading.mjs` now prints a claim detail's `values.role` before its kind (`detail distribute likeness …`, `formatClaim` in `src/interpret/cli.ts`), as it prints a SHARED detail's.
- C3's reading: a claim detail with key `overlay:likeness:h`, `overlay:exchange:h` or `overlay:proxy:h`, no hosted term, in a clause whose `/z/` role is a list with a join word of series `a`, carries `values.role` `distribute`. It stays in `claim.details` (an adverb; the word may sit anywhere in the clause) and has no `shared` link. The solver's program for it is unchanged (**Decisions settled** 8), and the realizer writes a bare `h-GLOSS` for it (`relationDetail`, `likenessDetail`).
- An accept witness only has to parse (`checkWitnesses`, `src/grammar/check.ts`); a `same` pair must read alike and a `differ` pair differently, and `grammar-rows -- --check` runs both.
- A classification key two rows state may carry a `classNote` on one of them only (`overlay.ewem.h` has the note, `overlay.ewel.h` none; the check passed).
- A new solver row or inference has a decision class of its own, by what it derives (`docs/meta/solver.md`, § *Adding a row*): autonomous only when it repeats an existing row's pattern for another key of the same class and `npm run sweep -- --diff` moves no other fixture; the sweep record carries no commit, so `npm run sweep -- --save` runs before the first solver edit.
- A new page sentence with *always*, *never*, *only*, *every* or *no* needs a verdict; C1 and C2 worded theirs without one and cited them.
- The `pending` entries left in `src/grammar/relations/core.ts` are no item of this story: *`om` never names a feeling or trait either…*, the `#social-relations` sentence on a joined subject, and the `relations.md#likeness` sentence on the model event.
- C4's reading: a same-role word's detail has key `lexReading:sameRole` and kind `time` (before, after, while) or key `overlay:likeness:cite` and kind `likeness` (like), anchor on `same-role-words.md`, `values.role` `member` and A's role letter in `values.part` (`v` for two verbs), and hosts B; it stays in `claim.details` (`sameRoleKey`, `sameRoleMember` in `src/interpret/read.ts`). Right after a join word it is SHARED and keeps `distribute`. The realizer writes it through `rangeDetail`, which the `time` and `likeness` realizers hand it to (`isSameRole`, `src/realize/details-range.ts`). `npm run sweep -- --diff` moved no `noRow` count.
- `npm run grammar-rows -- --check` takes files, not folders: name the six files of `src/grammar/relations/` and `src/grammar/comparatives/`.

## Decisions settled

1. **Item 1's witness is spelled `zazozon om blalazun vowurol.`** (autonomous, *following the grammar*). The story and the epic write `balazun`, which `hookPlainLandmark` has rejected since `simplify-hooks-relations-landmarks` (2026-12-11): a hook's landmark is a `bl-` word (`hooks.md#extra-noun`). The `pending` entry of `relations/core.ts` already quotes the `bl-` spelling, and that sentence still shows the difference, so rule 2 applies to it.
2. **Item 8 is already settled, and a resume of the other word stays accepted** (autonomous, *stated by an owner*). **Settled by owner:** `as-of.md#as-of`, *A resume takes the latest pair of its letter, `henam` or `hunom`, in any earlier sentence, by either speaker, until a new pair of that letter replaces it or a goodbye ends the conversation. Its own word says whether you claim the snapshot.* The row `asOfResumeUnbound` cites it and has `zalazun hunom bl_#22,7 vudurul. xazozon henar vowurol.` as an accept witness; the three repros with nothing to resume are rejected. The page sentence the item was logged against is gone, so no difference is left; C1 only adds the item's four sentences as witnesses of that row.
3. **Item 5 takes rule 1's rejecting branch** (autonomous, *following the grammar*): D-10 already says an offset in as-of `/b/` is allowed only on stance as-of, and the page's reason (it would date the thing without saying how you know the date) holds of a noun as of a clause.
4. **Item 6 counts a noun's as-of words, a resume included** (autonomous, *following the grammar*): the clause count (`enforceUnitList`) already counts a resume as a pair, so `… dohahal genam bl_#22,7 gunor …` is rejected with `asOfPerHost`, as two pairs are. The row's message now names the noun.
5. **Items 7 and 9 put their witnesses on the as-of word's own rows** (autonomous, *code shape*): `overlay.enam.h`, `overlay.unom.h` and `overlay.enam.th` cite the page's sentence on a person as the snapshot, and `overlay.enam.h` the sentence on the repeated date.
6. **Item 2's witness is on `sentence.gPackage.B`** (autonomous, *code shape*): `gegunum` has no row in the relations family, and the row that states a `/ɡ/` word with its hosted `bl-` word is `sentence.gPackage.B` in `src/grammar/predication/core.ts`. It gains the witness and `social-ties.md#genitive` as a further cite, so its block's stamp on `clause.md#extra-nouns` was confirmed with the prose unchanged. Item 1's witness is on `hookJob.genitive`.
7. **Item 3's reading is a role on the claim's detail, for every hosted `/h/` relation** (autonomous, *following the grammar*): `relations.md#likeness` says *When the subject is a joined list and no `bl-` word follows, the model is the other members* and *Every hosted relation follows this rule.* The `/h/` word is an adverb, not a SHARED word of the list, so its detail stays the claim's and takes `values.role` `distribute`, the role a SHARED `/ɡ/` relation word has after an `a` join; a join of another series, a joined object and a single subject are left as they were. The rows `overlay.ewem.h`, `overlay.eham.h` and `overlay.anem.h` state it in `reads.classNote` and cite the two sentences.
8. **The solver gains nothing for item 3** (autonomous, *following the grammar*): rule 6 asks for the reading in `reads` or `solve`, and the item is the reader's. On `/ɡ/` the solver's ordered pairs (row 28, `Translator.asOne`) cover only a list with no verb, and `zazozon zalazun zal gewem vowurol.` is left unused by it; an `/h/` word always has a verb. The ordered pairs for the `/h/` word are a new inference with its own class (`docs/meta/solver.md`, § *Adding a row*), written to `docs/backlog/follow-ups.md`.
9. **Item 4's reading is the same-role word's own key and a role on its detail** (autonomous, *following the grammar*): `same-role-words.md#same-role-words` says *B is a second member of A's role, in the same event*, and the class table already gave the word `lexReading:sameRole` and `overlay:likeness:cite`, which the reader never wrote. The detail keeps hosting B, as an in-clause hook's does, and says the membership in `values.role` `member`, the way item 3 says `distribute`; a list term in A's role was not taken, since a later pronoun, a SHARED word and the realizer's join writer all read a role's list as a join.
10. **The solver gains nothing for item 4** (autonomous, *following the grammar*): as decision 8, the item is the reader's. After `zazozon abam zahelan vowurol.` the solver still answers `zahelan vowurol.` with *unknown*; B's own claim is a new inference with its own class (`docs/meta/solver.md`, § *Adding a row*), written to `docs/backlog/follow-ups.md`.
