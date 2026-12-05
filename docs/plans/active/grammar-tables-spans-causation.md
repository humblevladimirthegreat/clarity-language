# Grammar tables: spans and causation

**Status:** IN PROGRESS, 2026-12-05; P1 (surveys and the count reader) done 2026-12-05, next P2; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *the spans and causation families* (the ticket `grammar-tables-spans-causation` of its table under *The queue*): pages spans, spans-as-words, quote-contents, scope-islands, span-nesting, causation, fault, because-and-iff, cause, as [a migration batch](../../meta/grammar-tables.md#batch-template).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`index.ts`](../../../src/grammar/index.ts), [`hinge.ts`](../../../src/grammar/hinge.ts), [`render-reserved.ts`](../../../src/grammar/render-reserved.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`scope.ts`](../../../src/parse/scope.ts), [`scope-profiles.ts`](../../../src/parse/scope-profiles.ts), [`word-slots.csv`](../../../data/word-slots.csv), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-predication-questions.md` has landed. **Order:** the sixth ticket of the queue `grammar-tables.json`, before `grammar-tables-sakes-restrictors`.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) for two families: **spans** (spans, span-nesting, spans-as-words, quote-contents, scope-islands) and **causation** (causation, cause, because-and-iff, fault). Four phases: the surveys and the count reader; the span rows and the first causation rows; the last causation rows with the engines that read the first rows; then the last engines and the end. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks, and the hand entries the reservation rows replace are deleted.

The template asks for about 2.5 phases per five pages, so about 4.5 here; four are planned, as for the last batch's seven pages, since two of these pages have one teaching H3 each. The last batch ran seven pages, 57 ids and 129 absolutes in four phases at 0 or 1 point of the 7-day window each (`usage-window --deltas`: +0, +0, +0, +1, 8 to 13 minutes each). This one has 54 ids with no row and 141 absolutes over 24 teaching H3s. The budget allows 35 phases, so the whole ticket is planned and nothing is carried over.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-spans-causation/<unit-id>.md`. A survey writes a worklist. A row, field or engine unit writes what it changed, and two lists: under **Differences**, each difference between a page and an engine, with its reproduction line and what printed; under **Fields**, each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes, never from another unit's report or diff. Before a row or engine unit launches, the conductor writes its notes (`--notes`): the worklist file and the part it covers, the probe output for each engine site its rows must match, copied from the worklist, and which rules a row already states. No unit surveys engine code first.

From the last batches' runs:

- The conductor writes the ledger lines of the statuses it settles only after the row units that write those rows have merged, since `npm run grammar-rows -- --rulings` refuses a target that is no row id yet.
- Each engine unit saves its `engine-diff` record before its first edit.
- `--page` and `--prose` take the page's file name with `.md` and no folder (`--page spans.md`); without `.md` it prints `0 ids`.
- After deleting a `word-slots.csv` row, the conductor runs `npm run page-readers -- --write`, committed alone, before the full verify, so one full verify is enough.
- `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) fails on `main`, so the baseline holds it. A conductor does not rerun it or check the baseline's commits to make sure the failure isn't its own.
- A row unit's scoped verify lists stale generated blocks and summary lines for the pages it judged; the merge's generators refresh them (the digest says so).
- An engine unit whose worklists put every rule of its sites under **Fields** is left out (the last batch's E3).

The last retro (`tips-from_grammar-tables-predication-questions.md`) named no fix for a plan to carry: its one finding, the tests run twice at a phase end, is the ledger opportunity `tests-run-twice-at-phase-end`, for the user.

### Findings

Measured 2026-12-05 on this worktree. *Ids* is `npm run grammar-rows -- --page PAGE.md`: those named by no row, out of all. *Absolutes* is `--prose PAGE.md`, in cited sections (cited by `hinge.ts` and `knowing/holder.ts`, none backed) and outside them; no page is judged yet. *Teaching H3s* leaves out *Practice*.

| Page | Teaching H3s | Ids with no row | Absolutes | Unassigned entries (`unassigned-reserved.md`) |
|---|---|---|---|---|
| spans | 6 | 14 / 14: `sentence.npPackage.WritingSpan`, `token.writingSpanSlot`, `token.writingSpan`, `word.family.writingSpan`, `word.family.foreign`, `word.reading.unknown`, `span.mark.@`, `span.mark.~`, rejections `spanSlot`, `ySpanType`, class `wordFamily:writingSpan`, `wordFamily:foreign`, `body:fragment`, `unit:writingSpan` | 3 + 20 | § *Spans*: four hand entries (an aside under `/z/` `/d/` `/b/` `/v/` or a cite under `/th/`, open, `spanSlot`; an aside under `/x/`, open, `spanSlot`; a span resume `d[=]`, open, no id; a resume pronoun for a `/v/` span, open, no id); § *Turn words (`/y/`)*: a mention or an aside under `/y/` (open, `ySpanType`) |
| span-nesting | 2 | 1 / 1: rejection `closedSpanBracket` | 0 + 6 | none |
| spans-as-words | 5 | 6 / 6: `sentence.bodyClause.topicMarker`, `span.mark.^@`, `overlay.egol.g`, `overlay.egon.g`, class `lexReading:mention`, `overlay:mention:g` | 0 + 9 | none |
| quote-contents | 2 | 0 / 0 | 1 + 4 | none |
| scope-islands | 1 | 12 / 12: `sentence.unit.islandUnit`, `sentence.islandUnit.IslandOpen`, `.IslandClose`, `.unit`, `tone.scope.island`, rejections `emptyIsland`, `islandOneSlot`, `islandSlotRole`, `islandBinder`, `islandUnclosed`, `islandStrayClose`, class `unit:island` | 0 + 17 | none |
| causation | 2 | 5 / 8: `overlay.ohem.th`, `overlay.ohem.g`, `overlay.ewum.th`, `overlay.ebem.th`, `overlay.ebem.g` | 15 + 16 | the § *Closed-root endings* hand bullets on clause-hinge and CAUSE **-r** / **-l** (Open decision 3) |
| cause | 2 | 2 / 2: `overlay.ewom.th`, `overlay.ewom.w` | 4 + 4 | as causation |
| because-and-iff | 3 | 12 / 12: `overlay.ohel.th`, `.ohel.g`, `.ewum.g`, `.ahum.g`, `.ebel.th`, `.ebel.g`, `.erol.h`, `.erol.g`, `.oval.th`, `.oval.g`, rejection `hingeStack`, class `overlay:clause_hinge:*:while.only` | 10 + 25 | as causation |
| fault | 1 | 2 / 2: `overlay.ahul.th`, `overlay.ahur.th` | 0 + 7 | none |

- **Totals:** 24 teaching H3s (spans 16, causation 8); 54 ids with no row (spans 33, causation 21) and no pair; 141 absolutes (spans 60, causation 81). From the last batches' 1.8 to 3.9 rows per H3, about 45 to 95 rows; from their 0.4 to 0.7 differences per H3, about 10 to 17 differences.
- **Rejection ids** anchored on these pages, all 10 with no status (`npm run grammar-rows -- --statuses`): spans `spanSlot`, `ySpanType`, `closedSpanBracket`, `emptyIsland`, `islandOneSlot`, `islandSlotRole`, `islandBinder`, `islandUnclosed`, `islandStrayClose`; causation `hingeStack`. Only `spanSlot` and `ySpanType` have hand entries (open).
- **Engine sites:** `src/parse/enforce-word.ts`: `spanSlot` (`enforceSpanSlot`, 203 to 211, through the `word-slots.csv` rows `aside span` and `cite, mention or opaque span`, with the `/x/` topic test `isTopicSpan` in code), `ySpanType` (326). `src/parse/enforce-structure.ts`: `hingeStack` (119, 135), `enforceIsland` (681 to 688: `emptyIsland`, `islandBinder`, `islandSlotRole`, `islandOneSlot`, with `islandSlot` at 675 giving a unit's phrase role). `src/parse/enforce.ts`: `closedSpanBracket` (99), `islandStrayClose` and `islandUnclosed` (266 to 269, on the tokens). The `sentence.*` and `token.*` ids are rules of the sentence grammar, which rows state as `placement` rows, as the clause batch did; the `overlay.*` ids are word rows as in `dependents/hinges.ts`. `tone.scope.island` is anchored on `scope-islands.md`, so its row is this batch's though `speech/tone.ts` holds the other tone rows.
- **Counts:** `emptyIsland`, `islandSlotRole` and `islandOneSlot` are counts over the scope `island` (at least one unit; at least one unit with a phrase role; at most one distinct role), which `Count` (`types.ts`) states and the parser does not read. This is the first family that needs decision 6's reader (Open decision 4); `islandBinder` (a walk for an `/h/` word or a join) stays a predicate.
- **`word-slots.csv` rows** these pages own: `aside span` and `cite, mention or opaque span` (`spanSlot`); `scope island` (`islandOneSlot`) is a note, not a letter rule. The conductor deletes a CSV row once a row runs it.
- **Reader and scope tables by hand:** in `src/interpret/classes.ts`, `unit:island` (36), `lexReading:mention` (48), `wordFamily:writingSpan` (63, also made by patterns at 223, a table at 234 and a function at 319), `wordFamily:foreign` (64), `overlay:clause_hinge:*:while.only` (75), `overlay:mention:g` (99), `body:fragment` (146, also a pattern at 192), with `unit:island` also a pattern at 202. In `src/parse/scope.ts`'s `FRAME_KEY_TABLE`: `unit:writingSpan` (55, family `quote`, which has no family row and no profile) and `overlay:cause:th` / `:w` (89, 90), which the `hinge` family row's forms in `hinge.ts` already state. In `src/parse/scope-profiles.ts`, the `hinge` profile (114 to 120) is by hand; the `hinge` family row cites `causation.md#if`.
- **Solver rows** citing these pages ([solver.md](../../meta/solver.md#translation-table)): 5 to 7 (if, only if, iff), 19 to 21 (a question over a hinge, a noun outcome, a `bl-` condition), and the because, fault and share templates. No construction row has a `solve` the solver reads but the discourse hooks', and the hinge's pair templates are already rows in `hinge.ts`, so no unit moves a solver rule; the end lists these rows under *Solver rows with no `solve`*.
- **Fields decided by the proposal:** decision 4's `slotsList` exists. Decision 6's count reader is built here (F1). No rule measured here needs the position *between two clauses* (decision 5): a hinge sits before its stand-in, not between two joined clauses.

### Settled in P1

Settled by the conductor on 2026-12-05 from the worklists `docs/plans/run-state/grammar-tables-spans-causation/S1.md` (spans, span-nesting), `S2.md` (spans-as-words, quote-contents, scope-islands), `S3.md` (the causation pages) and F1's `F1.md` (the count reader). Only the two `open` statuses below are rulings; every other item follows the page, a hand entry or the plan (autonomous) and gets no ledger line.

- **Statuses kept from hand entries** (Open decision 5 (a)): `spanSlot` (§ *Spans* entries 1 and 2) and `ySpanType` (§ *Turn words (`/y/`)*), both `open`, each hand entry its own reservation row. The § *Spans* `/x/` aside fails `spanSlot` at the sentence start (`x(odoze) zazozon vezuvel.`), so it is a plain `spanSlot` reservation row with that witness; mid-sentence `linkerMidSentence` comes first (Open decision 3's premise held only mid-sentence). `d[=]` is a `noWord` row; the `/v/`-span resume pronoun stays by hand. The `ySpanType` entry's mention (`glegol y[odoze].`) fails `turnWordModifier`: a reject witness `{ text, rejection: "turnWordModifier" }` on that row, and a **Difference**.
- **Ruled `allowed`** (the page states the rule; cited `allowed` row, no ledger line): `closedSpanBracket` (`span-nesting.md#close-forms-complete-editorial-close-all`: "**`|`** closes every span still open around it at once, so you don't have to write one closing bracket for each."), a `predicate` row naming `enforceSpanClosers`; `emptyIsland`, `islandBinder`, `islandSlotRole`, `islandOneSlot`, `islandUnclosed`, with the cites in S2's *Scope islands*.
- **Ruled `open`** (no stating sentence, no hand entry; `no-reading`). The conductor appends these ledger lines after the rows merge (`islandStrayClose` after P2, `hingeStack` after P3):
  - `2026-12-05	grammar-tables-spans-causation.md	islandStrayClose	no-reading	high			open: a } with no { before it; scope-islands.md teaches braces only as a pair (no hand entry)` (R3; witness `zazozon hogugem zodozel } vayebel.`; `noSpelling` is not needed).
  - `2026-12-05	grammar-tables-spans-causation.md	hingeStack	no-reading	medium			open: a hinge with no /b/ right before a hinge that hosts a stand-in, other than only-if + because and although + if; because-and-iff.md states only the allowed stack (no hand entry)` (R5; S3's six reject witnesses, a `predicate` row `hingeStack`; the stacks with a plain `bl-` noun that parse are a **Difference**).
- **`PLACEMENT` keys** (P2 setup): `spans|spans.md#pos` → `Spans`; `spans|spans.md#y-spans` → ``Turn words (`/y/`)``; `spans|scope-islands.md#scope-islands` → `Role-letter structure` (for `islandStrayClose`). P3 setup: `causation|because-and-iff.md#choosing-a-hinge` → `Stand-ins and dependents` (for `hingeStack`). The § *Closed-root endings* bullets stay by hand (S3: none is rejected with a hinge id; Open decision 3 (a) holds).
- **`spanSlot` rows** (R1, then E1): two `allowed` word rows with `slotsList: "allowed"`, one per `word-slots.csv` row (`aside span`: `th g w h`; `cite, mention or opaque span`: `z d b v g h w x`), each with its own id; no slot field tells an aside from a cite, so E1's `enforceSpanSlot` picks the row by `family.bracket` and calls `enforceWordRow` with it (the choice stays code at the site), then the conductor deletes both CSV rows. `ySpanType` is a `predicate` row.
- **`span.mark.@` and `span.mark.~`**: two plain rows, as `tone.mark.*`; no parser set holds the span marks.
- **Island rows** (R3, in this file order): `emptyIsland` (count), `islandBinder` (`predicate: "islandHasBinder"`), `islandSlotRole` (count), `islandOneSlot` (count), with the counts in `F1.md` *Count shapes for R3*; `islandUnclosed` and `islandStrayClose` are `predicate` rows naming the brace walk. E2 keeps today's order: `if (island.units.length && !islandHasBinder(island)) throw islandBinder; enforceCount("island", island.units);` after the empty check, so `zazozon { al } vayebel.` still gives `islandBinder`. F1's `unitRole` in `enforce-rows.ts` copies `islandSlot`; E2 deletes `islandSlot`'s duplicate once it calls the dispatcher.
- **`unit:writingSpan`** (E4): stays by hand in `FRAME_KEY_TABLE` (Code shape, autonomous): a `quote` family row would carry `seat`, `order`, `boundaryColumn` and `inShortReply` that nothing reads, since `quote` has no profile. The end lists it under the keys left by hand, with the field it would need (a family row with `forms` only).
- **The `hinge` profile** (E4): the `hinge` family row states every field of `overlay:cause:th` / `:w` and of the profile, but `{ fromRows: "hinge" }` also adds `members`, which the hand profile lacks and the pair derivation reads; E4 tries it and keeps the hand profile if `engine-diff` is not 0.
- **`overlay:clause_hinge:*:while.only`** (R5, E3/E4): named by `overlay.erol.h` / `.g`'s `reads.classKey`; hand anchor `because-and-iff.md#closed-hinges`.
- **`sentence.bodyClause.topicMarker`** (R2): class `body:topicMarker`, hand anchor `topic.md#topic`, so its first cite is there (S2).

### Phases

- **P1 Surveys and the count reader.** Done 2026-12-05: the worklists are `docs/plans/run-state/grammar-tables-spans-causation/S1.md`, `S2.md` and `S3.md`, and F1's reader (`enforceCount`, `readCountRow`, `COUNTED_SCOPES = ["island"]` in `src/parse/enforce-rows.ts`, no call site yet; `check.ts` refuses a `count` with no bound or `min` above `max`) is described in `F1.md`; the statuses are under *Settled in P1*. The `engine-diff` record was saved at P1's end on 0 differences; `sweep` unchanged.
- **P2 The span rows and the conditions.** Units: R1, R2, R3, R4. *Before the units*, in one commit: the empty grammar files `src/grammar/spans/core.ts`, `spans/words.ts`, `spans/islands.ts` and `src/grammar/causation/core.ts`, in `GRAMMAR_FILES` (`src/grammar/index.ts`), and the `PLACEMENT` keys the worklists' reservation rows need (`src/grammar/render-reserved.ts`; families `spans` and `causation`). Then any parser set the worklists name that `sets.generated.ts` lacks, with `npm run grammar-sets -- --write` in a commit of its own. R1 edits `spans/core.ts`, R2 `spans/words.ts`, R3 `spans/islands.ts`, R4 `causation/core.ts`. No file is shared; a row a unit's page needs in another unit's file is reported, not written. *After the merge:* the ledger lines of the statuses in one commit, the regenerations, each fenced, and the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted in a commit of their own. The conductor records the rows written and expanded (`npm run grammar-rows -- --check`). Cut: the engines read these rows.
- **P3 The because rows, and the engines that read the span rows.** Units: R5, E1, E3. *Before the units*, in one commit: the empty grammar file `src/grammar/causation/because.ts` in `GRAMMAR_FILES`, its `PLACEMENT` keys, and any parser set as in P2. The conductor also checks E1's and E3's lists against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and writes their notes from the worklists and R1 to R3's run-state files. R5 edits `causation/because.ts`; E1 `src/parse/enforce-word.ts` and `enforce-rows.ts`; E3 `classes.ts`. No file is shared. E1 and E3 read only P2's rows, and R5's rows wait for P4's engines. *After the merge:* R5's ledger lines; the `word-slots.csv` rows E1's run-state file names deleted, then `npm run page-readers -- --write`, each alone; the regenerations, each fenced; and the hand entries replaced, deleted in their own commit. Cut: P4's engines read R5's rows as well as R2's and R3's.
- **P4 The structure sites and the scope tables, and the end.** Units: E2, E4. *Before the units* the conductor checks the lists and writes the notes as in P3, from the worklists and the run-state files of F1 and R1 to R5. E2 edits `src/parse/` (`enforce-structure.ts`, `enforce.ts`, `enforce-rows.ts`); E4 `classes.ts`, `scope.ts` and `scope-profiles.ts`. No file is shared, and neither needs the other's output. After the merge and the phase checks, the conductor's end work (below). This is the last phase.

A unit whose worklists name no rule for its engine is left out ([batch phases](../../meta/grammar-tables.md#batch-phases)). When that leaves a phase with one unit, the conductor carries that unit out itself in its own session, rather than launching a lone worker.

### Units

**R1 Rows: spans and nesting.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `spans.md` and `span-nesting.md`, in `src/grammar/spans/core.ts`, from S1's worklist. Write the 15 ids' rows (among them `spanSlot`, `ySpanType`, `closedSpanBracket` and the four class keys). `spanSlot`'s rows are `allowed` `word` rows with `slotsList` stating the `word-slots.csv` rows `aside span` and `cite, mention or opaque span`, with their reject witnesses, where S1 names the slot field that tells them apart; else the rule is a named predicate and goes under **Fields**. Where S1 finds a `quote` family row can state `unit:writingSpan`, write it. Write the reservation rows of the § *Spans* entries and the `ySpanType` entry (Open decision 3). Judge the 29 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check spans/core.ts`, `--lint spans/core.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/spans/core.ts`, `docs/plans/run-state/grammar-tables-spans-causation/R1.md`.

**R2 Rows: spans as words and quotes.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `spans-as-words.md` and `quote-contents.md`, in `src/grammar/spans/words.ts`, from S2's worklist. Write the 6 ids' rows (the class keys `lexReading:mention` and `overlay:mention:g` among them). `quote-contents.md` has no id: its 5 absolutes are judged, and a sentence that states a rule the engines run gets its row. Judge the 14 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check spans/words.ts`, `--lint spans/words.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/spans/words.ts`, `docs/plans/run-state/grammar-tables-spans-causation/R2.md`.

**R3 Rows: scope islands.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `scope-islands.md`, in `src/grammar/spans/islands.ts`, from S2's worklist and F1's run-state file. Write the 12 ids' rows: `emptyIsland`, `islandSlotRole` and `islandOneSlot` as rows with a `count` over the scope `island` in the shape F1 gives, in the order the code checks them; `islandBinder` a predicate row naming its function; `islandUnclosed` and `islandStrayClose` as the worklist says; `tone.scope.island`, the `sentence.*` ids and `unit:island`. Judge the 17 absolutes, and put the page in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check spans/islands.ts`, `--lint spans/islands.ts`, `--page scope-islands.md`, `--prose scope-islands.md`.
**May edit:** `src/grammar/spans/islands.ts`, `docs/plans/run-state/grammar-tables-spans-causation/R3.md`.

**R4 Rows: if, only if, and cause.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `causation.md` and `cause.md`, in `src/grammar/causation/core.ts`, from S3's worklist. Write the 7 ids' rows (the `overlay.ohem`, `overlay.ewum.th`, `overlay.ebem` and `overlay.ewom` word rows), with the `reads` S3 names from the `hinge` family row; `hinge.ts` is not edited. Judge the 39 absolutes, and put both pages in the file's `prose.judged`; a sentence that `hinge.ts` already quotes is backed. Check: `npm run grammar-rows -- --check causation/core.ts`, `--lint causation/core.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/causation/core.ts`, `docs/plans/run-state/grammar-tables-spans-causation/R4.md`.

**R5 Rows: because, unless, even if, the closed hinges and fault.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `because-and-iff.md` and `fault.md`, in `src/grammar/causation/because.ts`, from S3's worklist. Write the 14 ids' rows (among them `hingeStack` and the class key `overlay:clause_hinge:*:while.only`). Judge the 42 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check causation/because.ts`, `--lint causation/because.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/causation/because.ts`, `docs/plans/run-state/grammar-tables-spans-causation/R5.md`.

**E1 Engine: the span word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, the rules that R1's run-state file says a row states and the parser can read (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position): `spanSlot`'s two `word-slots.csv` reads in `enforceSpanSlot` first, then `ySpanType`. Each such site runs its row, and its hand-written code is deleted; the `/x/` topic test `isTopicSpan` stays code unless R1's row states it. Say in the run-state file which `word-slots.csv` row the conductor may now delete. A rule the rows cannot state stays code, a named predicate registered under the row's id in `PREDICATES`, and goes under **Fields**. Check: `npm run grammar-rows -- --check spans/core.ts`, then the engine checks of the digest.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/enforce-rows.ts`, their tests under `src/parse/`, `docs/plans/run-state/grammar-tables-spans-causation/E1.md`.

**E3 Engine: the span class keys.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table).
(1) In `src/interpret/classes.ts`, each class key of R1 to R3's files whose row cites the hand anchor first becomes `FROM_ROWS`: `wordFamily:writingSpan`, `wordFamily:foreign`, `body:fragment`, `lexReading:mention`, `overlay:mention:g`, `unit:island`. Their run-state files name any key left by hand. An id → key map made by a pattern, a table or a function (`classes.ts` 192, 202, 223, 234 to 235, 319) stays as code and goes under **Fields**. Check: `npm test -- src/interpret/classes.test.ts`, then the engine checks of the digest.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `docs/plans/run-state/grammar-tables-spans-causation/E3.md`.

**E2 Engine: the island, bracket and hinge-stack sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-structure.ts`, `enforceIsland` (681 to 688) runs R3's count rows through F1's dispatcher, keeping the order of its four rejections (`emptyIsland`, `islandBinder`, `islandSlotRole`, `islandOneSlot`), with `islandBinder` a named predicate registered under its row's id; `islandSlot` and the deleted checks go. Then `hingeStack` (119, 135), where R5's run-state file says a row states it and the parser can read it. A rule the rows cannot state stays code and goes under **Fields**.
(2) The same in `src/parse/enforce.ts`: `closedSpanBracket` (99) from R1's run-state file, and `islandStrayClose` and `islandUnclosed` (266 to 269) from R3's. Check: `npm run grammar-rows -- --check spans/core.ts spans/islands.ts causation/because.ts`, then the engine checks of the digest.
**May edit:** `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/enforce-rows.ts` (the dispatcher's call and the `PREDICATES` registry), `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `docs/plans/run-state/grammar-tables-spans-causation/E2.md`.

**E4 Engine: the hinge key, and the scope tables of spans and causation.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table).
(1) In `src/interpret/classes.ts`, `overlay:clause_hinge:*:while.only` becomes `FROM_ROWS` where R5's row cites the hand anchor first. Check: `npm test -- src/interpret/classes.test.ts`.
(2) In `src/parse/scope.ts`'s `FRAME_KEY_TABLE`, `overlay:cause:th` and `:w` become `FROM_ROWS` from the `hinge` family row's forms, and `unit:writingSpan` where R1 wrote a `quote` family row whose forms name it. In `src/parse/scope-profiles.ts`, the `hinge` profile becomes `{ fromRows: "hinge" }` where S3's worklist says the `hinge` family row states every field of it; else it stays, and the missing field goes under **Fields**. Check: `npm test -- src/parse/scope.test.ts`, then the engine checks of the digest.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/parse/scope.test.ts`, `src/parse/scope-profiles.test.ts`, `src/parse/scope-rows.test.ts`, `docs/plans/run-state/grammar-tables-spans-causation/E4.md`.

### Rule digest

> **The batch.** This plan moves the spans and causation families onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id. A file's `prose` holds all three of `judged`, `noise` and `pending`, each present even when empty.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A row whose `reads.classKey` is a classification key cites that key's hand anchor first (`npm run -s class-row -- KEY`), quoting a sentence of that section; its other cites follow.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - `--page` and `--prose` take the page's file name with `.md` and no folder (`--page spans.md`).
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, and `--page PAGE.md` and `--prose PAGE.md` for each page your rows cite. Then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite, and the `(judged)` lines of the `grammar rows` job, are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine and field items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/grammar-tables-spans-causation/<unit-id>.md`. For a survey it is the worklist; else what you changed (rows written and expanded, predicates deleted or kept), **Differences** and **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but F1's doc comment), `src/grammar/render-reserved.ts`, `src/grammar/hinge.ts`, every `*.generated.ts`, `src/parse/constructions.ts`, `src/grammar/agent-rulings.tsv`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge and the regenerations (`npm run grammar-rows -- --render --write`, then `npm run unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` unchanged. Then one `npm test` and one full `npm run verify` against the phase's baseline. P4's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P4, conductor)

After P4's units merge and before its full verify:

1. [Grammar tables](../../meta/grammar-tables.md): the Status line; [families with rows](../../meta/grammar-tables.md#families) (spans: `spans/core.ts`, `words.ts`, `islands.ts`; causation: `causation/core.ts`, `because.ts`; their judged pages); [positions and scopes](../../meta/grammar-tables.md#positions), which now says the parser reads `count` over the scope `island`; and *Sizing*, with this batch's costs.
2. The batch's numbers in the proposal `grammar-tables-later-batches.md`, in a list *Left by the spans and causation batch* under Design, from each unit's **Fields**. Give the rows written and expanded per family, the differences per teaching H3 (24 teaching H3s), the predicates kept, the class and frame keys left by hand, the solver rows with no `solve` (Findings), the hand entries left by hand (Open decision 3), the count reader's reach (which scopes it reads, for the joins rules that wait on it), and each unit's tokens from `npm run token-report -- --agent <ID>`. Add the plan's clause to its Status line.
3. The rulings idea `grammar-tables-spans-causation-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, by page and H3, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

- One commit per unit after its scoped check: `grammar-tables-spans-causation <unit-id>: <what> [skip-cd]`.
- Before the units, in one commit: the conductor's notes, the run-state setup, and each row phase's new files and `PLACEMENT` keys.
- After the merge, the ledger lines in one commit. Then `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write`, each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- Each `word-slots.csv` deletion in one commit, and `page-readers -- --write` alone after it; each phase's deleted hand entries of `unassigned-reserved.md` in one.
- The end work of P4 in one: `grammar-tables-spans-causation: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows and the engines carry out what the pages already say, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs).

1. **The family files.**
   - Options:
     - (a) A folder `src/grammar/spans/` with `core.ts` (spans and span-nesting: the span kinds, marks, slots and closing brackets), `words.ts` (spans-as-words and quote-contents) and `islands.ts` (scope-islands); a folder `src/grammar/causation/` with `core.ts` (causation and cause: if, only if, iff and CAUSE) and `because.ts` (because-and-iff and fault). `hinge.ts`, the pilot's file with the `hinge` family row and its pair rows, stays as it is and judges no page, as it did when `dependents/hinges.ts` was written.
     - (b) One file per family, or the causation rows in `hinge.ts`.
   - **Recommendation: (medium)** (a). Five files let five row units write at once with no file shared, about 6 to 15 ids each; `hinge.ts` holds the solver's pair templates, which no row unit here edits.
2. **The count reader's reach.** F1 builds decision 6's reader for the scope `island` only.
   - Options:
     - (a) Only `island`: the joins rows that carry a `count` over `unitList` stay unread, and the end names them for the batch that reads them.
     - (b) Every scope in `SCOPES` at once.
   - **Recommendation: (high)** (a). Reading `unitList` would make the joins rows with a `count` live, which this batch has no worklist or engine unit for, and engine-diff would be the only guard.
3. **Hand entries no plain reservation row carries.**
   - Options:
     - (a) An entry whose spelling the parser rejects with another id than the entry names (the § *Spans* aside under `/x/`, which fails with a sentence-linker id before `spanSlot` runs) becomes its row with that witness's own `rejection`, as `reserved.identityLabelLetter` does, and the difference is logged. An entry whose spelling the word grammar rejects with no id (`d[=]`) takes `noWord`. An entry with no spelling and no id (the resume pronoun for a `/v/` span) stays by hand, since `--check` refuses `noSpelling` without a rejection or `noWord`. The § *Closed-root endings* bullets stay by hand: they reserve a reading of spellings the parser reads as the whole-stem resume or the plain word (`thoher`, `thewol`), so no row rejects them, and each also names other families' words. The end lists those left by hand.
     - (b) Every entry of these sections becomes a row.
   - **Recommendation: (medium)** (a). The rows follow the engine; a row for a spelling the parser accepts would carry a reject witness that fails, and the batch changes no output to make it pass.
4. **The count reader in this batch.**
   - Options:
     - (a) F1 builds it in P1, as the template asks of the first family that needs a decided field, and R3 writes the island counts on it.
     - (b) No field unit: the island rules stay code under **Fields**.
   - **Recommendation: (high)** (a). Decision 6 says the first batch whose family needs the reader builds it, and three of the island rejections are counts over a scope `SCOPES` already names.
5. **Statuses with a hand entry.**
   - Options:
     - (a) A rejection id or spelling whose hand entry gives `open` or `closed (D-n)` keeps that status, and the row cites the decision the entry names. Each hand entry is its own reservation row, with its own note and spellings.
     - (b) Re-judge each.
   - **Recommendation: (high)** (a). The batch rules only what has no entry ([what a batch changes](../../meta/grammar-tables.md#batch-scope)).
