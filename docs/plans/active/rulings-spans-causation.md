# Handoff: rulings-spans-causation

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: C1 (causation) is committed and green; C1b, C2, C3 and C4 are left. Decision 1 is the user's, (a).

Story `rulings-spans-causation.md`; design `grammar-rulings.md#spans-causation`, worked as `grammar-rulings.md#how` says, with decision 4 of `grammar-rulings.md#open-decisions`.

## Work map

Clusters: **C1** causation (rows, pages, the hinge stack, the closed-hinge `same` pairs), **C2** spans parser (rows, pages, `/y/` spans, loans, topics in an aside, islands), **C3** the solver's aside row, **C4** the close (views, stamps, diffs, full checks).

- D1 (every repro ran first, already-settled items recorded): holds, phase 1; the outputs are under Facts.
- D2 (item 1, rule 4, `glegol y[odoze].` fails with `ySpanType`): C2, open. Today it fails `turnWordBare`.
- D3 (item 2, rule 1, `zazozon D<kimchi> vayebel.`): C2, open; by the user's decision 1 (a) it holds by an accept witness and a `same` pair, with no parser change.
- D4 (item 3, rule 6, a turn with an aside is read and `? zazozon vezuvel.` answered): C3, open.
- D5 (item 4, rule 1, a topic word inside an aside is rejected): C2, open.
- D6 (item 5, rule 1, a `-r` inside a cite binds nothing outside it, with a witness): C2, open. Already settled in the reader (Facts); only the witness is left.
- D7 (item 6, rule 1, a clause with two islands is rejected): C2, open.
- D8 (item 7, rule 4, a nested island is a reject witness of `islandSlotRole`, the section a further cite): C2, open. The witness is already on the row; the cite is left, and one nested shape still parses (Decisions settled).
- D9 (item 8, rule 4, a role letter on an island's edge fails with a rejection id): C2, open.
- D10 (item 9, rule 1 or 2, Fix it 1 of `causation.md`): C1, holds, phase 1.
- D11 (item 10, rule 2, Fix it 1 of `cause.md` teaches its meaning error): C1, holds, phase 1.
- D12 (item 12, rule 2, `zazozon vudurul thahum blalazun.` an accept witness, the page says what it means): C1, holds, phase 1.
- D13 (item 13, rule 5, the `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` against `thewum` read alike): C1, holds, phase 1.
- D14 (item 14, rule 2, `zazozon vudurul thahul blalazun.` an accept witness, `fault.md#fault` says what it means): C1, holds, phase 1.
- D15 (item 15, rule 2, `zazozon vudurul thahul blerulal.` an accept witness, the page says why it contradicts itself): C1, holds, phase 1.
- D16 (decision 4, a hinge stack is rejected with or without a stand-in, `open`): C1, built in phase 1; C1b narrows it (the as-of words), open.
- D17 (`grammar-rows --check` passes for both families, `unassigned-rows --write` leaves no diff): C4, open. `--check` passes for all five files today.
- D18 (each changed section's stamp confirmed): C4, open.
- D19 (`find.mjs --from REV` lists no broken doc example): C4, open; each parser cluster runs it after its change.
- D20 (`engine-diff --diff` shows only the settled items' changes): C4, open; the start baseline of the phase that makes the first edit saves the record (`--harness`).
- D21 (the phase report names each item's rule): C4, open.
- D22 (`npm run verify -- --changed` passes): C4, open.
- D23 (`npm run build` is clean): C4, open.

## Done items that hold

- D1: phase 1 ran every repro line, batched per tool (one `parse.mjs --check-lexicon` call, one `reading.mjs probe` and one `reading.mjs` call, one `rejection-of` call, `grammar-rows --check` on the five row files). Outputs under Facts.
- D10: Fix it 1 of `causation.md` is `zahelan vozuyel gebem blezalol.`, a meaning error (rule 2); `lint:ageben` passes.
- D11: Fix it 1 of `cause.md` says what the wrong form means (rule 2); the form is an accept witness of `overlay.ewom.th`.
- D12: `zazozon vudurul thahum blalazun.` is an accept witness of `overlay.ahum.th` (`src/grammar/dependents/hinges.ts`), which cites the sentence of `#choosing-a-hinge` (rule 2).
- D13: the `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` pass `grammar-rows --check` (rule 5); `src/interpret/equal.test.ts`.
- D14, D15: both forms are accept witnesses of `overlay.ahul.th`, which cites the two sentences of `fault.md#fault` (rule 2).

## Closed files

`src/grammar/causation/because.ts`, `src/grammar/causation/core.ts`, `src/grammar/dependents/hinges.ts`, `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `src/interpret/predicate-fns.ts`, `docs/meta/interpreter.md`, `docs/grammar/beginner/fault.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/intermediate/cause.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/beginner/dependents.md` (its `#hinges` stamp only). The five sections whose rows changed have their stamps confirmed. C1b may add a witness to the `hingeStack` row, in the first file of this list.

## Clusters left

In order. `src/parse/enforce-structure.ts` is in C1 and C2 at ranges that do not meet; C1 leaves it open for C2 (Open files).

1. **C1b, the as-of words in the stack rule** (D16, D20), first, small. `npm run engine-diff -- --diff` after C1 shows 669 differences in the `sub` job (the full list is `tmp/logs/engine-diff.txt`, untracked: run the diff again). Most are the decision's own (`thezem thahum blegewam`, `gebem gabam blugalal`, each a hinge with no `/b/` before another hinge). Not meant: an as-of word is a `clause_hinge` overlay, so `enforceHingeStack` (`src/parse/enforce-structure.ts`, after `enforceHostedStandIn`) now rejects `xazozon thunor thohem vowurol.` and `zalazun thohem henam bl_#22,7 haram vudurul.`, and turns `asOfPerHost` and `asOfResumeUnbound` into `hingeStack` (`zalazun haram henam bl_#22,7 vudurul. …`, `zalazun vobuvul thenar thahum blegewam.`). Read `as-of.md#as-of` by its agent summary, then leave an as-of word (`isAsOfOverlay`, already imported there) out of `enforceHingeStack` on both sides, or only where the page gives the pair a reading; add a witness on `hingeStack` (`because.ts:54-79`) and a line in `src/parse/invalid-forms.test.ts`; run the diff again and read every `sub` class until only the decision's changes are left. Whether a time hinge with no `/b/` before a condition hinge (`haram thohem …`) is a stack is the same question: before C1 the rule rejected it only with a stand-in (`herol thahum blarl`, a reject witness), so it stays rejected.
2. **C2, spans parser** (D2, D3, D5, D6, D7, D8, D9; ~57k).
   - `src/grammar/spans/core.ts:241-259` (`ySpanType`: the comment and the `turnWordBare` witness of item 1), `:326-335` (pending verdicts; `:330` is item 2's), a new row for item 2 by decision 1, a new rejection row for item 4 citing `quote-contents.md#topic-quotes`
   - `src/grammar/spans/words.ts:126-140` (the `quote-contents.md` pending verdicts; item 5's witness on a row that cites the `-r` sentence)
   - `src/grammar/spans/islands.ts:181-194` (`islandSlotRole`: the further cite of item 7), `:242-255` (`islandClauseNested`, which cites the sentence items 6 and 7 share), `:257-283` (the brace rows, beside which item 8's row goes), `:294-296` (the pending verdict item 8 clears), a new rejection row for item 6
   - `src/parse/enforce-structure.ts:405-510` (`enforceUnitList` and the island call at `:505`), `:672-710` (`enforceTurnWordMods`, `enforceIsland`)
   - `src/parse/enforce.ts:255-345` (`diagnoseParseError`'s brace walk, `:271` and `:341-342`, where item 8's id is raised)
   - `src/parse/enforce-word.ts:355-370` (`ySpanType`, the span slot rows)
   - `src/grammar/speech/more-turns.ts:185-208` (`turnWordBare`: its comment names the span case item 1 moves)
   - `docs/grammar/beginner/spans.md:168-201` (`#loans`, item 2), `:202-251` (`#y-spans`, item 1)
   - `docs/grammar/intermediate/quote-contents.md:70-113` (`#topic-quotes`, items 4 and 5)
   - `docs/grammar/intermediate/scope-islands.md:27-173` (`#scope-islands`, items 6 to 8), `:319-331` (Fix it)
   - `src/parse/invalid-forms.test.ts`, `src/grammar/ids.generated.ts` (generated), `docs/meta/unassigned-reserved.md` (generated)
3. **C3, the solver's aside row** (D4; ~29k before its test and fixture).
   - `src/interpret/translate.ts` (the dispatch in `Translator.reading()`), `src/interpret/translate-links.ts:255-290` (row 52, which names an aside), a new `src/interpret/translate-aside.ts` with its test
   - `src/grammar/spans/core.ts:132-153` (`spanSlot.aside`, or `token.writingSpanSlot` at `:47-60`: the row that takes the `solve` entry and its `table` line), `:327-331` (the pending verdicts on a span's reading)
   - `docs/grammar/beginner/spans.md:252-346` (`#asides-th`, read for the meaning; edited only if the stamp's comparison asks)
   - `docs/meta/solver.md` (the translation table's generated line), `docs/meta/interpreter.md` if the classification note changes
   - C3 reopens `src/grammar/spans/core.ts` after C2; take C3 in the same phase as C2, or list the file as open.
4. **C4, the close** (D17, D18, D19, D20, D21, D22, D23; the phase's full `verify` was not run in phase 1): `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-rows -- --confirm` for each section whose stamp fails, `node scripts/find.mjs --from REV`, `npm run engine-diff -- --diff`, the full `verify`, `npm run build`.

## Open files

- `src/parse/enforce-structure.ts`: C1 added `enforceHingeStack` and its two calls (in `enforceUnitList`, and the `npPackage` case of `structureVisitor` for `/ɡ/`); C1b edits it, then C2 at `enforceUnitList`, `enforceTurnWordMods` and `enforceIsland` (the line numbers under C2 moved down by about 10).
- `src/parse/invalid-forms.test.ts`: C1 added two `hingeStack` lines; C1b and C2 add theirs.
- `docs/meta/unassigned-reserved.md` (generated), `scripts/lib/test-doc-reads.json` (record each test you edit).

## Facts

**The repro outputs, 2026-12-16** (saved under `tmp/scratch/rsc/`, which is untracked).

`node scripts/parse.mjs --check-lexicon` and `npm run -s rejection-of`:

| Item | Sentence | Today |
|------|----------|-------|
| 1 | `glegol y[odoze].` | `reject turnWordBare` (*a number cheer or a span under /y/ takes no gl-, /ɡ/, or /w/*); `glegon y[odoze].`, `glegol y<abc>.`, `welazem y[odoze].` and `y[odoze] gelazem.` the same |
| 2 | `zazozon D<kimchi> vayebel.` | accept, `z-Azozon \| d-OPAQUE["kimchi"] \| v-see`; so do `Zazozon vayebel.`, `zazozon dodozeL vayebel.`, `zazozon D[azozon] vezuyol.` and `zazozon vowurol TH(zalazun vezuvel).` |
| 4 | `zazozon vowurol th(xodozel zalen gamezem).` | accept, `th-ASIDE[x-dog \| z-TOPIC \| g-small]`; `h(xodozel zalen gamezem)` the same; a linker in an aside (`th(xugorom zalazun vezuvel)`) and a clause join (`th(zalazun vezuvel xal zahelan vowurol)`) parse and are not topic words |
| 6 | `{ hogugem zazozon } { hogugem dodozel } vayebel.` | accept, two `SCOPE[…]` units |
| 7 | `zazozon { hogugem { hogugem dodozel } } vayebel.` | `reject islandSlotRole` (already a reject witness of the row); `{ hogugem { hogugem zazozon } dodozel } vayebel.` **accepts**, `SCOPE[h-possibility \| SCOPE[h-possibility \| z-Azozon] \| d-dog]` |
| 8 | `z{ hogugem zazozon } vayebel.`, `{ hogugem zazozon }z vayebel.` | `reject WordParseError` (the word `z`), no id |
| 9 | `zahelan vozuyel gebem bezalol.` | accept, `z-Ahelan \| v-sing \| g-only-if \| b-sun`; the reader gives `claim verb vozuyel \| z zahelan \| b bezalol \| pred gebem`, a bare `/ɡ/` hinge as a predicate and the sun as the receiver. `zahelan vozuyel gebem.` is `reject predicateAfterVerb`; `zahelan vozuyel gebem blezalol.` accepts, `[g-only-if \| bl-sun]` |
| 10 | `zuwovol vezohul thewom thahum blalazun.` | accept, `th-CAUSE \| [th-because \| bl-Alazun]` |
| 12 | `zazozon vudurul thahum blalazun.` | accept, `[th-because \| bl-Alazun]` |
| 14 | `zazozon vudurul thahul blalazun.` | accept, `[th-because.fault \| bl-Alazun]` |
| 15 | `zazozon vudurul thahul blerulal.` | accept, `[th-because.fault \| bl-rain]` |
| decision 4 | `zazozon vowurol thahum thebem blerulal.` | accept, `th-because \| [th-only-if \| bl-rain]`; with `blarl zalazun vezuvel` it is `reject hingeStack`. Also accepted with a noun: `thohem thebem blerulal`, `thahum theyom blerulal`, `herol thahum blerulal`. The allowed stacks parse with a noun: `thebem thahum blerulal`, `thebem thahul blerulal`, `thezem thohem blerulal`, `zerulal gebem gahum blugalal.`; `zerulal gahum gebem blugalal.` parses too |

`node scripts/reading.mjs`:

- **Item 3**, `reading.mjs probe`: after `zazozon vezuvel th(zalazun vezuvel).`, `left t:0.0 noRow unit:writingSpan`, and `? zazozon vezuvel.` and `? zalazun vezuvel.` are both `unknown`.
- **Item 5, already settled.** `node scripts/reading.mjs --json 'xazozon zalazun d[zazozor vowurol] vezuyol.'` gives the cite's reading the link `anaphor anaphor:content "zazozor"` with `"bind": { "pronoun": { "at": 0, "text": "zazozor" }, "kind": "content" }` and no `antecedent`, where `zazozon vayebel xal zazozor vowurol.` and `xazozon zazozor vowurol.` give `"antecedent": { "at": 0, "text": "zazozon" }`. The `-r` inside the cite binds nothing outside it; no engine change, only the witness.
- **Item 13.** `reading.mjs probe`: after `zazozon vudurul thewum blerulal.`, `? zazozon vudurul thohel blerulal.` and `? … thebel blerulal.` are both `yes because t:0.0`, so the solver already reads the three alike (`CONDITIONAL`). `grammar-rows --check src/grammar/causation/because.ts` passes because the rows hold no `same` pair yet; the pending verdict at `because.ts:249` says the pair reads differently in the reading check (glosses `iff.enough`, `iff.needed`, `iff`).

`npm run grammar-rows -- --check FILE`: 0 findings for each of `spans/core.ts` (17 rows), `spans/islands.ts` (16), `spans/words.ts` (5), `causation/because.ts` (13), `causation/core.ts` (7). The tool takes files or pages, not a folder.

**Measured before any parser change.**

- Two hinges in a row: `node scripts/find.mjs --seq overlayKind=clause_hinge overlayKind=clause_hinge --count` is 23 examples in 5 files (`because-and-iff.md` 12, `why-allowed.md` 4, `say-reasons.md` 4, `verb-and-stance-joins.md` 2, `say-people-places.md` 1); those listed are the allowed stacks `thebem thahum`, `gebem gahum` and `thezem thohem`.
- Islands: `node scripts/find.mjs --construction '/^sentence\.unit\.islandUnit$/' --count` is 35; no example in `docs/grammar` writes two `{` in one inline code span.
- No doc example has an aside with an `/x/` word inside it.
- Capitals: `node scripts/find.mjs --word 'raw=.*[A-Z].*' --count` is 34, and each one listed is inside `<…>`.

**Phase 1, C1.**

- `enforceHingeStack(lead: { word; hosted? } | undefined, hinge: LexWord)` throws `hingeStack` when `lead` is a hinge with no `/b/` and `hinge` is a hinge, unless the glosses are only-if + because(.*) or although + if. It is the predicate of the `hingeStack` row and a key of `PREDICATE_FNS`; `enforceHostedStandIn` keeps only the hinge before a grounds channel.
- `find.mjs --from 35ebf95c6` after the change: 0 broken examples. `REV` for D19 is `35ebf95c6`, the commit before the first parser change.
- `equal.ts`: a frame's or a detail's `values.gloss` of `iff.enough` or `iff.needed` compares as `{ gloss: "iff", ending: "m" }` (`IFF_CLOSED`). As a `/ɡ/` predicate the word still compares by its own stem (`zerulal gohel blugalal.` differs from `zerulal gewum blugalal.`); a follow-up.
- Rules, for D21: items 9, 10, 12, 14, 15 rule 2; item 13 rule 5; decision 4 as the user decided, (a); item 5 already settled.
- The engine-diff start record is from `8e249203` (the fork from `main`), saved by this phase's baseline.

**Engine facts.**

- `lowerNative` (`src/parse/span-scan.ts:13-35`) reads every capital outside `<…>` as its lowercase letter, citing `phonology.md`; the tokenizer, the word parser, the mind map, the lint and retie call it.
- `enforceTurnWordMods` (`src/parse/enforce-structure.ts:677-690`) throws `turnWordBare` for a described number cheer or `/y/` span; `ySpanType` is a word row run in `enforce-word.ts:362` and names only the bracket `(`.
- `enforceIsland` (`enforce-structure.ts:698-708`) runs per island; nothing counts islands per clause.
- `predicateAfterVerb` (`src/grammar/predication/core.ts:45`, `closed`, D-33) excepts a `/ɡ/` word with a noun right after it, which is why item 9's sentence parses; that row is not this story's.
- The Fix it marker is `<!-- lint: error -->` for every wrong form; `lint:ageben` asks that one which parses read differently from the correction (`translation-exercises.md`). There is no second marker.
- The start baseline of phase 1 ran with `--harness` and passed; a phase after a rebase saves the record again.
- Solver rows: `solver.md#adding-a-row` makes a row autonomous only if `npm run sweep -- --diff` shows only its own `noRow` cleared, so C3 runs `npm run sweep -- --save` before its first edit.

## Decisions settled

- **Item 9 is a meaning error, rule 2** (autonomous, *Following the grammar*). The item teaches which hinge letter hangs the condition on an event; the wrong form parses by `predicateAfterVerb`'s own exception, a row of the predication family, and reads differently from the correction. The wrong form changes one thing, the hinge's letter (`zahelan vozuyel gebem blezalol.`, which parses), and the answer line says what it reads as. The marker stays `<!-- lint: error -->`.
- **The nested island that still parses** (`{ hogugem { hogugem zazozon } dodozel } vayebel.`) is settled with item 6 by rule 1 (autonomous, *Following the grammar*): `scope-islands.md#scope-islands` says *A clause has at most one island, and islands do not nest*, so the new count of islands in a clause counts an island at any depth, and runs after each island's own checks so that `zazozon { hogugem { hogugem dodozel } } vayebel.` keeps `islandSlotRole`.
- **Item 3, what the aside derives** (autonomous by `solver.md#adding-a-row`, if `sweep --diff` shows only its own `noRow` cleared; review later otherwise): the turn reads as it does with the aside dropped, and the aside's content derives nothing, since `spans.md#asides-th` says *you can drop the aside and the sentence means the same* and that a plain word *is part of what you claim* where the aside is a side comment.
- **Item 4, what counts as a topic word** (autonomous, *Following the grammar*): the `/x/` word that sets a topic; a sentence linker or a clause join inside an aside stays allowed, and so does the topic pronoun, which is the speaker's.
- **Decision 1, capitals** (the user's, 2026-12-16): (a). `spans.md#loans` says a capital outside the brackets reads as its lowercase letter; the row citing the sentence is `allowed`, with `zazozon D<kimchi> vayebel.` an accept witness and a `same` pair with `zazozon d<kimchi> vayebel.`; no parser change.
- **Decision 4 reaches `/ɡ/` stacks and a second hinge with no `/b/`** (autonomous, *Following the grammar*): the user's (a) is *a stack is rejected with or without a stand-in*, so `zerulal gahum gebem blugalal.` and `zazozon vowurol thahum thebem.` are reject witnesses too; `gebem gahum` and `thebem thahum.` stay.
- **Item 12's witness sits on `overlay.ahum.th`** in the dependents family (autonomous, *Code shape*): that row is the `/th/` *because* hinge; the causation files hold only its `/ɡ/` form.
- **Item 13 compares, not rewrites** (autonomous, *Following the grammar*): the meaning view keeps `thohel` and `thebel` as written, so the realizer still spells them; only `equal.ts` reads them as `thewum`.
