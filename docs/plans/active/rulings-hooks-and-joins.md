# Handoff: rulings-hooks-and-joins

**Status:** IN PROGRESS, 2026-12-17, phase 1 done: the first half of C1 (the time landmark and the goodbye) is committed; phase 2 starts at C1b.

Story `rulings-hooks-and-joins.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). Start records: the verify baseline with `--harness` (the `engine-diff` record of the fork from `main`, 905c2998e) and `npm run sweep -- --save`, both taken before the first edit.

## Work map

Clusters run in this order: C1b, C2, C3, C4, C5, C6, C7, C8. C1 was split: its first half (D2, D5) is done, and C1b is the one landmark store (D6). Sizes are `outline --cluster` over the ranges under **Clusters left**; tests, example rewrites and regenerated views come on top.

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | each ruling on its grammar row, page and engine to match; a ledger line for each ruling that is not autonomous | C1b, C2, C3, C4, C5, C6, C7 | open (the two C1 rulings landed) |
| D2 | a free hook's time `blarl` is a time landmark, with a test; `hooked-joins.md#hooked-joins-point-back` names it; ledger line | C1 | holds |
| D3 | the reader hosts an as-of resume's snapshot, `interpreter.md` sentence, the realizer writes a hosted resume bare; round trip on the `as-of.md` examples; ledger line | C2 | open |
| D4 | one A rule in the box on `hooks.md#closed-open`; `same-role-words.md#same-role-words` and its summary follow; the reject witness and the chain reading; *load-bearing* ledger line | C3 | open |
| D5 | a hooked join's point-back after a goodbye with no new landmark is a `reject` witness; `hooked-joins.md#hooked-joins-point-back` says a goodbye ends it | C1 | holds |
| D6 | after `zexual blohahal vezuvel.` a following `er` finds the house, with a test; `in-clause-hooks.md#hook-resume` names the landmarks a free point-back sees | C1b | open |
| D7 | the idea's three sentences are `accept` witnesses of the row that teaches a span after `bl-`, each parsing with the span as the `bl-` word's body | C4 | open |
| D8 | the owning sections teach it with an example each, and say how a mention span and a foreign-name span read after `bl-` | C4 | open |
| D9 | the reader places the span body; round trip on the new examples | C4 | open |
| D10 | the solver reads a group as an *or* option and as a denial item through `grp(Id, K)`; `sweep -- --diff` drops the three `noRow clauseJoin`; fixture with a question each; ledger line | C5 | open |
| D11 | `xual`, `xuel` and `-r` joining two clauses are reject witnesses of an `open` reservation row, rendered into `unassigned-reserved.md`; `joins.md#clause-joins` says they join no clauses | C6 | open |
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
- D5: phase 1. The reject witness `azozon. zazozon vehohel el blohahal. azozon. zerxual vezuvel.` on `hookedJoinUnbound`, the test *a goodbye takes the landmarks out of play*, and the paragraph on `hooked-joins.md#hooked-joins-point-back`. Ledger line 17.

## Closed files

- `src/parse/resolve.test.ts`
- `docs/meta/design-decisions.md`

## Clusters left

1. **C1b, one landmark store** (D6, part of D1; ~20k). A free point-back hook (`er`, `ar`) also sees a hooked join's landmark and a hosted `bl-` landmark, with one set of end events (a new landmark, a goodbye). Ruling to log: the idea's (a), medium, on `hookJob.resume` (or the row that binds a free point-back).
   - `src/parse/discourse-slots.ts:170-205` (the `hookResume` slot; a slot for the hooked join's point-back, or one slot for both), `src/parse/discourse-slots.test.ts`
   - `src/interpret/read.ts:330-350`, `:1165-1200` (`hookResumeLink`: what a free `er` finds)
   - `src/grammar/hooks/in-clause.ts:82-170` (`hookJob.resume`), `src/grammar/hooks/joined.ts:514-530` (`resolve.landmark.bound`, only if its cite's sentence is reworded)
   - tests: `src/interpret/read.test.ts:1040-1100` (the test D6 asks for: after `zexual blohahal vezuvel.`, `zalazun vehohel er.` links to the house), `src/parse/discourse-slots.test.ts:78`
   - consumers of a `hookResume` link's `resumed` detail, to check with a probe: `src/realize/link-resume.ts`, `src/interpret/translate-links.ts:103`, `src/mind-map/links.ts:71`
   - pages: `docs/grammar/intermediate/in-clause-hooks.md:217-350` (`#hook-resume`), `docs/grammar/advanced/hooked-joins.md:259` and its summary at `:218`, `docs/grammar/intermediate/word-reach.md:283-383` (only its carry table's rows for the two point-backs), `docs/meta/interpreter.md` (the discourse-slot table, if generated from the slots)
   - `src/grammar/agent-rulings.tsv` (one line)
2. **C2, the as-of resume's snapshot** (D3; ~23k).
   - the reader's site for an `anaphor:asOf` link (find from `src/interpret/read-terms.ts:340-370` and `grep -n "asOf" src/interpret/*.ts`), `src/realize/details-hinge.ts` (whole, 67 lines), `src/realize/meaning.test.ts` or the realizer test that covers a resume
   - `src/grammar/relations/as-of.ts:290-380` (`asOfResumeBound`, `resolve.asOf.bound`), `docs/meta/interpreter.md` (one sentence), `docs/grammar/advanced/as-of.md:31-402` (read only what the stamp's comparison shows)
   - `src/grammar/agent-rulings.tsv` (one line, *flagged*, *tentative*)
3. **C3, the A rule** (D4; ~32k, plus the example rewrites). Taken after C1 and C2, since it is load-bearing and its breakage is the story's widest.
   - `src/parse/enforce-structure.ts:355-410` (`enforceSameRoleWord`, `sameRoleNps`), `:520-545`; `src/interpret/read.ts:380-545` (`sameRoleKey`, `sameRoleMember`, the pairing of a chain)
   - `src/grammar/relations/same-role.ts` (whole, 266 lines), `src/grammar/hooks/core.ts:59-116` (`sentence.unit.hookUnit`, `hookSameRole`, `hookSameRoleStack`), the traits the two families state (`npm test -- src/grammar/traits.test.ts`)
   - pages: `docs/grammar/beginner/hooks.md:205-247` (`#closed-open`, the between-pair box), `docs/grammar/intermediate/same-role-words.md:36-205` (and its agent summary, and the line example of a chain), `docs/grammar/intermediate/in-clause-hooks.md:102-143` (`#parallel-chains`)
   - tests: `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/resolve.test.ts`, `src/interpret/read.test.ts`
   - breakage: `node scripts/find.mjs --word 'raw=abam|abal|alam|alal|erom|erol|ewem|ewel,role=' --count` (102 same-role words on 2026-12-15), then `find.mjs --from HEAD --count` with the rule in the tree
   - `src/grammar/agent-rulings.tsv` (one line, *load-bearing*)
4. **C4, a span as a `bl-` word's body** (D7, D8, D9; ~17k).
   - `src/parse/mark-context.ts:465-525` (`hostedType`), `src/parse/tokens.ts:320-330`, `:445-455` (`WritingSpanB`), `src/parse/enforce-word.ts:175-200` (`enforceLocks`), `src/parse/grammar/np-rules.ts:165-175` (a hosted `/b/` in the grammar)
   - `src/grammar/clause/core.ts:185-280` (`reserved.blAfterRole`, `reserved.blNoHost`, `blListItem`, and the row that teaches a hosted `bl-` word)
   - the reader's hosted term (`src/interpret/read-terms.ts`), the realizer's hosted `/b/`
   - pages: `docs/grammar/beginner/clause.md:420-552` (`#extra-nouns`), `docs/grammar/beginner/spans.md:349-445` (`#pos`), `docs/grammar/beginner/predication.md:223-300` (`#identity`)
   - `src/grammar/agent-rulings.tsv` (two lines: where it is taught, and how the two spans read)
5. **C5, a group in an *or* list or a denial** (D10, D15; ~10k).
   - `src/interpret/translate-links.ts:290-456` (`clauseLists`, `clauseList`), `src/interpret/translate-helpers.ts:1-50` (`RESERVED`), `src/grammar/joins/clauses.ts:185-215` (the `clauseList` solve entries), the row's fixture (per `docs/meta/solver.md#adding-a-row`), `docs/meta/solver.md` (the table line)
   - `src/grammar/agent-rulings.tsv` (one line, *flagged*, *tentative*)
6. **C6, `xual`, `xuel` and `-r` between clauses** (D11; ~11k).
   - `src/grammar/joins/clauses.ts:285-354` (`sequenceSeries`, and a new reservation row), `src/parse/enforce-word.ts:360-380` or the row's own reader, `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`
   - `docs/grammar/beginner/joins.md:864-963` (`#clause-joins`), `docs/meta/unassigned-reserved.md` (by `npm run unassigned-rows -- --write`)
   - before the rejection lands: `node scripts/find.mjs --word 'role=x,raw=xual|xuel|xar' --count` (14 on 2026-12-15), none joining two clauses
   - `src/grammar/agent-rulings.tsv` (one line)
7. **C7, a linker with no sentence before it** (D12, D13, D14; ~27k, plus the example and test rewrites).
   - `src/parse/enforce-structure.ts:870-975` (`enforceVerbless`, where `shortReplyNoSentence` is raised), `src/parse/verbless.ts` (`sentenceBeforeReply`, 46-), `src/grammar/fill-ask.ts:120-165` (`shortReplyNoSentence` and the new row)
   - pages: `docs/grammar/intermediate/sentence-linkers.md:94-172` (`#past-a-period`), `docs/grammar/intermediate/word-reach.md:283-383` (`#past-the-period`), `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md` (D-81, if the rejection takes its reason)
   - breakage: `node scripts/find.mjs --from HEAD --count` with the rejection in the tree, the count recorded here; tests and fixtures under `src` that open a text with a linker, a discourse hook or a polar word (`grep -rlE` first)
   - `src/grammar/agent-rulings.tsv` (one line)
8. **C8, closing checks** (D15, D16, D17, D18, D19, D20): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run grammar-rows -- --check`, `--render --write`, `--rulings`, `--confirm` for each broken stamp, `npm run unassigned-rows -- --check`, `npm run round-trip -- --check`, the style tail (`style-editor`) over the grammar prose the story touched, and the full `verify`.

## Open files

- `docs/grammar/advanced/hooked-joins.md`: C1b rewords line 259 (*A hooked join's kind is wider than a free hook's*) and the same clause of the agent summary at line 218, once a free point-back sees the same landmarks; then `grammar-rows -- --render --write`, `--confirm hooked-joins.md#hooked-joins-point-back` and `npm run page-readers -- --write`. Its goodbye paragraph (269-275) and the time landmarks (line 378, summary at 278) are done.
- `src/parse/resolve.ts`: its C1 edits are done and tested. C1b touches it only if the one store is read from the parser's `ctx.landmarks` (say through `ResolveInfo`); C7 reads `sentenceBeforeReply` there at about line 1361 and may not need an edit.
- `src/grammar/hooks/joined.ts`: `hookedJoinUnbound` (499-520) is done; C1b may reword `resolve.landmark.bound`.
- `src/grammar/agent-rulings.tsv`: lines 16 and 17 are this story's; each later cluster appends its own.

## Facts

- **Probes before any edit** (2026-12-17, `node scripts/parse.mjs --rejections`):
  - `zazozon vowurol ul blarl zalazun vezuvel. zahelan hurxal vowurol.` and the same with `el blarl`, `al blarl`: each `hookedJoinUnbound` on `hurxal` (the free hook's `blarl` is no time landmark).
  - `zazozon dodozel abam zahelan vayebel.`, `zazozon abam zahelan abam zalazun vowurol.` and `zuvayal am zazozon ul zalazun vowurol.` parse.
  - `zexual blohahal vezuvel. zalazun vehohel er.` parses, and `azozon. zexual blohahal vezuvel. azozon. zerxual vowurol.` parses (the point-back carries past the goodbye).
  - `zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.`, `zazozon gorel bl@<Sam>.`: each `blNoHost`; `zazozon vowurol b@<Sam>.` parses.
  - `zazozon vowurol xual zalazun veruvol.`, `… xuel …`, `… xar …` parse (*everything but*, *anything but*, *something*).
  - `yaol.`, `xezem zazozon vehohel.`, `om zazozon vehohel.`, `zazozon vowurol. azozon. xezem zazozon vehohel.` and `zalazun d[ xezem zazozon vehohel ] varuyol.` parse.
- **What phase 1 changed in `src/parse/resolve.ts`.** `Ctx.hookLandmarks` is a `Map<LexWord, boolean>`: an extra-noun hook's `/b/` head, with whether the hook reads it as a time (`TIME_HOOKS` of `src/parse/series.ts` has the hook's form, and the head is a forward stand-in, `isStandIn`). `noteLandmark` pushes it on `ctx.landmarks` with that `time`. `enterMove` empties `ctx.landmarks` on the first move after a goodbye when `endsAt("hookResume", "goodbye")`, so the `hookResume` slot row already governs both point-backs' goodbye; C1b rewrites that row's `what`, `setBy` and `readBy` to name both.
- **Checks at the end of phase 1.** `find.mjs --from HEAD --count` after the two C1 rulings: 1 (the goodbye example on `hooked-joins.md`, rewritten to name a new landmark after the goodbye). `engine-diff -- --diff`: only that example's old and new text, added and removed. A prose example cannot be marked as an error outside a checkpoint's **Fix it** (`<!-- lint: error -->`, `grammar-docs.md` on marking Ageben), so a rejected sentence is shown as a row's reject witness and described in prose.
- **After a row or page edit**, in this order: `grammar-rows -- --check FILE`, commit the hand work, `grammar-rows -- --render --write`, `--confirm PAGE#ID` for each stamp it names, `npm run page-readers -- --write` (a new cite changes the page's read-by counts, and the full verify fails on a stale block), then commit the tools' output.
- **Where each point-back is bound.** A hooked join's (`zerxual`, `hurxal`) in the parser's resolve (`bindLandmark` over `ctx.landmarks`, which `enterMove` does not clear at a goodbye); a free hook's (`er`, `ar`) in the reader (`hookResumeLink` in `src/interpret/read.ts`, over the `hookResume` slot of `src/parse/discourse-slots.ts`, which ends at a new value and a goodbye).
- **Block examples that open with an `/x/` linker** are few (a rough `grep` of `` > `x… `` lines finds about 20, most of them `/x/` vocatives and list labels), so C7's breakage is expected mostly in inline forms and in tests.
- **`design-decisions.md:202`** lists the time landmarks a time point-back takes (a time hinge's `bl-` word, an `/h/` hooked join's landmark, a `blarl` in either); C1 adds the `blarl` of a free hook with a time reading, which keeps the entry's reason (the syntax marks the time).

## Decisions settled

- **A free hook's time `blarl`** (C1, `rule-covers`, medium; ledger line 16): confirmed as the story rules. A noun after a free hook stays no time (`zazozon vowurol ul blohahal. zahelan hurxal vowurol.` is a reject witness), which keeps the reason of the `design-decisions.md` note on time readings.
- **A goodbye ends a hooked join's point-back** (C1, `precedent`, high, *load-bearing*; ledger line 17): confirmed as the story rules.
- **Where the new time landmark is named** (autonomous, Writing): on `hooked-joins.md#hooked-joins-time`, the one place the page lists the time landmarks; `#hooked-joins-point-back` teaches no time reading and the time section applies its rule by link. The row `hookedJoinUnbound` cites both sections.

Still the owner's, none of them the user's:

- **Where a span after `bl-` is taught, and with which examples** (C4): review later (`band` or `new-form`), a ledger line.
- **Whether a mention span and a foreign-name span read alike after `bl-`** (C4): review later (`meaning`, settling rule 2), a ledger line.
- **The as-of resume's snapshot** (C2) and **`grp(Id, K)`** (C5) carry low-confidence recommendations that doing the work settles, so each is *flagged* and *tentative*. Tripwires: for C2, a round trip of an `as-of.md` example fails, or the realizer has to spell the snapshot; for C5, row 8's join has to change, or `sweep -- --diff` shows a move outside the three sentences.
- The other rulings are the story's, each confirmed or changed in its cluster's commit with its ledger line.
