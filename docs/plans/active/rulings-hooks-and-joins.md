# Handoff: rulings-hooks-and-joins

**Status:** IN PROGRESS, 2026-12-17, phase 4 done: C1, C1b, C2, C6 and C3 (the A rule) are committed; phase 5 starts at C4.

Story `rulings-hooks-and-joins.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). Start records: the verify baseline with `--harness` (the `engine-diff` record of the fork from `main`, 905c2998e) and `npm run sweep -- --save`, both taken before the first edit.

## Work map

Clusters run in this order: C4, C5, C7, C8. C1 (D2, D5), C1b (D6), C2 (D3), C6 (D11) and C3 (D4) are done. Sizes are `outline --cluster` over the ranges under **Clusters left**; tests, example rewrites and regenerated views come on top.

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | each ruling on its grammar row, page and engine to match; a ledger line for each ruling that is not autonomous | C1b, C2, C3, C4, C5, C6, C7 | open (the C1, C1b, C2, C6 and C3 rulings landed) |
| D2 | a free hook's time `blarl` is a time landmark, with a test; `hooked-joins.md#hooked-joins-point-back` names it; ledger line | C1 | holds |
| D3 | the reader hosts an as-of resume's snapshot, `interpreter.md` sentence, the realizer writes a hosted resume bare; round trip on the `as-of.md` examples; ledger line | C2 | holds |
| D4 | one A rule in the box on `hooks.md#closed-open`; `same-role-words.md#same-role-words` and its summary follow; the reject witness and the chain reading; *load-bearing* ledger line | C3 | holds |
| D5 | a hooked join's point-back after a goodbye with no new landmark is a `reject` witness; `hooked-joins.md#hooked-joins-point-back` says a goodbye ends it | C1 | holds |
| D6 | after `zexual blohahal vezuvel.` a following `er` finds the house, with a test; `in-clause-hooks.md#hook-resume` names the landmarks a free point-back sees | C1b | holds |
| D7 | the idea's three sentences are `accept` witnesses of the row that teaches a span after `bl-`, each parsing with the span as the `bl-` word's body | C4 | open |
| D8 | the owning sections teach it with an example each, and say how a mention span and a foreign-name span read after `bl-` | C4 | open |
| D9 | the reader places the span body; round trip on the new examples | C4 | open |
| D10 | the solver reads a group as an *or* option and as a denial item through `grp(Id, K)`; `sweep -- --diff` drops the three `noRow clauseJoin`; fixture with a question each; ledger line | C5 | open |
| D11 | `xual`, `xuel` and `-r` joining two clauses are reject witnesses of an `open` reservation row, rendered into `unassigned-reserved.md`; `joins.md#clause-joins` says they join no clauses | C6 | holds |
| D12 | `yaol.` and `xezem zazozon vehohel.` first in a conversation, and a linker, discourse hook or polar word right after a goodbye and at the start of a quote, are `reject` witnesses of the row citing `sentence-linkers.md#past-a-period`; the parser rejects each | C7 | open |
| D13 | `sentence-linkers.md#past-a-period` names the rejection, and `word-reach.md#past-the-period` agrees | C7 | open |
| D14 | each doc example the rejection broke is rewritten or marked as an error | C7 | open |
| D15 | `npm run sweep -- --diff` shows no move but those of this story's solver rows | C5, C8 | open |
| D16 | `npm run engine-diff -- --diff` shows only the differences the rulings name | C8 | open |
| D17 | `grammar-rows -- --check`, `unassigned-rows -- --check` pass, `grammar-rows -- --rulings` reads the ledger lines | C8 | open |
| D18 | `npm run round-trip -- --check` passes | C8 | open |
| D19 | `npm run build` clean, each broken stamp confirmed | C8 | open |
| D20 | `npm run verify -- --changed` passes | C8 | open |

## Done items that hold

- D2: phase 1. `src/parse/resolve.test.ts` (*on /h/, takes a free hook's blarl under a time reading*), the accept witness `zazozon vowurol ul blarl zalazun vezuvel. zahelan hurxal vowurol.` on `hookedJoinUnbound`, and the sentence on `hooked-joins.md#hooked-joins-time`, where the page lists the time landmarks (the point-back section sends there for time; see **Decisions settled**). Ledger line 16.
- D6: phase 2. `src/interpret/read.test.ts` (*a point-back hook sees every landmark a hooked join's point-back sees*), the accept witnesses `zexual blohahal vezuvel. zalazun vehohel er.` and `zahelan vezuvel hewem blogozel. zazozon vuguyol or.` on `hookJob.resume`, and the paragraph and example on `in-clause-hooks.md#hook-resume` (*A landmark is the `bl-` word after an extra-noun hook, or any other `bl-` word that completes the word before it*). Ledger line 18.
- D5: phase 1. The reject witness `azozon. zazozon vehohel el blohahal. azozon. zerxual vezuvel.` on `hookedJoinUnbound`, the test *a goodbye takes the landmarks out of play*, and the paragraph on `hooked-joins.md#hooked-joins-point-back`. Ledger line 17.

- D3: phase 3. `src/interpret/read.test.ts` (*an as-of resume hosts the snapshot of the pair it resumes*), the four resume cases of `src/round-trip/round-trip.test.ts`, the sentence in reader rule 6 of `docs/meta/interpreter.md`, and `round-trip -- --check` (ok 2412 → 2412) with the change in the tree. Ledger line 19, on `resolve.asOf.bound`.
- D11: phase 3. The row `clauseJoinSeries` (`src/grammar/joins/clauses.ts`, status `open`, 13 reject witnesses), its entry in `docs/meta/unassigned-reserved.md`, and the paragraph after the stand-in table on `joins.md#clause-joins`. Ledger line 20.
- D4: phase 4. The reject witnesses `zazozon dodozel abam zahelan vayebel.` (and three more) on `reserved.sameRoleSides`, the accept witness `zazozon abam zahelan abam zalazun vowurol.` on `token.sameRole`, the pair in `src/parse/invalid-forms.test.ts`, the chain assertions of `src/interpret/read.test.ts` (*a same-role word reads by its own row …*), the bullet and the paragraph on `same-role-words.md#same-role-words`, its summary, and the summary of `hooks.md#closed-open`. Ledger line 21, on `token.sameRole`.

## Closed files

- `src/parse/resolve.test.ts`
- `docs/meta/design-decisions.md` (C3 added the A rule to D-66; C7 adds to D-81 if its rejection takes a reason)
- `src/parse/discourse-slots.ts`, `src/parse/discourse-slots.test.ts`
- `docs/grammar/advanced/hooked-joins.md`
- `src/grammar/hooks/joined.ts`
- `src/interpret/read-terms.ts`, `src/realize/details-hinge.ts`, `src/realize/terms.ts`, `src/round-trip/round-trip.test.ts`, `src/grammar/relations/as-of.ts`, `docs/meta/interpreter.md`
- `src/grammar/relations/same-role.ts`, `src/grammar/hooks/core.ts`, `docs/grammar/beginner/hooks.md`, `docs/grammar/intermediate/same-role-words.md`, `src/parse/invalid-forms.test.ts` (C7 adds its own pairs there), `src/lint/word-order.ts`, `src/lint/word-order.test.ts`
- `src/parse/enforce.ts`, `docs/grammar/beginner/joins.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `src/grammar/ids.generated.ts` (by `npm run grammar-sets -- --write`, after any new rejection id)

## Clusters left

1. **C4, a span as a `bl-` word's body** (D7, D8, D9, part of D1, which each cluster through C7 settles for its own rulings; ~17k). By phase 4's measure a cluster costs about three times its `outline --cluster` size in context (C3: 32k sized, about 95k spent).
   - `src/parse/mark-context.ts:465-525` (`hostedType`), `src/parse/tokens.ts:320-330`, `:445-455` (`WritingSpanB`), `src/parse/enforce-word.ts:175-200` (`enforceLocks`), `src/parse/grammar/np-rules.ts:165-175` (a hosted `/b/` in the grammar)
   - `src/grammar/clause/core.ts:185-280` (`reserved.blAfterRole`, `reserved.blNoHost`, `blListItem`, and the row that teaches a hosted `bl-` word)
   - the reader's hosted term (`src/interpret/read-terms.ts`), the realizer's hosted `/b/`
   - pages: `docs/grammar/beginner/clause.md:420-552` (`#extra-nouns`), `docs/grammar/beginner/spans.md:349-445` (`#pos`), `docs/grammar/beginner/predication.md:223-300` (`#identity`)
   - `src/grammar/agent-rulings.tsv` (two lines: where it is taught, and how the two spans read)
2. **C5, a group in an *or* list or a denial** (D10, D15; ~10k).
   - `src/interpret/translate-links.ts:290-456` (`clauseLists`, `clauseList`), `src/interpret/translate-helpers.ts:1-50` (`RESERVED`), `src/grammar/joins/clauses.ts:185-220` (the `clauseList` solve entries; row 62's program text ends *Left: an *or* list or a denial over a group, …*, which C5 rewrites), `src/interpret/accounting.test.ts:41-43` and the last test of `src/interpret/translate-clauses.test.ts` (both pin the group cases as `noRow clauseJoin`, which C5 turns into kept readings with a question each), the row's fixture (per `docs/meta/solver.md#adding-a-row`), `docs/meta/solver.md` (the table line)
   - `src/grammar/agent-rulings.tsv` (one line, *flagged*, *tentative*)
3. **C7, a linker with no sentence before it** (D12, D13, D14; ~27k, plus the example and test rewrites).
   - `src/parse/enforce-structure.ts:870-975` (`enforceVerbless`, where `shortReplyNoSentence` is raised), `src/parse/verbless.ts` (`sentenceBeforeReply`, 46-), `src/grammar/fill-ask.ts:120-165` (`shortReplyNoSentence` and the new row)
   - pages: `docs/grammar/intermediate/sentence-linkers.md:94-172` (`#past-a-period`), `docs/grammar/intermediate/word-reach.md:283-383` (`#past-the-period`), `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md` (D-81, if the rejection takes its reason)
   - breakage: `node scripts/find.mjs --from HEAD --count` with the rejection in the tree, the count recorded here; tests and fixtures under `src` that open a text with a linker, a discourse hook or a polar word (`grep -rlE` first)
   - `src/grammar/agent-rulings.tsv` (one line)
4. **C8, closing checks** (D15, D16, D17, D18, D19, D20): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run grammar-rows -- --check`, `--render --write`, `--rulings`, `--confirm` for each broken stamp, `npm run unassigned-rows -- --check`, `npm run round-trip -- --check`, the style tail (`style-editor`) over the grammar prose the story touched, and the full `verify`.

## Open files

- `src/parse/resolve.ts`: C1 and C1b are done and tested. C7 reads `sentenceBeforeReply` there (find it by name: C1b added about 50 lines above it) and may not need an edit.
- `src/interpret/read.test.ts`: C1b's, C2's and C3's tests are done; C4 adds its own for the span body.
- `src/interpret/translate-links.ts`: C1b changed one line of `resumedDetails`; C5 edits `clauseLists` and `clauseList`.
- `src/grammar/agent-rulings.tsv`: lines 16 to 21 are this story's; each later cluster appends its own.
- `src/grammar/joins/clauses.ts`, `src/interpret/accounting.test.ts`, `src/interpret/translate-clauses.test.ts`: C6's edits are done (the row `clauseJoinSeries`, and the three forms taken out of the two tests); C5 edits the `clauseList` solve entries and the group cases.
- `src/parse/enforce-structure.ts`: C6 added three lines to the `clauseCoord` case (about line 653); C3's edit of `enforceSameRoleWord` is done; C7 edits `enforceVerbless`, about 6 lines lower than its range says.

## Facts

- **Probes before any edit** (2026-12-17, `node scripts/parse.mjs --rejections`):
  - `zazozon vowurol ul blarl zalazun vezuvel. zahelan hurxal vowurol.` and the same with `el blarl`, `al blarl`: each `hookedJoinUnbound` on `hurxal` (the free hook's `blarl` is no time landmark).
  - `zazozon dodozel abam zahelan vayebel.`, `zazozon abam zahelan abam zalazun vowurol.` and `zuvayal am zazozon ul zalazun vowurol.` parse.
  - `zexual blohahal vezuvel. zalazun vehohel er.` parses, and `azozon. zexual blohahal vezuvel. azozon. zerxual vowurol.` parses (the point-back carries past the goodbye).
  - `zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.`, `zazozon gorel bl@<Sam>.`: each `blNoHost`; `zazozon vowurol b@<Sam>.` parses.
  - `zazozon vowurol xual zalazun veruvol.`, `… xuel …`, `… xar …` parse (*everything but*, *anything but*, *something*).
  - `yaol.`, `xezem zazozon vehohel.`, `om zazozon vehohel.`, `zazozon vowurol. azozon. xezem zazozon vehohel.` and `zalazun d[ xezem zazozon vehohel ] varuyol.` parse.
- **What phase 1 changed in `src/parse/resolve.ts`.** `Ctx.hookLandmarks` is a `Map<LexWord, boolean>`: an extra-noun hook's `/b/` head, with whether the hook reads it as a time (`TIME_HOOKS` of `src/parse/series.ts` has the hook's form, and the head is a forward stand-in, `isStandIn`). `noteLandmark` pushes it on `ctx.landmarks` with that `time`. `enterMove` empties `ctx.landmarks` on the first move after a goodbye when `endsAt("hookResume", "goodbye")`, so the `hookResume` slot row already governs both point-backs' goodbye; C1b rewrites that row's `what`, `setBy` and `readBy` to name both.
- **What phase 2 (C1b) changed.** The one store is the parser's `ctx.landmarks` (`src/parse/resolve.ts`), each entry `{ word, time, vowels? }`, `vowels` those of the extra-noun hook that named it. `bindLandmark` binds a free point-back hook there too (`bindPointBack`: the latest landmark, and for a stacked hook the latest with its `vowels` first), and the result is `ResolveInfo.pointBacks?: PointBack[]` (`{ hook, landmark }`, `src/parse/types.ts`), not an `anaphors` entry, so the gloss, the trace and retie read nothing new; a hook with no landmark in play has no entry. `landmarkWords(coord)` (exported from `resolve.ts`) gives the words that name a hook's landmark: the phrase heads before the first join, or a join word that stands alone (`el blar`). The reader (`pointBackLinks(sentences, ctx, …)`, `src/interpret/read.ts`) sets the `hookResume` link's `to` to the sentence holding the landmark word and `resumed` to the extra-noun hook's detail (`Ctx.hookHosts`), or, where no extra-noun hook named the landmark, to a detail of the point-back hook itself hosting the landmark's term; `resumedDetails` then writes that hook on `-l`. The slot row `hookResume` names both point-backs (`readBy.links` has `anaphor anaphor:landmark` too).
- **The goodbye sentence.** `enterMove(ctx, greetings, said)`: when a turn cluster says goodbye, its own sentence (`said`) still reads the landmarks, as the slot's cell says, and the next move empties them (`ctx.goodbyeLeft`, `ctx.landmarksLeaving`). So `alazuxan. zazozon vehohel el blohahal. alazuxan zerxual vezuvel.` parses, and a `zerxual` in the sentence after it is rejected.
- **What phase 3 (C2) changed.** `resumedSnapshot(word, here, detail)` (exported from `src/interpret/read-terms.ts`) sets `detail.hosted` to the resume word's pronoun term (`bind.kind === "asOf"`, antecedent the pair's snapshot term, a number, a thing or a clause) and so adds the reading's `anaphor:asOf` link; it is called for an `/h/` or `/th/` unit word (`read.ts`), a noun's `/ɡ/` word and the `/w/` pair's `slot:asOf` detail (`adjDetail`). The realizer's `isAsOfResume(detail)` (`details-hinge.ts`: ending `r`, gloss `as-of.…`) writes the word bare with its arrow label whatever it hosts. Neither tripwire fired.
- **What phase 3 (C6) changed.** `clauseJoinSeries` is a `word` row with `slotsList: "rejected"` (`ua` / `ue` on `-l` / `-m`, any series on `-r`, all on `/x/`), run at two sites: each link of a `clauseCoord` that has a clause after its join, and the body's linker (a join that opens a sentence). A join word with no clause after it is still a clause of its own (`xual.`, `zazozon vowurol xam xar.`, `xual ul zazozon vowurol.` of `hooks.md`). `find.mjs --from HEAD --count` with the rejection in the tree: 0.
- **`sweep -- --diff` after C2** (against the start record): beside the moves of phases 1 and 2's new examples (`kept` 5374 → 5377, `fragment lexReading:standIn` 172 → 173, `noRow joinSeries:ua` 135 → 136, `unused hookJob:resume` 4 → 5), two readings that were already left move from `unused slot:adj` to `unused anaphor:asOf` (2 → 0, 0 → 2): the `wenar` and `wunor` examples of `as-of.md`, whose first unused part is now the resume's link. No kept reading is left. C8 names this move under D15 as the C2 ruling's, since no solver row made it; C6 was not swept (its forms are in no doc example, so no count moves).
- **Checks at the end of phase 3.** The full `verify` passed (0 new). `engine-diff -- --diff` and `round-trip -- --lower` were not run after C6; C8 runs both.
- **Checks at the end of phase 2.** `find.mjs --from` over the C1b commits: 0 broken. `engine-diff -- --diff`: only examples added and removed (the new `#hook-resume` example, and phase 1's goodbye example), no output changed. `round-trip -- --lower`: ok 2410 → 2412. The full `verify` failed once on `scripts/verify.test.ts` (*runs jobs side by side …*, a job time printed under load), which passes alone and is in `follow-ups.md`.
- **Checks at the end of phase 1.** `find.mjs --from HEAD --count` after the two C1 rulings: 1 (the goodbye example on `hooked-joins.md`, rewritten to name a new landmark after the goodbye). `engine-diff -- --diff`: only that example's old and new text, added and removed. A prose example cannot be marked as an error outside a checkpoint's **Fix it** (`<!-- lint: error -->`, `grammar-docs.md` on marking Ageben), so a rejected sentence is shown as a row's reject witness and described in prose.
- **After a row or page edit**, in this order: `grammar-rows -- --check FILE`, commit the hand work, `grammar-rows -- --render --write`, `--confirm PAGE#ID` for each stamp it names, `npm run page-readers -- --write` (a new cite changes the page's read-by counts, and the full verify fails on a stale block), then commit the tools' output.
- **Block examples that open with an `/x/` linker** are few (a rough `grep` of `` > `x… `` lines finds about 20, most of them `/x/` vocatives and list labels), so C7's breakage is expected mostly in inline forms and in tests.
- **`design-decisions.md:202`** lists the time landmarks a time point-back takes (a time hinge's `bl-` word, an `/h/` hooked join's landmark, a `blarl` in either); C1 adds the `blarl` of a free hook with a time reading, which keeps the entry's reason (the syntax marks the time).
- **What phase 4 (C3) changed.** `enforceSameRoleWord` (`src/parse/enforce-structure.ts`): A is the unit right before the word, with B's role (`unitRole(units[at - 1]) === role`), else `sameRoleSides`; the fronted pair with a blank keeps its A after the pair, only when no phrase of that role stands before the word. The reader and the solver needed no change: each same-role word's detail is the claim's (`values.role` `member`, `values.part` the letter), so a chain already paired each B with the role's first phrase (a probe before the edit: after `zazozon abam zahelan abam zalazun vowurol.`, `? zazozon abam zalazun vowurol.` is *yes* and `? zahelan abam zalazun vowurol.` *unknown*). `src/interpret/read.ts`, `in-clause-hooks.md#parallel-chains` and `src/grammar/hooks/in-clause.ts` were not edited. `hookSameRole` and `token.sameRole` both cite the box's sentence *A is the phrase right before the hook, and it plays the same role as B.* (neither family states `traits`, and `Traits` has no key for the A rule, so the shared cite is where the one rule is stated on the rows). `reserved.sameRoleSides` now cites `same-role-words.md#same-role-words`, so its row block renders there.
- **Breakage of C3.** `find.mjs --from HEAD --count` with the rule in the tree: 1, the answer of practice item 2 on `same-role-words.md` (`zahelan vowuyal davogel erom vowurol.`, now `zahelan davogel vowuyal erom vowurol.`). Between two verbs, the first verb's object, recipient or `/h/` word can no longer stand between it and the word: the object goes before the first verb (default order), the recipient after B (`zalazun vezuyol abam vowurol bahelan.`), an `/h/` word before the first verb or after B; each of these passes the word-order lint. The lint's branch that took such a word into the first verb's slot was dead under the rule and is removed (`src/lint/word-order.ts`), with its test's two forms respelled. The accept witness `zazozon vowurol abam zahelan.` of `reserved.sameRoleExtraNoun.b` is now a reject witness of `reserved.sameRoleSides`, replaced there by `zazozon abam zahelan vowurol.`
- **Checks at the end of phase 4.** The full `verify` failed once on `src/lint/word-order.test.ts` (the two forms above), which was fixed; its rerun and `verify -- --changed` passed. `engine-diff -- --diff`, `sweep -- --diff` and `round-trip -- --lower` were not run after C3 (a new chain example on `same-role-words.md#before-and-after`); C8 runs them. The baseline kept the `engine-diff` start record of the fork from `main` (0e9cdc716, after the runner's rebase).

## Decisions settled

- **A free hook's time `blarl`** (C1, `rule-covers`, medium; ledger line 16): confirmed as the story rules. A noun after a free hook stays no time (`zazozon vowurol ul blohahal. zahelan hurxal vowurol.` is a reject witness), which keeps the reason of the `design-decisions.md` note on time readings.
- **A goodbye ends a hooked join's point-back** (C1, `precedent`, high, *load-bearing*; ledger line 17): confirmed as the story rules.
- **One landmark store** (C1b, `rule-covers`, medium; ledger line 18): confirmed as the story rules, on `hookJob.resume`. What the one store brings with it, each stated on the page or the row: a landmark named earlier in the same sentence or in a clause of a clause join is in play; the goodbye sentence still reads the landmarks for a hooked join as for a free hook; a stacked hook's own-vowels preference looks only at landmarks an extra-noun hook named. `word-reach.md#past-the-period` already says *a landmark* and *the latest landmark* for a hook on `-r`, so C1b left it alone.
- **Where the new time landmark is named** (autonomous, Writing): on `hooked-joins.md#hooked-joins-time`, the one place the page lists the time landmarks; `#hooked-joins-point-back` teaches no time reading and the time section applies its rule by link. The row `hookedJoinUnbound` cites both sections.

- **An as-of resume's snapshot** (C2, `rule-covers`, low, *flagged*, *tentative*; ledger line 19): as the story rules. The hosted term is the resume's own pronoun, as an `/h/` resume's is (`hazuror`), so the reading keeps both ends (reader rule 6) and the solver follows it to the snapshot.
- **`xual`, `xuel` and `-r` between clauses** (C6, `no-reading`, medium; ledger line 20): reserved, *open*. Settled with it, each autonomous (following the ruling): the open forms `xuam` and `xuem` go with their series; a join that opens a sentence joins it to the one before, so the rejection holds there too (`zazozon vowurol. xual zalazun veruvol.`, `xar zalazun veruvol.`); `joins.md` names only the forms it teaches (`xual`, `-r`), and `verb-and-stance-joins.md#vp-clause-forms`, where the `ue` words on `x` are listed, says the same of `ua`, `ue` and `-r`. Three tests that pinned the forms as parsing were changed to match (see **Open files**).
- **One A rule** (C3, `precedent`, medium, *load-bearing*; ledger line 21): confirmed as the story rules, with the rejection under `sameRoleSides` (its message already says *between two phrases of one role*, so no new id, settling rule 4) and its reason added to D-66. Settled with it, each autonomous (following the ruling or Writing): the fronted pair with a blank keeps *the nearest phrase with the blank's role letter after the pair*, which the ruling does not name and no hook has a form for; the box on `hooks.md` keeps its wording, since a Beginner page may not name a same-role word, and its summary says the rule is every between-word's; the chain example and the route join for a line are on `#before-and-after`, where `abam` is homed; forms the ruling rejects that a row or a test held as accepted moved to reject witnesses (see **Facts**), which carries the ruling out and weakens no check.

Still the owner's, none of them the user's:

- **Where a span after `bl-` is taught, and with which examples** (C4): review later (`band` or `new-form`), a ledger line.
- **Whether a mention span and a foreign-name span read alike after `bl-`** (C4): review later (`meaning`, settling rule 2), a ledger line.
- **`grp(Id, K)`** (C5) carries a low-confidence recommendation that doing the work settles, so it is *flagged* and *tentative*. Tripwire: row 8's join has to change, or `sweep -- --diff` shows a move outside the three sentences.
- The other rulings are the story's, each confirmed or changed in its cluster's commit with its ledger line.
