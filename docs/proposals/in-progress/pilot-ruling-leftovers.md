# Pilot ruling leftovers: hooks, joins, the holder, and unbuilt solver rows

**Status:** IN PROGRESS, 2026-12-04. Phase 1 done (D1, D2, D3, PR1; full verify PASS, 0 new). Phase 1's end gate is passed: the user confirmed the drafted rows and settled decisions 3 to 9 on 2026-12-04 (each recorded under it), growing S1 and S3 to S5 rather than replanning. Next: the full run restarts at phase 2 (`--rest`). Split from the pilot `executable-grammar-tables.md`, then filled from `grammar-tables-first-families.md` (finished 2026-12-04) and the idea `solver-gaps.md` (folded in). Everything here changes what a sentence parses as, reads as or answers. User decisions, none carried out: 2026-12-02 (the pilot's decision 3) the engine work, the matcher bugs and *engines follow the pages*; 2026-12-03 (its second sitting) the two hook rejections and the second-hook solver rule; 2026-12-04 the holder-host guard (respell, then widen), the 28 differences of the first families as recommended, and the three open questions of the idea. Planned 2026-12-04, with every reproduction rerun that day unless its line says otherwise. Decided 2026-12-04 (user, recommendations applied; recorded only): [decision 1](#od-rows), the user confirms each drafted solver row at the end of phase 1, before it is built (the gate at phase 1's end carries it out); [decision 2](#od-adjective), an adjective's `-x` after `zuan` is rejected under the same new id as the verb's (Z1 carries it out). No open decisions. When carried out, the grammar pages, the rows under `src/grammar/` and the meta notes own the result, and this file is deleted.

**Related:** [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [hooks.md](../../grammar/beginner/hooks.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [ranges.md](../../grammar/intermediate/ranges.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md), [holder.md](../../grammar/intermediate/holder.md), [joins.md](../../grammar/beginner/joins.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md#clause-sequence), [list-verbs.md](../../grammar/intermediate/list-verbs.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [rank-joins.md](../../grammar/intermediate/rank-joins.md), [set-joins.md](../../grammar/intermediate/set-joins.md), [universals-domains.md](../../grammar/intermediate/universals-domains.md), [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md), [join-relations.md](../../grammar/intermediate/join-relations.md), [speech-moves.md](../../grammar/beginner/speech-moves.md), [questions.md](../../grammar/beginner/questions.md); [grammar-tables.md](../../meta/grammar-tables.md) ([changing a family with rows](../../meta/grammar-tables.md#changing)), [solver.md](../../meta/solver.md) ([adding a row](../../meta/solver.md#adding-a-row), row 50 of the [translation table](../../meta/solver.md#translation-table)), [interpreter.md](../../meta/interpreter.md), [realizer.md](../../meta/realizer.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [lexicon.md](../../meta/procedures/lexicon.md#respelling-a-row), [retie.md](../../meta/procedures/retie.md); code `src/grammar/hooks/`, `src/grammar/joins/`, `src/grammar/holder.ts`, `src/parse/enforce-rows.ts`, `src/parse/hook-jobs.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/interpret/equal.ts`, `src/interpret/ask.ts`, `src/interpret/translate-links.ts`, `src/realize/`, `src/root-tails.ts`, `src/lexicon-place.ts`. Evidence: the pilot's surveys and reports under `docs/proposals/run-state/executable-grammar-tables/` (`p3-rows.md`, `p4-engines.md`, `p5-gate.md`, `m2-reader.md`, `m3-solver.md`, `m4-matcher-realizer.md`), and the first families' `hk1.md` … `hk4.md`, `jn1.md` … `jn6.md`, deleted with their plan: `git show ad9cde31:docs/proposals/run-state/grammar-tables-first-families/<file>`.

**Depends on:** nothing unlanded (`grammar-tables-first-families.md` landed the position field 2026-12-04). **Order:** `who-knows-what.md` (ready) edits `src/interpret/log.ts`, `shared-interpretation.md` (ready) edits `translate-say.ts`, and `bounded-evaluator.md` (ready) adds sentences to `joins.md` and `clause-sequence.md`; this plan edits other parts of those files, and each phase's rebase handles the rest.

**Design authority:** these forms and readings, and no others.

- **Rejected:** a hook with nothing on its right at the end of its clause (`zazozon vowurol bazozon al.`), as before a clause join, a hook on `-r` excepted; a resume hook with a noun on its right after a clause join (`… xam ur bazozon …`), as at the front; collective `-x` on the verb or an adjective of a `zuan` phrase (`zuan gogozel vezuvelx.`, `zuan gogozel gedozemx vezuvel.`).
- **Newly accepted:** `-x` on a list verb (`zazozon daledel vanx.`), one shared act.
- **Stated on a page, parser unchanged:** a run of discourse hooks has no cap, at the front and after a join or a linker; `-x` on a `/v/` join is one shared act on any ending (`valx`, `varx`); no `-n` inside a hooked join; a number after a rank or route join counts the list; the kind word after `ue` takes no `-x`; a tag after `zuan` names the kind itself.
- **Readings:** `oel`, `uol` and `ual` read the same in either order; `wubam` before the first list's join, the second's, or both reads the same; a tie on a rank join reads the same with its names swapped; of two opening hooks the first covers the second, so `er al` and `al er` differ; a carried holder reads the same as a stated one; `-n` on a join-relation marks no name; a `zuan` phrase reads as the kind; a stance `/th/` word between two joined verbs is no item word, so it covers the clause; `-x` on a `/v/` join and on a list verb reads as a verb's `-x` does.
- **Matcher:** a question is compared with a reading's holder (by root), with a held channel's ending, and with its discourse hooks, so `al zalazun vowurol.` no longer answers `yel zalazun vowurol.`.
- **Solver:** the forms listed under [decision 1](#od-rows) get an answer where the solver leaves them today, each by a row whose text the user confirms at the end of phase 1.
- **Lexicon:** 22 roots are respelled so that none starts with a `/th/` overlay form: agora agoro agoru ahuma ahura ebela ebemo ememu enamo ezeme ezemo ezemu odema ogela ogele ogemu ogera ohele ohemu ovamu owema unomu.

## Findings

Rechecked 2026-12-04, in one `parse.mjs --check-lexicon` batch, one `reading.mjs probe` file and one `reading.mjs --file` run.

- **J1 has landed.** `zazozon than vowurol.` → `ERROR than: a /th/ join takes -l, -m or -r; it has no -n form` (`stanceJoinNamed`, an `open` row in `src/grammar/joins/universals.ts`, with its entry on `unassigned-reserved.md`). No unit carries it.
- **The parser already takes a run of any length at the front:** `al el ol ul zalazun vezuvel.` parses, as do three hooks after `xam` and after `xahom`. The hook-run ruling changes the page and the solver, not the parser.
- **A front run already gets notes in the solver:** `zazozon vowurol.` then `al el zalazun vezuvel.`, asked `? zalazun vezuvel.` → `note t:1.0 edge:hook` twice and `yes`. After a join the reading is left (`noRow clauseJoin`). D1 says what is still missing at the front.
- **The 22 roots still clash:** `thogemuzozol vowurol.` and `thagoruzozol vowurol.` fail as `holderHost`.

**No change** (ruled 2026-12-04; nothing to carry out beyond the two notes):

- `oer`, `uar`, `uor` at the front keep the range-hook id (`hk1.md` 1).
- `joinlessRun` skips a unit right after a hook, which the hooks pages teach (`jn1.md` 2).
- `xul zazozon vowurol.` parses as a join to the sentence before, which joins.md § Clause joins teaches; X1 may add *inside a sentence* to [joins.md:853](../../grammar/beginner/joins.md#L853) (`jn2.md` 1).
- A list verb with no object parses (`zazozon van.`; `jn6.md` 2).
- `hookSameRoleStack`'s message and its check may agree, since `ae` is the one two-vowel hook vowel that is not a range vowel (`hk2.md` 2). D1 probes it once; a form that parses with a reading goes back to the user.

**Not chosen** (so that no unit reopens them): a cap of two discourse hooks with a new rejection; `-x` after `-r` only, rejecting `valx`; a reading for `-n` inside a hooked join; a new rejection id for a number after a rank or route join; a reserved entry for a tag after `zuan`; for the guard, exempting a cut that is a published five-letter root, or widening only to the overlay kinds with no published clash.

## Implementation plan

The work runs through subagents in seven phases. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is briefed from its item text here and from earlier units' results (the confirmed row texts, a new id, a probe table), never from their reports or diffs.

One engine, one unit per wave: the units that edit `src/parse/` are in different phases, and so are the solver units (each adds a dispatch line to `translate.ts`), the units that edit `src/interpret/equal.ts` or `read*.ts`, and the units that edit `ask.ts`. The same holds for each row file: `hooks/discourse.ts` (H1a, S1, EQ2, M2), `hooks/in-clause.ts` (H1b, EQ2), `hooks/core.ts` (H1a, H1b), `holder.ts` (EQ1, M1, S3, S4, S5), `joins/universals.ts` (PR1, Z1, RD1), `joins/structure.ts` (EQ3, A1), `joins/clauses.ts` and `joins/list-verbs.ts` (X1, RD2).

**Before each wave** the orchestrator:

- runs `npm run engine-diff -- --save` and `npm run sweep -- --save` in its checkout, so the merged wave is one diff against the phase's start;
- for H1a, H1b, Z1, X1 and V1, counts the doc examples the unit's change will move, in one `node scripts/find.mjs --batch FILE --count`, and adds each page that holds one to the unit's list. A page another unit of the wave lists is a stop-and-alert finding;
- checks each code unit's list against the code ([step 2](../../meta/procedures/proposals.md#running-with-subagents)): `npm run -s deps -- --importers FILE` on each file the unit edits, and `grep -rl` on each id it changes;
- for S1 to S5, copies the confirmed row text from `d1.md`, `d2.md` or `d3.md` into the brief. A row the user has not confirmed is not briefed, and its unit runs without it.

### Phases

- **Phase 1, drafts and page rulings.** Done 2026-12-04. The drafts are `docs/proposals/run-state/pilot-ruling-leftovers/d1.md`, `d2.md` and `d3.md`; the S units are briefed from the rows the user confirms there.
- **Phase 2, the hook that ends its clause, the act word, the carried holder, the realizer.** Wave: H1a, S2, EQ1, RL1. H1a edits `src/parse/`, two hook row files and two hooks pages; S2 edits the solver's `translate*.ts` and `log.ts`; EQ1 edits `equal.ts`, the reader and `holder.ts`; RL1 edits `src/realize/`. None needs another's output: S2's text comes from phase 1. The phase ends here because S1 cites the run sentence H1a writes.
- **Phase 3, the resume hook, the hook rows, order-free lists, the holder in the matcher.** Wave: H1b, S1, EQ3, M1. H1b edits `src/parse/`, `hooks/in-clause.ts` and `hooks/core.ts`; S1 edits the solver and `hooks/discourse.ts`; EQ3 edits `equal.ts`, `read-joins.ts` and `joins/structure.ts`; M1 edits `ask.ts`, `match.ts` and `holder.ts`. The phase ends here because phase 4's units edit the row files these units leave.
- **Phase 4, `zuan`, the first holder rows, hook order, anchors.** Wave: Z1, S3, EQ2, A1. Z1 edits `src/parse/`, `joins/universals.ts` and universals-domains.md; S3 edits the solver and `holder.ts`; EQ2 edits `equal.ts`, `hooks/discourse.ts` and `hooks/in-clause.ts`; A1 edits `classes.ts`, two class rows of `interpreter.md`, `joins/lists.ts` and `joins/structure.ts`.
- **Phase 5, `-x` on a `/v/` join, more holder rows, reader keys, hooks in the matcher.** Wave: X1, S4, RD1, M2. X1 edits `src/parse/`, `joins/clauses.ts`, `joins/list-verbs.ts` and joins.md; S4 edits the solver and `holder.ts`; RD1 edits `read*.ts`, `joins/universals.ts` and `joins/relations.ts`; M2 edits `ask.ts`, `match.ts` and `hooks/discourse.ts`. The phase ends here because RD2 reads the forms X1 makes parse.
- **Phase 6, the stance word between verbs, the last holder rows, the collective reading.** Wave: V1, S5, RD2. Tail: SG1, the style gate. V1 edits `src/parse/` and `joins/verbs.ts`; S5 edits the solver and `holder.ts`; RD2 edits `read*.ts`, `joins/clauses.ts` and `joins/list-verbs.ts`.
- **Phase 7, the holder-host guard.** No wave: G1 (*orchestrator*) respells the 22 roots with the tools and widens the guard. It is a phase of its own because a retie rewrites pages across the corpus, so no unit may be editing beside it, and it comes after the style gate because it changes spellings and no wording. Then this proposal's deletion.

### Units

**H1a A hook that ends its clause; a run of hooks.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*, *One tree per sentence*); [changing a family with rows](../../meta/grammar-tables.md#changing), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) **A hook with nothing on its right is rejected at the end of its clause.** `node scripts/parse.mjs --check-lexicon 'zazozon vowurol bazozon al.'` → `z-Azozon | v-walk | b-Azozon | including`, while `zazozon vowurol al xam zalazun vezuvel.` → `ERROR al: a hook on a later clause comes right after the clause join, not before it` (`hookBeforeJoin`, `at: ["beforeJoin"]` in `src/grammar/hooks/discourse.ts`). The rule becomes *a hook with nothing on its right*, at a join or at the end of the clause: the row gains `clauseEnd`, `clauseEnd` joins `SITED_POSITIONS` with its site in `src/parse/enforce-rows.ts`, and the message covers both places. A hook on `-r` is exempt, since it points back (`zazozon vowurol bazozon ar.` stays accepted). The page sentence goes where the in-clause hook is taught (hooks.md § Including, *Put a hook between the two phrases*), and the row cites it beside its cite on discourse-hooks.md. Update *Positions and scopes* of `grammar-tables.md` (the live positions).
(2) **A run of discourse hooks has no cap.** [discourse-hooks.md#discourse-placements](../../grammar/intermediate/discourse-hooks.md#discourse-placements) teaches *a second hook* at the front and after a join; reword it for a run of any length, each hook keeping its meaning, at the front and after a join or a linker. The parser needs no change (`al el ol ul zalazun vezuvel.`, `zazozon vowurol xam al el ol zalazun vezuvel.` and `xahom al el ol zalazun vezuvel.` parse); `sentence.hookUnit.Hook` keeps `run: {}`; add accept witnesses of three hooks at each place, and move any cite whose quote the rewording loses.
(3) **A link.** `uer zazozon vowurol.` → `ERROR uer: … — hooks.md#discourse-hooks`; the rule is taught on `discourse-hooks.md#stacked-discourse`, so `hookDiscourseStack`'s anchor moves there (`src/parse/constructions.ts`).
(4) **A verb after a point-back hook** ([decision 8](#od-ae), first form; `research-ae.md` in the run-state folder). `zazozon vowurol aer veruvol.` (and plain `er`) parses with the second verb unread. `enforceOnePerRole` (`src/parse/enforce.ts`) no longer skips the phrase right after a hook that takes none, so the form fails as `joinlessRun`; that also rejects `zazozon vowurol er gamezem.` (as `zazozon vowurol gamezem.` is). A reject fixture `zazozon vowurol er veruvol.` on the `joinlessRun` row (`src/grammar/joins/lists.ts`), and one page clause in [in-clause-hooks.md#hook-resume](../../grammar/intermediate/in-clause-hooks.md#hook-resume) (a verb after a point-back hook still needs its join).
Run `npm run engine-diff -- --save` before items (1) and (4) and `--diff` after each, and report the records it moved; items (2) and (3) move none.
**May edit:** `src/parse/` (with its tests), `src/grammar/hooks/discourse.ts`, `src/grammar/hooks/core.ts`, `src/grammar/joins/lists.ts` (the `joinlessRun` row), `docs/grammar/beginner/hooks.md`, `docs/grammar/intermediate/discourse-hooks.md` (never a Practice section), `docs/grammar/intermediate/in-clause-hooks.md` (the hook-resume section), `docs/meta/grammar-tables.md`. The orchestrator's count (2026-12-04) found no doc example with a non-`-r` hook ending its clause, and none with a verb after a point-back hook.

**S2 Solver: a written act word; a sequence question with its act written out.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
Two changes that read the same force frame, from D1's text as the user confirmed it (in the brief). (1) Row 52: in a log, `yal zazozon vowurol.` asked `yel zazozon vowurol.` → `unknown`, `left t:0.0 token.force: noRow` (the key D1 wrote as `edge:force`); after the row it answers as the bare statement does. `yam` and `yar` read as row 1 too, with the act word in the notes ([decision 5](#od-yam)); `yel`, `yem`, `yol`, `yul` in a log stay left. (2) With the log `zazozon vehohel xan zazozor vowurol.`, `node scripts/reading.mjs solve FILE 'yel zazozon vehohel xan zazozor vowurol.'` → `beyond`, `left ?q:1.0 clauseJoin: noRow`, while the bare question → `yes`. `prepare` (`src/interpret/solve.ts`) strips the force frames from the clause members too, as it does from the outer reading ([decision 6](#od-seq)), so the `yel` question asks the members and the `then` steps as the bare sequence does, with and without first mentions, with a case in `src/interpret/solve.test.ts` or `translate-clauses.test.ts`. The `?` form stays left (a tone frame with no row). A fixture for each, the table lines in solver.md, and `npm run sweep -- --diff` in the report.
**May edit:** `src/interpret/translate.ts`, `translate-links.ts`, `translate-helpers.ts`, `translate-conditions.ts`, `log.ts`, `solve.ts`, their tests, `src/interpret/translate-clauses.test.ts`, a new `src/interpret/translate-acts.test.ts`, `src/interpret/fixtures/`, `docs/meta/solver.md` (the translation table).

**EQ1 A carried holder reads the same as a stated one.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [equal readings](../../meta/interpreter.md#equal-readings).
[holder.md#naming-a-holder](../../grammar/intermediate/holder.md#naming-a-holder) says the bare claims after a held one go on giving that person's view. Add the `same` pair `zalazun theyomazozon vudurul. zalazun theyomazozon vezuvel.` / `zalazun theyomazozon vudurul. zalazun vezuvel.` to the holder family row and run `npm run grammar-rows -- --check holder.ts`: per `p3-rows.md` (holder difference 6; not rerun 2026-12-04) the two read differently, a holder frame against a `carriedFrame` link. Make `sameReadings` find them the same, at the reader or in `equal.ts`, whichever keeps the realizer's `carry:holder` row true. `engine-diff` before and after, with the moved records in the report.
**May edit:** `src/interpret/equal.ts`, `src/interpret/read.ts`, `src/interpret/read-context.ts`, their tests, `src/interpret/read-carried.test.ts`, `src/grammar/holder.ts`.

**RL1 Realizer: a join-relation without its partner.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure: none in the table; [realizer.md](../../meta/realizer.md#code) (*the realizer's code*, *realizer gaps*, [the ratchet](../../meta/realizer.md#round-trip)).
The page, the parser and the reader allow the bare form; the realizer has no rule. `npm run -s realize -- view 'zugedal gan.'` → `gap:noRule slot:newMember … joinRelationWord (terms.ts:551)`; `npm run -s realize -- view 'zazozon han vowurol.'` → `gap:noRule lexReading:joinRelation … hostedOf (details.ts:181)`. One rule for each site, so both trips close. Never edit a `*.generated.ts` file: report that `npm run realizer-tables -- --write` is needed. Run `npm run round-trip -- --check` once before the report.
**May edit:** `src/realize/` (with its tests; no generated file).

**H1b A resume hook with a noun, after a join.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*, *One tree per sentence*); [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) A parser bug; the page's rule already covers it. `node scripts/parse.mjs --check-lexicon 'ur bazozon zalazun vezuvel.' 'zazozon vowurol xam ur bazozon zalazun vezuvel.'` → `ERROR ur: a resume hook (-r) points back and takes no noun on its right`, then `[z-Azozon | v-walk | x-and.open | [from.there | b-Azozon] | z-Alazun | v-sleep]`: right after a clause join the job tree skips `resume` (`src/parse/hook-jobs.ts`, `!afterJoin`), so the hook becomes an extra noun. The check runs after a join too; the accept witness on `hookResumeNoun` (`src/grammar/hooks/in-clause.ts`) becomes a reject witness. `engine-diff` before and after.
(2) The `ael` entry of `unassigned-reserved.md` § Hooks says `aer` is rejected as `hookSameRoleStack`; `zazozon aer zalazun vowurol.` → `hookResumeNoun`. Find whether the entry is a row's text or a hand entry (`npm run unassigned-rows -- --taken 'zazozon aer zalazun vowurol.'`) and correct it there.
(3) **A stacked point-back before a predicate** ([decision 8](#od-ae), second form; `research-ae.md` in the run-state folder). `zazozon gelazem aer gamezem.` parses with a reading. It is rejected under `stackedPointBackBeforeVerb` (row in `src/grammar/hooks/in-clause.ts`): in a clause with no verb the `/g/` predicate counts as the verb for the row's `beforeVerb`, which also rejects `zazozon aer gamezem.`; plain `er` stays accepted (`zazozon dodozel er vayebel.`). The spelling joins the row (and its unassigned entry) as a reject fixture, with one page clause in [in-clause-hooks.md#hook-resume](../../grammar/intermediate/in-clause-hooks.md#hook-resume): in a sentence with no verb, the predicate stands for the verb.
**May edit:** `src/parse/` (with its tests), `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/core.ts`, `docs/meta/unassigned-reserved.md` (those entries, if they are hand entries), `docs/grammar/intermediate/in-clause-hooks.md` (the hook-resume section), and the pages the orchestrator's count adds.

**S1 Solver: a run of discourse hooks; a later clause's hook.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
Two rows that edit the same files, from D1's text as the user confirmed it. `zazozon vowurol xam al el zalazun vezuvel.` and `zazozon vowurol xam el zalazun vezuvel.`, each asked `? zalazun vezuvel.` → `left t:0.0 noRow clauseJoin`, `unknown`. After the rows a later clause's hook keeps, withdraws or excepts as the same hook does at the front, and each hook of a run does its job, at the front and after a join. The rows cite the run sentence H1a wrote on discourse-hooks.md#discourse-placements. Fixtures, the table lines, and `npm run sweep -- --diff` in the report (`unused hookJob:discourse` goes to 0).
**May edit:** `src/interpret/translate.ts`, `translate-links.ts`, `translate-rows.ts`, `translate-helpers.ts`, their tests, `src/interpret/fixtures/`, `src/grammar/hooks/discourse.ts`, `docs/meta/solver.md` (the translation table), and the files D1 lists.

**EQ3 `wubam` and a tie read the same in either order.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [equal readings](../../meta/interpreter.md#equal-readings).
Two items on `src/grammar/joins/structure.ts`. (1) [list-structure.md#respectively](../../grammar/intermediate/list-structure.md#respectively): *`wubam` can go on either list*, and on both lists *means the same*. As `same` pairs in `npm run grammar-rows -- --check joins/structure.ts`, `zazozon zalazun zal dogozel dodozel wubam dal vayebel.` against `zazozon zalazun wubam zal dogozel dodozel dal vayebel.`, and against `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.`, print *read differently* (`jn3.md` 1, 2). (2) [rank-joins.md#rank-joins](../../grammar/intermediate/rank-joins.md#rank-joins): *In a tie, the order of the names doesn't matter.* `npm run -s reading -- 'zazozon zalazun zoel gamahum.' 'zalazun zazozon zoel gamahum.'` → `z list zoel(zazozon (named), zalazun (named))` against `zoel(zalazun (named), zazozon (named))`, and the `same` pair prints *read differently* (`jn3.md` 4). Make each pair the same, add it to its row with the sentence as its cite, and drop the `prose.pending` entry. `engine-diff` before and after each item.
**May edit:** `src/interpret/equal.ts`, `src/interpret/read-joins.ts`, their tests, `src/grammar/joins/structure.ts`.

**M1 The holder in the matcher.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [interpreter.md](../../meta/interpreter.md) (the matcher rules, by heading).
With a log file holding `zalazun theyomazozon vudurul.`, `node scripts/reading.mjs ask FILE '<question>'`: `yel zalazun vudurul.` → `match`, its path naming the holder; `yel zalazun theyomazozon vudurul.` → `match`; `yel zalazun theyomalazun vudurul.` → `no match`; `yel zalazun theyom vudurul.` → `no match`. (1) The matcher compares a holder, by root, as the holder family row says (`compare: "byRoot"`): a question with no holder is not answered by a held reading. (2) A logged channel value keeps the ending a question keeps: today the target's host stance drops its ending and the query's keeps it (`ask.ts`, `filterValues`; `m4-matcher-realizer.md` m31), so an ending is never compared on a held channel though it counts everywhere else. First write the table of question variants with the verdict holder.md and evidentiality.md give each, and report any variant no page settles instead of choosing. `engine-diff` before and after each item.
**May edit:** `src/interpret/ask.ts`, `src/interpret/match.ts`, their tests, `src/interpret/log.test.ts`, `src/grammar/holder.ts`.

**Z1 `zuan`: no collective `-x` on its verb or adjectives.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [changing a family with rows](../../meta/grammar-tables.md#changing), [statuses](../../meta/grammar-tables.md#statuses).
(1) [universals-domains.md#kind-reference](../../grammar/intermediate/universals-domains.md#kind-reference): *its verb and adjectives stay singular*. `node scripts/parse.mjs --check-lexicon 'zuan gogozel vezuvelx.'` → `[z-the-kind | g-cat] | v-sleep-x`. A new rejection id beside `pluralKindAfterUniversal` (`src/parse/enforce-structure.ts`, `constructions.ts`), with a `closed` reservation row in `src/grammar/joins/universals.ts`, its `PLACEMENT` key if the cite is new (`src/grammar/render-reserved.ts`), its `design-decisions.md` entry (the kind is one individual, so nothing acts together), and the `prose.pending` entry turned into the row's cite. An adjective's `-x` is rejected under the same id, with the same sentence as its cite ([decision 2](#od-adjective)): `zuan gogozel gedozemx vezuvel.` → `[z-the-kind | g-cat] | g-obsolescence-x | v-sleep`. Probe first which `/ɡ/` words after `zuan` count as its adjectives (a SHARED word after the kind, a predicate), and reject `-x` on those. `engine-diff` before and after.
(2) Two comments: `src/parse/enforce.ts:270` says `wazem` for `wubam`, and `enforce-structure.ts` cites `joins.md § Respectively` for `list-structure.md#respectively`.
**May edit:** `src/parse/` (with its tests), `src/grammar/joins/universals.ts`, `src/grammar/render-reserved.ts`, `docs/grammar/intermediate/universals-domains.md` (that section), `docs/meta/design-decisions.md` (one entry), and the pages the orchestrator's count adds.

**S3 Solver: a holder over a second channel; over an attitude.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
Two rows from D2's text as the user confirmed it. `zalazun theyomazozon thugem vudurul.` / `? zalazun vudurul.` → `left t:0.0 noRow overlay:evidential:th`; `zalazun theguyom theyomazozon vudurul.` → `left t:0.0 noRow slot:th`. Where D2 found the pair composes by the family row's wrap, the row is the `composesWith` entry or the pair exception in `src/grammar/holder.ts`, with its fixture. Table lines and `npm run sweep -- --diff` in the report.
**May edit:** `src/grammar/holder.ts`, `src/interpret/translate.ts`, `translate-pairs.ts`, `translate-rows.ts`, their tests, `src/interpret/fixtures/`, `docs/meta/solver.md` (the translation table), and the files D2 lists.

**EQ2 Hook order: `er al`, and a range in either order.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [equal readings](../../meta/interpreter.md#equal-readings).
(1) The classification table says each opening hook gives its own link in text order, *the first covering the second and the rest* (`interpreter.md`, the `edge` `hook` row; discourse-hooks.md#discourse-placements). `er al zalazun vowurol.` and `al er zalazun vowurol.` read their links in text order, yet compare as the same reading (`p3-rows.md` discourse-hooks difference 8; not rerun 2026-12-04). They differ: a `differ` pair on the row in `src/grammar/hooks/discourse.ts`. (2) [ranges.md#ranges](../../grammar/intermediate/ranges.md#ranges): *With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members.* `npm run -s reading -- 'zazozon oel zahelan vowurol.' 'zahelan oel zazozon vowurol.'` → `z zazozon (named)` with `detail range hookJob:span oel of zahelan (named)`, against the reverse; the `same` pair on `hookJob.span` (`src/grammar/hooks/in-clause.ts`) prints *read differently* (`hk3.md` 2). Make the three read the same in either order, add the pairs, and turn the `prose.pending` entry into the cite. `uel` and `aol` keep their order. `engine-diff` before and after each item.
**May edit:** `src/interpret/equal.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, their tests, `src/grammar/hooks/discourse.ts`, `src/grammar/hooks/in-clause.ts`.

**A1 Class-key anchors.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`. No procedure; `npm run class-row -- KEY …` prints a key's rows.
Three anchors that name a section which does not teach the key; no behavior changes, and `engine-diff` stays at 0. (1) `slot:boundJoin` is anchored on `joins.md#standalone-phrase` (the `slot.boundJoin` row in `src/grammar/joins/lists.ts`; `interpreter.md:217`), while the parser gives the class to `boundJoinTail`, taught on locative-relations.md (`node scripts/parse.mjs --constructions 'zazozon han blalazun blahelan bal vowurol.'` lists it; `'zazozon vowurol hewem blal.'` does not). (2) `joinSeries:oe` is anchored on `set-joins.md#set-joins-with-one-item-or-none` (`src/interpret/classes.ts:106`), which never names `oe`; the tie is taught on `rank-joins.md#rank-joins`. (3) The frame key `joinSeries:ue` is anchored on `set-joins.md#and-or-and-denying-a-whole-list`, which never names `ue`; it is taught on `rank-joins.md#invert-u-stacks` (the key reads its anchor from the rows today, `FROM_ROWS` in `src/parse/scope.ts`, so the change is the row's cite). An edit this needs under `src/parse/` is reported as exact old and new text, not made: Z1 holds that directory in this wave.
**May edit:** `src/interpret/classes.ts`, `docs/meta/interpreter.md` (the rows of those three keys), `src/grammar/joins/lists.ts`, `src/grammar/joins/structure.ts`, `src/interpret/coverage.test.ts`.

**X1 `-x` on a `/v/` join and on a list verb.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [joins.md:724](../../grammar/beginner/joins.md#L724) says *`-x` goes after `-r` only*, while `zazozon vezuvel vowurol valx.` → `z-Azozon | [v-sleep | v-walk | v-and-x]` and the parser's own message cites `varx`. Narrow the sentence to `/z/` `/d/` `/b/`, and teach `-x` on a `/v/` join as one shared act on any ending (`valx`, `varx`), as `-x` on a verb is collective elsewhere; if that reading is taught only after joins.md in the reading order, say so in the report and place the sentence on the first page where it can stand (`node scripts/parse.mjs --check-lexicon … --at <page>#<id>`). (2) A list verb takes `-x`, as [list-verbs.md](../../grammar/intermediate/list-verbs.md#list-verbs) teaches: `zazozon daledel vanx.` → `ERROR vanx: a join takes -x after -r on /z/ /d/ /b/ …` (`enforceJoinPlural`, `src/parse/enforce-word.ts`; the list verb is an overlay lookup, `classify.ts`); it parses, with a witness on the list-verb row. (3) `stackedJoinResume` is anchored on `verb-and-stance-joins.md#vp-clause-forms` (`constructions.ts:887`), while joins.md § Unspecified member teaches it: move the anchor, and turn the `prose.pending` entry in `joins/clauses.ts` into a cite. (4) Add *inside a sentence* to joins.md:853 (*A clause join never sits on one clause alone*) if the sentence reads true with it. `engine-diff` before and after items (1) and (2) together. Report the glosses and readings of `valx`, `varx` and `vanx` for RD2.
**May edit:** `src/parse/` (with its tests), `src/grammar/joins/clauses.ts`, `src/grammar/joins/list-verbs.ts`, `docs/grammar/beginner/joins.md` (those two places; never a Practice section), `docs/grammar/intermediate/list-verbs.md`, and the pages the orchestrator's count adds.

**S4 Solver: a holder over PLAN; over a sake.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
Two rows, PLAN from D2's text and the sake from D3's, as the user confirmed them. `zazozon thebamazozon thagom vowurol.` / `? zazozon vowurol.` → `left t:0.0 noRow overlay:plan:th`; `zazozon vezuyol thawethom theyomazozon.` / `? zazozon vezuyol.` → `left t:0.0 noRow lexReading:sake`. As S3.
**May edit:** `src/grammar/holder.ts`, `src/interpret/translate.ts`, `translate-pairs.ts`, `translate-rows.ts`, `translate-sake.ts`, their tests, `src/interpret/fixtures/`, `docs/meta/solver.md` (the translation table), and the files D2 and D3 list.

**RD1 Reader keys: the kind, and a join-relation on `-n`.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [classification table](../../meta/interpreter.md#classification-table).
Two reader values, each one site. (1) `npm run -s reading -- 'zuan gedozel gedozem.'` → `frame binder joinSeries:ua "zuan"` and `link shared shared:kind "zuan"`; no reader site emits the `reading:kind` key its class row names (`src/interpret/classes.ts`; the row `reading.kind` in `src/grammar/joins/universals.ts`). A `zuan` phrase gives that key. (2) [join-relations.md](../../grammar/intermediate/join-relations.md): on a join-relation `-n` does not mark a name. `npm run -s reading -- 'zugedal gan bluwedal.'` → `pred gan (named) {relation lexReading:joinRelation job:include gan of bluwedal}`; the `(named)` goes. `engine-diff` before and after each item.
**May edit:** `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-joins.ts`, their tests, `src/grammar/joins/universals.ts`, `src/grammar/joins/relations.ts`.

**M2 Discourse hooks in the matcher.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [interpreter.md](../../meta/interpreter.md) (the matcher rules, by heading).
A discourse hook is a link, not a frame or a claim detail, so the matcher ignores it (`ask.ts`; `m4-matcher-realizer.md` m28). With a log file holding `al zalazun vowurol.`, `node scripts/reading.mjs ask FILE 'yel zalazun vowurol.'` → `match t:0.0`. The matcher compares a discourse hook, so that question finds no match, and one that carries the same hook does. State it on the hook rows' `compare` (`src/grammar/hooks/discourse.ts`) where a field holds it. `engine-diff` before and after.
**May edit:** `src/interpret/ask.ts`, `src/interpret/match.ts`, their tests, `src/grammar/hooks/discourse.ts`.

**V1 A stance word between two joined verbs.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*, *One tree per sentence*); [changing a family with rows](../../meta/grammar-tables.md#changing).
[verb-and-stance-joins.md#vp-clause-forms](../../grammar/intermediate/verb-and-stance-joins.md#vp-clause-forms): *Two kinds of word are never item words, wherever they sit: a stance `/th/` word … and an intention adverb*. `node scripts/parse.mjs --check-lexicon 'zazozon vowurol thevemem veruvol val.'` → `z-Azozon | [v-walk | [th-doubt | v-run] | v-and]`, read as a nested clause holding `frame attitude slot:th "thevemem"` over `veruvol` alone; `thagom` there gives `frame intention overlay:plan:th` the same way. The stance word is no item word, so it reads on the clause, over both verbs. Probe the intention-adverb half in the same batch, and fix it the same way if it differs from the page. A `prose.pending` entry in `src/grammar/joins/verbs.ts` becomes a cite with its witness. Run `npm run grammar-check` in its own Bash call. `engine-diff` before and after. If the reader needs a change to follow the new tree, report it as exact text: RD2 holds the reader in this wave.
**May edit:** `src/parse/` (with its tests), `src/grammar/joins/verbs.ts`, and the pages the orchestrator's count adds.

**S5 Solver: a holder over *although*; the *or* rows inside a view.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
Two rows from D3's text as the user confirmed it. `zazozon vowurol theyomalazun thezem blerulal.` / `? zazozon vowurol.` → `left t:0.0 noRow overlay:clause_hinge:th`; `zalazun theyomazozon dodozel dogozel del vayebel.` / `? zalazun dodozel vayebel.` → `left t:0.0 noRow joinSeries:e`. If the *or* row stays unbuilt, *Holders* row 4 of solver.md is corrected to the engine instead. As S3.
**May edit:** `src/grammar/holder.ts`, `src/interpret/translate.ts`, `translate-pairs.ts`, `translate-rows.ts`, `translate-conditions.ts`, their tests, `src/interpret/fixtures/`, `docs/meta/solver.md` (the translation table), and the files D3 lists.

**RD2 The collective reading of `-x` on a `/v/` join and a list verb.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [classification table](../../meta/interpreter.md#classification-table).
With X1's glosses in the brief. `npm run -s reading -- 'zazozon vezuvel vowurol valx.'` → `claim verb list valx(vezuvel, vowurol) | z zazozon (named)`, with nothing that says one shared act. The reader gives `valx`, `varx` and `vanx` the collective reading a verb's `-x` has (find it with one probe of a plain verb on `-x`, from [collectives](../../grammar/intermediate/collectives.md)), with a witness on each row. `engine-diff` before and after.
**May edit:** `src/interpret/read.ts`, `src/interpret/read-joins.ts`, `src/interpret/read-clauses.ts`, their tests, `src/grammar/joins/clauses.ts`, `src/grammar/joins/list-verbs.ts`.

**SG1 Style gate** (tail of phase 6).
Agent `style-editor`, `model: fable`, effort `high`.
Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this proposal's first. Wording only; a cite quote a rewording would break is reported, not broken.
**May edit:** the sections on that list.

**G1 The holder-host guard** (*orchestrator*, phase 7).
Procedure `lexicon.md` (*Root spellings come from `convert-word`*, *Respelling a row*) and `retie.md`, read in full first.
`holderHostForms` and `holderGrades` (`src/root-tails.ts:195`, `src/lexicon-place.ts:199`) read `HOLDER_HOST_KINDS`, so they guard only channel and MAY forms, and 22 published roots start with another `/th/` overlay form: `node scripts/parse.mjs --check-lexicon 'thogemuzozol vowurol.' 'thagoruzozol vowurol.'` → `ERROR …: only an evidential or MAY stance takes a holder seam` (unlisted compounds on `ogemu` and `agoru`). In order:
1. Widen both to every `/th/` overlay form, so that placement sees the wider guard. `npm test -- src/root-tails.test.ts` now fails (*clear of the holder check*) on exactly the 22 roots of **Design authority**; any other root there is a stop-and-alert finding.
2. `npm run convert-word -- --lexicon --only <the 22, comma-separated>`. Each of the 22 has a new root and `src/root-tails.test.ts` passes; a root the tool leaves in place is a stop-and-alert finding, never a hand spelling. Then `npm test` ([before the retie](../../meta/procedures/retie.md#before)).
3. Commit the guard and the lexicon files together, naming the command: neither is green without the other.
4. `npm run retie-docs` (dry run); read every `blocking`, `warning` and `review` line; `npm run retie-docs -- --write`; commit its output alone.
5. The review list by hand, in the next commit. Check that the two compounds, respelled on the new roots, no longer fail as `holderHost`.
6. `npm run grammar-check`, then the phase's full verify.
**May edit:** `src/root-tails.ts`, `src/lexicon-place.ts`, `src/root-tails.test.ts`, the lexicon CSVs through the tool, and what the retie's review list names.

### Rule digest (pasted into every brief)

```
Pilot ruling leftovers.
- Every ruling here is the user's. Carry out your items as written; settle nothing else. A difference
  between a page and an engine that your items do not name is logged in the report (page sentence,
  repro line, what printed), never fixed. Recheck each repro before acting on it; one that no longer
  prints what the brief says is reported first.
- A change to what the parser accepts or how a form reads is a row change with its page sentence, in
  the same unit: the row's fields, status, witnesses and cite (docs/meta/grammar-tables.md#changing).
  Files under src/grammar/ are literals only. A reservation row is `open` with a note or `closed` with
  its design-decisions.md anchor. Never write a generated block into a page or run a --write tool:
  report that grammar-rows --render, unassigned-rows, cheat-sheet-blocks or realizer-tables is stale.
- Engine items: npm run engine-diff -- --save before the item, --diff after it, each in its own Bash
  call. The records that moved are the change: report the count per kind and five examples. A record
  you did not mean to move is a bug to fix before the report.
- Solver rows follow docs/meta/solver.md § Adding a row and use only the text the brief says the user
  confirmed. Clingo 5 / 6 common ground; the translator never walks the parse tree; mark each part
  with tr.use(); a new predicate name joins RESERVED. npm run sweep -- --diff in the report.
- Grammar prose: say what the form means, in the page's own terms, next to the sentence it corrects.
  Never a Practice section, never a link to a later page (npm run -s lint:forward-links, and
  --from PAGE[#ID] --to PAGE[#ID] for one link), never a recipe page. Self-check against
  docs/meta/doc-style.md#checklist. A reworded sentence may break a cite: run
  npm run grammar-rows -- --check FILE and --prose PAGE, and move the quote.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … (add
  --at <page>#<id> for an example on a stage page). Readings in one file: npm run -s reading -- --file F,
  or node scripts/reading.mjs probe F (cases separated by ---; never --program on a batch). Count doc
  examples with node scripts/find.mjs, not grep. Never trust a form from memory or from this brief.
- Units that touch src/realize/ or add doc examples run npm run round-trip -- --check once before the
  report; it writes nothing. After a change to src/parse/sentence-grammar.ts or mark-context.ts, run
  npm run grammar-check in its own Bash call.
- Read slices: npm run -s outline -- FILE, then the ranges you need; grep with -l or -c first. Source
  files: about 800 lines soft, a 1500-line ceiling that warns; split with npm run move-decl.
- Scripts go in a file under tmp/scratch/, never inline. No prettier.
- Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
- Verify with npm run verify -- --changed at the end of each item, plus npm test -- FILE for each test
  file you changed, each in its own Bash call; read only new error lines. Never a full verify,
  npm run build or npm test.
- Reserved (the orchestrator's): AGENTS.md, .claude/, data/, docs/meta/interpreter.md,
  design-decisions.md and unassigned-reserved.md unless your list names an entry, the round-trip
  ratchet, scripts/lib/test-doc-reads.json, generated files, this proposal, and every file on another
  wave unit's list. Report each edit they need as exact old and new text.
- Stop and report, without working around, when: a premise here no longer holds; later units would
  need a different design or order; skipping would leave later units on a broken state; or enough is
  skipped that the goals can't be met.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Do not commit. Report (about 150 words, plus any table the brief asks for):
  done: one line | files: count | per item: engine-diff records moved, sweep line | new ids, rows and
  witnesses | verify: the line | round-trip: the line if run | registry edits for the orchestrator
  (exact text) | differences logged | edited beyond the brief | skips with reasons | left: |
  inefficient:
```

### Gates

- **Start of each phase:** `npm run verify -- --baseline --reuse` in the background, then the steps under [before each wave](#implementation-plan), then `npm run unit-worktree -- add <ID>…`.
- **Each wave unit:** its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree. A D unit's check is that it changed nothing but its report.
- **After the merge,** in this order: `npm run grammar-rows -- --render --write` and `npm run unassigned-rows -- --write`, each committed alone when it writes; `npm run cheat-sheet-blocks -- --write`, committed alone; `npm run realizer-tables -- --write` when a unit reports it stale (phase 2); the registry edits the units reported (`design-decisions.md` entries, `interpreter.md` class rows, `test-doc-reads -- --write FILE…` for a new test that reads a doc); `npm run round-trip -- --lower`; `npm run engine-diff -- --diff` and `npm run sweep -- --diff` against the phase's start, whose moved records must be the sum of the units' reports, with any other record sent back to the unit whose list holds the file ([step 14](../../meta/procedures/proposals.md#running-with-subagents)); the tail, if any; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); `npm test`; one full `npm run verify` against the phase's baseline.
- **Phase 1's end:** the orchestrator shows the user each drafted row from `d1.md`, `d2.md` and `d3.md` (the rule lines, the class row, the anchor, the fixture) and anything D1's `ae` probe found, and records each confirmation on the Status line.
- **Style:** SG1 is the tail of phase 6, the last phase that changes wording; phase 7 respells and rewords nothing. The units self-check their sentences, and no grammar edit gets a review of its own.
- **Final gate:** phase 7's `npm run grammar-check` and its full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate, in its worktree; only the orchestrator commits. Messages start `pilot-ruling-leftovers H1a:` (and so on; `pilot-ruling-leftovers phase 2:` for a consolidation), with each item's `engine-diff` count where the unit has one, then `[skip-cd]`, then the co-author line. Phase 1: D1, D2, D3 (each its report), PR1, the consolidation: five. Phases 2, 3, 4 and 5: four units and the consolidation: five each. Phase 6: three units, SG1, the consolidation: five. Phase 7: the guard with the lexicon, the retie's output, the hand fixes if any, the deletion of this proposal and its run-state folder: three or four. Each `--write` tool adds one commit in a phase where it writes (the row blocks, the unassigned entries, the cheat-sheet blocks, the realizer tables, the ratchet), and so do the registry edits: about 45 commits in all.

## Open decisions

All blocking (for the user): each is part of a row text the user confirms ([decision 1](#od-rows)), a form that goes back to the user by this plan, or a new ruling (*Non-goals*). Full write-ups in the run-state files named.

<a id="od-confirm"></a>**3. Confirm the drafted rows** (`d1.md`, `d2.md`, `d3.md`). D1: row 51 (a later clause's discourse hook: `el` / `em` / `ur` drop the clause before and its `then` step, `ul` / `um` apply row 42 to it; needs a target on the `hookJob:discourse` link, an `interpreter.md` row whose text `d1.md` gives; confirm that *the last claim* means the clause before), row 52 (a written `yal` reads as row 1). D2: a second channel, an attitude, PLAN under a holder, plus two base rows they need first (`zazozon theguyom vowurol.` and `zazozon thagom vowurol.` are left alone too). D3: A a motive (sake) row, B *although*, each a base row plus a holder case; C the *or* rows inside a view. D2 and D3 numbered from N+1 with N = 51, which clashes with D1's 51 and 52: renumber at confirmation. At the front, a run of hooks already works (rows 37, 41, 42); nothing missing there.

**User decision (2026-12-04):** every drafted row is confirmed as drafted, with its recommendations and as decisions 4 to 7 shape it, and *the last claim* in row 51 means the clause before; D2 and D3 are renumbered from 53; the plan grows S1 and S3 to S5 to carry the code, base rows and `interpreter.md` rows the drafts name, rather than deferring rows or replanning the solver phases.

<a id="od-xam"></a>**4. S1's fixture uses `xam`,** which has no row (row 50 covers `xan` / `xun`), so `zazozon vowurol xam al el zalazun vezuvel.` stops at `noRow clauseJoin` before the hooks. Options: (a) a `xam` row, whose claim needs a ruling (the page says only that `xam` gives no order); (b) build row 51 on `xan` only. **Recommendation:** (b) (medium).

**User decision (2026-12-04):** (b), row 51 is built on `xan` only and S1's fixture uses `xan`.

<a id="od-yam"></a>**5. `yam` / `yar` with row 52.** (a) row 1 with the act word in the notes, as row 16 keeps `thul`; (b) leave them. **Recommendation:** (a) (medium). `yel`, `yem`, `yol`, `yul` stay left.

**User decision (2026-12-04):** (a), `yam` and `yar` read as row 1 with the act word in the notes.

<a id="od-seq"></a>**6. The sequence question (S2's trace).** The reader copies the `yel` force frame onto each member; `prepare` strips it only from the outer reading, so `clauseSequence` refuses the members. Row 52 does not fix it; the fix is `prepare` stripping force frames from the members too (`src/interpret/solve.ts`) (high). The `?` form has no force frame: `?` sits on the first clause only as a tone frame with no row, which is neither row 50's nor 52's.

**User decision (2026-12-04):** `prepare` strips the force frames from the members too (S2); the `?` form stays left.

<a id="od-holder"></a>**7. The holder rows' design** (`d2.md`, `d3.md`). None is a table change: `Translator.readingFrames` puts a non-seam channel, `overlay:plan:th` and `slot:th` in `frames.other`, left before any pair lookup, and `frameRefs` has no `attitude` or `intention` line, so each row needs a `readingFrames` slot and code (in row modules: `translate.ts` is 1418 lines). Choices, each with a recommendation in its file: `theguyom` keeps the claim, `holds(T)` with the attitude in the notes (medium); a holder's PLAN as `view(H, plan(T))` (medium); route only `overlay:plan:th` to a new slot, apart from want and decision (low); a second channel in a view writes notes only (medium); row A also covers `tha` / `thu` on `/th/` (medium); the marker name `although` or `despite`; how the classification marks a holder right before `thezem` (an `interpreter.md` row, text in `d3.md`). C: solver.md's *Holders* row 4 now says the *or* rows have no row inside a view, so C is a new ruling, not the page's.

**User decision (2026-12-04):** each recommendation, with two changes from further research (`research-holder-design.md`). `theguyom` keeps the claim as `holds(T)` with the attitude in the notes; a second channel in a view writes notes only; row A also covers `tha` / `thu`; the classification row for a holder before `thezem` is `d3.md`'s text; C is ruled in as drafted. A holder's PLAN reads as `plan(H, T)`, not `view(H, plan(T))`. One shared intention slot in `readingFrames` takes PLAN, WANT and DECISION, matching only the `ZONE_INTENTIONS` keys (attempt stays out), not a PLAN-only slot; the want and decision rows take the PLAN row's confirmed text with their own wrap names, `want(H, T)` and `decision(H, T)`, so S4 builds all three. The marker is named `although`.

<a id="od-ae"></a>**8. Two `ae` forms parse** (D1 item 4): `zazozon vowurol aer veruvol.` parses with the second verb left unread (plain `er` too); `zazozon gelazem aer gamezem.` parses with a reading. Rule on each.

**User decision (2026-12-04):** both are rejected under existing ids (`research-ae.md`). The first under `joinlessRun`: `enforceOnePerRole` (`src/parse/enforce.ts`) no longer skips the phrase after a hook that takes none, which also rejects `zazozon vowurol er gamezem.`. The second under `stackedPointBackBeforeVerb`: in a clause with no verb the `/g/` predicate counts as the verb, which also rejects `zazozon aer gamezem.`; plain `er` stays accepted. Each lands with a reject fixture and a page clause, in the unit whose files it touches (H1a or H1b).

<a id="od-ue"></a>**9. `ue` with a kind word** (PR1 item 3). No page gives `zuel gogozel vezuvel.` (`z list zuel() shared kind adjective slot:adj gogozel`) a reading, while `pluralKindAfterUniversal`'s message names `zuel` / `zuem`. Options: (a) teach it on set-joins.md (*anything of kind K*) with its no-`-x` sentence (new learning); (b) reserve the form and drop `zuel` / `zuem` from the message; (c) leave it. **Recommendation:** (a) if the reading is wanted, else (b) (low).

**User decision (2026-12-04):** (a) (`research-ue-kind.md`): set-joins.md teaches `zuel` with a kind word as *any K (goes)*, with its no-`-x` sentence, and the gloss of a lone `zuel` / `zuem` (`anything-but`) is fixed to the page's reading; it lands in Z1.

Differences logged, not ruled: `zanal guwatham theyomazozon.` and `zazozon vowurol thomam thezem blerulal.` are left though holder.md and contrary-to.md give their meanings; the new `zuan gogozel zwan gedozem.` example on universals-domains.md adds one `noRow joinSeries:ua` to the sweep (RD1's kind reading).

### Decided

<a id="od-rows"></a>**1. The solver row texts** (user, 2026-12-04). [Adding a row](../../meta/solver.md#adding-a-row) lets no agent write a row the user has not confirmed. The ruling of 2026-12-02 (*engine work, no ruling*) settles which rows are built, not their text. D1 to D3 draft ten rows and one trace: a run of discourse hooks, a later clause's hook, a written act word, the sequence question, and a holder over a second channel, an attitude, PLAN, a sake, *although*, and the *or* rows inside its view. **Decided:** the user confirms each draft at the end of phase 1. A row left unconfirmed is not built, and its unit runs with the other row or not at all. Not chosen: confirming each row after it is built and reverting the commit of one turned down.

<a id="od-adjective"></a>**2. An adjective's `-x` after `zuan`** (user, 2026-12-04). [universals-domains.md#kind-reference](../../grammar/intermediate/universals-domains.md#kind-reference) says of the kind that *its verb and adjectives stay singular*, and `zuan gogozel gedozemx vezuvel.` parses. **Decided:** rejected under the same new id as the verb's `-x`, in Z1, with the same page sentence as its cite: the page gives one rule and one reason for both (the kind is one individual). Not chosen: leaving it accepted and taking *and adjectives* out of the sentence; leaving the sentence `pending` for its adjective half.

## Background

### Problem

The pilot of the grammar tables compared three pages with the engines, and the plan after it compared the hooks and joins pages; the user ruled on every difference. The rulings that changed no behavior landed with those plans. The rest are ruled and waiting: the engines still accept forms the pages reject, leave `noRow` where a page gives a meaning, compare readings as different where a page says they are the same, and some pages say less or more than the rulings allow.

### Goals

- Every ruling below is carried out: the page sentence, the row, the engine, and the generated views agree.
- Each engine change is read as its `engine-diff`: the records it moves are the change, and nothing else moves.
- The solver answers the forms the pages already give a meaning, with rows the user has confirmed.
- No published root can collide with the `holderHost` rejection.

### Non-goals

- No new ruling. A difference a unit finds on the way is logged for the user, not settled.
- The numeric prefix rulings (`numeric-prefix-bodies.md`) and the later table batches (`grammar-tables-later-batches.md`).
- join-limits.md *Constraints* (several manner words under `/h/` or `/w/` take no join; `hadurom halozum hal` reads the last word as a restrictor) and named-phrases.md (a list on `-n` has no id and no reading beyond the gloss's `NAME[…]`): logged in `jn4.md`, not ruled. When this plan ends, the orchestrator moves this bullet to `grammar-tables-later-batches.md`.
- Realizer rows as table fields; the realizer keeps its code.
