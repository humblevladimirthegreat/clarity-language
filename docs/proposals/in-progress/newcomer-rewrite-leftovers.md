# Newcomer rewrite leftovers

**Status:** IN PROGRESS, 2026-12-02. P1 done 2026-12-02: G1 to G4 wrote 42 write-ups (11, 11, 6, 14) in the run-state folder; the already-still-yet test is retitled and the realizer, gloss and reader gaps are in `TODO.md`. G3 found three of its five items already fixed on the pages by the grammar-gaps run (`610db1aa`, `8651b3da`, `d5dd19de`), and G4 found its digitless-exponents and `w#N` premises partly settled; those write-ups record what is left. P2 done 2026-12-02: G5 and G6 wrote 10 write-ups each; FX1 fixed compounds.md (the bare-tail join, and the `x` compound allowed with the dictionary word preferred) and hooks.md `#since` (other hooks take `bar`), and wrote up 2; FX2 fixed exactly-like.md, for-a-sake.md, sentence-linkers.md and stand-in-vowels.md, and wrote up 2. Found already fixed: comparatives.md `#degree` (`wamezem`) and relations.md's lead (`8651b3da`). Four more reader and doc gaps are in `TODO.md`. Next: P3. NL1's `<rev>` (the commit before this plan's first): `6aab6909`. Planned from the idea of the same name, which took over the items that phases P2 to P21 (with H1 to H5) of `grammar-newcomer-rewrite.md` left for the user. Decided 2026-12-02 (user): the teaching-order, heading and wording items (the idea's types 5 to 7) are folded into that rewrite as its units LO1 to LO4, so they are no longer here. Decided 2026-12-02 (user): where the parser accepts what a page forbids, the page loosens and allows the form, unless the page states a cost (AGENTS.md: *ban an intuitive form only for a stated cost*). Decided 2026-12-02 (user): the gaps and rulings are written up with options and a recommendation each, and the user settles them all in one sitting ([the sitting](#the-sitting)); no agent settles one, whatever its [decision class](../../meta/procedures/proposals.md#decision-classes). The forms under [P3](#p3) and [K1](#k1-parser-and-lint) were probed again on 2026-12-02; no other item has been re-checked since the phase that logged it. Each item ends with the phase that found it.

**Related:** the stage pages each unit names under [`docs/grammar/`](../../grammar/); [grammar-docs.md](../../meta/grammar-docs.md#newcomer), [doc-style.md](../../meta/doc-style.md), [design-decisions.md](../../meta/design-decisions.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md#classification-table), [claritish-editor-data.md](../../meta/claritish-editor-data.md); [`data/claritish-triggers.csv`](../../../data/claritish-triggers.csv), [`data/claritish-flows.json`](../../../data/claritish-flows.json), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv); [`src/parse/constructions.ts`](../../../src/parse/constructions.ts), [`src/interpret/`](../../../src/interpret/), [`TODO.md`](../../../TODO.md).

**Depends on:** none.

**Order:** a phase of this plan never runs beside a phase of `grammar-newcomer-rewrite.md`, because both edit stage pages; run them in turn. Pages that rewrite has not reached yet are not edited here: their items went to its units X9, X12, E2 and E8 as notes. `reading-realizer.md` owns the realizer; this plan edits nothing under `src/realize/`.

**Design authority:** under the second decision above, these forms that a page now forbids become allowed, each with the reading the parser already gives it, and with no parser change: `gan` without its `/b/` word (join-relations.md); a second discourse hook in a sentence opening (discourse-hooks.md); the topic pronoun inside a cite (quote-contents.md); `th` on a gravity word (viewpoint.md); a `bl-` word on an amount (measures-and-percent.md); `wubam` on either list (list-structure.md); a mid-word `x` compound where a dictionary word exists (compounds.md, which keeps the dictionary word as the preferred style). Every other form or reading changes only as the user settles a write-up in the sitting; the consolidation after the sitting adds each one to this line.

## Implementation plan

At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

The run uses subagents: the items sit on about 50 pages in clusters that share little, and a write-up is fairer from a context that has not been fixing the same page.

**Phases.** Five, each one wave of four units in worktrees, with no tail. P1 to P3 run before [the sitting](#the-sitting) and hold everything that can produce a write-up. P4 and P5 run after it.

| Phase | Wave | Cut after it because |
|-------|------|----------------------|
| P3 | FX3, FX4, FX5, K2 | the user's decisions are due |
| P4 | AP1, AP2, AP3, K1 | four units fill the wave |
| P5 | AP4, AP5, AP6, D1 | the plan ends |

**Why a wave's units share nothing.** A G unit edits only its own write-up file. The FX units' page lists are disjoint, and so are the AP units' (each AP unit takes the pages of the G unit with its number). K1 edits `src/parse/` and `src/lint/`, K2 `src/interpret/` and the classification table, and D1 three data files and one Practice line on try.md, which no unit of P5 holds. No unit needs another's output inside a wave: the AP units need the sitting's decisions, which is why they follow it.

<a id="the-sitting"></a>
**The sitting.** Write-ups live in `docs/proposals/run-state/newcomer-rewrite-leftovers/`, one file per unit (`writeups-<ID>.txt`, Markdown in a `.txt` file so the build's Markdown checks skip it). A G unit writes one for each of its items. An FX or K unit writes one whenever an item turns out to need a decision. At the end of P3 the orchestrator joins the files into [Open decisions](#open-decisions) with a script, grouped by page, without reading them into its context, and tells the user the list is ready. The user settles them in one sitting. The orchestrator records each decision on the Status line, adds each changed form or reading to **Design authority**, plans a code unit for each ruling that changes the parser (a parser change ships with its grammar edit, and a newly rejected spelling goes in [unassigned-reserved.md](../../meta/unassigned-reserved.md)), and only then starts P4.

**A write-up** has this shape, so the joined list reads evenly:

- a heading: the page and section, and the question in a few words
- **Found:** what the page says, what the parser and reader give (the probe line), and the `find-english.mjs` phrases tried
- **Options:** (a), (b), … each with what the learner would then read on the page
- **Recommendation:** with its confidence, (high), (medium) or (low), weighed by its effect on the learner
- **If accepted:** the sentence or example the page gains, with each form checked by `parse.mjs`

When an owning page already states the answer, the write-up says **Settled by owner:** with the anchor and the sentence to add, in place of options. The AP unit applies those without a decision.

**Items logged later.** P22 and later phases of the rewrite add their items of these kinds under [Logged later](#logged-later). At each consolidation the orchestrator gives each new item to a unit that has not been briefed yet and holds its page, or else to the unit of that kind with the fewest pages.

### P3

The six forms FX3 to FX5 allow, with the one in FX1, are the [Design authority](#newcomer-rewrite-leftovers) list. Each was probed on 2026-12-02 with `node scripts/parse.mjs --check-lexicon`; the gloss after the arrow is what the parser gives. The unit writes the page so that it allows the form with that reading, and gives it one example. If the page states a cost for the ban, or the reading looks like a misread, it writes the item up instead.

**FX3 Joins and hinges.**
`proposal-worker`, `model: fable`, `effort: high`.

- join-relations.md says `gan` always needs its `/b/` word. `zugedal gan.` → `z-cupcake | g-including`. Allow it. (P15, P16)
- join-relations.md `#join-relations` gives *writes with a hammer* as the tool hook's English beside examples that use *repairs*. (P16)
- list-structure.md puts `wubam` on the later list; the parser allows either list. Allow either, with an example of each. (P14)
- collectives.md `#adjectives-g`: *a scale in comparatives is one line*, which comparatives.md doesn't say. (P14)
- collectives.md: *a plain `-r` after a collective verb leaves together or separately open* is the writer's inference from can-and-cant.md's resume rule. Keep it only if that rule carries it. (P14)
- more-hinges.md's lead says the hinge *attaches to a single word*; `#result-hinge` puts the pair at the end of the main sentence. (P13)
- The same sentence translated two ways. Make because-and-iff.md match the earlier page in reading order: `zazozon vowurol thohem blarl zalazun vezuvel` (*sleeps* on stand-in-vowels.md, *is asleep* on because-and-iff.md); `zazozon vowurol herom blozulul` (*during the thunderstorm* on dependents.md, *while the thunderstorm lasts* on because-and-iff.md). (P16)
- because-and-iff.md shows an open multi-item `ae` list on `baem` with no *(and possibly more)* in its English; joins.md `#join-type-vowel-series` (the `-m` row) gives that English. (newcomer-rewrite-leftovers P1, G1 write-up 2)

**May edit:** under `docs/grammar/intermediate/`: join-relations.md, list-structure.md, collectives.md, more-hinges.md, because-and-iff.md; `writeups-FX3.txt`.

**FX4 Holder, numbers and landmarks.**
`proposal-worker`, `model: fable`, `effort: high`.

- holder.md's lead *only the word that carries the name is your own claim* looks overstated beside `#what-the-holder-covers`. (P19)
- holder.md: *The holder's view is their view now*, with no example. (P19)
- digitless-exponents.md `#digitless` glosses `drar` *some amount* beside the translation's *some number*. (P19)
- special-values.md says *open `-m`* once where the page elsewhere says *soft `-m`*. (P7)
- measures-and-percent.md says an amount takes no `bl-` word. `zazozon duberem grazal blalazun varal.` → `z-Azozon | [d-gram | [g-five | bl-Alazun]] | v-pay`. Allow it. (P21)
- hooked-joins.md Fix it 1's wrong sentence uses `uel` *through* where *against* is `uol`: a second error beside the one the item teaches. (H5)
- abstract-landmarks.md's table says *crisis* for `babowum`; its gloss, Practice and **Compare** line say *catastrophe* (the lexicon lists *crisis* as an alias). (P20)

**May edit:** under `docs/grammar/intermediate/`: holder.md, digitless-exponents.md, measures-and-percent.md, abstract-landmarks.md; under `docs/grammar/advanced/`: special-values.md, hooked-joins.md; `writeups-FX4.txt`.

**FX5 Roles, viewpoint and quotes.**
`proposal-worker`, `model: fable`, `effort: high`.

- role-parts.md `#reach`: the table gives `gwezeduyol blalazun` as *is a teacher to Alazun*; the example below says *Azozon is Alazun's teacher*. (P21)
- role-parts.md `#acting-as` glosses `vezuyol` `v-tell` but translates it *speaks* in three examples. (P21)
- role-parts.md's not-a-word example `zwuzuduyethel` doesn't use the teach stem `eduyo`; `zwuzeduyothel` is rejected the same way and would match the table. (P20)
- compound-families.md's label-reach row gives *a teacher*, which label-seams.md makes the role compound `gwozeduyol` with no `th` seam. (P21)
- viewpoint.md says gravity words take no `th`. `habuhothazozon` → `h-up-th-Azozon`. Allow it. (P20)
- viewpoint.md `#endings-and-resume`: the `-l` row's *or unmarked path* is never explained. The `-m` row is G6's. (P21)
- discourse-hooks.md `#discourse-placements` allows one discourse hook per sentence opening. `al el zalazun vowurol.` → `additionally | instead | z-Alazun | v-walk`. Allow the second hook. The `yal al …` reading is G5's. (P19)
- quote-contents.md says a topic never carries into a cite. `xodozel zalazun d[zalen gamezem] vezuyol.` → `x-dog | z-Alazun | d-CITE[z-TOPIC | g-small] | v-tell`. Allow the topic pronoun inside a cite. (P17)

**May edit:** under `docs/grammar/intermediate/`: role-parts.md, compound-families.md, viewpoint.md, discourse-hooks.md, quote-contents.md; `writeups-FX5.txt`.

**K2 Reader and solver.**
`proposal-worker`, `model: opus`, `effort: high`. Two items in `src/interpret/`; if the second needs files the first did not open and the unit is past 25 calls, it reports the second as **left:**.

- An in-clause `/w/` on an extra-noun hook (`zodozel vezuvel wal al bohahal …`, from in-clause-hooks.md `#hook-w`) leaves an unread `noRow hookJob:extraNoun`. Reproduce with `npm run -s reading -- '<the page's full example>'` → `unread … noRow hookJob:extraNoun`. Classify it from its owning section, with its row in the [classification table](../../meta/interpreter.md#classification-table). (P20)
- The solver lets `zalazun dazozoln vayebel.` entail `zalazun dazozon vayebel.` (`dazozoln` glosses `d-Azozon.instance`). Reproduce with one `node scripts/reading.mjs probe FILE` holding the first sentence and `? yel zalazun dazozon vayebel.`. If word-endings.md and plurality.md settle that the entailment is wrong, fix it; if they don't, write it up. (P11)

**May edit:** `src/interpret/` and its tests, `docs/meta/interpreter.md` (the classification table), `docs/meta/solver.md` (the row's note), `writeups-K2.txt`.

### P4 and P5

**AP1 to AP6 Apply.**
`proposal-worker`, `model: fable`, `effort: high`. AP*n* takes the pages of G*n*: AP1 to AP3 in P4, AP4 to AP6 in P5. Its brief holds each decision settled in the sitting for those pages (the option chosen and the write-up's **If accepted:** text) and each **Settled by owner:** line. For each, the unit puts the settled reading on its grammar page with one example, updates the section's agent summary in the same edit, and adds a [design-decisions.md](../../meta/design-decisions.md) entry as reported text when a form is rejected for a reason. It applies nothing the sitting left open, and it changes no parser behavior: a decision that needs one is a code unit the consolidation planned.

**May edit:** the pages its G unit's write-ups name in their headings and **If accepted:** lines, which for P1's units are (under `docs/grammar/`, path from `find docs/grammar -name`):

- AP1: rank-joins.md, set-joins.md, verb-and-stance-joins.md, list-verbs.md, join-relations.md, list-structure.md.
- AP2: cause.md, feelings.md, permission-consent.md, try.md, fill-ask-jobs.md, and because-and-iff.md `#choosing-a-hinge` (write-up 3) and evidentiality.md `#forecast` (write-up 4).
- AP3: sentence-linkers.md, more-turn-words.md, social-ties.md, sakes.md, spans.md, word-reach.md (write-up 1's residue, if taken), and of-relations.md `#of-relations` and english.md `#of`, which still say `gegunum` + a `/b/` word where social-ties.md and sakes.md now say a `bl-` word (settled by owner, G3 write-up 5). english.md puts P4 under the recall gate ([gates](#gates)).
- AP4: spans-as-words.md, scope-islands.md, number-markers.md, number-roles.md, digitless-exponents.md, measures-and-percent.md.
- AP5: holder.md, in-clause-hooks.md, more-occasions.md, discourse-hooks.md, special-values.md, of-relations.md. It also takes more-occasions.md's open `ae` list on `haem`, which lacks *(and possibly more)* (settled by joins.md `#join-type-vowel-series`, G1 write-up 2).
- AP6: abstract-landmarks.md, locative-relations.md, viewpoint.md, role-parts.md, compound-families.md, and proper-names.md if G6 write-up 10's sub-point moves the statement there. The plan's item labels for G6 were off by one page; the write-up headings name the right pages.
- AP2 also takes FX2's feelings.md write-up, whose recommendation adds the example at want-and-decide.md `#whose-intention` (add that page).
- FX1's write-ups (plurality.md `#associative`, which may move an example to proper-names.md; predication.md `#existence`, which may move to numbers.md `#counts`) and FX2's relations.md `#likeness` write-up need an apply unit (AP7). So does compounds.md's Practice, whose Fix it item 1 still marks `zohexeboral` as an error now that the page allows it: rewrite it as a preferred-style item or replace it (checkpoint content, autonomous). The consolidation after the sitting places AP7, beside the code units the sitting plans.

`design-decisions.md` and `unassigned-reserved.md` are the orchestrator's: report each entry as exact text.

**Notes from P1's write-ups** for the briefs and for the consolidation after the sitting:

- G1 write-up 3: in a few cells `-m` is a different claim, not a weaker one (`zem` *optional*, standalone `zuem`, `zuom`); knowing.md `#when-unsure` has no exception for them, so AP1 leaves those cells alone unless the sitting says otherwise.
- G1 write-up 11, option (a): only `om` is rejected after an earlier list item; `aol` and `uol` there parse, split the list, and the reader leaves the second noun unplaced (`unread … "zalazun" (unplaced)`). If (a) is taken, plan a parser unit that widens `listHookNotLast`, with its `unassigned-reserved.md` row (D-84) and grammar edit.
- G4 write-up 12, option (a): if taken, plan a code unit that moves the anchor of `hUnitRule.G` in `src/parse/constructions.ts` from `dated-channel.md#counting-from-now` to `measures-and-percent.md#measure-phrases`.
- G4 write-up 8 adds a forward link to `comparative-arity.md#factor`; G2 write-ups 4 and 5 add block examples. Their AP units run `npm run round-trip -- --check`.
- G2 write-up 7 settles from clause.md `#which-covers-which` that a say word over an *if* / *because* / *maybe* clause follows text order; permission-consent.md `#say-words` now says it covers the whole clause.

**Notes from P2's write-ups:**

- G5 write-up 7, option (a): the parser glosses `hal` as `h-never` when a bracketed `/h/` + `/b/` pair comes right before it (the reader already lists the pair). If taken, plan a parser unit for the gloss before AP5 adds the example.
- G5 write-up 8, option (b): reading `yal al …` as the discourse hook is a parser change; if taken, plan a parser unit with its grammar edit.
- G5 write-up 2: holder.md cannot show `thalom` (taught later on want-and-decide.md; `learning-order` refuses it), so it gets a link only.
- G6 write-ups 1, 3, 4 and 5 add block examples: AP6 runs `npm run round-trip -- --check`. `zuoxuvuvul` fails learning-order at compound-families.md `#families-by-shape`. G6 write-up 10's link to say-people-places.md would be the first from a stage page.

<a id="k1-parser-and-lint"></a>
**K1 Parser and lint.**
`proposal-worker`, `model: opus`, `effort: medium`.

- The parser's rejection for `-x` after a universal join says *ua / uo*, but it covers only `zual` / `zuam` / `zuan` (`zuol` and `zul` accept `-x`, per universals-domains.md). `grep -n pluralKindAfterUniversal src/parse/constructions.ts` → `summary: "the kind word after ua / uo takes no -x"`. Correct the summary and any message built from it. (P14)
- `g+25%` trips the learning-order lint on digitless-exponents.md, though `node scripts/parse.mjs --at intermediate/digitless-exponents.md 'g+25%'` is quiet (`g-25yo`). So the `yo` / `yu` percent rows there are in words only. Reproduce by adding the form to the page in a code span and running `npm run verify -- --changed`. Make the lint agree with `--at`, then put the form in its rows. (P18)
- Dropped on 2026-12-02 as already fixed: `node scripts/parse.mjs --check-lexicon 'g+3e'` now gives `g-+-e-3.short`, with its mantissa. (H5)

**May edit:** `src/parse/` and its tests, `src/lint/` and its tests, `docs/grammar/intermediate/digitless-exponents.md` (the percent rows).

**D1 Cues and mnemonics.**
`proposal-worker`, `model: fable`, `effort: medium`. Reads [claritish-editor-data.md](../../meta/claritish-editor-data.md) (cues and flows) first.

- The journal editor's *I'm going to* cue asks about a wish or a plan; intention.md lists intention and forecast. Make the cue's question match intention.md. (P2)
- try.md's Practice New-words cue and the mnemonics in `data/lexicon-overlays.csv` say *test tube* for `owal` *tube*. (P16)

**May edit:** `data/claritish-triggers.csv`, `data/claritish-flows.json` (load and save, then `npm run format-json`), `data/lexicon-overlays.csv` (the mnemonic cells for `owal`), `docs/grammar/intermediate/try.md` (that cue line).

### Rule digest

Copied into every brief, with the unit's paragraph and its worktree path.

- Call the language **Ageben**. Grammar pages show only the current language.
- Never trust a form from memory. Check every form you write or cite in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`; on a stage page add `--at <page>#<id>`. Use `node scripts/parse.mjs --llm-prompt '<sentence>'` only to work out what one sentence means, and `npm run -s reading -- '<a>' '<b>'` for what the reader gives. Count doc examples with `node scripts/find.mjs`, not grep. Before writing up a gap, run `node scripts/find-english.mjs '<phrase>'` and name the phrases tried.
- Read slices: `npm run -s outline -- FILE`, then the ranges you need. Find links into an id with `npm run page-refs -- PAGE --id ID`. A link to a page later in the reading order fails `lint forward links`, which `parse.mjs --at` does not check; a fix that needs one is written up instead.
- A fix states only what an owning page states. The owner is the page AGENTS.md's table names for the subsystem. Where no owner states it, write it up and skip the item; never invent a rule, a default or a reading.
- G units edit no grammar page. FX and AP units edit only their listed pages, and update a section's `<!-- Agent summary: … -->` in the same edit as its prose.
- Prose follows the [checklist](../../meta/doc-style.md#checklist) in doc-style.md and [explaining for a newcomer](../../meta/grammar-docs.md#newcomer); check your own sentences against the checklist before the report. Examples use the [house cast](../../meta/grammar-docs.md#house-cast) and follow [glosses.md](../../meta/glosses.md). Keep every heading and id as it is. Write `*a* / *b*`, never `*a*/*b*`.
- A new block example can stop at a realizer gap. Run `npm run round-trip -- --check` once before the report when you added one; if a key stored at 0 rises, show the example inline and say so.
- Never link a page under `docs/proposals/`. Never edit `AGENTS.md`, `.claude/`, a `*.generated.ts` file, or text between `<!-- generated -->` markers.
- Run `.ts` with `npx --no-install tsx`. No prettier. Scripted edits go in a script file under `tmp/scratch/`, never an inline heredoc, `-c` or `-e`. Source files: about 800 lines soft, 1500 a ceiling that warns.
- Worktree: every Bash command starts `cd <wt> && `, and every Read, Edit and Write path starts `<wt>/`.
- Check with `npm run verify -- --changed`, in its own Bash call, never a full `verify`, `npm run build` or a full `npm test`. Read only the new error lines of `tmp/logs/verify-last.log`. Code units also run `npm test -- FILE`, and record a new or edited test with `npm run test-doc-reads -- --write FILE`.
- **Reserved** (the orchestrator's): the lexicon CSVs outside D1, `word-slots.csv`, `design-decisions.md`, `unassigned-reserved.md`, the drill allowlist, level reviews, cheat sheets, the round-trip ratchet, `src/lint/prose-style-baseline.json`, `scripts/lib/test-doc-reads.json`, `TODO.md`, this proposal, and every file on another unit's list.
- Stop and report, without working around it, when a premise of an item no longer holds, when a fix would change the parser, or when you need a file on the Reserved list.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. The cap is about 40 tool calls.

**Report** (about 150 words): done (one line); the `verify` line; write-ups written, as a count and their headings; forms newly allowed, each with its example; entries for `design-decisions.md` or `unassigned-reserved.md` as exact text; *Edited beyond the brief*; anything the orchestrator must run or fix; **left:**; **inefficient:**.

### Gates

- Each unit: `npm run verify -- --changed` in its worktree. A G unit, which edits only a `.txt` file, runs no check.
- After each merge, in order: `npm run cheat-sheet-blocks -- --write`, committed alone when it writes anything; the registry edits (the units' reported entries, and `npm run lint:prose -- --update-baseline <the wave's changed pages>`, with `git diff src/lint/prose-style-baseline.json` showing no count that rose); `npm run round-trip -- --lower`, sorting any risen key per [commits](../../meta/procedures/proposals.md#commits), step 4; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); then one full `npm run verify` against the phase's baseline.
- The final gate is P5's full `verify`.
- Recall gate in P4 only, since AP3 edits english.md `#of` ([proposals.md](../../meta/procedures/proposals.md#running-with-subagents), step 5). No other unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- Style gate: while `grammar-newcomer-rewrite.md` is unfinished, this plan runs no style unit, and that rewrite's unit NL1 reviews this plan's prose after its own final gate. NL1's `<rev>` is on the Status line. If that rewrite is gone when P5 starts, P5 gains a tail instead: a fresh `style-editor` (`model: fable`, `effort: high`) reviews the `npm run changed-sections -- <rev>` list.

### Commits

About 22 left, each `newcomer-rewrite-leftovers <ID>: <what> [skip-cd]` with the co-author line: one for each of the 12 units (and AP7 and any code units the sitting adds), in its worktree, staged from its **May edit** list only; the cheat-sheet blocks and the ratchet where they change, each alone; the registry edits of each phase; and each phase's consolidated proposal. P5's last commit deletes this proposal and its run-state folder, or cuts it down to an idea for what the sitting left open.

## Open decisions

None yet. P1 to P3 write them, and the orchestrator joins them here for [the sitting](#the-sitting). P1's 42 are in `writeups-G1.txt` to `writeups-G4.txt`, and P2's 24 in `writeups-G5.txt`, `writeups-G6.txt`, `writeups-FX1.txt` and `writeups-FX2.txt`, in the run-state folder.

## Logged later

Items of these kinds that P22 and later phases of `grammar-newcomer-rewrite.md` log go here, each ending with its phase.

## Background

### Problem

The rewrite's audit and style units fix only what the grammar already settles and what wording alone can fix. What they could not fix is listed here: places where the parser or a tool disagrees with a page, pages that contradict each other, forms and rules with no example, and claims the writers needed that no owning page states. Each kind needs a different fix. A contradiction follows from the owning page. A missing example comes from the owner or the form goes. A gap or a disputed ruling is the user's to decide.

### Goals

- Every gap and ruling below reaches the user as a write-up with options and a recommendation, in one list, for one sitting.
- Every content conflict that an owning page settles is fixed, and every form or rule on these pages has an example or is gone.
- The seven forms under [Design authority](#newcomer-rewrite-leftovers) are taught as allowed, with the parser's reading.
- The tool divergences that need no ruling are fixed, and the realizer gaps are logged where the realizer's work is tracked.
- After the sitting, each settled reading is on its grammar page.

### Non-goals

- The teaching-order, heading and wording items: they are units LO1 to LO4 of `grammar-newcomer-rewrite.md`.
- Realizer and gloss gaps. They are logged in `TODO.md`, with two reader gaps P1's units found. The examples the rewrite moved inline because a block failed a tool check stay inline until their gap closes.
- Parser changes before the sitting. A ruling that tightens or changes the parser gets its code unit planned at the consolidation after the sitting.
- Pages the rewrite has not reached (hook-compounds.md, join-limits.md, say-amounts.md, say-tense.md): their items are notes on that rewrite's units.
- New checkpoints. A Practice item changes only when it is wrong.
