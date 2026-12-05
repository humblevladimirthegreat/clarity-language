# Grammar tables: predication, questions and fill-ask roles

**Status:** IN PROGRESS, 2026-12-05; P1 (surveys) done 2026-12-05, next P2; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *the predication, questions and fill-ask roles families* (the ticket `grammar-tables-predication-questions` of its table under *The queue*): pages predication, label-seams, label-reach, questions, polar-inventory, fill-ask-roles, fill-ask-jobs, as [a migration batch](../../meta/grammar-tables.md#batch-template).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`index.ts`](../../../src/grammar/index.ts), [`render-reserved.ts`](../../../src/grammar/render-reserved.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`resolve.ts`](../../../src/parse/resolve.ts), [`construction-trace.ts`](../../../src/parse/construction-trace.ts), [`word-slots.csv`](../../../data/word-slots.csv), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-compounds-pronouns.md` has landed. **Order:** the fifth ticket of the queue `grammar-tables.json`, before `grammar-tables-spans-causation`.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) for three families: **predication** (predication, label-seams, label-reach), **questions** (questions, polar-inventory) and **fill-ask** (fill-ask-roles, fill-ask-jobs). Four phases: the surveys; the predication, question and fill-ask rows; the polar rows with the engines that read the first rows; then the last engines and the end. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks, and the hand entries the reservation rows replace are deleted.

The template asks for about 2.5 phases per five pages, so about 3.5 here; four are planned. The last batch ran ten pages, 59 ids and 115 absolutes in four phases at 0 or 1 point of the 7-day window each (`usage-window --deltas`: +1, +0, +1, +0, 16 to 22 minutes each). This one has 57 ids with no row and 129 absolutes over 28 teaching H3s, and one page (fill-ask-roles) has no id at all. The budget allows 37 phases, so the whole ticket is planned and nothing is carried over.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-predication-questions/<unit-id>.md`. A survey writes a worklist. A row or engine unit writes what it changed, and two lists: under **Differences**, each difference between a page and an engine, with its reproduction line and what printed; under **Fields**, each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes, never from another unit's report or diff. Before a row or engine unit launches, the conductor writes its notes (`--notes`): the worklist file and the part it covers, the probe output for each engine site its rows must match, copied from the worklist, and which rules a row already states. No unit surveys engine code first.

From the last batches' runs:

- The conductor writes the ledger lines of the statuses it settles only after the row units that write those rows have merged, since `npm run grammar-rows -- --rulings` refuses a target that is no row id yet.
- Each engine unit saves its `engine-diff` record before its first edit.
- `--page` takes the page's file name with `.md` and no folder (`--page questions.md`); without `.md` it prints `0 ids`.
- After deleting a `word-slots.csv` row, the conductor runs `npm run page-readers -- --write`, committed alone, before the full verify, so one full verify is enough.
- `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) fails on `main`, so the baseline holds it. A conductor does not rerun it or check the baseline's commits to make sure the failure isn't its own.

The last retro (`tips-from_grammar-tables-compounds-pronouns.md`) named no fix for a plan to carry: both its causes are ledger opportunities for the user.

### Findings

Measured 2026-12-04 on this worktree. *Ids* is `npm run grammar-rows -- --page PAGE.md`: those named by no row, out of all. *Absolutes* is `--prose PAGE.md`, in cited sections and outside them; no page is judged yet. *Teaching H3s* leaves out *Practice*.

| Page | Teaching H3s | Ids with no row | Absolutes | Unassigned entries (`unassigned-reserved.md`) |
|---|---|---|---|---|
| predication | 5 | 8 / 8: `sentence.gPackage.B`, `reading.existence`, `overlay.orel.g`, rejections `predicateAfterVerb`, `feelingNounNoVerb`, class `unit:predicate`, `overlay:identity:g`, `reading:existence` | 0 + 16 | § *Identity (`IDENTITY`)*: 4 hand entries naming no parser id (`goren` / `gorer` as identity, D-33; **-x** on `gorel`, open; a `/z/` or `/d/` as the second identity label, open; a bare `/ɡ/` right after the verb, D-33); § *Role-letter structure*: nouns with a feeling or sake word and no verb (open, `feelingNounNoVerb`) |
| label-seams | 2 | 23 / 23: `sentence.vpCoordPart.B`, `word.xFamily.scope`, `scope.vowel.a`, `.e`, `.o`, `.u`, `.ae`, `.ao`, `.oe`, `.ua`, `.ue`, `.uo`, `role.scope.a`, `.e`, `.ae`, `.ao`, `.oe`, `.ua`, `.ue`, `.uo`, rejections `labelReachSlot`, `labelReachStem`, class `xFamily:scope` | 0 + 11 | § *Label reach*: label reach on `/w/` `/th/` `/x/` `/y/` (open, `labelReachSlot`); § *Role compounds*: one entry naming `roleCompoundStem` and `labelReachStem` (open; Open decision 3) |
| label-reach | 2 | 1 / 1: rejection `looseIdentityNoLabel` | 0 + 16 | § *Hosted relations*: `gorem` with no `bl-` label after it (open, `looseIdentityNoLabel`) |
| questions | 6 | 17 / 20: `sentence.leftEdge.Polar`, `token.polar`, `reading.blankAnswer`, `reading.bareQuestion`, `tone.mark.unsure`, `tone.scope.word`, `tone.scope.rest`, `force.soft`, `polar.starter`, rejections `polarOrder`, `citationInClause`, `citationTurn`, `citationFragmentOnePhrase`, class `ask:none`, `answer:answer`, `edge:polar`, `reading:blankAnswer` | 17 + 14 (the 17 in sections other families' rows cite, none backed) | § *Turn words (`/y/`)*: a polar word before an act word, two polar words in a row, a topic-only question (D-31); § *Role-letter structure*: a word with no role letter inside a clause (D-65, `citationInClause`), a citation after the command word (open, `citationTurn`), a bare fragment of more than one phrase (D-65, `citationFragmentOnePhrase`), and a same-role form of another relation (D-67, raised by `citationInClause`; Open decision 3) |
| polar-inventory | 4 | 2 / 2: `polar.fuller`, rejection `checkBackBody` | 0 + 29 | § *Turn words (`/y/`)*: a check-back with a body after it (open, `checkBackBody`) |
| fill-ask-roles | 2 | 0 / 0 | 0 + 6 | none |
| fill-ask-jobs | 7 | 6 / 6: `sentence.gCoordPart.standaloneJoin`, `reading.shortReply`, rejections `wReplyHostless`, `replyLetterMismatch`, `shortReplyNoSentence`, class `reading:shortReply` | 0 + 20 | § *Role-letter structure*: a blank filled with a word of another letter (D-79, `replyLetterMismatch`), a `/w/` reply with no host (D-80, `wReplyHostless`), a short reply with no sentence before it (D-81, `shortReplyNoSentence`), a lone `/b/` noun with nothing before it (open, `shortReplyNoSentence`) |

- **Totals:** 28 teaching H3s (predication 9, questions 10, fill-ask 9); 57 ids with no row (predication 32, questions 19, fill-ask 6) and no pair; 129 absolutes (predication 43, questions 60, fill-ask 26). From the last batches' 1.8 to 3.9 rows per H3, about 50 to 110 rows; from their 0.4 to 0.7 differences per H3, about 11 to 20 differences.
- **Rejection ids** anchored on these pages, all 13 with no status (`npm run grammar-rows -- --statuses`): predication `predicateAfterVerb`, `feelingNounNoVerb`, `labelReachSlot`, `labelReachStem`, `looseIdentityNoLabel`; questions `polarOrder`, `citationInClause`, `citationTurn`, `citationFragmentOnePhrase`, `checkBackBody`; fill-ask `wReplyHostless`, `replyLetterMismatch`, `shortReplyNoSentence`. Only `predicateAfterVerb` has no hand entry naming it; the § *Identity* entry on a bare `/ɡ/` after the verb may be its.
- **Engine sites:** `src/parse/enforce-word.ts`: `looseIdentityNoLabel` (243), `labelReachSlot` (349, through the `word-slots.csv` row `label reach`), `labelReachStem` (351). `src/parse/enforce-structure.ts`: `polarOrder` (549), `predicateAfterVerb` (563), `feelingNounNoVerb` and `shortReplyNoSentence` (750 to 751), `wReplyHostless` (`wReplyHost`, 836 and 842). `src/parse/enforce.ts`: `citationTurn` (170), `checkBackBody` (284), `citationFragmentOnePhrase` and `citationInClause` (`enforceCitationSentences`, 357 to 358). `src/parse/resolve.ts`: `replyLetterMismatch` (1290). The `scope.vowel.*` and `role.scope.*` ids are named by `src/parse/construction-trace.ts` (89 to 100) from the word's family; the `sentence.*` and `token.*` ids are rules of the sentence grammar, which rows state as `placement` rows, as the clause batch did. `tone.mark.unsure`, `tone.scope.word`, `tone.scope.rest` and `force.soft` are anchored on `questions.md`, so their rows are this batch's though `speech/tone.ts` holds the other tone rows.
- **`word-slots.csv` row** these pages own: `label reach` (`labelReachSlot`). An `allowed` `word` row with `slotsList` can state it through `enforceWordRow`, as the last batch did for `pointerSlot`; the conductor deletes the CSV row once the row runs it.
- **Reader tables by hand:** in `src/interpret/classes.ts`, the 9 class keys above. `edge:polar` is also made by a pattern (line 195), a table (242) and a function (307), and `xFamily:scope` by a function (301); the last batch made such keys `FROM_ROWS` and left the id → key map as code. No `FRAME_KEYS` entry or `PROFILE_TABLE` profile belongs to these families (the `polarity` profile is already `{ fromRows }`), so no unit edits the scope stage.
- **Solver rows** citing these pages ([solver.md](../../meta/solver.md#translation-table)): 1 (plain claim, `unit:predicate`; the clause batch left it as `Translator.claim`), 19 (a question over a hinge, the `force` × `hinge` pair), 34 and 35 (`edge:polar`, `translate-links.ts`), 46 (the fill job), 49 (a reported question, `lexReading:standIn`, the dependents' key).
- **Fields decided by the proposal:** decision 4's `slotsList` exists. The position *between two clauses* (decision 5) is not in `POSITIONS`, and the parser reads no `count` (decision 6). The one counting rule here, `citationFragmentOnePhrase`, counts citation tokens in a fragment sentence, which also needs a slot over a token category, so the count reader alone would not run it (Open decision 4).

### Settled in P1

Settled by the conductor on 2026-12-05 from the three worklists. Every one of the 13 rejection ids anchored on these pages has a hand entry (`predicateAfterVerb`'s is the § *Identity* entry on a bare `/ɡ/` right after the verb), so each keeps its hand status (Open decision 5 (a)) and no status is ruled: P2 writes **no ledger line** for a status. Each item below follows the plan or the owning entry (autonomous), so none gets a ledger line either.

- **Statuses.** Closed: `predicateAfterVerb` (D-33), `polarOrder` (D-31), `citationInClause` and `citationFragmentOnePhrase` (D-65), `replyLetterMismatch` (D-79), `wReplyHostless` (D-80), `shortReplyNoSentence` (D-81, a short reply with no sentence before it). Open: `feelingNounNoVerb`, `labelReachSlot`, `labelReachStem`, `looseIdentityNoLabel`, `citationTurn`, `checkBackBody`, and a second `shortReplyNoSentence` row for the lone `/b/` noun (`reserved.loneBNoun`, witness `bazozon.`). Spelling entries: `goren` / `gorer` as identity closed (D-33), `-x` on `gorel` open, a `/z/` or `/d/` as the second identity label open, the topic-only question closed (D-31).
- **A hand entry whose spelling the parser accepts** (`-x` on `gorel`: `zalazun gorelx blazozon.`; the topic-only question: `yel xazozon.`; `goren` / `gorer`, which parse with other readings): a reservation row with `noSpelling: true` and the entry's status, with no reject witness and no `rejection`. No engine changes in this batch, so the acceptance stays a **Difference** for the end's rulings idea.
- **A `/z/` or `/d/` as the second identity label** raises other families' ids (`joinlessRun`, `shortReplyNoSentence`): one row `reserved.identityLabelLetter`, `noSpelling: true`, no row-level `rejection`, and each reject witness as `{ text, rejection }` (`types.ts` `Reject`): `zalazun gorel zazozon.` → `joinlessRun`, `zalazun gorel dazozon.` → `shortReplyNoSentence`.
- **`labelReachSlot`**: two rows in `predication/reach.ts`, the `allowed` word row (`slotsList: "allowed"`, letters `g z d b v h`, which E1 runs through `enforceWordRow` before the conductor deletes the `word-slots.csv` row `label reach`) and the open reservation row (letters `w th x y`).
- **`PLACEMENT` keys.** `labelReachSlot` and `labelReachStem` would share `predication|label-seams.md#reach-vowels`, so `labelReachStem`'s row cites `label-seams.md#reach-role` first, keyed `predication|label-seams.md#reach-role` → `Role compounds`; `labelReachSlot` keeps `predication|label-seams.md#reach-vowels` → `Label reach`. The other keys are the worklists' (S1: `predication.md#identity` → `Identity (`IDENTITY`)`, `predication.md#existence` → `Role-letter structure`, `label-reach.md#identity-endings` → `Hosted relations`; S2's table under *Unassigned entries*; S3: `fill-ask|fill-ask-jobs.md#short-replies` → `Role-letter structure`).
- **The reach ids** are ten `scope.vowel.*` (`a e o u ae ao oe ua ue uo`), not eight, and eight `role.scope.*` (`role.scope.o`, `.u` are `roles.md`'s): 18 plain rows, since neither `SCOPE_FEATURE_CONSTRUCTIONS` (not exported) nor `ROLE_FEATURE_CONSTRUCTIONS` (mixed features) is a parser set; no `grammar-sets -- --write` is needed for them.
- **Class keys.** `xFamily:scope` and `edge:polar` are named by their rows' `reads.classKey` (the `xFamily:compound` precedent); the functions and the pattern that make them stay code.
- **`polar.starter` and `polar.fuller`**: two written-out rows in `questions/polar.ts`.
- **Solver row 49**: a `standIn.e.blank` row in `fill-ask.ts` for the reported question's blank (S3's recommendation, medium); if `--check` refuses an id no parser names, R4 drops it and lists it under **Fields**.
- **D-67** (§ *Role-letter structure*, raised by `citationInClause`) stays by hand for the comparatives and relations batch (Open decision 3 (a)).
- **Reproducing a rejection id.** The S1 worklist's id lines come from a short script; a row brief that needs it carries it, saved as `tmp/scratch/ids.ts` and run with `npx --no-install tsx tmp/scratch/ids.ts '<text>' …`:

  ```ts
  import { parse, loadDefaultTables } from "../../src/parse/index.js";
  const t = loadDefaultTables();
  for (const s of process.argv.slice(2)) {
    try { parse(s, t); console.log(`${s}\tACCEPT`); }
    catch (e: any) { console.log(`${s}\t${e.rejection ?? `(${e.name}, no id)`}`); }
  }
  ```

### Phases

- **P1 Surveys.** Done 2026-12-05: the worklists are `docs/plans/run-state/grammar-tables-predication-questions/S1.md` (predication), `S2.md` (questions) and `S3.md` (fill-ask); the statuses are under *Settled in P1*. The `engine-diff` and `sweep` records were saved on P1's opening commit.
- **P2 The predication, question and fill-ask rows.** Units: R1, R2, R3, R4. *Before the units*, in one commit: the empty grammar files `src/grammar/predication/core.ts`, `predication/reach.ts`, `src/grammar/questions/core.ts` and `src/grammar/fill-ask.ts`, in `GRAMMAR_FILES` (`src/grammar/index.ts`), and the `PLACEMENT` keys the worklists' reservation rows need (`src/grammar/render-reserved.ts`; families `predication`, `questions` and `fill-ask`). Then any parser set the worklists name that `sets.generated.ts` lacks, with `npm run grammar-sets -- --write` in a commit of its own. R1 edits `predication/core.ts`, R2 `predication/reach.ts`, R3 `questions/core.ts`, R4 `fill-ask.ts`. No file is shared; a row a unit's page needs in another unit's file is reported, not written. *After the merge:* the ledger lines of the statuses in one commit, the regenerations, each fenced, and the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted (or cut, Open decision 3) in a commit of their own. The conductor records the rows written and expanded (`npm run grammar-rows -- --check`). Cut: the engines read these rows.
- **P3 The polar rows, and the engines that read the P2 rows.** Units: R5, E1, E2. *Before the units*, in one commit: the empty grammar file `src/grammar/questions/polar.ts` in `GRAMMAR_FILES`, its `PLACEMENT` keys, and any parser set as in P2. The conductor also checks E1's and E2's lists against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and writes their notes from the worklists and R1 to R4's run-state files. R5 edits `questions/polar.ts`; E1 `src/parse/` (the phase's only parser unit); E2 `classes.ts`, the solver's files and their realizer files. No file is shared. E1 and E2 read only P2's rows, and R5's rows wait for P4's engines. *After the merge:* `questions.md` goes in `questions/core.ts`'s `prose.judged` (Open decision 2), and `npm run grammar-rows -- --prose questions.md` shows no sentence with no verdict, in a commit of its own; the polar ledger lines; the `word-slots.csv` row `label reach` deleted when E1 runs its row, then `npm run page-readers -- --write`, each alone; the regenerations, each fenced; and the hand entries replaced, deleted in their own commit. Cut: P4's engines read R5's rows as well as R3's and R4's.
- **P4 The structure sites and the polar keys, and the end.** Units: E3, E4. *Before the units* the conductor checks the lists and writes the notes as in P3, from the worklists and R1 to R5's run-state files. E3 edits `src/parse/` (`enforce-structure.ts`, `enforce.ts`, `resolve.ts`, `enforce-rows.ts`); E4 `classes.ts`, `translate-links.ts`, `translate-rows.ts` and `src/realize/link-polar.ts` for the polar key. No file is shared, and neither needs the other's output. After the merge and the phase checks, the conductor's end work (below). This is the last phase.

A unit whose worklists name no rule for its engine is left out ([batch phases](../../meta/grammar-tables.md#batch-phases)). When that leaves a phase with one unit, the conductor carries that unit out itself in its own session, rather than launching a lone worker.

### Units

**R1 Rows: predication and identity.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `predication.md` and `label-reach.md`, in `src/grammar/predication/core.ts`, from S1's worklist. Write the 9 ids' rows (among them `predicateAfterVerb`, `feelingNounNoVerb`, `looseIdentityNoLabel` and the three class keys), and the reservation rows of the § *Identity* entries, the `feelingNounNoVerb` entry and the `looseIdentityNoLabel` entry. Judge the 32 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check predication/core.ts`, `--lint predication/core.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/predication/core.ts`, `docs/plans/run-state/grammar-tables-predication-questions/R1.md`.

**R2 Rows: label reach.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `label-seams.md`, in `src/grammar/predication/reach.ts`, from S1's worklist. Write the 23 ids' rows (the sixteen reach-vowel ids as set rows where the worklist names a parser set; among them `labelReachSlot`, `labelReachStem` and `xFamily:scope`). `labelReachSlot`'s row is an `allowed` `word` row with `slotsList` stating the `word-slots.csv` row `label reach`, with its reject witnesses. Write the reservation rows of the § *Label reach* entry and of the label-reach half of the § *Role compounds* entry (Open decision 3). Judge the 11 absolutes, and put the page in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check predication/reach.ts`, `--lint predication/reach.ts`, `--page label-seams.md`, `--prose label-seams.md`.
**May edit:** `src/grammar/predication/reach.ts`, `docs/plans/run-state/grammar-tables-predication-questions/R2.md`.

**R3 Rows: asking.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `questions.md` but its *Polar particle* H3, in `src/grammar/questions/core.ts`, from S2's worklist. Write the rows of the ids the worklist gives this file (among them the three citation rejections, `reading.blankAnswer`, `reading.bareQuestion`, the tone and `force.soft` ids, and the class keys `ask:none`, `answer:answer`, `reading:blankAnswer`), and the reservation rows of the three citation entries. Judge every absolute of those H3s. `questions.md` stays out of `prose.judged`: the conductor adds it after R5 merges. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check questions/core.ts`, `--lint questions/core.ts`, `--page questions.md` (this file's ids named), `--prose questions.md` (no sentence of this file's H3s with no verdict).
**May edit:** `src/grammar/questions/core.ts`, `docs/plans/run-state/grammar-tables-predication-questions/R3.md`.

**R4 Rows: fill-ask roles and short replies.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `fill-ask-roles.md` and `fill-ask-jobs.md`, in `src/grammar/fill-ask.ts`, from S3's worklist. Write the 6 ids' rows (the three reply rejections and `reading:shortReply` among them) and the reservation rows of the four reply entries; `shortReplyNoSentence`'s two entries are two rows (Open decision 5). Judge the 26 absolutes, and put both pages in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check fill-ask.ts`, `--lint fill-ask.ts`, and `--page` and `--prose` on each of the two pages.
**May edit:** `src/grammar/fill-ask.ts`, `docs/plans/run-state/grammar-tables-predication-questions/R4.md`.

**R5 Rows: polar words.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for the *Polar particle* H3 of `questions.md` and for `polar-inventory.md`, in `src/grammar/questions/polar.ts`, from S2's worklist. Write the rows of the ids the worklist gives this file (among them `sentence.leftEdge.Polar`, `token.polar`, `polar.starter`, `polar.fuller`, `polarOrder`, `checkBackBody` and `edge:polar`), and the reservation rows of the D-31 and `checkBackBody` entries. Judge every absolute of those sections, and put `polar-inventory.md` in the file's `prose.judged`. A class key's row cites the key's hand anchor first. Check: `npm run grammar-rows -- --check questions/polar.ts`, `--lint questions/polar.ts`, `--page` and `--prose` on `polar-inventory.md`, and `--prose questions.md` (no sentence of *Polar particle* with no verdict).
**May edit:** `src/grammar/questions/polar.ts`, `docs/plans/run-state/grammar-tables-predication-questions/R5.md`.

**E1 Engine: the label and identity word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, the rules that R1's and R2's run-state files say a row states and the parser can read (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position): `labelReachSlot`'s `word-slots.csv` read first, then `labelReachStem` and `looseIdentityNoLabel`. Each such site runs its row, and its hand-written code is deleted; when `labelReachSlot` runs its row, `"label reach"` also comes out of `SLOT_FEATURES` in `src/parse/word-slots.ts`, so `word-slots.test.ts` holds once the CSV row goes; say in the run-state file which `word-slots.csv` row the conductor may now delete. A rule the rows cannot state stays code, a named predicate registered under the row's id in `PREDICATES`, and goes under **Fields**. Check: `npm run grammar-rows -- --check predication/core.ts predication/reach.ts`, then the engine checks of the digest.
**May edit:** `src/parse/` (with its tests; `enforce-word.ts`, `enforce-rows.ts` and `word-slots.ts` among them), `docs/plans/run-state/grammar-tables-predication-questions/E1.md`.

**E2 Engine: the predication, asking and fill-ask class keys, and their solver rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table), [solver.md, adding a row](../../meta/solver.md#adding-a-row).
(1) In `src/interpret/classes.ts`, each class key of R1 to R4's files whose row cites the hand anchor first becomes `FROM_ROWS`: `unit:predicate`, `overlay:identity:g`, `reading:existence`, `xFamily:scope`, `ask:none`, `answer:answer`, `reading:blankAnswer`, `reading:shortReply`. Their run-state files name any key left by hand. An id → key map made by a pattern or a function (`xFamily:scope` at line 301) stays as code and goes under **Fields**. Check: `npm test -- src/interpret/classes.test.ts`.
(2) Only when the worklists name a rule of solver rows 1, 19, 46 or 49 that a row's `solve` states today: the solver reads it from the row (`translate-rows.ts`) and its hand-written template is deleted; else this item is skipped. Check: the engine checks of the digest, with `npm run round-trip -- --check`.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate.ts`, `src/interpret/translate-pairs.ts`, `src/realize/claim.ts`, `src/realize/link-answer.ts`, `src/realize/replies.ts`, `docs/plans/run-state/grammar-tables-predication-questions/E2.md`.

**E3 Engine: the clause, citation and reply sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-structure.ts`, the rules that the run-state files of R1, R4 and R5 say a row states and the parser can read (`enforceWordRow` with `slotsList`, `enforceAfterRow`, `enforceAt` at a sited position): `polarOrder`, `predicateAfterVerb`, `feelingNounNoVerb`, `shortReplyNoSentence`, `wReplyHostless`. Each such site runs its row, and its hand-written code is deleted. A rule the rows cannot state stays code, a named predicate registered under the row's id in `PREDICATES`, and goes under **Fields**.
(2) The same in `src/parse/enforce.ts` (`citationTurn`, `checkBackBody`, `enforceCitationSentences`) and `src/parse/resolve.ts` (`replyLetterMismatch`), from R3's and R5's run-state files. Check: `npm run grammar-rows -- --check predication/core.ts questions/core.ts questions/polar.ts fill-ask.ts`, then the engine checks of the digest.
**May edit:** `src/parse/` (with its tests; `enforce-structure.ts`, `enforce.ts`, `resolve.ts` and the `PREDICATES` registry in `enforce-rows.ts` among them), `docs/plans/run-state/grammar-tables-predication-questions/E3.md`.

**E4 Engine: the polar key, and solver rows 34 and 35.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table), [solver.md, adding a row](../../meta/solver.md#adding-a-row).
(1) In `src/interpret/classes.ts`, `edge:polar` becomes `FROM_ROWS` where R5's row cites the hand anchor first; its pattern, table and function maps (lines 195, 242, 307) stay as code and go under **Fields** unless R5's run-state file says a row's `reads.classKey` states them. Check: `npm test -- src/interpret/classes.test.ts`.
(2) Only when S2's worklist names a rule of solver rows 34 or 35 that a row's `solve` states today: the solver reads it from the row and its hand-written code in `translate-links.ts` is deleted; else this item is skipped. Check: the engine checks of the digest, with `npm run round-trip -- --check`.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-links.ts`, `src/realize/link-polar.ts`, `docs/plans/run-state/grammar-tables-predication-questions/E4.md`.

### Rule digest

> **The batch.** This plan moves predication, questions and the fill-ask roles onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id. A file's `prose` holds all three of `judged`, `noise` and `pending`, each present even when empty.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A row whose `reads.classKey` is a classification key cites that key's hand anchor first (`npm run -s class-row -- KEY`), quoting a sentence of that section; its other cites follow.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - `--page` and `--prose` take the page's file name with `.md` and no folder (`--page questions.md`).
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, and `--page PAGE.md` and `--prose PAGE.md` for each page your rows cite. Then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite, and the `(judged)` lines of the `grammar rows` job, are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/grammar-tables-predication-questions/<unit-id>.md`. For a survey it is the worklist; else what you changed (rows written and expanded, predicates deleted or kept), **Differences** and **Fields**.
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

1. [Grammar tables](../../meta/grammar-tables.md): the Status line; [families with rows](../../meta/grammar-tables.md#families) (predication: `predication/core.ts`, `reach.ts`; questions: `questions/core.ts`, `polar.ts`; fill-ask: `fill-ask.ts`; their judged pages); and *Sizing*, with this batch's costs.
2. The batch's numbers in the proposal `grammar-tables-later-batches.md`, in a list *Left by the predication, questions and fill-ask batch* under Design, from each unit's **Fields**. Give the rows written and expanded per family, the differences per teaching H3 (28 teaching H3s), the predicates kept, the class keys left by hand, the hand entries left for other batches (Open decision 3), and each unit's tokens from `npm run token-report -- --agent <ID>`. Add the plan's clause to its Status line.
3. The rulings idea `grammar-tables-predication-questions-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, by page and H3, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

- One commit per unit after its scoped check: `grammar-tables-predication-questions <unit-id>: <what> [skip-cd]`.
- Before the units, in one commit: the conductor's notes, the run-state setup, and each row phase's new files and `PLACEMENT` keys.
- After the merge, the ledger lines in one commit. Then `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write`, each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- P3's `prose.judged` entry in one commit; the `word-slots.csv` row deleted in one, and `page-readers -- --write` alone after it; each phase's deleted or cut hand entries of `unassigned-reserved.md` in one.
- The end work of P4 in one: `grammar-tables-predication-questions: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows and the engines carry out what the pages already say, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs).

1. **The family files.**
   - Options:
     - (a) A folder `src/grammar/predication/` with `core.ts` (predication and label-reach: the classification, existence and identity rules) and `reach.ts` (label-seams: the reach vowels); a folder `src/grammar/questions/` with `core.ts` (questions but *Polar particle*) and `polar.ts` (*Polar particle* and polar-inventory); and `src/grammar/fill-ask.ts` for fill-ask-roles and fill-ask-jobs.
     - (b) One file per family.
   - **Recommendation: (medium)** (a). Predication's 32 ids are 23 reach-vowel ids on one page and 9 identity and classification ids on two others, and the questions' 60 absolutes split about evenly between asking and the polar words; the split lets four row units write at once with no file shared. Fill-ask's 6 ids fit one file.
2. **Which file judges questions.md.**
   - Options:
     - (a) `questions/core.ts`, with the entry added by the conductor after P3's merge; R3 and R5 each judge the absolutes of their own H3s.
     - (b) Split the page's verdicts between two files' `prose.judged`.
   - **Recommendation: (high)** (a). A page judged in a unit's file fails that unit's check on the other unit's sections until both merge, as the last batches found for `clause.md`, `dependents.md` and `pronouns.md`.
3. **Hand entries that mix this batch's ids with another family's.** The § *Role compounds* entry names `roleCompoundStem` (the roles batch's) and `labelReachStem` (label-seams), with one spelling each (`zwuzuwen`, `zuwethun`). The D-67 entry of § *Role-letter structure* is raised by `citationInClause`, anchored on `questions.md`, but its rule and spellings are the same-role words' (`same-role-words.md`, the comparatives and relations batch).
   - Options:
     - (a) R2 writes a reservation row for `labelReachStem` alone, with the entry's status and its label-reach spelling, and the conductor cuts the hand entry to its role-compound half in the commit that deletes replaced entries; the D-67 entry stays by hand for the comparatives and relations batch, and `citationInClause` gets its status from the D-65 entry's row. The end lists both in the proposal.
     - (b) Both entries stay whole for the other batches, and `labelReachStem` has no status until then.
   - **Recommendation: (medium)** (a). Every rejection id anchored on a batch's pages gets a status in that batch ([family items](../../meta/grammar-tables.md#batch-items), item 3), and a reservation row goes in the file of the family whose page anchors its id; the D-67 rule is taught on a page of another batch and needs that batch's rows of the same-role words beside it.
4. **Decisions 5 and 6's fields.** No rule measured on these pages needs the position *between two clauses*, and the one count, `citationFragmentOnePhrase`'s, also needs a slot over a token category (Findings).
   - Options:
     - (a) No field unit. A rule a survey or a row unit finds needing one stays code and goes under **Fields**, and the end puts it in the proposal's list for the next batch's planner.
     - (b) A field unit in P1 should a survey find one.
   - **Recommendation: (medium)** (a). The count reader alone would run no rule here, and a field unit would hold the rows back a phase.
5. **Statuses with a hand entry.**
   - Options:
     - (a) A rejection id or spelling whose hand entry gives `open` or `closed (D-n)` keeps that status, and the row cites the decision the entry names. An id whose hand entries give two statuses gets one reservation row per entry, each with its own status and spellings: `shortReplyNoSentence` is closed by D-81 on a short reply with no sentence before it and open on a lone `/b/` noun.
     - (b) Re-judge each.
   - **Recommendation: (high)** (a). The batch rules only what has no entry ([what a batch changes](../../meta/grammar-tables.md#batch-scope)). Two rows keep the two hand statuses, which one row cannot split, as `pointerSlot` and `tagSlot` showed in the last batch.
