# Handoff: rulings-spans-causation

**Status:** IN PROGRESS, 2026-12-16, phase 4 done: C1, C1b, C2a, C2b and C3 (every item, and decision 4) are committed and green, the full `verify` passed after C3; only C4 (the close) is left. Decision 1 is the user's, (a).

Story `rulings-spans-causation.md`; design `grammar-rulings.md#spans-causation`, worked as `grammar-rulings.md#how` says, with decision 4 of `grammar-rulings.md#open-decisions`.

## Work map

Clusters: **C1** causation (rows, pages, the hinge stack, the closed-hinge `same` pairs), **C2a** islands, **C2b** spans parser (rows, pages, `/y/` spans, loans, topics in an aside, the cite's `-r`), **C3** the solver's aside row, **C4** the close (views, stamps, diffs, full checks).

- D1 (every repro ran first, already-settled items recorded): holds, phase 1; the outputs are under Facts.
- D2 (item 1, rule 4, `glegol y[odoze].` fails with `ySpanType`): C2b, holds, phase 3.
- D3 (item 2, rule 1, `zazozon D<kimchi> vayebel.`): C2b, holds, phase 3; by the user's decision 1 (a) it holds by an accept witness and a `same` pair, with no parser change.
- D4 (item 3, rule 6, a turn with an aside is read and `? zazozon vezuvel.` answered): C3, holds, phase 4.
- D5 (item 4, rule 1, a topic word inside an aside is rejected): C2b, holds, phase 3.
- D6 (item 5, rule 1, a `-r` inside a cite binds nothing outside it, with a witness): C2b, holds, phase 3 (already settled in the reader; the witness and a reader test were added).
- D7 (item 6, rule 1, a clause with two islands is rejected): C2a, holds, phase 2.
- D8 (item 7, rule 4, a nested island is a reject witness of `islandSlotRole`, the section a further cite): C2a, holds, phase 2.
- D9 (item 8, rule 4, a role letter on an island's edge fails with a rejection id): C2a, holds, phase 2.
- D10 (item 9, rule 1 or 2, Fix it 1 of `causation.md`): C1, holds, phase 1.
- D11 (item 10, rule 2, Fix it 1 of `cause.md` teaches its meaning error): C1, holds, phase 1.
- D12 (item 12, rule 2, `zazozon vudurul thahum blalazun.` an accept witness, the page says what it means): C1, holds, phase 1.
- D13 (item 13, rule 5, the `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` against `thewum` read alike): C1, holds, phase 1.
- D14 (item 14, rule 2, `zazozon vudurul thahul blalazun.` an accept witness, `fault.md#fault` says what it means): C1, holds, phase 1.
- D15 (item 15, rule 2, `zazozon vudurul thahul blerulal.` an accept witness, the page says why it contradicts itself): C1, holds, phase 1.
- D16 (decision 4, a hinge stack is rejected with or without a stand-in, `open`): C1 and C1b, holds, phase 2.
- D17 (`grammar-rows --check` passes for both families, `unassigned-rows --write` leaves no diff): C4, open. `--check` passes for all five files after C3 (61 rows, 0 findings); `unassigned-rows -- --write` has not run since C2b.
- D18 (each changed section's stamp confirmed): C4, open. After C3 the one stamp that failed, `spans.md#writing`, is confirmed, and the full `verify` passed.
- D19 (`find.mjs --from REV` lists no broken doc example): C4, open; C3 changed nothing the parser reads, and the count was 0 after C2b.
- D20 (`engine-diff --diff` shows only the settled items' changes): C4, open; the diff after C3 is under Facts, and C4 runs it once more only after an engine edit.
- D21 (the phase report names each item's rule): C4, open.
- D22 (`npm run verify -- --changed` passes): C4, open; it passed on C3 before its commit.
- D23 (`npm run build` is clean): C4, open; the full `verify` after C3, which runs the full build, passed.

## Done items that hold

- D1: phase 1 ran every repro line, batched per tool (one `parse.mjs --check-lexicon` call, one `reading.mjs probe` and one `reading.mjs` call, one `rejection-of` call, `grammar-rows --check` on the five row files). Outputs under Facts.
- D10: Fix it 1 of `causation.md` is `zahelan vozuyel gebem blezalol.`, a meaning error (rule 2); `lint:ageben` passes.
- D11: Fix it 1 of `cause.md` says what the wrong form means (rule 2); the form is an accept witness of `overlay.ewom.th`.
- D12: `zazozon vudurul thahum blalazun.` is an accept witness of `overlay.ahum.th` (`src/grammar/dependents/hinges.ts`), which cites the sentence of `#choosing-a-hinge` (rule 2).
- D13: the `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` pass `grammar-rows --check` (rule 5); `src/interpret/equal.test.ts`.
- D14, D15: both forms are accept witnesses of `overlay.ahul.th`, which cites the two sentences of `fault.md#fault` (rule 2).
- D7: `{ hogugem zazozon } { hogugem dodozel } vayebel.` and `{ hogugem { hogugem zazozon } dodozel } vayebel.` are reject witnesses of the new row `islandPerClause` (rule 1); `src/parse/invalid-forms.test.ts`.
- D8: `islandSlotRole` cites *A clause has at most one island, and islands do not nest.* and keeps its nested reject witness (rule 4).
- D9: `z{ hogugem zazozon } vayebel.`, `{ hogugem zazozon }z vayebel.` and `zazozon th{ … } vayebel.` are reject witnesses of the new row `islandEdgeLetter` (rule 4: a new id, since the word grammar's error names no rule); the pending verdict is gone.
- D16: `npm run engine-diff -- --diff` after C1b shows 294 differences, all in `sub`: 207 accept to `reject hingeStack`, 10 `shortReplyNoSentence` to `hingeStack`, 77 added (the substitutions of C1's new doc examples). No as-of word is in any of them.
- D2: `glegol y[odoze].`, `glegon y[odoze].`, `glegol y<abc>.`, `glegol y@<Sam>.`, `glegon y@[azozon alazun].` and `welazem glegol y[odoze].` are reject witnesses of `ySpanType` (rule 4), which also cites `spans-as-words.md#mention`; `src/parse/invalid-forms.test.ts`.
- D3: `zazozon D<kimchi> vayebel.` is an accept witness of `word.family.foreign`, with a `same` pair against the lowercase spelling, citing the reworded sentence of `spans.md#loans` (rule 1's intuitive branch, the user's decision 1 (a)).
- D5: the new row `asideTopic` (`src/grammar/spans/words.ts`) has eight reject witnesses, `zazozon vowurol th(xodozel zalen gamezem).` first (rule 1); `src/parse/invalid-forms.test.ts`.
- D4: translation row 65 on `token.writingSpanSlot` (`src/grammar/spans/core.ts`): after `zazozon vezuvel th(zalazun vezuvel).` the probe prints `note t:0.0 unit:writingSpan`, `? zazozon vezuvel.` is `yes because t:0.0` and `? zalazun vezuvel.` is `unknown`; `src/interpret/translate-aside.test.ts`, `src/interpret/fixtures/solve-aside.txt` (rule 6).
- D6: `xazozon zalazun d[zazozor vowurol] vezuyol.` is an accept witness of `sentence.npPackage.WritingSpan`, which cites the `-r` sentence of `quote-contents.md#topic-quotes`; `src/interpret/read.test.ts` (*a point-back inside a quote looks only within the quote*) asserts that the `-r` has no antecedent.

## Closed files

`src/grammar/causation/because.ts`, `src/grammar/causation/core.ts`, `src/grammar/dependents/hinges.ts`, `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `docs/meta/interpreter.md` (C3 may edit its classification note), `docs/grammar/beginner/fault.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/intermediate/cause.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/beginner/dependents.md` (its `#hinges` stamp only), `src/grammar/spans/islands.ts`, `docs/grammar/intermediate/scope-islands.md`, `src/parse/enforce-rows.ts`, `src/parse/tokenize.ts`, `src/parse/parse-core.ts`, `src/parse/enforce.ts`, `src/parse/enforce-structure.ts`, `src/grammar/spans/words.ts`, `docs/grammar/intermediate/quote-contents.md`, `docs/grammar/intermediate/spans-as-words.md` (its read-by block only), `src/parse/invalid-forms.test.ts`, `src/interpret/read.test.ts`, `src/grammar/spans/core.ts`, `docs/grammar/beginner/spans.md`, `src/interpret/translate.ts`, `src/interpret/translate-aside.ts`, `src/interpret/translate-aside.test.ts`, `src/interpret/fixtures/solve-aside.txt`, `src/interpret/fixtures/solve-aside.lp`, `src/interpret/match.ts`, `src/interpret/match.test.ts`, `src/interpret/solve-fns.ts`, `src/interpret/solve-fns.test.ts`. Every section whose rows changed so far has its stamp confirmed (`#choosing-a-hinge`, `#scope-islands` in phase 2; `#writing`, `#loans` and `#y-spans` of the spans page in phase 3, where `#topic-quotes` got its first stamp; `#writing` again in phase 4, for row 65).

## Clusters left

1. **C4, the close** (D17, D18, D19, D20, D21, D22, D23). No file of the story is open. What is left to run: `npm run unassigned-rows -- --write` (expect no diff), `node scripts/find.mjs --from REV --count` (REV under Facts; expect 0), then the landing: the phase report names each item's rule (the list under Facts), the full `verify` and `npm run build` after the runner's rebase. `npm run grammar-rows -- --render --write`, `npm run page-readers -- --write`, the `#writing` confirm, `npm run engine-diff -- --diff` and the full `verify` all ran after C3 and are clean; repeat one only after an edit or when the rebase brings a change under it.

## Open files

None. `docs/meta/unassigned-reserved.md` (generated) changes only if C4's `unassigned-rows -- --write` writes, and `scripts/lib/test-doc-reads.json` only if C4 edits a test (`npm run test-doc-reads -- --write FILE`).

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

**Phase 2.**

- `enforceHingeStack(lead: { word; hosted? } | undefined, hinge: { word; hosted?: Hosted })`: an as-of word on either side is no stack unless the second word hosts a stand-in (`thahum thenam blarl …` and `thunor thahum blarl …` stay `hingeStack`, as before C1). Its callers pass the unit, not the word.
- `islandPerClause`: row in `spans/islands.ts`, predicate `clauseHasOneIsland(units)` (`src/parse/enforce-rows.ts`, a key of `UNITS_PREDICATES` and `PREDICATE_FNS`), run by `structureVisitor`'s new `exit` on a clause. It counts islands at any depth of the clause's own units and skips a clause inside, so `zazozon { … } vayebel xal zalazun { … } vayebel.` parses.
- `islandEdgeLetter`: `segmentUtterance` (`src/parse/tokenize.ts`) sets `letter` on an `islandEdge` segment when a bare role letter (`th`, `gl`, or one of `z d b v g h w x y`) is written against the brace; `enforceIslandEdges(text)` (`src/parse/enforce.ts`) throws, called in `parseWithTables` (`src/parse/parse-core.ts`) right after `enforceSpanClosers(text)`.
- `find.mjs --from 35ebf95c6 --count` after C2a: 0. No doc example or substitution meets either island rule (the engine diff did not change).
- A rejection row whose rule is code is `shape: "predicate"` with `rejection`, `predicate` (a key of `PREDICATE_FNS`, `src/interpret/predicate-fns.ts`, with `stays` and `why`), `status: "allowed"`, `message` and a `cite`; `closedSpanBracket` and `islandEdgeLetter` are text-level models.

**Phase 3.**

- **REV for D19 is the fork from `main`** (`git merge-base HEAD main`, `fb759dd68` in phase 3): the runner rebases the branch between phases, so `35ebf95c6` is no longer on it. `node scripts/find.mjs --from fb759dd68 --count` after C2b: 0.
- `npm run engine-diff -- --diff` after C2b: the same 294 differences as after C1b (207 accept to `reject hingeStack`, 10 `shortReplyNoSentence` to `hingeStack`, 77 added), so C2b changed no doc example or substitution. The phase's baseline kept the start record of `487ad823` (its engine inputs match the fork).
- `enforceTurnWordMods` (`src/parse/enforce-structure.ts`) throws `ySpanType` when a call's or a reaction's `glAdjs` hold a word with `reading === "mention"`, before `turnWordModifier` and `turnWordBare`; `welazem y[odoze].`, `welazem y<abc>.` and `y<abc> gelazem.` keep `turnWordBare`. `spans-as-words.md#mention` already taught it (*A mention marker does not go under `/y/`, because a call or a reaction is not about a spelling.*), so no page changed for item 1.
- `enforceAsideTopics(result, parseInside)` (`src/parse/enforce.ts`, a key of `PREDICATE_FNS`): for each aside of `result.resolve.asides` it parses the aside's words with `{ aside }` (`parseIn` in `parse-core.ts`, right after `enforceResult`, so an aside in an aside is reached) and throws `asideTopic` on a body whose `linker` introduces a topic or returns to anything but a sentence linker. Words that do not parse are skipped, the reader's to report. Still accepted inside an aside: a published linker (`xugorom`), a number linker (`xromowal`), `xan`, `xevewom`, `xavedam`, a clause join, `zalen`, a return to a linker (`xugoror` after `xugorom`); an aside inside a cite is not read.
- `sameReadings` never reads a resume as its antecedent (`zazozon vayebel xal zazozor vowurol.` differs from the same sentence with `zazozon`), so no `same` or `differ` pair can witness item 5; the reader test does.
- `topic.md#topic`'s sentence *It never follows a clause join and never sits inside a dependent or an aside.* is still a pending verdict of `src/grammar/topic.ts`, whose `why` names `linkerMidSentence`; `asideTopic` now runs its aside part. That file is the story of `grammar-rulings.md`'s topic family, not this one.

**Phase 4, C3.**

- **Row 65** is the `solve` entry of `token.writingSpanSlot` (`fn: "dropAsides"`, `takes: ["unit:writingSpan"]`), which also cites *That’s why you can drop the aside and the sentence means the same.* `TABLE_ROWS` in `src/interpret/solve-fns.test.ts` is 65.
- `dropAsides(readings): { asides: Map<ReadingId, Detail[]>; restore(): void }` (`src/interpret/translate-aside.ts`, a key of `SOLVE_FNS`) takes every `aside` detail out of the readings in place: on a claim (`th(…)`, `h(…)`), a noun (`ɡ(…)`, `gl(…)`), another detail (`w(…)`), a frame's party or details, at any depth of nested readings. `translate()` calls it before the first reading, pushes each written reading's asides onto `Translation.notes`, and restores in a `finally` after `finish()`. It does not go into a cite (a quote term, or the content of a `unit:writingSpan` frame), and it leaves a predicate that is itself an aside.
- `detailsSubset` (`src/interpret/match.ts`) skips a query detail of kind `aside`, so a question or a fill question with an aside is matched as the same one without it.
- Still left: a predicate aside (`zodozel g(gerulol).`, `noRow unit:writingSpan`), an aside whose words do not parse (`quoteParse unit:writingSpan`), every cite (`noRow unit:writingSpan`). The pending verdicts of `spans/core.ts` on a cite's reading and on what a `w(…)` aside comments on stay pending, their `why` reworded.
- `npm run sweep -- --diff` after C3: `kept 5349 -> 5373`, `noRow unit:writingSpan 99 -> 74`, `noRow edge:force 665 -> 666` (the one doc example `yel zazozon vowurol th(zalazun vezuvel).`, left for its question word once the aside is dropped). No other fixture's golden changed; `solve-aside.lp` is new.
- `npm run engine-diff -- --diff` after C3 (record from `4aef3cd7`): the 294 `sub` differences of C1 and C1b, and 11 `solve: output changed`, each a doc example with an aside (ten to `note t:0.0 unit:writingSpan`, and the `yel` question above).
- **REV for D19** is `git merge-base HEAD main`, as phase 3 says.
- **Rules, for D21:** item 1 rule 4; item 2 rule 1's intuitive branch (the user's decision 1 (a)); item 3 rule 6; item 4 rule 1; item 5 already settled (a witness and a reader test added); item 6 rule 1; items 7 and 8 rule 4; item 9 rule 2; item 10 rule 2; item 12 rule 2; item 13 rule 5; items 14 and 15 rule 2; decision 4 as the user decided, (a).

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
- **The as-of words are left out of the stack rule only where no dependent opens** (autonomous, *Following the grammar*): `as-of.md#as-of` puts a pair or a resume beside the clause's other words and counts it by its own rows, and decision 4 is about condition and cause hinges; a second word that hosts a stand-in was a stack before C1 and stays one, so the engine diff holds only the decision's changes.
- **Item 6 counts per clause, not per sentence** (autonomous, *Following the grammar*): the page says *a clause has at most one island*, so two joined clauses may each hold one, and a clause of an island's group stays `islandClauseNested`'s.
- **Item 8 gets a new id, `islandEdgeLetter`** (autonomous, *Following the grammar*, rule 4's last sentence): the word grammar's error for the lone letter names no rule, so its message would mislead; only a bare role letter glued to a brace raises it (`zazozon {hogugem dodozel} vayebel.` still parses).
- **A mention marker before a `/y/` call is rejected too** (autonomous, *Following the grammar*): `ySpanType`'s row says a mention under `/y/` neither calls nor reacts, and `spans-as-words.md#mention` says the marker does not go under `/y/`, so `glegol y@<Sam>.` and `glegon y@[azozon alazun].`, which parsed, fail with `ySpanType` as the reaction does. No doc example or substitution held one (`find.mjs --seq overlayKind=mention role=y --count` is 0).
- **Item 4 gets a new id, `asideTopic`** (autonomous, *Following the grammar*, rule 4's last sentence): `linkerMidSentence`'s message, *comes only at the start of a sentence*, would mislead, since the topic word opens the aside's own sentence.
- **Item 4, a topic word is one that sets a topic** (autonomous, *Following the grammar*): an introduce or a return of `topic.md#topic`. *Next* and *by the way* (`xan`, `xevewom`, `xavedam`) clear the aside's own copy of the topic and set none, so *(by the way, …)* stays sayable in an aside; nothing an aside binds reaches back out.
- **Item 4 does not read a cite's words** (autonomous, *Following the grammar*): a cite holds the quoted speaker's exact words, and the outer parse rejects nothing inside one.
- **Item 5's witness sits on `sentence.npPackage.WritingSpan`** (autonomous, *Code shape*): no row is about a cite's inside, and that row is the cite as one role of the outer sentence.
- **C2 is split into C2a (islands) and C2b (spans)** (autonomous, *Code shape*): the two share no row file or page, and C2a fit the context left in phase 2.
- **Item 3 is autonomous, as measured** (*Following the grammar*, by `solver.md`'s test for a new row): row 65 adds no predicate and no inference, `sweep --diff` shows only its own `noRow` cleared, and no other fixture's golden changed.
- **Row 65 drops every aside, under all four letters** (autonomous, *Following the grammar*): `spans.md#asides-th` says of the aside as such that *you can drop the aside and the sentence means the same*. A `w(…)` aside used to be written into its word's term as a detail, by no row; now it is dropped as the others are.
- **The row works on the whole log in `translate()`, not as a call in `Translator.reading()`** (autonomous, *Code shape*): a noun with a `ɡ(…)` aside is written again where a later sentence resumes it, and `finish()` matches the pooled claims, so the asides stay out until the program is written and are put back after it.
- **An aside in a query asks nothing in `match()`** (autonomous, *Following the grammar*): the fill job matches the asked claim after `translate()` has put the asides back, and the page's sentence holds for the one-step matcher as it does for the solver.
- **A predicate aside stays left** (autonomous, *Following the grammar*): `zodozel g(gerulol).` without its aside is no sentence (a short reply), so no row of the sentence without it exists to take.
