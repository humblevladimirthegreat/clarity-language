# Grammar tables: the compounds, pronouns and plurality

**Status:** IN PROGRESS, 2026-12-05: P1 under way; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *the compounds, pronouns and plurality families* (the ticket `grammar-tables-compounds-pronouns` of its table under *The queue*): pages root-tails, compounds, compound-families, conversation-length, tail-suffixes, pronouns, resume-sense, tag-pronouns, plurality, collectives, as [a migration batch](../../meta/grammar-tables.md#batch-template).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`index.ts`](../../../src/grammar/index.ts), [`render-reserved.ts`](../../../src/grammar/render-reserved.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce-binding.ts`](../../../src/parse/enforce-binding.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`constructions.ts`](../../../src/parse/constructions.ts), [`word-slots.csv`](../../../data/word-slots.csv), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-speech-dependents.md` has landed. **Order:** the fourth ticket of the queue `grammar-tables.json`, before `grammar-tables-predication-questions`.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) for three families: **compounds** (root-tails, compounds, compound-families, conversation-length, tail-suffixes), **pronouns** (pronouns, resume-sense, tag-pronouns) and **plurality** (plurality, collectives). Four phases: the surveys; the compounds and pronouns rows; the plurality rows with the engines that read the pronouns rows; then the last engines and the end. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks, and the hand entries the reservation rows replace are deleted.

The template asks for about 2.5 phases per five pages, so about five here. Four are planned. The last batch ran eleven pages, 106 ids and 121 absolutes in four phases at 0 or 1 point of the 7-day window each (`usage-window --deltas`: +0, +0, +1, +0, 15 to 19 minutes each). This one has 59 ids with no row and 115 absolutes over 32 teaching H3s, and four of its pages (root-tails, compound-families, tail-suffixes, resume-sense) have no id at all. The budget allows 37 phases, so the whole ticket is planned and nothing is carried over.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-compounds-pronouns/<unit-id>.md`. A survey writes a worklist. A row or engine unit writes what it changed, and two lists: under **Differences**, each difference between a page and an engine, with its reproduction line and what printed; under **Fields**, each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes, never from another unit's report or diff. Before a row or engine unit launches, the conductor writes its notes (`--notes`): the worklist file and the part it covers, the probe output for each engine site its rows must match, copied from the worklist, and which rules a row already states. No unit surveys engine code first.

From the last batch's run:

- The conductor writes the ledger lines of the statuses it settles only after the row units that write those rows have merged, since `npm run grammar-rows -- --rulings` refuses a target that is no row id yet.
- Each engine unit saves its `engine-diff` record before its first edit.
- `--page` takes the page's file name with `.md` and no folder (`--page pronouns.md`); without `.md` it prints `0 ids`.
- `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) fails on `main`, so the baseline holds it. A conductor does not rerun it or check the baseline's commits to make sure the failure isn't its own.

### Findings

Measured 2026-12-04 on this worktree. *Ids* is `npm run grammar-rows -- --page PAGE.md`: those named by no row, out of all. *Absolutes* is `--prose PAGE.md`, in cited sections and outside them; no page is judged yet. *Teaching H3s* leaves out *Practice*.

| Page | Teaching H3s | Ids with no row | Absolutes | Unassigned entries (`unassigned-reserved.md`) |
|---|---|---|---|---|
| root-tails | 1 | 0 / 0 | 0 + 10 | none |
| compounds | 3 | 3 / 3: `word.xFamily.compound`, class `wordFamily:x`, `xFamily:compound` | 0 + 5 | none |
| compound-families | 3 | 0 / 0 | 0 + 8 | none |
| conversation-length | 1 | 1 / 2: `token.greeting` | 5 + 2 | § *Role compounds*: the name + `x` + vowel + **-n** bid in a clause body (open, no parser id); the rest of the section is the roles batch's |
| tail-suffixes | 1 | 0 / 0 | 0 + 3 | none |
| pronouns | 9 | 30 / 30: *Resume with -r* `word.ending.r`, `resolve.content.bound`, `.unbound`, rejection `resumeUnbound`, class `anaphor:content`, `anaphor:number`, `anaphor:role`, `ending:r`; *Generic pronoun* rejection `genericPlural`; *Role pointers* to *Share* `word.xFamily.pointer`, `resolve.pointer.bound`, `pointer.scope.u`, `pointer.part.z`, `.d`, `.b`, `pointer.vowel.e`, `.a`, `.o`, `.u`, `pointer.new`, `pointer.share`, rejections `pointerSlot`, `pointerUnbound`, `pointerOwnSlot`, `pointerNewUnsaid`, `pointerNewSpecial`, `pointerShareSelf`, `pointerSharePlural`, class `xFamily:pointer`, `anaphor:pointer` | 0 + 24 | § *Role pointers*: 5 hand entries (`pointerSlot` open, `/y/` `/x/` closed by D-24, `pointerNewUnsaid` / `pointerNewSpecial` open, `pointerShareSelf` / `pointerSharePlural` open, `pointerOtherState` / `pointerOtherExtent` closed, anchored on `role-parts.md`) |
| resume-sense | 3 | 0 / 0 | 0 + 16 | none |
| tag-pronouns | 2 | 15 / 16: `sentence.npCoordPart.groupTag`, `sentence.npPackage.tag`, `token.tagAssign`, `word.family.tag`, `resolve.tag.bound`, rejections `tagUnbound`, `tagNameHeld`, `tagPairMixed`, `tagSlot`, `tagEnding`, `tagPronoun`, `tagPairAssign`, `tagPlural`, class `wordFamily:tag`, `slot:tag` (`anaphor:tag` has a row) | 18 + 2 (1 backed) | § *Tag pronouns*: 11 hand entries; 7 are this page's (`tagSlot` open and closed by D-24, `tagEnding`, `tagPlural` twice, `tagPronoun`, `tagPairAssign` open, `tagNameHeld` D-70, `tagPairMixed` D-74), and 4 are anchored on `universals-domains.md#bound-tags` (`tagConstantBound` D-71, `tagBoundExpired` / `tagBoundRebind` D-72, `tagNegatedEvery` D-73), whose rows are in `joins/universals.ts` |
| plurality | 2 | 4 / 5: `word.plural.z`, `.d`, `.b`, class `word:plural` (`pluralOnPos` is named by the knowing row `reserved.sayPlural`, with no status) | 0 + 3 | § *Pronouns and plurality*: `-x` on `/h/` `/w/` and the six linkers (open), `-x` on `/th/` (D-37), both `pluralOnPos`; the topic-pronoun entry is `topic.md`'s |
| collectives | 7 | 6 / 6: `word.plural.y`, `.v`, `.g`, rejection `pluralInterjection`, class `shared:collective`, `slot:addressees` | 4 + 15 | § *Pronouns and plurality*: `-x` on an interjection (open, `pluralInterjection`) |

- **Totals:** 32 teaching H3s (compounds 9, pronouns 14, plurality 9); 59 ids with no row (compounds 4, pronouns 45, plurality 10) and no pair; 115 absolutes (compounds 33, pronouns 60, plurality 22). From the last batches' 1.8 to 3.9 rows per H3, about 58 to 125 rows; from their 0.4 to 0.7 differences per H3, about 13 to 22 differences.
- **Rejection ids** anchored on these pages, all 19 with no status (`npm run grammar-rows -- --statuses`): pronouns `resumeUnbound`, `genericPlural`, `pointerSlot`, `pointerUnbound`, `pointerOwnSlot`, `pointerNewUnsaid`, `pointerNewSpecial`, `pointerShareSelf`, `pointerSharePlural`; tags `tagUnbound`, `tagNameHeld`, `tagPairMixed`, `tagSlot`, `tagEnding`, `tagPronoun`, `tagPairAssign`, `tagPlural`; plurality `pluralOnPos`, `pluralInterjection`. With no hand entry: `resumeUnbound`, `genericPlural`, `pointerUnbound`, `pointerOwnSlot`, `tagUnbound`.
- **Engine sites:** `src/parse/enforce-binding.ts`: `enforceBindings` (lines 13 to 29: `tagNameHeld`, `tagPairMixed`, `tagUnbound`, `resumeUnbound`, with `isLexiconStemResume` at 56) and `enforcePointer` (35 to 49: `pointerSlot` through a `word-slots.csv` read, `pointerShareSelf`, `pointerSharePlural`, `pointerNewUnsaid`, `pointerOwnSlot`, `pointerUnbound`, `pointerNewSpecial`). `enforceBindings` is one of the eight structural predicates the proposal keeps (`grammar-tables-later-batches.md#design`, *Fields the joins engines need*). `src/parse/enforce-word.ts`: `pluralOnPos` (292), `genericPlural` (317), `pluralInterjection` (322), `enforceTag`'s `tagSlot`, `tagEnding`, `tagPairAssign`, `tagPlural` (453 to 456). `src/parse/enforce-structure.ts`: `tagPronoun` (610). The `sentence.*` and `token.*` ids are rules of the sentence grammar, which rows state as `placement` rows, as the clause batch did; `word.xFamily.*` and the root shapes of root-tails, compound-families and tail-suffixes are the word grammar's (`word.peggy`), outside a batch.
- **`word-slots.csv` rows** these pages own: `tag pronoun` (`tagSlot`), `role pointer` (`pointerSlot`), `self pointer` (`pointerOwnSlot`), `plural -x` (`pluralOnPos`), `plural -x under /y/` (`pluralInterjection`). The clause batch found that the parser runs no `wordRules` row (`ROWS` in `enforce-rows.ts` holds construction rows only). A `word` construction row with `slotsList` can state such a rule through `enforceWordRow`, and where it can't, the CSV read stays.
- **Reader tables by hand:** in `src/interpret/classes.ts`, the 13 class keys above; `word:plural` is made by a function (line 284), not by the keyed table, and `anaphor:tag` is already `FROM_ROWS`. No `FRAME_KEYS` entry, `PROFILE_TABLE` profile or pair belongs to these families, so no unit edits the scope stage.
- **Solver rows** citing these pages ([solver.md](../../meta/solver.md#translation-table)): 12 (compound head, the step `compoundHeads`), 29 (collective SHARED adjective, `shared:collective`), 36 (tags, `slot:tag`).
- **Fields decided by the proposal:** decision 4's `slotsList` exists. The position *between two clauses* (decision 5) is not in `POSITIONS`, and the parser reads no `count` (decision 6). No rule measured here needs either (Open decision 4).

### Phases

- **P1 Surveys.** Units: S1, S2, S3, S4. Before the units, the conductor runs `npm run verify -- --baseline`, `npm run sweep -- --save` and `npm run engine-diff -- --save` on HEAD. Each survey writes only its worklist, so no file is shared and none needs another's output. *After the merge* the conductor reads the four worklists and settles the statuses the template leaves to it ([what a batch changes](../../meta/grammar-tables.md#batch-scope)). A rejection id with no hand entry whose page states the rule gets a cited `allowed` row (ruled); one with no stating sentence, and a spelling with no hand entry, get `open`. `closed` only where a design decision already closes it. Their ledger lines wait for the rows (above). The conductor records the statuses in the plan under *Settled in P1*, for the row briefs. Cut: every row unit is briefed from a worklist.
- **P2 The compounds and pronouns rows.** Units: R1, R2, R3, R4. *Before the units*, in one commit: the empty grammar files `src/grammar/compounds.ts`, `src/grammar/pronouns/resume.ts`, `pronouns/pointers.ts` and `pronouns/tags.ts`, in `GRAMMAR_FILES` (`src/grammar/index.ts`), and the `PLACEMENT` keys the worklists' reservation rows need (`src/grammar/render-reserved.ts`; families `compounds` and `pronouns`). Then any parser set the worklists name that `sets.generated.ts` lacks, with `npm run grammar-sets -- --write` in a commit of its own. R1 edits `compounds.ts`, R2 `pronouns/resume.ts`, R3 `pronouns/pointers.ts`, R4 `pronouns/tags.ts`. No file is shared; a row a unit's page needs in another unit's file is reported, not written. *After the merge:* `pronouns.md` goes in `pronouns/resume.ts`'s `prose.judged` (Open decision 2), and `npm run grammar-rows -- --prose pronouns.md` shows no sentence with no verdict. Then the ledger lines of the statuses in one commit, the regenerations, each fenced, and the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted in a commit of their own. The conductor records the rows written and expanded (`npm run grammar-rows -- --check`). Cut: the engines read these rows.
- **P3 The plurality rows, and the engines that read the pronouns rows.** Units: R5, E1, E2. *Before the units*, in one commit: the empty grammar file `src/grammar/plurality.ts` in `GRAMMAR_FILES`, its `PLACEMENT` keys (family `plurality`), and any parser set as in P2. The conductor also checks E1's and E2's lists against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and writes their notes from the worklists and R1 to R4's run-state files. R5 edits `plurality.ts`; E1 `src/parse/` (`enforce-binding.ts`, `enforce-structure.ts`, `enforce-rows.ts`); E2 `classes.ts` and the solver's files. No file is shared. E1 and E2 read only P2's rows, and R5's rows wait for P4's engines. *After the merge:* the plurality ledger lines, the regenerations, each fenced, and the hand entries replaced, deleted in their own commit. Cut: P4's engines read R5's rows as well as R4's.
- **P4 The word sites and the plurality keys, and the end.** Units: E3, E4. *Before the units* the conductor checks the lists and writes the notes as in P3, from the worklists and R1 to R5's run-state files. E3 edits `src/parse/` (`enforce-word.ts`, `enforce-rows.ts`); E4 `classes.ts` and the solver's files for the plurality keys. No file is shared, and neither needs the other's output. After the merge and the phase checks, the conductor's end work (below). This is the last phase.

A unit whose worklists name no rule for its engine is left out ([batch phases](../../meta/grammar-tables.md#batch-phases)). When that leaves a phase with one unit, the conductor carries that unit out itself in its own session, rather than launching a lone worker.

### Units

**S1 Survey: the compounds pages.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [statuses](../../meta/grammar-tables.md#statuses).
(1) The survey of [batch phases](../../meta/grammar-tables.md#batch-phases), step 1, for root-tails, compounds, compound-families, conversation-length and tail-suffixes, into one worklist per page and H3, for the file `src/grammar/compounds.ts`. List each id `npm run grammar-rows -- --page PAGE.md` names by no row (4: the Findings table), with the row shape and fields that hold it, or what is missing under **Fields**. List the bid entry of § *Role compounds* of `unassigned-reserved.md`: what `node scripts/parse.mjs` gives its example spelling, the reservation row it becomes (with `noWord` where the word grammar raises no id), its status, its advice and its `PLACEMENT` key. Give the engine split: which parser, reader and solver functions hold each rule, by file and line (solver row 12, `compoundHeads`). For each class key, give its hand anchor (`npm run -s class-row -- KEY`) and a sentence of that section a row's first cite can quote. Give the 33 sentences with an absolute (`npm run grammar-rows -- --prose PAGE.md`), each with the verdict it looks to get; a rule of a root's shape or tail is the word grammar's, outside the batch, so its sentence is `prose.pending` (no field) or `prose.noise`, not a row. Add 5 to 10 probe samples with their output (`node scripts/parse.mjs`, `node scripts/reading.mjs`) for R1 to copy. Differences seen are listed, not hunted.
**May edit:** `docs/plans/run-state/grammar-tables-compounds-pronouns/S1.md`.

**S2 Survey: pronouns.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [statuses](../../meta/grammar-tables.md#statuses).
(1) As S1 item 1, for `pronouns.md` (30 ids, 24 absolutes), split by file: for `src/grammar/pronouns/resume.ts`, the H3s *Resume with -r*, *Special pronouns* and *Generic pronoun*, with the lead and *Practice*; for `src/grammar/pronouns/pointers.ts`, *Role pointers*, *Themself*, *The other one*, *Whoever it was*, *A new one* and *Share*. Cover the entries of § *Role pointers* of `unassigned-reserved.md`, each with its rejection id, the reservation row it becomes, its status (the hand entry's), its advice, its `PLACEMENT` key and what one batched `node scripts/parse.mjs` call gives each example spelling (an accepted one is a difference). `pointerOtherState` / `pointerOtherExtent` are named for the roles batch (Open decision 3). Give the engine sites: `enforceBindings` and `enforcePointer` (`src/parse/enforce-binding.ts`), `genericPlural` (`enforce-word.ts`), and the `word-slots.csv` rows `role pointer` and `self pointer`. For each, say whether a row the parser reads today (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position) can state it, or whether it stays inside the structural predicate `enforceBindings`. Cover the six class keys.
**May edit:** `docs/plans/run-state/grammar-tables-compounds-pronouns/S2.md`.

**S3 Survey: resume-sense and tag pronouns.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [statuses](../../meta/grammar-tables.md#statuses).
(1) As S1 item 1, for `resume-sense.md`, for `src/grammar/pronouns/resume.ts` (no id, 16 absolutes), and `tag-pronouns.md`, for `src/grammar/pronouns/tags.ts` (15 ids, 20 absolutes). Cover the seven entries of § *Tag pronouns* that are this page's (the Findings table); the four anchored on `universals-domains.md#bound-tags` are named and left (Open decision 3). Give the engine sites: the tag lines of `enforceBindings` (`enforce-binding.ts`), `enforceTag` (`enforce-word.ts`, 453 to 456), `tagPronoun` (`enforce-structure.ts`, 610), the `word-slots.csv` row `tag pronoun`, the sentence-grammar rules behind `sentence.npCoordPart.groupTag`, `sentence.npPackage.tag` and `token.tagAssign`, and solver row 36. Note how the rows of `joins/universals.ts` already name the bound tags, and the `anaphor:tag` row.
**May edit:** `docs/plans/run-state/grammar-tables-compounds-pronouns/S3.md`.

**S4 Survey: plurality and collectives.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [statuses](../../meta/grammar-tables.md#statuses).
(1) As S1 item 1, for `plurality.md` and `collectives.md` (10 ids, 22 absolutes), for `src/grammar/plurality.ts`. Cover the three `-x` entries of § *Pronouns and plurality*; the topic-pronoun entry is named for the feelings and topic batch. Give the engine sites `pluralOnPos` and `pluralInterjection` (`enforce-word.ts`), the `word-slots.csv` rows `plural -x` and `plural -x under /y/`, and the knowing row `reserved.sayPlural`, which already names `pluralOnPos`. Say how the joins' predicate `enforceJoinPlural` (`enforce-rows.ts`) and the list verb's `-x` divide the rule with these pages, and cover solver row 29. Give the class keys `word:plural` (made by a function at `classes.ts` line 284: can a row's `reads.classKey` state it?), `shared:collective` and `slot:addressees`.
**May edit:** `docs/plans/run-state/grammar-tables-compounds-pronouns/S4.md`.

**R1 Rows: compounds.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for root-tails, compounds, compound-families, conversation-length and tail-suffixes, in `src/grammar/compounds.ts`, from S1's worklist. Write the 4 ids' rows and the bid entry's reservation row, judge every absolute, and put all five pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check compounds.ts`, `--lint compounds.ts`, and `--page` and `--prose` on each of the five pages.
**May edit:** `src/grammar/compounds.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/R1.md`.

**R2 Rows: resume, special and generic pronouns.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for the resume part of `pronouns.md` (*Resume with -r*, *Special pronouns*, *Generic pronoun*, the lead and *Practice*) and for `resume-sense.md`, in `src/grammar/pronouns/resume.ts`, from S2's and S3's worklists. Write their 9 ids' rows (among them `resumeUnbound`, `genericPlural` and the four class keys), judge every absolute of those H3s, and put `resume-sense.md` in the file's `prose.judged`. `pronouns.md` stays out of `prose.judged`: the conductor adds it after the merge. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check pronouns/resume.ts`, `--lint pronouns/resume.ts`, `--page pronouns.md` (this file's ids named), `--prose pronouns.md` (no sentence of this file's H3s with no verdict), and `--page` and `--prose` on `resume-sense.md`.
**May edit:** `src/grammar/pronouns/resume.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/R2.md`.

**R3 Rows: role pointers.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for the pointer part of `pronouns.md` (*Role pointers*, *Themself*, *The other one*, *Whoever it was*, *A new one*, *Share*), in `src/grammar/pronouns/pointers.ts`, from S2's worklist. Write the 21 ids' rows (among them the seven pointer rejections and `xFamily:pointer`, `anaphor:pointer`), and the reservation rows of the § *Role pointers* entries the worklist gives this file. Judge every absolute of those H3s. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check pronouns/pointers.ts`, `--lint pronouns/pointers.ts`, `--page pronouns.md` (this file's ids named), `--prose pronouns.md` (no sentence of this file's H3s with no verdict).
**May edit:** `src/grammar/pronouns/pointers.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/R3.md`.

**R4 Rows: tag pronouns.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `tag-pronouns.md`, in `src/grammar/pronouns/tags.ts`, from S3's worklist. Write the 15 ids' rows, among them the eight tag rejections and `wordFamily:tag`, `slot:tag`. Write the reservation rows of the seven § *Tag pronouns* entries that are this page's; the four bound-tag entries stay by hand. Judge the 20 absolutes, and put the page in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check pronouns/tags.ts`, `--lint pronouns/tags.ts`, `--page tag-pronouns.md`, `--prose tag-pronouns.md`.
**May edit:** `src/grammar/pronouns/tags.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/R4.md`.

**R5 Rows: plurality and collectives.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `plurality.md` and `collectives.md`, in `src/grammar/plurality.ts`, from S4's worklist. Write the 10 ids' rows (the six `word.plural.*` constructions as one set row where the worklist finds a set), rows giving `pluralOnPos` and `pluralInterjection` their statuses, and the reservation rows of the three `-x` entries. Judge the 22 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check plurality.ts`, `--lint plurality.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/plurality.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/R5.md`.

**E1 Engine: the binding and structure sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-binding.ts`, the pointer, resume and tag rules that the run-state files of R2 to R4 say a row states and the parser can read (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position). `pointerSlot`'s `word-slots.csv` read is the first candidate. Each such site runs its row, and its hand-written code is deleted. A rule that needs what resolve bound stays inside `enforceBindings`, a kept structural predicate, with its row naming the function, and goes under **Fields**.
(2) In `src/parse/enforce-structure.ts`, `tagPronoun` the same way. Check: `npm run grammar-rows -- --check pronouns/pointers.ts pronouns/resume.ts pronouns/tags.ts`, then the engine checks of the digest.
**May edit:** `src/parse/` (with its tests; `enforce-binding.ts`, `enforce-structure.ts` and the `PREDICATES` registry in `enforce-rows.ts` among them), `docs/plans/run-state/grammar-tables-compounds-pronouns/E1.md`.

**E2 Engine: the compounds and pronouns class keys, and their solver rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table), [solver.md, adding a row](../../meta/solver.md#adding-a-row).
(1) In `src/interpret/classes.ts`, each class key of the compounds and pronouns pages whose row cites the hand anchor first becomes `FROM_ROWS`: `wordFamily:x`, `xFamily:compound`, `xFamily:pointer`, `anaphor:content`, `anaphor:number`, `anaphor:role`, `anaphor:pointer`, `ending:r`, `wordFamily:tag`, `slot:tag`. The run-state files of R1 to R4 name any key left by hand. A key made by a pattern or a function stays as it is and goes under **Fields**. Check: `npm test -- src/interpret/classes.test.ts`.
(2) Only when the worklists name a solver rule of rows 12 or 36 that a row's `solve` states today: the solver reads it from the row (`translate-rows.ts`) and its hand-written template is deleted; else this item is skipped. Check: the engine checks of the digest, with `npm run round-trip -- --check`.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate.ts`, `src/realize/tags.ts`, `src/realize/terms-pronoun.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/E2.md`.

**E3 Engine: the word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, the rules that the run-state files of R2, R4 and R5 say a row states and the parser can read (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position): `genericPlural`, `enforceTag`'s `tagSlot`, `tagEnding`, `tagPairAssign` and `tagPlural`, `pluralOnPos`, `pluralInterjection`. Each such site runs its row, and its hand-written code is deleted. A rule the rows cannot state stays code, a named predicate registered under the row's id, and goes under **Fields**; a `word-slots.csv` read with no parser runner for its row stays as the clause batch left `nameInstanceSlot`. Check: `npm run grammar-rows -- --check pronouns/resume.ts pronouns/tags.ts plurality.ts`, then the engine checks of the digest.
**May edit:** `src/parse/` (with its tests; `enforce-word.ts` and the `PREDICATES` registry in `enforce-rows.ts` among them), `docs/plans/run-state/grammar-tables-compounds-pronouns/E3.md`.

**E4 Engine: the plurality class keys, and solver row 29.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table), [solver.md, adding a row](../../meta/solver.md#adding-a-row).
(1) In `src/interpret/classes.ts`, `shared:collective` and `slot:addressees` become `FROM_ROWS` where R5's rows cite the hand anchor first. Do the same for `word:plural` only if R5's run-state file says a row's `reads.classKey` states the function at line 284; else it stays and goes under **Fields**. Check: `npm test -- src/interpret/classes.test.ts`.
(2) Only when S4's worklist names a rule of solver row 29 that a row's `solve` states today: the solver reads it from the row and its hand-written template is deleted; else this item is skipped. Check: the engine checks of the digest, with `npm run round-trip -- --check`.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-links.ts`, `src/realize/lists.ts`, `docs/plans/run-state/grammar-tables-compounds-pronouns/E4.md`.

### Rule digest

> **The batch.** This plan moves the compounds, the pronouns and the plurality onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id. A file's `prose` holds all three of `judged`, `noise` and `pending`, each present even when empty.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A row whose `reads.classKey` is a classification key cites that key's hand anchor first (`npm run -s class-row -- KEY`), quoting a sentence of that section; its other cites follow.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - `--page` and `--prose` take the page's file name with `.md` and no folder (`--page pronouns.md`).
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, and `--page PAGE.md` and `--prose PAGE.md` for each page your rows cite. Then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite, and the `(judged)` lines of the `grammar rows` job, are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/grammar-tables-compounds-pronouns/<unit-id>.md`. For a survey it is the worklist; else what you changed (rows written and expanded, predicates deleted or kept), **Differences** and **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.ts`, every `*.generated.ts`, `src/parse/constructions.ts`, `src/grammar/agent-rulings.tsv`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge and the regenerations (`npm run grammar-rows -- --render --write`, then `npm run unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` unchanged. Then one `npm test` and one full `npm run verify` against the phase's baseline. P4's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P4, conductor)

After P4's units merge and before its full verify:

1. [Grammar tables](../../meta/grammar-tables.md): the Status line; [families with rows](../../meta/grammar-tables.md#families) (compounds: `compounds.ts`; pronouns: `pronouns/resume.ts`, `pointers.ts`, `tags.ts`; plurality: `plurality.ts`; their judged pages); and *Sizing*, with this batch's costs.
2. The batch's numbers in the proposal `grammar-tables-later-batches.md`, in a list *Left by the compounds, pronouns and plurality batch* under Design, from each unit's **Fields**. Give the rows written and expanded per family, the differences per teaching H3 (32 teaching H3s), the predicates kept, the class keys left by hand, the hand entries left for other batches (Open decision 3), and each unit's tokens from `npm run token-report -- --agent <ID>`. Add the plan's clause to its Status line.
3. The rulings idea `grammar-tables-compounds-pronouns-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, by page and H3, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

- One commit per unit after its scoped check: `grammar-tables-compounds-pronouns <unit-id>: <what> [skip-cd]`.
- Before the units, in one commit: the conductor's notes, the run-state setup, and each row phase's new files and `PLACEMENT` keys.
- After the merge, the ledger lines in one commit. Then `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write`, each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- P2's `prose.judged` entry in one commit, and each phase's deleted hand entries of `unassigned-reserved.md` in one.
- The end work of P4 in one: `grammar-tables-compounds-pronouns: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows and the engines carry out what the pages already say, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs).

1. **The family files.**
   - Options:
     - (a) `src/grammar/compounds.ts` for the five compounds pages; a folder `src/grammar/pronouns/` with `resume.ts` (the resume part of pronouns, and resume-sense), `pointers.ts` (the pointer part of pronouns) and `tags.ts` (tag-pronouns); and `src/grammar/plurality.ts` for plurality and collectives.
     - (b) One file per family.
   - **Recommendation: (medium)** (a). Compounds (4 ids) and plurality (10) each fit one file. Pronouns' 45 ids and 60 absolutes would pass the size limit in one file, and the split lets three units write at once with no file shared.
2. **Which file judges pronouns.md.**
   - Options:
     - (a) `pronouns/resume.ts`, with the entry added by the conductor after P2's merge; R2 and R3 each judge the absolutes of their own H3s.
     - (b) Split the page's verdicts between two files' `prose.judged`.
   - **Recommendation: (high)** (a). A page judged in a unit's file fails that unit's check on the other unit's sections until both merge, as the clause batch found for `clause.md` and the last batch for `dependents.md`.
3. **Hand entries in this batch's sections whose ids another family's page anchors.** These are `pointerOtherState` / `pointerOtherExtent` in § *Role pointers* (`role-parts.md`, the roles batch); the four bound-tag entries in § *Tag pronouns* (`universals-domains.md`, the done joins family, whose rows in `joins/universals.ts` already name the ids); and the topic-pronoun entry in § *Pronouns and plurality* (`topic.md`, the feelings and topic batch).
   - Options:
     - (a) They stay hand entries for the batch of the family that anchors them, and the joins' four go to the close. The end lists them in the proposal.
     - (b) This batch writes their reservation rows in its own files.
   - **Recommendation: (medium)** (a). A reservation row goes in the file of the family whose page anchors its rejection id. `joins/universals.ts` is no unit's file here, and an entry that is `closed` with no decision named (`pointerOtherState`) needs the roles batch's reading of `role-parts.md`.
4. **Decisions 5 and 6's fields.** No rule measured on these pages needs the position *between two clauses* or the `count` reader (Findings).
   - Options:
     - (a) No field unit. A rule a survey or a row unit finds needing one stays code and goes under **Fields**, and the end puts it in the proposal's list for the next batch's planner.
     - (b) A field unit in P2 should a survey find one.
   - **Recommendation: (medium)** (a). A field unit in P2 would hold its rows back to a fifth phase, and nothing measured asks for it.
5. **Statuses with a hand entry.**
   - Options:
     - (a) A rejection id or spelling whose hand entry gives `open` or `closed (D-n)` keeps that status, and the row cites the decision the entry names. An id whose hand entries give two statuses gets one reservation row per entry, each with its own status and spellings: `pointerSlot` and `tagSlot` are open on `/v/` `/ɡ/` `/w/` `/th/` (`/h/` too for a tag) and closed by D-24 on `/y/` `/x/`.
     - (b) Re-judge each.
   - **Recommendation: (high)** (a). The batch rules only what has no entry ([what a batch changes](../../meta/grammar-tables.md#batch-scope)). Two rows keep the two hand statuses, which one row cannot split, as `toneStack` showed in the last batch.
