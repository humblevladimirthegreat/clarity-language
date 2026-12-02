# Newcomer rewrite leftovers

**Status:** IN PROGRESS, 2026-12-02. P1 to P3 done 2026-12-02: 72 write-ups, and the fixes that needed no decision (the git log has them; the gaps they found are in `TODO.md`). The sitting done 2026-12-02: the user settled all 72 write-ups and the two questions they raised. Each decision is the **Decided** line of its write-up under [Settled in the sitting](#settled-in-the-sitting), and every form or reading it changes is on the **Design authority** line. Consolidated after the sitting, 2026-12-02: the plan is now P4 to P6, with one code unit per phase (KA, KB, KR) that lands each parser or reader change with its grammar edit before the AP unit that holds the rest of that page. K1's items are in KA, and AP7 is placed in P6. The two reader gaps the sitting left as gaps (G2 write-up 5, G4 write-up 14) were already in `TODO.md` from P1. P4 done 2026-12-02 (KA, AP2, AP3, AP6; the git log has them). In P4 the orchestrator settled, as autonomous: KA's P18 (the lint was right to flag a lone `g+25%` on digitless-exponents.md; `parse.mjs --at` now reports every construction of a lone word, as the lint does, and the percent rows stay in words); G2 write-up 4's forward link from feelings.md to `evidentiality.md#forecast`, dropped with its prose kept; and the `thousandsGroup` rejection recorded as D-91 with a closed row in unassigned-reserved.md, from the user's decision on G4 write-up 11. AP2 reworded every gloss on permission-consent.md that stated the act, not only the four G2 write-up 8 names, and the why-allowed cheat sheet's `hwudam` gloss went with it. P5 gains AP8 for the consent glosses on other pages (logged in P4). P5 done 2026-12-02 (KB, AP4, D1, AP8; the git log has them). KB widened `listHookNotLast` to every extra-noun hook (D-84's closed row widened), glosses `hal` after an `/h/` word with its `/b/` as `h-only-when` (the realizer still says `h-never`: in `TODO.md`, and the ratchet accepted `lexReading:restrictor` and `unit:h` as coverage on more-occasions.md), reads a hook right after a written turn marker as the discourse hook, and keeps every opening hook (`LeftEdge.moreHooks`). AP8 found no consent gloss that states the act on its pages or on the six the other rewrite has not reached; it found one requirement gloss on want-and-decide.md, passed to that rewrite's unit I43 as a note, and one on the why-allowed cheat sheet, which the orchestrator fixed. In P5 the orchestrator settled, as autonomous (writing): the journal editor's *I'm going to* cue gets its own flow, `going-to`, asking *something you mean to do, a forecast, or a wish?*, keeping the wish because wants-and-plans.md's exercise 5 puts `thalol` on *I'm going to*. D1's third item (the cheat-sheet row for *you* past a period) was not done: it waits on the open decision below ([Logged later](#logged-later)). Next: P6. NL1's `<rev>` (the commit before this plan's first): `6aab6909`. Planned from the idea of the same name, which took over the items that phases P2 to P21 (with H1 to H5) of `grammar-newcomer-rewrite.md` left for the user. Decided 2026-12-02 (user): the teaching-order, heading and wording items (the idea's types 5 to 7) are folded into that rewrite as its units LO1 to LO4, so they are no longer here. Decided 2026-12-02 (user): where the parser accepts what a page forbids, the page loosens and allows the form, unless the page states a cost (AGENTS.md: *ban an intuitive form only for a stated cost*). Decided 2026-12-02 (user): a write-up of the two autonomous kinds in [decision classes](../../meta/procedures/proposals.md#decision-classes) (stated by an owner; pages and tools in line) is settled by the orchestrator; any other write-up, including one logged later, goes to the user. The reproductions in KA, KB and KR were probed on 2026-12-02.

**Related:** the stage pages each unit names under [`docs/grammar/`](../../grammar/); [grammar-docs.md](../../meta/grammar-docs.md#newcomer), [doc-style.md](../../meta/doc-style.md), [design-decisions.md](../../meta/design-decisions.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md#classification-table), [claritish-editor-data.md](../../meta/claritish-editor-data.md); [`data/claritish-triggers.csv`](../../../data/claritish-triggers.csv), [`data/claritish-flows.json`](../../../data/claritish-flows.json), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv); [`src/parse/constructions.ts`](../../../src/parse/constructions.ts), [`src/interpret/`](../../../src/interpret/), [`TODO.md`](../../../TODO.md).

**Depends on:** none.

**Order:** a phase of this plan never runs beside a phase of `grammar-newcomer-rewrite.md`, because both edit stage pages; run them in turn. Pages that rewrite has not reached yet are not edited here: their items went to its units X9, X12, E2 and E8 as notes. `reading-realizer.md` owns the realizer; this plan edits nothing under `src/realize/`.

**Design authority:** under the Status line's decision that a page loosens where the parser accepts what it forbids, these forms that a page now forbids become allowed, each with the reading the parser already gives it, and with no parser change: `gan` without its `/b/` word (join-relations.md); a second discourse hook in a sentence opening (discourse-hooks.md); the topic pronoun inside a cite (quote-contents.md); `th` on a gravity word (viewpoint.md); `wubam` on either list (list-structure.md); a mid-word `x` compound where a dictionary word exists (compounds.md, which keeps the dictionary word as the preferred style). The units allowed four of these on their pages (P2 and P3). The second discourse hook and the topic pronoun in a cite were written up instead (FX5 write-ups 1 and 2), because the parser or reader does not carry the stated reading; the sitting kept both, with a code unit first. The `bl-` word on an amount came off this line in the sitting (FX4 write-up 1): measures-and-percent.md keeps its ban.

The sitting (2026-12-02) also settled these forms and readings, each on the page its write-up names: a list verb has no `-r` resume; a `/w/` degree word right before a `/th/` feeling word; the binder first or second in a `/b/` island; `thul` says outright that you give no stance; `thal` and `thel` after stance words, and `thael` as *and/or*; every hook after an earlier list item rejected (D-84 widened); the other nine join-relation pairs without their `/b/` word; `wubam` on both lists; a say word never states the act; grounds on the holder's seam word are the speaker's; pair reach `e` alone leaves the party unstated; a hook right after a written turn marker is the discourse hook; a second opening hook, the first covering the rest; `zalen` in a cite with no `/x/` word is the quoted speaker's own topic; `yu` on the noun for a change gives its size in points; a digit group with no exponent before the last counts in thousands, and a run of such groups takes three digits after the first; an adjective after `wewem` / `wewel` claims only the match; and the defaults, rows and examples in the other **Decided** lines.

## Implementation plan

At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

The run uses subagents: the decisions sit on about 50 pages in clusters that share little.

**Phases.** One left, one wave of units in worktrees. P1 to P5 and [the sitting](#the-sitting) are done.

| Phase | Wave | Cut after it because |
|-------|------|----------------------|
| P6 | KR, AP1, AP5, AP7 | the plan ends |

**Why the wave's units share nothing.** KR is the only unit of P6 that edits `src/`, and it makes the grammar edit for its own items, since a parser change ships with its grammar edit. `docs/meta/interpreter.md` is KR's; AP5 reports its holder-class line as exact text, and the orchestrator applies it with the registry edits. No unit needs another's output inside the wave.

<a id="the-sitting"></a>
**The sitting.** Done 2026-12-02. Every brief copies, for each of its items, the write-up's **Decided** line and its **If accepted:** text for the option chosen, from [Settled in the sitting](#settled-in-the-sitting). A **Settled by owner:** write-up is applied as its **If accepted:** text says.

**A write-up**, for an item logged later, has this shape: a heading (the page and section, and the question in a few words); **Found:** (what the page says, the probe line from the parser and reader, the `find-english.mjs` phrases tried); **Options:** (a), (b), … each with what the learner would then read; **Recommendation:** with its confidence, weighed by its effect on the learner; **If accepted:** the sentence or example the page gains, each form checked by `parse.mjs`. When an owning page already states the answer, it says **Settled by owner:** with the anchor and the sentence to add, in place of options. The orchestrator settles the [autonomous kinds](../../meta/procedures/proposals.md#decision-classes) itself; any other waits for the user.

**Items logged later.** P22 and later phases of the rewrite add their items of these kinds under [Logged later](#logged-later). At each consolidation the orchestrator gives each new item to a unit that has not been briefed yet and holds its page, or else to the unit of that kind with the fewest pages.

### Units

**AP1, AP5 and AP7 Apply** (P6).
`proposal-worker`, `model: fable`, `effort: high`. AP2 to AP4, AP6 and AP8 are done. AP*n* (*n* up to 6) takes the write-ups of G*n*, less those a code unit holds, and the FX write-ups listed with it; AP7 takes FX write-ups only. For each, the unit puts the settled reading on its grammar page with one example, updates the section's agent summary in the same edit, and adds a [design-decisions.md](../../meta/design-decisions.md) entry as reported text when a form is rejected for a reason. It changes no parser or reader behavior; where a form behaves otherwise than its **Decided** line says, it stops and reports.

**May edit** (under `docs/grammar/`, path from `find docs/grammar -name`):

- AP1 (P6): rank-joins.md, set-joins.md, verb-and-stance-joins.md, list-verbs.md, join-relations.md (with FX3 write-up 2), list-structure.md `#respectively` (FX3 write-up 3). KB (P5) has since put G1 write-up 11 on list-structure.md `#shared-after-the-join`: every extra-noun hook after a list item that is not the last is rejected (`listHookNotLast`).
- AP5 (P6): holder.md, in-clause-hooks.md, more-occasions.md `#more-occasions`, `#ranked-with-listed-occasions` and `#occasions-vs-a-dependent-when` (G5 write-ups 5 and 6, and G1 write-up 2's open `haem` list), special-values.md, of-relations.md (G5 write-up 10; AP3 has since changed its `#of-relations` row for the owner after `gegunum`). G5 write-up 2's *hopes* example is on want-and-decide.md `#whose-intention` (AP2); holder.md links there. G5 write-up 1's exception for the holder class in interpreter.md is reported as exact text. KB (P5) has since added G5 write-up 7's example `zahelan vozuyel halam blozulul hal.` on more-occasions.md `#occasions-vs-a-dependent-when` (the parser glosses `hal` there `h-only-when`), and interpreter.md's `restrictor` row now allows an `/h/` word with its `/b/` as an occasion.
- AP7 (P6): plurality.md `#associative` and proper-names.md (FX1 write-up 1), predication.md `#existence` and numbers.md `#counts` (FX1 write-up 2), collectives.md `#adjectives-g` (FX3 write-up 1), and compounds.md's Practice, whose Fix it item 1 still marks `zohexeboral` as an error now that the page allows it: rewrite it as a preferred-style item or replace it.

`design-decisions.md` and `unassigned-reserved.md` are the orchestrator's: every unit reports each entry as exact text.

**Notes for the AP briefs:**

- Each unit runs `npm run round-trip -- --check` for its block examples. A forward link that fails `lint forward links` is dropped, keeping the prose (settled in P4).
- A block example that raises a round-trip key stored at 0 is shown inline instead (AP2 did so for `wohalal thawethumoem.`).
- holder.md cannot show `thalom` (taught later on want-and-decide.md; `learning-order` refuses it), so G5 write-up 2 gets a link only.

<a id="kr-reader"></a>
**KR Quotes and likeness** (P6).
`proposal-worker`, `model: opus`, `effort: high`.

- The topic pronoun in a cite (FX5 write-up 2). `npm run -s reading -- 'zalazun d[zalen gamezem] vezuyol.'` → `unread word.family.writingSpan … "d[zalen gamezem]" (quoteParse)`. Let the quote parse (`src/interpret/read-terms.ts`) read a cite whose `zalen` has no `/x/` word inside the brackets, with the topic unresolved: the quoted speaker's own, never the outer topic. Apply the write-up's option (a) text on quote-contents.md `#topic-quotes` (with its Fix-it 1 answer) and the matching exception on topic.md `#topic-pronoun`.
- Likeness (FX2 write-up 1, its **Decided** line and its option (c) text). With the file `zazozon wewem badozal gelazem vowurol.`, `node scripts/reading.mjs solve FILE 'yel zazozon gelazem.'` already answers `verdict unknown`, and *yes* after `zazozon gelazem vowurol.` So the tools may already read the adjective as the match only. Find why (a rule, or a reading the solver leaves: `npm run sweep -- --texts <key>`); if it is a left reading, make it a rule. Pin the answer in a solver test, and note the reading in the `slot:likeness` row of interpreter.md. Then apply the write-up's text on relations.md `#likeness`, and the sentence that after `wewem` / `wewel` the adjective names the scale and claims only the match, on relations.md `#likeness` and very-and-slightly.md `#grading-a-quality`.

**May edit:** `src/interpret/` and its tests, `docs/meta/interpreter.md`; `docs/grammar/intermediate/quote-contents.md` (`#topic-quotes`), `topic.md` (`#topic-pronoun`), `docs/grammar/beginner/relations.md` (`#likeness`), `very-and-slightly.md` (`#grading-a-quality`).

### Rule digest

Copied into every brief, with the unit's paragraph and its worktree path.

- Call the language **Ageben**. Grammar pages show only the current language.
- Never trust a form from memory. Check every form you write or cite in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`; on a stage page add `--at <page>#<id>`. Use `node scripts/parse.mjs --llm-prompt '<sentence>'` only to work out what one sentence means, and `npm run -s reading -- '<a>' '<b>'` for what the reader gives. Count doc examples with `node scripts/find.mjs`, not grep.
- Read slices: `npm run -s outline -- FILE`, then the ranges you need. Find links into an id with `npm run page-refs -- PAGE --id ID`. A link to a page later in the reading order fails `lint forward links`, which `parse.mjs --at` does not check.
- Apply what the **Decided** line and the **If accepted:** text say, and no more. Where a page needs a rule, a default or a reading that neither states, stop and report it; never invent one.
- Edit only your listed pages, and update a section's `<!-- Agent summary: … -->` in the same edit as its prose.
- A code unit changes parser or reader behavior only as its items say, and lands each change with its grammar edit. When the parser gains a construction, classify it in the [classification table](../../meta/interpreter.md#classification-table) in the same change.
- Prose follows the [checklist](../../meta/doc-style.md#checklist) in doc-style.md and [explaining for a newcomer](../../meta/grammar-docs.md#newcomer); check your own sentences against the checklist before the report. Examples use the [house cast](../../meta/grammar-docs.md#house-cast) and follow [glosses.md](../../meta/glosses.md). Keep every heading and id as it is. Write `*a* / *b*`, never `*a*/*b*`.
- A new block example can stop at a realizer gap. Run `npm run round-trip -- --check` once before the report when you added one; if a key stored at 0 rises, show the example inline and say so.
- Never link a page under `docs/proposals/`. Never edit `AGENTS.md`, `.claude/`, a `*.generated.ts` file, or text between `<!-- generated -->` markers.
- Run `.ts` with `npx --no-install tsx`. No prettier. Scripted edits go in a script file under `tmp/scratch/`, never an inline heredoc, `-c` or `-e`. Source files: about 800 lines soft, 1500 a ceiling that warns.
- Worktree: every Bash command starts `cd <wt> && `, and every Read, Edit and Write path starts `<wt>/`.
- Check with `npm run verify -- --changed`, in its own Bash call, never a full `verify`, `npm run build` or a full `npm test`. Read only the new error lines of `tmp/logs/verify-last.log`. Code units also run `npm test -- FILE`, and record a new or edited test with `npm run test-doc-reads -- --write FILE`.
- **Reserved** (the orchestrator's): the lexicon CSVs, `word-slots.csv`, `design-decisions.md`, `unassigned-reserved.md`, the drill allowlist, level reviews, cheat sheets, the round-trip ratchet, `src/lint/prose-style-baseline.json`, `scripts/lib/test-doc-reads.json`, `TODO.md`, this proposal, `src/realize/`, and every file on another unit's list.
- Stop and report, without working around it, when a premise of an item no longer holds, when an AP fix would change the parser or reader, or when you need a file on the Reserved list.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. The cap is about 40 tool calls.

**Report** (about 150 words): done (one line); the `verify` line; forms newly allowed or rejected, each with its example; entries for `design-decisions.md`, `unassigned-reserved.md` or interpreter.md as exact text; *Edited beyond the brief*; anything the orchestrator must run or fix; **left:**; **inefficient:**.

### Gates

- Each unit: `npm run verify -- --changed` in its worktree.
- After each merge, in order: `npm run cheat-sheet-blocks -- --write`, committed alone when it writes anything; the registry edits (the units' reported entries, the `TODO.md` lines a code unit's items close, and `npm run lint:prose -- --update-baseline <the wave's changed pages>`, with `git diff src/lint/prose-style-baseline.json` showing no count that rose); `npm run round-trip -- --lower`, sorting any risen key per [commits](../../meta/procedures/proposals.md#commits), step 4; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); then one full `npm run verify` against the phase's baseline.
- The `TODO.md` lines the units close: KR's topic pronoun in a cite; AP5's of-relations.md root counts (G5 write-up 10 drops the `hozowum` row). After AP5, the `ozowum` reader line stays only if a page still names `hozowum` or `gozowum`.
- The final gate is P6's full `verify`.
- No recall gate in P6: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- Style gate: while `grammar-newcomer-rewrite.md` is unfinished, this plan runs no style unit, and that rewrite's unit NL1 reviews this plan's prose after its own final gate. NL1's `<rev>` is on the Status line. If that rewrite is gone when P6 starts, P6 gains a tail instead: a fresh `style-editor` (`model: fable`, `effort: high`) reviews the `npm run changed-sections -- <rev>` list.

### Commits

About 8 left, each `newcomer-rewrite-leftovers <ID>: <what> [skip-cd]` with the co-author line: one for each of the 4 units, in its worktree, staged from its **May edit** list only; the cheat-sheet blocks and the ratchet where they change, each alone; the registry edits. P6's last commit deletes this proposal and its run-state folder.

## Open decisions

All 72 write-ups are settled ([Settled in the sitting](#settled-in-the-sitting)), and so are the two questions they raised. One question was logged in P4; no planned unit builds on it (the word-reach cheat-sheet row under [Logged later](#logged-later) waits on it).

#### word-reach.md `#past-the-period`: does a goodbye end who *you* is? (logged in P4)

**Found:** G3 write-up 1's row for *you* past a period ends with *The next call* only, as decided. Three sentences said a goodbye ends every row; AP3 scoped them to the first six rows, so the page now says nothing on whether a goodbye also ends who *you* is, and a learner may read the silence as *it survives a goodbye*. No page states either reading.

**Options:** (a) the *you* row's *Ends with* cell becomes *The next call, or a goodbye*; (b) state that *you* carries past a goodbye until the next call; (c) leave the page silent.

**Recommendation:** (a) (low). Every other row ends at a goodbye, and a goodbye closes the talk the call opened; what would settle it is whether a call can reach across a goodbye in any example. Class: meanings (review later), left for the user under this proposal's rule that only the two autonomous kinds are settled by the orchestrator.

## Settled in the sitting

The 72 write-ups the user settled on 2026-12-02, kept here for the AP and code briefs: each brief copies its **Decided** line and the **If accepted:** text. Grouped by the first page each heading names; each heading ends with the unit and write-up number that the notes in the plan cite.

### rank-joins.md

#### rank-joins.md, *Rank joins* and *Everything but, last first, anything but these*: `zuol` as *less ADJ than* (G1 write-up 1)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** rank-joins.md teaches `zuol` on a bare list (`zazozon zalazun zahelan zuol`, *from last to first*) and with one name and a scale (`zazozon zuol gamahum.`, *the least challenging*). Its *Compare with* under `#rank-joins` names *more / most* and *least*, and no line gives two names with `zuol` and a scale. The parser and reader take the form: `zazozon zalazun zuol gamahum.` → `[z-Azozon | z-Alazun | z-rank/less | g-challenge]`, and the reader gives `claim verb - | z list zuol(zazozon (named), zalazun (named)) shared scale adjective slot:adj gamahum`. The form passes `--at docs/grammar/intermediate/rank-joins.md#invert-u-stacks` with no learning-order complaint. `find-english.mjs` phrases tried: *less challenging than* (hits only `zol` examples and open-ranges.md), *not as challenging as* (equatives only).

**Settled by owner:** comparative-arity.md `#full-comparative-arity` states it: "`zazozon zalazun zuol gamahum` | *Azozon is less challenging than Alazun*", and "English *not as challenging as* says the first name is below the second, so it is `zuol`".

**If accepted:** in rank-joins.md `#invert-u-stacks`, after the `zuol` example pair, add: "With a SHARED adjective after it, `zuol` is *less … than*: `zazozon zalazun zuol gamahum.` is *Azozon is less challenging than Alazun* (less than (`comparative-arity.md#full-comparative-arity`))." The *Compare with* line under `#rank-joins` gains *less* beside *least*, and both agent summaries gain the form.

#### rank-joins.md, *In order* and *Rank with one item or none*; set-joins.md, *Full single-item and standalone inventories*: `-m` when unsure (G1 write-up 3)

**Decided 2026-12-02 (user):** settled by owner, with no exception: the sentence covers the cells where `-m` is a different claim (`zem`, standalone `zuem` and `zuom`) as written.

**Found:** rank-joins.md says which ending to use when unsure only for the tie ("If you can't tell whether the match is exact, say `zoem`"). The route table (`zaol` / `zaom`), the two rank tables and the two set tables each pair `-l` with `-m` and name no fallback. The forms parse: `zazozon zalazun zaom` → `[z-Azozon | z-Alazun | z-in-order.open]`, `zazozon zom` → `[z-Azozon | z-rank/more.open]`, `zazozon zuom` → `[z-Azozon | z-rank/less.open]`, `zedudal zem` → `[z-tea | z-or.open]`. The reader shows only the ending (`z list zaom(zazozon (named), zalazun (named))`). `find-english.mjs` phrases tried: *when unsure* (no hit on a join page), *roughly*.

**Settled by owner:** knowing.md `#when-unsure`: "An ending chosen from a set: use `-m`. When a word has to end in `-l`, `-m` or `-r`, the choice can't be left out, so pick `-m`", and "Each page that teaches a set of endings says which one to use when you're not sure." joins.md states it for the list: "When you aren't sure the list is complete, use `-m`."

**If accepted:** rank-joins.md `#route-ao`, after the `zaom` example: "If you can't tell whether the order is exact, say `zaom`, as with any ending you choose from a set (when you're not sure (`/knowing#when-unsure`))." rank-joins.md `#rank-single-standalone` and set-joins.md `#full-single-item-and-standalone-inventories`, after the sentence that lists the endings: "Between closed `-l` and open `-m`, use `-m` when you can't tell which fits (when you're not sure (`/knowing#when-unsure`))."

One point for the user to see before the AP unit applies it. In a few cells the `-m` word is a different claim, not a weaker one: `zedudal zem` is *tea (optional)* beside `zedudal zel` *the only option is tea*, standalone `zuem` is *anything offered*, and standalone `zuom` is *no objection*. The owner's rule has no exception for them, so the sentence above covers them as written. If the user wants an exception, that is a new rule and needs its own decision.

### set-joins.md

#### set-joins.md, *Exclusivity and denying a whole list*: the English for an open multi-item `ae` list (G1 write-up 2)

**Decided 2026-12-02 (user):** settled by owner. The two other open `ae` lists are brought in line too: because-and-iff.md's `baem` example (AP2, which holds that page) and more-occasions.md's `haem` (AP5).

**Found:** the page says "On `ae`, even `-m` still needs at least one of the listed items, so `zedudal zogudal zaem` is at least one of tea and coffee." That is also what closed `zael` says ("at least one of them is true, without saying how many"), so the learner cannot tell `zaem` from `zael`. The parser tells them apart only by ending: `zedudal zogudal zaem` → `[z-tea | z-coffee | z-and/or.open]`, `zedudal zogudal zael` → `[z-tea | z-coffee | z-and/or]`. The reader gives `z list zaem(zedudal, zogudal)` and `z list zael(zedudal, zogudal)`, with no frame on either. `find-english.mjs` phrases tried: *and/or* (only closed examples and the gloss `zaem` *and/or open*), *at least one of* (only single-item `zaem` *at least X*), *and possibly more*.

**Settled by owner:** joins.md `#join-type-vowel-series`, the endings table: "`-m` | other items may exist | *(and possibly more)*". rank-joins.md already applies the same row to another two-vowel join: "On `ue`, open `-m` leaves the list open, as it does on an and-list". The page's own single-item practice agrees (*At least a sandwich.* (more would be welcome), `zedal zaem`).

**If accepted:** replace the last sentence of that paragraph with: "On `ae`, open `-m` leaves the list open, as it does on an and-list. `zedudal zogudal zaem` is *tea and/or coffee (and possibly more)*: at least one of the two listed items still holds, and other items may be added." Two other pages show an open `ae` list with no *(and possibly more)*, and the AP unit should bring them in line or leave them, as the user prefers: because-and-iff.md (`thohem blugalal blozulal baem` *if clouds and/or snow*) and more-occasions.md ("For `haem` and `huem` it gives no separate English").

### verb-and-stance-joins.md

#### verb-and-stance-joins.md, *Standalone stance joins*: which one to use when unsure (G1 write-up 4)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** the section gives a table of ten vowels by three endings and no fallback. All cells probed parse, and the reader files them as notes that leave the claim alone: `zazozon vowurol thal.` → `frame stance joinSeries:a:standalone "thal"`, `zazozon vowurol thum.` → `frame polarity joinSeries:u:standalone "thum"`, each with `claim verb vowurol | z zazozon (named)`. `find-english.mjs` phrases tried: *when unsure*, *at face value*, *all things considered*, *no judgment* (hits only this page's own examples).

**Settled by owner:** knowing.md `#when-unsure` covers both halves. A standalone stance join is a word that only adds a point: "An optional word: leave it out. A word that only adds a point … can always be left out, and then the sentence says nothing about that point." For the ending: "An ending chosen from a set: use `-m`." clause.md `#stance-th` says what the sentence then states: "With no stance word, the sentence states that claim as so".

**If accepted:** after the table, add: "A standalone stance join is optional. If you can't tell which one fits, leave it out, and the sentence says nothing about how to take the claim (when you're not sure (`/knowing#when-unsure`)). If you know the vowel and can't tell the ending, use `-m`: `zazozon vowurol thum.`" This sentence is clearer once the next write-up is settled, since it sends the learner to the bare sentence.

#### verb-and-stance-joins.md, *Standalone stance joins*: how `thul` differs from no stance word (G1 write-up 5)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** the page says "`thul` *no judgment* gives no stance at all", and its summary says "`thul` withholds any stance". clause.md `#stance-th` says of the bare sentence: "With no stance word, the sentence states that claim as so: a dog walks, with no doubt or other stance on it." Both lines say *no stance*, so the learner cannot tell `zazozon vowurol thul.` from `zazozon vowurol.` The parser and reader do tell them apart: `zazozon vowurol thul.` → `z-Azozon | v-walk | th-not`, reader `frame polarity joinSeries:u:standalone "thul"` over `claim verb vowurol | z zazozon (named)`; `zazozon vowurol.` → the same claim with no frame. interpreter.md says the frame "says how to take the whole claim and pairs" and "leaves the claim untouched". No page says what the listener may conclude from one and not from the other. `find-english.mjs` phrases tried: *no judgment* (this page only), *at face value*.

**Options:**
- (a) Said against unsaid. The bare sentence leaves your stance unsaid, and the listener may still guess one. `thul` says that you give none. The learner reads one new sentence under *Compare with*, and `thul` has a job the bare sentence lacks.
- (b) Narrow `thul` to value. *No judgment* is read as *I'm not saying it is good or bad*, and cause, source and likelihood stay unsaid as in the bare sentence. The learner gets a sharper English, but the table says *reason* covers "a cause, a source, a likelihood, or a value", so `thul` would then be narrower than the rest of its row.
- (c) Same claim, two spellings. The page says `thul` adds nothing to the bare sentence and is there for emphasis. The learner then has no reason to use it.

**Recommendation:** (a), (medium). It keeps the table's wide sense of *reason*, it matches standalone `zul` *no* beside saying nothing, and it gives the learner a reason to pick `thul`. It is a new statement about what the listener may infer, so it needs the user's decision.

**If accepted:** under *Compare with*, add: "With no stance word, the sentence leaves your stance unsaid, and the listener may still guess one. `thul` says outright that you give none: after `zazozon vowurol thul.` the listener shouldn't read a cause, a likelihood or a value into *Azozon walks*."

#### verb-and-stance-joins.md, *Stance joins*: a `/w/` word before a `/th/` join (G1 write-up 6)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** the page says "Nothing is SHARED after an `/h/` or `/th/` join. To add a detail that covers the whole list, put a `/w/` word right before the join word." No form on any page shows it, and the parser rejects every `/w/` word tried there:
- `zazozon vowurol thahum blerulal thohem blalazun welazem thol.` → `ERROR welazem: a /w/ word grades the word right after it, such as an adjective; a noun or a verb takes none … — clause.md#adjective-detail-w` (the same error for `wal` and `wual` there, and for `welazem thul`)
- `… wubam thal.` → `ERROR wubam: the only /w/ before a join word is respectively (wubam), and it goes only there, on a closed (-l) or open (-m) and-list … — list-structure.md#respectively`
- `… wohevem thom.` → `ERROR wohevem thom: before a join word the unpicked marker wohevem goes only on the tie zoem or a hooked join on -m (zexam) …`

list-structure.md `#respectively` states the opposite rule: "no other `/w/` word goes before a join word except the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on `-m`". So the page allows what the parser and a second page forbid. The page states no cost and no reading for the form. `find-english.mjs` phrases tried: *whole list* (no stance hit), *respectively* (`wubam` on and-lists only).

**Options:**
- (a) The page changes. Drop the second sentence and keep "Nothing is SHARED after an `/h/` or `/th/` join." The learner no longer reads a rule with no form behind it. A detail meant for each ground goes on that ground's own stance word.
- (b) The parser changes. A `/w/` word before a `/th/` join gains a reading over the whole stance list. This needs decisions nobody has made: which `/w/` words (degree, restrictor, `wubam`), what each says of a list of grounds, and whether `/h/` joins get the same. list-structure.md would have to loosen with it.

**Recommendation:** (a), (high). No example, reader row or design note supports the sentence, and it sends the learner to a form that fails. Option (b) is worth an idea of its own if the user wants a whole-list detail on grounds.

**If accepted:** the paragraph becomes "Nothing is SHARED after an `/h/` or `/th/` join.", and the agent summary drops "a detail on the whole list = a `/w/` word right before the join word". No new form.

#### verb-and-stance-joins.md, *Stance joins*: a reading for `thal` / `thel` after stance words (G1 write-up 7)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. With it, the `ae` row's English becomes *and/or*, the open-list sentence goes on `tham`, and a *Compare with* sets one-ground `thal` beside `thebem thahum`.

**Found:** the table *After stance words* has rows for `o`, `ao`, `ua`, `uo`, `ae`, `oe` and `ue`, and the prose covers `u`. `a` and `e` have no row, yet both parse and the reader builds the list:
- `zazozon vowurol thahum blerulal thohem blalazun thal.` → `z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-and]`, reader `stanceList joinSeries:a "thal" ["thahum" | "thohem"]`
- `zazozon vowurol thahum blerulal thohem blalazun thel.` → `… | th-or-exactly-one]`, reader `stanceList joinSeries:e "thel" ["thahum" | "thohem"]`
- one stance word: `zazozon vowurol thahum blerulal thal.` → `[[th-because | bl-rain] | th-and]`, reader `stanceList joinSeries:a "thal" ["thahum"]`

The page states the rule the readings would follow from: "The other join vowels work on stance words the same way they work on a phrase list". joins.md gives the phrase-list sense: closed `-l` on `a` "means these are the only items", and `e` is "exclusive choice". No page gives the English for a list of grounds. interpreter.md leaves it open too: "What denying, ranking, or excluding the list means is the consumer's". `find-english.mjs` phrases tried: *only because* (finds the hinge pair `thebem thahum`, a near miss), *either because*.

**Options:**
- (a) Add two rows that follow the phrase-list rule. `a`: `thal` *these grounds and no others* (*because of the rain and if Alazun, and for no other reason*); open `tham` *(and possibly more)*. `e`: `thel` *one of these grounds, not both* (*either because of the rain or if Alazun*). The learner then has a reading for every join vowel.
- (b) Leave both out and say so: "`a` and `e` are not used after stance words." The page would then forbid forms the parser accepts, with no cost to state, which the decision of 2026-12-02 rules out.
- (c) Give `thal` only, since two stance words with no join already assert both grounds and the closed list adds something clear, and leave `thel` to a later decision.

**Recommendation:** (a), (medium). The readings come from two rules the pages already state, and the parser and reader already accept the forms. The wording of the English is new, which is why this is not marked settled. Two things to settle with it. The `ae` row now reads "`thael` open list of grounds … *and maybe more*", which under the phrase-list rule is what open `tham` says, while `thael` would be *because of the rain and/or if Alazun*. And one ground with `thal` (*just because of the rain*) sits close to `thebem thahum` *only because*, so the page would need a *Compare with*.

**If accepted:** two table rows: "| `a` | `thal` these grounds and no others | *because of the rain and if Alazun, and for no other reason* |" and "| `e` | `thel` one of these grounds, not both | *either because of the rain or if Alazun* |", with the sentence "With `tham` the list of grounds stays open: *(and possibly more)*." Forms: `zazozon vowurol thahum blerulal thohem blalazun thal.`, the same with `thel.` and with `tham.`

### list-verbs.md

#### list-verbs.md and join-relations.md: a default when you can't tell which of the ten fits (G1 write-up 8)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. Option (c) is not added.

**Found:** each page gives ten words that differ by join vowel, with close pairs (`ven` / `vaen`, `vun` / `vuan`, `von` / `vaon`; `gun` / `guan`, `guan` / `guen`, `gen` / `gaen`, `gon` / `gaon`), and neither says what to use when unsure. knowing.md `#when-unsure` covers an optional word and an ending from a set; it says nothing about a choice of vowel. The page examples probed parse, eight other list verbs and seven `g` join-relations with their `bl-` words among them (for example `zazozon daledel van.` → `z-Azozon | d-apple | v-includes`, `zugedal gan bluwedal` → `z-cupcake | [g-including | bl-peanut]`). `find-english.mjs` phrases tried: *when unsure*, *includes*, *with Alazun*.

**Options:**
- (a) No default for the vowel. A list verb is a content verb, chosen by what it means, like *walk* or *run*. The page says so in one sentence and points to the close pairs. On join-relations.md the pair is optional, so the owner's rule applies: leave it out.
- (b) Name the `a` member the everyday one: `van`, and `gan` / `han`. The learner gets a fallback, but *includes* is a wrong claim when the act was a refusal or a ranking, so the fallback can state something false.
- (c) Name the weaker member of each close pair: `vaen` over `ven` (more picks may follow), `gaen` over `gen`. This gives a safe choice inside a pair and none across the ten.

**Recommendation:** (a), (medium). The newcomer test asks for a default only where a page or its owner states one, and a wrong content verb misleads more than no fallback. The join-relation half is settled by owner (knowing.md `#when-unsure`, "An optional word: leave it out"). Option (c) could be added on top of (a) if the user wants a safe choice within the pairs; it is a new default and needs the decision.

**If accepted:** list-verbs.md, after the three close pairs: "These ten are ten different acts, so there is no fallback among them: pick by what was done." join-relations.md, after the four close pairs: "A join-relation pair is optional. If you can't tell which one fits, leave the pair out, and the sentence says nothing on that point (when you're not sure (`/knowing#when-unsure`))."

#### list-verbs.md, *List verbs*: the whole-stem `-r` resume of a list verb (G1 write-up 10)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** the page says "To refer back to an act you already named with one, use a whole-stem `-r` resume or say the verb again in full", and shows no form. pronouns.md builds a resume as role letter, whole stem, `-r`. A list verb's stem is only its join vowel, so the resume of `van` would be `var`, and that word is already a join:
- `vanr` → `ERROR word "vanr": Expected [aeou], [aeouhwdybgzmnvlr], or [hwdybgzmnvlr] but end of input found.`
- `var` → `v-something`; `zazozon daledel van. zalazun var.` → `… . z-Alazun | v-something`, reader `claim verb list var() | z zalazun (named)` with no anaphor link
- the other one-vowel verbs: `ver` → `v-anything`, `vor` → `v-whatever-ranks`, `vur` → `v-something-else`
- the six two-vowel verbs: `zazozon daledel vuan. zalazun vuar.` → `ERROR vuar: stacked join vowels take no -r on /z/ /d/ /b/ /v/ /x/ /ɡ/ (only a / o / e / u do) … — verb-and-stance-joins.md#vp-clause-forms` (the same for `vaer`, `vuer`, `vaor`, `voer`, `vuor`)
- an ordinary verb does resume: `zazozon vowurol. zalazun vowuror.` → reader `claim verb vowuror`

So none of the ten has a working resume, and four of the ten spell a word that means something else. Saying the verb again works, with a resume of the object: `zazozon daledel van. zalazun daleder van.` → `z-Azozon | d-apple | v-includes . z-Alazun | d-←apple | v-includes`, reader `d pronoun daleder -> daledel`. Which side changes: the page allows what the parser rejects, so the decision of 2026-12-02 (loosen a page that forbids an accepted form) does not apply, and the page states no cost on either side. `find-english.mjs` phrases tried: *does so too* (resume-sense.md and say-people-places.md, ordinary verbs only), *includes*.

**Options:**
- (a) The page changes. It says a list verb has no `-r` resume and why, and tells the learner to say the verb again. The learner reads a rule that matches what the parser does, and is warned that `var` after `van` means *does something*.
- (b) The parser and reader change: after a list verb, the one-vowel `-r` word resumes it. `var` would then have two readings by context, and the six two-vowel verbs would need the stacked `-r` that `/v/` rejects today. The learner gets a short form at the price of a word whose meaning depends on the sentence before.
- (c) A new spelling for the resume. The orthography has no room for `vanr`, and no other candidate is on any page.

**Recommendation:** (a), (high). Saying the verb again costs the learner one short word, and (b) would make `var` ambiguous. The same holds for the join-relations (`gar` is an adjective join and `har` reads `h-sometimes`), where the page makes no resume claim, so nothing changes there.

**If accepted:** replace the two sentences with: "List verbs are ordinary content verbs, with one difference: they have no `-r` resume. A list verb's stem is only its join vowel, and that vowel with `-r` is a join word, so `var` is *does something*, not *adds it too*. To refer back to an act you named with one, say the verb again in full: `zazozon daledel van. zalazun daleder van.` (*Azozon adds an apple. Alazun adds it too.*)" The agent summary's last clause changes with it. No entry is needed in `unassigned-reserved.md`: `vanr` is not a possible spelling, and the stacked `-r` rejection already has its anchor.

### join-relations.md

#### join-relations.md, *Join-relations*: where the `han` pair sits in the clause (G1 write-up 9)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** the page says "`han` + `/b/` works as one adverb" and "Keep the pair together", and every example has the pair between the subject and the verb. It never says whether that place is required. The parser takes the pair anywhere an adverb goes, and the reader gives one reading for all three places:
- `zazozon han blalazun vowurol.` → `z-Azozon | [h-including | bl-Alazun] | v-walk`
- `zazozon vowurol han blalazun.` → `z-Azozon | v-walk | [h-including | bl-Alazun]`
- `han blalazun zazozon vowurol.` → `[h-including | bl-Alazun] | z-Azozon | v-walk`
- reader, each of the three: `claim verb vowurol | z zazozon (named)` with `detail relation lexReading:joinRelation han of blalazun (named)`

say-people-places.md already shows the pair after the verb (`zazozon vowurol han blalazun.` *Azozon walks with Alazun*). `find-english.mjs` phrase tried: *with Alazun*.

**Settled by owner:** clause.md `#adverbs-h`: an adverb "describes the action whichever word it's next to, so you can put it anywhere in the sentence." clause.md also fixes the inside of the pair: "A `bl-` word needs its host right before it."

**If accepted:** after "Keep the pair together …" add: "The pair goes wherever an adverb goes, with the `bl-` word right after `han`: `zazozon vowurol han blalazun.` says the same as `zazozon han blalazun vowurol.`"

#### join-relations.md `#join-relations`: do `han` and the other nine pairs stand without the `/b/` word too? (FX3 write-up 2)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The examples stay on `gan` and `han`.

- **Found:** After FX3 the page says *After `gan` you can leave the `/b/` word out. The extra thing is then left unstated*, with the example `zugedal gan` → `z-cupcake | g-including`. The lead still says every join-relation is *followed right away by one `/b/` word*, and the page says nothing about the other nineteen words. The parser reads them alone as well: `zazozon han vowurol.` → `z-Azozon | h-including | v-walk`; `zugedal guan.` → `z-cupcake | g-without`. The reader gives the relation with no second party (`detail relation lexReading:joinRelation han`; `pred guan {relation lexReading:joinRelation guan}`). `find-english.mjs` phrases tried: *with something* and *without anything* (they find only `bar` / `ber` and this page's `guan` rows; the page's own `gan blar` *including something* and `guan blal` *excluding nothing* are the nearest forms).
- **Options:**
  - (a) Say it of all twenty words: *After a join-relation you can leave the `/b/` word out, and the extra thing is then left unstated.* The learner reads one rule, with one `g` example and one `h` example.
  - (b) Keep it to `gan` and say the other words need their `/b/` word. The learner reads an exception. The parser accepts the other words alone, so this needs a parser change and rows in unassigned-reserved.md.
  - (c) Leave the page as FX3 wrote it. A learner who reads that `gan` can stand alone will try `han` or `guan` next and finds nothing about them.
- **Recommendation:** (a) (medium). The parser and reader already treat the twenty words alike, and one rule is easier to learn than one word's exception. The English of `guan`, `guen` and `gun` with nothing named (*without something*) reads oddly, so the user may want the examples kept to `gan` and `han`.
- **If accepted:** replace the sentence *After `gan` you can leave the `/b/` word out.* with *After a join-relation you can leave the `/b/` word out.*, keep the `zugedal gan` example, and add `zazozon han vowurol.` (*Azozon walks with someone or something left unstated*). Both forms parse (`z-cupcake | g-including`; `z-Azozon | h-including | v-walk`).

### list-structure.md

#### list-structure.md `#respectively`: `wubam` on both lists at once (FX3 write-up 3)

**Decided 2026-12-02 (user):** (a), not the write-up's (c): the page names the doubled form, so the learner knows it is not an error. Apply its **If accepted:** text.

- **Found:** After FX3 the page says *put `wubam` right before the join word of one of the two lists*, with an example on each list. The parser also reads it on both lists in one clause: `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.` → `[z-Azozon | z-Alazun | w-respectively | z-and] | [d-cat | d-dog | w-respectively | d-and] | v-see`. The reader gives two pairing links, each list paired with the other, so the pairs are the ones a single `wubam` gives. `find-english.mjs` phrase tried: *respectively* (only this section and its practice rows).
- **Options:**
  - (a) Add one sentence: *`wubam` on both lists means the same.* The learner knows a doubled `wubam` is not an error and adds nothing.
  - (b) Say `wubam` goes on one list only. The parser accepts the doubled form, so this needs a parser change and a row in unassigned-reserved.md.
  - (c) Leave the page silent on it.
- **Recommendation:** (c) (low). The page tells the learner where to put the one `wubam` they need; a sentence about a doubled one teaches nothing they would want to say. (a) is harmless if the user prefers every accepted form to be named.
- **If accepted:** under (a), the sentence above after the second example, with the form `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.` (parses, gloss above).

### holder.md

#### holder.md `#what-the-holder-covers`: which word hosts the grounds, and whose they are (G5 write-up 1)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text. The table row, the one-holder paragraph and the holder class in interpreter.md gain the exception.

**Found:** The table row says the grounds after "an inferring or pattern host's `blarl`" are "the holder's grounds; you do not assert them", and the paragraph under it says the same. Neither says whether that host is the seam word or a second channel, and the page has no example. The parser accepts both. Seam word as host: `zalazun vabuvul theyomazozon blarl zahelan vozumul.` → `z-Alazun | v-punch | [th-CLUES-Azozon | bl-that-clause] | z-Ahelan | v-scream`, reader `frame stance overlay:evidential:th "theyomazozon" hosted clause t:0.0/d member channel holderHost`. Second channel as host: `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.` → `z-Alazun | v-punch | th-REPORTED-Azozon | [th-CLUES | bl-that-clause] | z-Ahelan | v-scream`, reader `frame stance overlay:evidential:th "theyom" hosted clause t:0.0/d member channel`. A seam word on another channel takes no grounds: `thebamazozon blarl` gives `ERROR … a hosted stand-in is blarl after a listed hinge, a clues / pattern channel …`. The reader does not show who asserts the grounds clause.

For the second-channel form the page's own rules agree: "Another channel" is "how the holder knows", so its grounds are the holder's. For the seam word they pull two ways. The page says "the seam word is your own claim, wherever it sits", and its `/b/` source is yours (`thebalazozon blagorol`, *going by the official calendar*, is how you know the plan). It also says the holder "covers the clause and any dependent sentence inside it", which makes the grounds sentence the holder's. `find-english.mjs 'thinks, judging by'` finds only the plain examples in evidentiality.md `#evidence-clause`.

**Options:**
- (a) Show the second-channel form as the row's example and say nothing about `blarl` on the seam word. The learner reads one example where the grounds are plainly Azozon's.
- (b) (a), and say that grounds on the seam word are yours: the fact that tells you the holder thinks so, which you assert. The learner then has both: their grounds on a second channel, your grounds on the seam word. The sentence "covers any dependent sentence inside it" gains this one exception.
- (c) (a), and say that grounds on the seam word are the holder's too. The row stays as it reads, and nothing in the sentence can give your own grounds for the report.

**Recommendation:** (b) (medium). It keeps one rule the learner already has, that the seam word and what hangs off it are yours, as its source already is. English *judging by her face, Azozon thinks Alazun left* gives the speaker's grounds, and under (c) Ageben could not say that in one sentence. (a) is correct under either answer and can land before the decision.

**If accepted:** after the paragraph "The last row is about grounds …", add (clean `--at holder#what-the-holder-covers`):

> `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`
>
> z-Alazun | v-punch | th-REPORTED-Azozon | [th-CLUES | bl-that-clause] | z-Ahelan | v-scream
>
> "I hear Azozon thinks Alazun punched, judging by Ahelan's screaming." (the screaming is what Azozon goes by)

For (b), add after it: "Grounds on the seam word itself are yours. In `zalazun vabuvul theyomazozon blarl zahelan vozumul.`, Ahelan's screaming is what tells you that Azozon thinks so, and you assert it." The table row then reads "the grounds after another channel's `blarl`", and the one-holder paragraph and the holder class in docs/meta/interpreter.md gain the exception. For (c), add instead: "Grounds on the seam word are the holder's as well: `zalazun vabuvul theyomazozon blarl zahelan vozumul.`"

#### holder.md `#what-the-holder-covers`: the form for a holder with WANT (G5 write-up 2)

**Decided 2026-12-02 (user):** settled by owner. The *hopes* example on want-and-decide.md goes with FX2 write-up 2's, in AP2.

**Found:** The page says "*Azozon hopes Alazun walks* is the holder with WANT, never with `theguyom`", and gives no form and no link. `find-english.mjs 'wants to'` and `'Azozon hopes'` find want-and-decide.md `#whose-intention`, which has the form: `zazozon thebamazozon thalom vowurol.`, *I hear Azozon wants to walk*. The parser gives `zalazun theyomazozon thalom vowurol.` → `z-Alazun | th-CLUES-Azozon | th-WANT-these-days | v-walk`. With `--at holder#what-the-holder-covers` it adds `learning-order overlay.alom.th → want-and-decide.md#want (taught after holder.md#what-the-holder-covers …)`, so holder.md cannot show the form. The same sentence is clean `--at want-and-decide#whose-intention`.

**Settled by owner:** want-and-decide.md `#whose-intention` ("After a holder, WANT and DECISION are the holder's").

**If accepted:** on holder.md the sentence becomes: "Someone else's hope is their want, so *Azozon hopes Alazun walks* is the holder with WANT (someone else's want (`want-and-decide.md#whose-intention`)), never with `theguyom`." No form goes on holder.md. want-and-decide.md may gain the *hopes* sentence, since its examples all have the holder as the walker: `zalazun theyomazozon thalom vowurol.`, *I gather Azozon hopes Alazun walks.*

#### holder.md `#what-the-holder-covers`: examples for a CAUSE hinge and a prescription under a holder (G5 write-up 3)

**Decided 2026-12-02 (user):** settled by owner. The CAUSE example uses the order that keeps the seam word apart from `thahum` (`zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.`), and the prescription's English leaves its ending out.

**Found:** The table row "MAY, CAUSE hinges, *so that*, PLAN, prescription" says each is "the holder's", and the text adds only "the other words in the second row go to the holder the same way". MAY, PLAN and *so that* have examples, and a CAUSE hinge and a prescription have none. The parser and reader take both. CAUSE: `zahelan vozumul thebamazozon thahum blarl zalazun vabuvul.` → `z-Ahelan | v-scream | th-REPORTED-Azozon | [th-because | bl-that-clause] | z-Alazun | v-punch`, reader `order xFamily:holder > overlay:clause_hinge:th (rule)`. Prescription: `zahelan vozuyel thobathel blwuzor theyomazozon.` → `z-Ahelan | v-sing | [th-physical-ought-invited | bl-←episode-agent.self] | th-CLUES-Azozon`, reader `order xFamily:holder > lexReading:sake (rule)`. `find-english.mjs 'thinks it is because'` and `'thinks Alazun should'` find no holder example.

**Settled by owner:** holder.md `#what-the-holder-covers` itself (the row above, and "Each clause has one holder, which covers the clause and any dependent sentence inside it").

**If accepted:** after "the other words in the second row go to the holder the same way", add both examples (both clean `--at holder#what-the-holder-covers`):

> `zahelan vozumul thebamazozon thahum blarl zalazun vabuvul.`
>
> z-Ahelan | v-scream | th-REPORTED-Azozon | [th-because | bl-that-clause] | z-Alazun | v-punch
>
> "I hear Azozon thinks Ahelan screams because Alazun punched."

> `zahelan vozuyel thobathel blwuzor theyomazozon.`
>
> z-Ahelan | v-sing | [th-physical-ought-invited | bl-←episode-agent.self] | th-CLUES-Azozon
>
> "I gather Azozon thinks Ahelan ought to sing, for Ahelan's own health."

Two points for whoever applies it. The seam word sits right before `thahum` in the first example, and the page's one exception is a holder right before `thezem`; `zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.` (also parses) keeps the two apart. The page says a sake word's ending goes to the holder but does not say so of a prescription's ending (`-l`, advice that was asked for), so the English above leaves it out.

### in-clause-hooks.md

#### in-clause-hooks.md `#hook-w`: a plain-`al` partner for the `wemem al` example (G5 write-up 4)

**Decided 2026-12-02 (user):** settled by owner. discourse-hooks.md's English for the same shape is matched to this one.

**Found:** The page shows `zalazun wemem al zazozon vowurol.`, *Alazun walks, and even Azozon does*, with no plain `al` sentence beside it. Every other `al` example on the page has a group on the left (`zuvayal al zazozon`). Parser: `zalazun al zazozon vowurol.` → `z-Alazun | including | z-Azozon | v-walk`. Reader: `claim verb vowurol | z zalazun (named)` with `detail hook hookJob:clause al of zazozon (named)`; with `wemem` the hook gains `{degree slot:w wemem}` and nothing else changes. One page does translate the shape: discourse-hooks.md `#discourse-placements` gives `yal zazozon al zalazun vowurol` as *Azozon, including Alazun, walks*. `find-english.mjs 'and Azozon too'` finds only the lists (`zazozon zalazun zal vowurol.`), and `'even Azozon'` finds this example and the practice item `zuvayal wemem al zazozon varuyol.`

**Settled by owner:** hooks.md `#including` ("`al`, which adds B in A's role"; "With `al` there's no list: the family is the subject, and Azozon is added in that same role").

**If accepted:** before the `wemem al` example, add the plain sentence, so the pair differs by one word (clean `--at in-clause-hooks#hook-w`):

> `zalazun al zazozon vowurol.`
>
> z-Alazun | including | z-Azozon | v-walk
>
> "Alazun walks, and Azozon does too."

The sentence before it becomes: "Between two people, `al` adds the second one in the first one's role. A surprise word on that hook gives English *even*." The English on discourse-hooks.md (*Azozon, including Alazun, walks*) and the English here should then match; this wording follows the `wemem al` example.

### more-occasions.md

#### more-occasions.md `#more-occasions` and `#ranked-with-listed-occasions`: what open `-m` adds on `haem`, `huem`, `hom`, `haom`, `hoem`, `huom` (G5 write-up 5)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. Every row, `hoem` included.

**Found:** The page says "For `haem` and `huem` it gives no separate English", and of the ranked four only "Each of the four has an open partner in `-m`" and "(closed / open)". The parser marks the ending and nothing more: `zazozon vowurol herulal hanurul haem.` → `… | h-when-any-of.open`, `herulal huem` → `h-anytime-except.open`, `heyaham hanurul hom` → `h-when-ranked.open`, `haom` → `h-when-in-order.open`, `hoem` → `h-equally-when.open`, `herulal huom` → `h-when-last.open`. The reader gives the open and closed words the same frame: `frame occasion lexReading:restrictor "hael" occasions "herulal hanurul"` and the same line with `"haem"`.

Two owners give a rule, and they differ for some rows. restrictors.md `#always-hual` says "`-m` leaves this list open as it does any other", and `#listed-occasions-open` says "Open `-m` leaves room for occasions you didn't list". The page itself says the restrictor vowels are the join vowels, and the join pages give the open words their own senses: `zaem` *at least X*, `zuem` *anything but X (and possibly more)* (set-joins.md), `zom` *mainly X*, `zoem` *about as … as*, `zaom` *maybe start with X*, `zuom` *mainly leave X for last* (rank-joins.md). The page already departs from the first rule once: `hem` "also allows *or never*". `find-english.mjs 'among other occasions'` finds only `ham`, and `'as a last resort'` finds the `huol` / `huom` row with "(closed / open)".

**Options:**
- (a) One rule for all six, the one from restrictors.md: `-m` says your list may not be complete. The learner reads `haem` as *when A and/or when B, and maybe at other times*, `huem` as *anytime except when A, for one*, and `hom`, `haom`, `hoem`, `huom` as the closed word plus *and maybe other occasions I haven't ranked*.
- (b) Each open word follows the join with the same vowels. The learner reads `haem` *at least when A*, `huem` as in (a), `hom` *mainly when A*, `haom` *maybe first when A*, `hoem` *about as often when A as when B*, `huom` *mainly as a last resort when A*.
- (c) Leave "no separate English" and "(closed / open)". The learner can spell the six words and cannot say what they add.

**Recommendation:** (a) (medium). It is the rule the page already gives for `ham` and `huam` ("use `-m` when you aren't sure your list is complete"), so the learner keeps one question for every restrictor. The row where the two rules differ most is `hoem`: under (a) the list is open, under (b) the tie is rough. If the user wants *about as often*, that row can follow rank-joins.md and the rest stay on (a).

**If accepted:** for (a), "For `haem` and `huem` it gives no separate English" becomes: "On `haem` and `huem` the `-m` leaves the list open in the same way: `haem` is *when A and/or when B, and maybe at other times*, and `huem` is *anytime except when A, for one*." The last paragraph of the ranked section becomes: "Each of the four has an open partner in `-m` (`hom`, `haom`, `hoem`, `huom`), which says there may be occasions you haven't ranked: `zazozon vowurol heyaham hanurul hom.` is *Azozon walks preferably on weekends, or else at night, and maybe at other times after those*." The `hom` sentence parses clean `--at more-occasions#ranked-with-listed-occasions`.

#### more-occasions.md `#occasions-vs-a-dependent-when`: which `/h/` hinge is English *when* (G5 write-up 6)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text.

**Found:** The heading is "A whole sentence as the occasion (*when*, *if*)". The text gives `thohem` for *if* and says the hinge is "on `/h/` for a link in time, such as *while* or *until*", and its only `/h/` example is `herom` *while*. No sentence says which hinge *when* is. The hinge table in dependents.md `#hinges` has `herom blarl` *while* (at the same time), `halam blarl` *after*, `habam`, `harum` and `huvahum`, and no *when* row. The cue pages give two partial answers: say-tense.md has *whenever* as `herom blual` plus the occasion as a quality (`herom blual gerulal`), and say-reasons.md has "`thagom` + `thohem`: *I plan to X when Y* (a chosen if-then)". Parser: `zahelan vozuyel herom blarl zazozon vowurol.` → `z-Ahelan | v-sing | [h-while | bl-that-clause] | z-Azozon | v-walk`, and `halam blarl` in the same place → `[h-after | bl-that-clause]`; the reader gives each as a hinge frame with the hosted clause. `find-english.mjs 'when Azozon walks'` finds *the day when* (`hazuror`), the question `har`, and the restrictors; `find-english.mjs 'when' --kind table` finds no hinge row.

**Options:**
- (a) One answer: *when* with a sentence is `herom blarl`, the same-time hinge. The learner has one word to reach for, and *when Azozon arrives, Ahelan sings* (one event after the other) comes out as *while*.
- (b) Split *when* by what it means: at the same time is `herom blarl`, once the other event is over is `halam blarl`, and *whenever* or *in the case that* is `thohem blarl`. The learner picks by meaning, as the page already asks for *if*.
- (c) Take *when* out of the heading and first paragraph and leave the hinge table as the only guide.

**Recommendation:** (b) (medium). English *when* covers all three, and a learner who maps it to one hinge says the wrong thing in the other two cases. Each mapping uses a hinge whose own English an owning page already states; only the tie to the word *when* is new.

**If accepted:** after "… such as *while* or *until*.", add: "English *when* with a sentence is one of three. At the same time is `herom blarl`, once the other event is over is `halam blarl`, and *whenever* or *in the case that* is `thohem blarl`." `zahelan vozuyel halam blarl zazozon vowurol.` parses clean `--at more-occasions#occasions-vs-a-dependent-when`; the other two are the page's own examples.

### special-values.md

#### special-values.md: what `xral` and `xrul` mean (G5 write-up 9)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page says "Corroborating is `xral`, and independent is `xrul`", with no other word about them. Parser: `xral zazozon veruvol.` → `x-more-than-one | z-Azozon | v-run`, and `xrul zazozon veruvol.` → `x-negative-unspecified | z-Azozon | v-run`. Reader: `link linker unit:linker "xral"` (and `"xrul"`), the same link `xradol` gets. `find-english.mjs 'corroborating'` and `'independent'` find number-roles.md `#number-as-discourse-marker-by-marker`, which defines both markers on `/x/`: `ra` is a "Corroborating item N: backs, restates, or same-directions an earlier item … not a new line of support", and `ru` is an "Independent item N: a new line of support or consideration … Would still matter if other listed items were gone". digitless-exponents.md `#digitless` says a marker with no digits "still says what kind of number it is, but gives no value". So `xral` opens a corroborating point with no number, and `xrul` an independent point with no number.

**Settled by owner:** number-roles.md `#number-as-discourse-marker-by-marker`, with digitless-exponents.md `#digitless`.

**If accepted:** the sentence becomes: "A point can also carry its marker with no number. `xral` opens a point that backs up an earlier one, and `xrul` opens a point that is a new line of support, one that would still matter without the others (a number as a list label (`/number-roles#number-as-discourse-marker-by-marker`)). So `xral zazozon veruvol.` is *Corroborating: Azozon runs.*" Both sentences parse clean `--at special-values`.

One point the owners leave open: the gloss of `xral` is `x-more-than-one`, the sense digitless `ra` has as a count (`gral`). No page says whether `xral` claims more than one corroborating point. The sentence above claims nothing about it, and an example block would show that gloss.

### of-relations.md

#### of-relations.md `#of-relations`: the row `hozowum` (G5 write-up 10)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says "The same six roots also work on an event" and gives six event examples, then says "The table lists all seven roots, each with its `/h/` form first" and has the row "`hozowum` / `gozowum`: portion cut from a whole". No sentence or example gives `hozowum` a reading. The parser and reader treat the root as an ordinary word, not as one of the ties. `zazozon vagowul hozowum blobodel.` → `z-Azozon | v-axe | [h-division | bl-bread]`, reader `detail adverb unit:h hozowum of blobodel`, where a tie reads `zazozon vudurol hobom bleguval.` → `[h-part-of | bl-game]`, `detail relation overlay:of_relation:h hobom of bleguval`. The `/ɡ/` form is the same: `zazozon dobodel gozowum vayebel.` → `[d-bread | g-division]`, reader `{adjective slot:adj gozowum}`, where `gobom` gives `{relation overlay:of_relation:g gobom of …}`. docs/meta/interpreter.md lists six roots under `overlay:of_relation:h` and `:g`, without `ozowum`. The lexicon has the root as *saw*, abstract sense *division*. `find-english.mjs 'cuts a piece'` finds only this row and the `gozowum` examples, and `'takes a piece off'` finds nothing on an event.

**Options:**
- (a) Take `hozowum` out of the row, so it reads `gozowum` alone, and say "the six with an `/h/` form list it first". The learner reads no event form for *a piece of*, which matches the page's own "six roots".
- (b) Give `hozowum` a reading and an example, for instance that the act takes a piece off the `bl-` whole. No owning page states one, so the user would supply it, and the parser would need the root added to the of-relation set for both letters.
- (c) Leave the row. The learner meets a form with no meaning.

**Recommendation:** (a) (medium). The page then lists only forms it gives a reading for, and its two counts agree. An act that cuts a piece off already has its verb and object (`zazozon dobodel gozowum vagowul.` → `z-Azozon | [d-bread | g-division] | v-axe`, with the piece as the object), so the learner loses nothing they could say.

**If accepted:** the row's first cell becomes **`gozowum`**, and the sentence above the table becomes: "The table lists all seven roots; the six that also work on an event show their `/h/` form first." The matching row in cheat-sheets/linking-clauses.md changes with it. Apart from the row, the page's `gozowum` is a plain adjective to the reader and not a tie, which matters only if a later unit wants *a piece of X* with the whole in a `bl-` word: `zazozon dobodel gozowum blanal vayebel.` parses as `[d-bread | [g-division | bl-book]]`.

### plurality.md

#### plurality.md `#associative`: the `-lnx` row teaches an ending no earlier page teaches (FX1 write-up 1)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The table that closes the section has the row `-lnx`, *indefinite group of things a name applies to*, *some Azozons* (beds of that brand), and the Agent summary repeats it. No example and no prose sentence uses the row. `-ln` is taught on proper-names.md `#name-instance--ln` (Intermediate), which already carries the row `dazozolnx` *some Azozons* with a link back to Plurality, but no example sentence for it. Probe: `node scripts/parse.mjs --check-lexicon --at plurality.md#associative 'zalazun dazozolnx vayebel.'` gives `z-Alazun | d-Azozon.instance-x | v-see`, then `learning-order word.ending.ln → proper-names.md#name-instance--ln (taught after plurality.md#associative)`, so a block example on plurality.md fails the learning-order check. Whether an inline form in prose passes it is untested. Two meta rules pull apart here: *use every form* (grammar-docs.md `#newcomer`) wants a sentence for the row, and *teach now; don't preview later* (grammar-docs.md `#teach-now-dont-preview-later`) says a Beginner page does not name a later form. `find-english.mjs` phrases tried: `some Azozons` (8 hits, all on these two pages and their sheets), `brand`.

**Options:**

- (a) Remove the `-lnx` row and its summary clause from plurality.md, and give proper-names.md `#name-instance--ln` the example sentence. The Beginner learner reads four rows, each with an example above it. The Intermediate learner meets `-lnx` right after `-ln`, with a sentence.
- (b) Keep the row and add one prose sentence under the table that says what `-ln` is in a clause and links the owner, with the form inline. The Beginner learner reads about a name ending they will not meet for many sittings, and gets no block example.
- (c) Keep the row as it is. The learner skips it.

**Recommendation:** (a) (medium). The row costs the Beginner learner a new idea (*one thing a name applies to*) that the page cannot show, and the owner page is where the learner can use it.

**If accepted:** plurality.md loses the `-lnx` table row and the summary clause "`-lnx` = a set of things one name applies to". proper-names.md `#name-instance--ln` gains, after its forms table: "Add `-x` after `-ln` for a set of them, as plurality (`/plurality#associative`) does after `-l`:" with the example `zalazun dazozolnx vayebel.` / `z-Alazun | d-Azozon.instance-x | v-see` / "Alazun sees some Azozons." (checked: parses, and `--at proper-names.md#name-instance--ln` reports nothing).

### predication.md

#### predication.md `#existence`: the count distinction has no example pair, and counts are taught later (FX1 write-up 2)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. Its English line for `zogozelx gragel.` is taken as written.

**Found:** The section ends: "A count on the subject works like any `/ɡ/` word: it says how many the set holds. So when the English is about how many there are, keep `vuzuvem`." It shows neither sentence. Counts are taught on numbers.md `#counts`, later in the Beginner reading order, whose teaching example is `zogozelx gragel vuzuvem.` *There are three cats.* No page shows the other side of the pair: the `find-english.mjs` searches below find no example with a bare count as the predicate. Probes: `zogozelx gragel.` parses as `z-cat-x | g-three`, and the reader gives `claim verb - | z zogozelx | pred gragel`; `zogozelx gragel vuzuvem.` parses as `[z-cat-x | g-three] | v-exist`, and the reader gives `claim verb vuzuvem | z zogozelx {adjective gragel}`. With `--at predication.md#existence` both report `learning-order number.marker.scalarPos → numbers.md#counts (taught after predication.md#existence)`, so the pair cannot be a block example on predication.md. `find-english.mjs` phrases tried: `there are three`, `how many`, `the cats are three`.

**Options:**

- (a) Move the two sentences to numbers.md `#counts` and show the pair there. The Predication learner no longer reads a distinction about a word class they have not met. The Numbers learner sees `zogozelx gragel vuzuvem.` next to `zogozelx gragel.` and reads which one English *there are three cats* is.
- (b) Keep the sentences on predication.md and add the pair inline in the prose, with a link forward to Counts. The learner reads two forms built from an untaught word, and the build may refuse them.
- (c) Leave the page as it is. The distinction stays stated and not shown.

**Recommendation:** (a) (medium). The pair needs a count word, so it can only be shown where counts are taught. The English line for `zogozelx gragel.` is not stated on any page (predication.md says only that the count *says how many the set holds*), so the user settles it with this write-up.

**If accepted:** predication.md `#existence` loses its last paragraph before **Compare with:** and the summary clause "A count on the subject is a `/ɡ/` word (how many the set holds); English about how many there are → keep `vuzuvem`." numbers.md `#counts` gains, after its first example: "Keep `vuzuvem` when the English is about how many there are. Without it, the count is what the sentence says about the set, as any `/ɡ/` word after a noun is:" with `zogozelx gragel.` / `z-cat-x | g-three` and an English line the user picks (for example "The cats number three."). Both forms checked: they parse, and `--at numbers.md#counts` reports nothing.

### relations.md

#### relations.md `#likeness`: when to pick `wewem` with a `/b/` word, and when the equative (FX2 write-up 1)

**Decided 2026-12-02 (user):** (c) as recommended; apply its **If accepted:** text. Decided with it (user, 2026-12-02): after `wewem` or `wewel` the adjective names the scale and claims only the match, as a tie does; it does not say the thing has the quality (exactly-like.md's *a dog about as big as a duck* already reads so). relations.md `#likeness` and very-and-slightly.md `#grading-a-quality` each gain that sentence. KR applies both, with the option (c) text, after pinning the reading in the tools (the solver already answers *unknown* to whether the thing has the quality).

- **Found:** the section ends *Use the equative for that, and use `wewem` with a `/b/` word to grade one adjective against a model*, which names each form's shape and no situation. Its two examples differ in shape only: `zodozel wewem bohahal gelazem vowurol.` (*a dog about as big as a house walks*) and `zodozel zohahal zoem gelazem.` (*a dog is about as big as a house*). The owner of the equative, comparatives.md `#equatives`, never names `wewem`; exactly-like.md repeats the shape and gives no choice. The parser takes both forms in both places, and the reader keeps them apart:
  - `zodozel wewem bohahal gelazem.` → `claim verb - | z zodozel | pred gelazem {… {likeness slot:likeness wewem of bohahal}}` (the dog is the subject; the house is a detail of *big*)
  - `zodozel zohahal zoem gelazem.` → `claim verb - | z list zoem(zodozel, zohahal) shared equative adjective slot:adj gelazem`
  - `zodozel wewem bohahal gelazem vowurol.` → `claim verb vowurol | z zodozel {adjective … {likeness … wewem of bohahal}}` (the dog walks)
  - `zodozel zohahal zoem gelazem vowurol.` → `claim verb vowurol | z list zoem(zodozel, zohahal) shared equative …` (the dog and the house both walk)

  So with no verb the two say nearly the same thing, and before a verb they differ in who does the act. No page states a default between them, and no page says whether `wewem … gelazem` claims that the dog is big (comparatives.md says a tie claims only the match). `find-english.mjs` phrases tried: *as big as*, *about as*, *as … as* (8 sections each: equative examples on comparatives.md, rank-joins.md, comparative-arity.md and list-structure.md, and the `wewem` examples on relations.md and exactly-like.md). Only relations.md and exactly-like.md name `wewem` at all, so no page other than this one puts the two forms side by side.
- **Options:**
  - (a) State the when by who the sentence is about. The learner reads: use the equative when the match is the whole claim, or when both things do what the verb says; use `wewem` with a `/b/` word when the sentence is about one thing and the other is only what you measure it against. The page gains the contrast pair before a verb.
  - (b) As (a), and also say the two are interchangeable when there is no verb, with no default.
  - (c) As (a), and name the equative as the default when there is no verb (the form Beginner already taught for *as … as*).
  - (d) Leave the page as it is.
- **Recommendation:** (c) (medium). The pair before a verb is the one place the choice changes the meaning, so the learner needs it shown; a default for the verbless case saves a guess, and the page already says *you already have one form for it*. Whether `wewem … gelazem` claims the quality is a separate question the user may want to settle in the same sitting; the sentence below does not depend on it.
- **If accepted:** replace the sentence *Use the equative for that, and use `wewem` with a `/b/` word to grade one adjective against a model.* with: *Use the equative when the match is all the sentence says, as in the example below. Use `wewem` with a `/b/` word when the sentence is about one thing and the other is only what you measure it against. The difference shows before a verb: in `zodozel wewem bohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk.* Update the Agent summary and the *as sleepy as* row of **Compare with** to match. Forms checked with `parse.mjs --check-lexicon`: `zodozel wewem bohahal gelazem.`, `zodozel zohahal zoem gelazem.`, `zodozel wewem bohahal gelazem vowurol.`, `zodozel zohahal zoem gelazem vowurol.` (all parse, no unknown word).

### collectives.md

#### collectives.md `#adjectives-g`: may a comparative's adjective take `-x`? (FX3 write-up 1)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

- **Found:** The section ends with **Compare with:** *a scale in comparatives is one line, so that adjective is singular*, and its Agent summary ends *A scale in a comparative is one line → singular adjective*. comparatives.md (the owner) says nothing about `-x` on the shared adjective, and nothing about a scale being *one line*. The parser reads the form: `zavonalx zuwalx zol garolemx.` → `[z-file-box-x | z-tool-x | z-rank/more | g-heavy-x]`. The reader gives the same claim with and without the `-x` (`z list zol(zavonalx, zuwalx) shared scale adjective slot:adj garolemx`, link `shared:scale "zol"`), so it records no collective reading there. `find-english.mjs` phrases tried: *heavier as a group* (only the group-noun rows of say-amounts.md and say-people-places.md). FX3 left the line as it is, because removing it stops forbidding a form, and that form is not on the Design authority list.
- **Options:**
  - (a) Delete the line and the summary sentence. The learner reads nothing about `-x` on a comparative's adjective on either page; the parser goes on reading it.
  - (b) Keep the rule and state it on comparatives.md as well: *the adjective after `zol` takes no `-x`*. The learner reads one rule on both pages. The parser accepts the form today, so this needs a parser change and a row in unassigned-reserved.md.
  - (c) Allow the form and teach a reading (the groups compared as wholes: *the boxes together are heavier than the tools together*). The learner gains a way to compare piles. The reading is the user's to give, and the reader would have to carry it.
- **Recommendation:** (a) (medium). The sentence gives a reason no owning page states, for a ban the parser does not apply. A learner at this point loses nothing by not reading it.
- **If accepted:** delete the paragraph `**Compare with:** a scale in comparatives (`/comparatives`) is one line, so that adjective is singular.` and the last sentence of the section's Agent summary. No form is added.

### quote-contents.md

#### quote-contents.md `#topic-quotes`: whose topic is `zalen` inside a cite that has no `/x/` word of its own (FX5 write-up 2)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. KR makes the reader change (the quote parse reads a cite with an unresolved topic) and applies the page text, with the matching exception on topic.md `#topic-pronoun`.

- **Found:** the page says "a topic never carries into it or out of it", "The inside of a cite starts with no topic", and "quoted words that have a topic need their `/x/` word inside the brackets". Its Fix-it 1 marks `xadal zahelan d[zalazun dalen vohel] vezuyol.` as `<!-- lint: error -->` with the answer "A topic never carries into a cite". The owners state a cost: topic.md `#topic-pronoun` says "A topic pronoun with no topic set is not a sentence", and D-20 in design-decisions.md says "a quote keeps its own topic and tags", for the reason "every tool computes the same topic at every point, from the words alone". The probes:
  - Parser: `xodozel zalazun d[zalen gamezem] vezuyol.` → `x-dog | z-Alazun | d-CITE[z-TOPIC | g-small] | v-tell`. `zalazun d[zalen gamezem] vezuyol.` parses the same way with no topic anywhere. The gloss `z-TOPIC` does not say whose topic it is.
  - Reader, for both: `unread word.family.writingSpan … "d[zalen gamezem]" (quoteParse)`. The reader parses the cite's content as its own talk, and that fails as `zalen gamezem.` does alone: `ERROR zalen: the topic pronoun needs a topic set by an /x/ word in the current talk`.
  - With the cite's own topic word the reader resolves it: `zalazun d[xodozel zalen gamezem] vezuyol.` → `z pronoun zalen -> xodozel`.

  So the parser's check and the reader disagree, and the plan's gloss settles neither reading. `find-english.mjs` phrases tried: *said it is small*, *it is small*, *topic in a quote*. They find the page's one example, a cite with its own `/x/` word, and no cite with a bare `zalen`.
- **Options:**
  - (a) Allow it as the quoted speaker's own topic. A cite may start partway through someone's talk, and a `zalen` in it with no `/x/` word inside the brackets is that speaker's topic, set before the quoted words and not shown. Nothing carries in, so D-20 holds: the tools compute that the cite's topic is unknown. The learner reads that sentence and one example. The reader needs a code unit to read the span with an unresolved topic, and Fix-it 1 needs new wording, because its wrong sentence would then be a sentence with a different meaning.
  - (b) Allow it as your topic carried in: `xodozel zalazun d[zalen gamezem] vezuyol.` is *About the dog: Alazun said, "It is small."* The learner reads that your topic reaches into a cite that sets none. This reverses the page's rule and D-20, needs a reader change, and removes Fix-it 1.
  - (c) Keep the ban, and make the parser's check reject the form with the reader's message. The learner reads the page as it is.
- **Recommendation:** (a) (medium). Quoting a few words from the middle of someone's talk is common, and the quoted words are theirs, so a learner would expect the pronoun to keep the meaning it had when they said it. (b) lets the surrounding sentence change what quoted words mean. (c) forbids quoting any sentence that has a topic pronoun without adding words the speaker did not say.
- **If accepted:** for (a), after the cite example the page gains: "A cite can also start partway through someone's talk. A `zalen` in it, with no `/x/` word inside the brackets, is then that speaker's topic, which the cite doesn't show. It is never your topic:" with the example `zalazun d[zalen gamezem] vezuyol.` / `z-Alazun | d-CITE[z-TOPIC | g-small] | v-tell` / "Alazun said, “It is small.”" (whatever Alazun's topic was). The table's Cite row, column *Topic at the start*, becomes "none of yours; the quoted speaker's own, if the cite has a topic pronoun and no `/x/` word". The Agent summary gains "a `zalen` in a cite with no `/x/` word = the quoted speaker's unshown topic". Fix-it 1 keeps its sentence, and its answer line becomes "Your `xadal` sets your topic, not the quoted one, so `dalen` inside the cite is whatever Ahelan's topic was. For *about the jar* inside the quote, the `/x/` word goes inside the brackets." Checked with `parse.mjs --check-lexicon`: `zalazun d[zalen gamezem] vezuyol.` parses; topic.md `#topic-pronoun` would need the matching exception, and that page is on no FX5 list.

## Logged later

- P4, waiting on the open decision on word-reach.md `#past-the-period` (D1 stopped on it in P5; no unit holds it): the generated table in `docs/grammar/cheat-sheets/word-reach.md` has no row for *you* past a period. The table is built from `DISCOURSE_SLOTS` in `src/parse/discourse-slots.ts`. A row needs a new `SlotId` (and its entry in `SLOT_NAMES`, `scripts/cheat-sheet-blocks.ts`), a goodbye cell the open decision settles, an aside cell no page states (`AsideCell` has no `unstated` variant), and a reader link the reader does not record yet (`yalazun. zawan vowurol.` reads `z listener zawan`); three tests in `discourse-slots.test.ts` assume every row ends at a goodbye and that no cell is unstated. So it is a code unit with the reader link, after the user settles the goodbye and aside cells.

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
