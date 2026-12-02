# Newcomer rewrite leftovers

**Status:** IN PROGRESS, 2026-12-02. P1 to P3 done 2026-12-02: 72 write-ups, and the fixes that needed no decision (the git log has them; the gaps they found are in `TODO.md`). The sitting done 2026-12-02: the user settled all 72 write-ups and the two questions they raised. Each decision is the **Decided** line of its write-up under [Settled in the sitting](#settled-in-the-sitting), and every form or reading it changes is on the **Design authority** line. Consolidated after the sitting, 2026-12-02: the plan is now P4 to P6, with one code unit per phase (KA, KB, KR) that lands each parser or reader change with its grammar edit before the AP unit that holds the rest of that page. K1's items are in KA, and AP7 is placed in P6. The two reader gaps the sitting left as gaps (G2 write-up 5, G4 write-up 14) were already in `TODO.md` from P1. Next: P4. NL1's `<rev>` (the commit before this plan's first): `6aab6909`. Planned from the idea of the same name, which took over the items that phases P2 to P21 (with H1 to H5) of `grammar-newcomer-rewrite.md` left for the user. Decided 2026-12-02 (user): the teaching-order, heading and wording items (the idea's types 5 to 7) are folded into that rewrite as its units LO1 to LO4, so they are no longer here. Decided 2026-12-02 (user): where the parser accepts what a page forbids, the page loosens and allows the form, unless the page states a cost (AGENTS.md: *ban an intuitive form only for a stated cost*). Decided 2026-12-02 (user): a write-up of the two autonomous kinds in [decision classes](../../meta/procedures/proposals.md#decision-classes) (stated by an owner; pages and tools in line) is settled by the orchestrator; any other write-up, including one logged later, goes to the user. The reproductions in KA, KB and KR were probed on 2026-12-02.

**Related:** the stage pages each unit names under [`docs/grammar/`](../../grammar/); [grammar-docs.md](../../meta/grammar-docs.md#newcomer), [doc-style.md](../../meta/doc-style.md), [design-decisions.md](../../meta/design-decisions.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md#classification-table), [claritish-editor-data.md](../../meta/claritish-editor-data.md); [`data/claritish-triggers.csv`](../../../data/claritish-triggers.csv), [`data/claritish-flows.json`](../../../data/claritish-flows.json), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv); [`src/parse/constructions.ts`](../../../src/parse/constructions.ts), [`src/interpret/`](../../../src/interpret/), [`TODO.md`](../../../TODO.md).

**Depends on:** none.

**Order:** a phase of this plan never runs beside a phase of `grammar-newcomer-rewrite.md`, because both edit stage pages; run them in turn. Pages that rewrite has not reached yet are not edited here: their items went to its units X9, X12, E2 and E8 as notes. `reading-realizer.md` owns the realizer; this plan edits nothing under `src/realize/`.

**Design authority:** under the Status line's decision that a page loosens where the parser accepts what it forbids, these forms that a page now forbids become allowed, each with the reading the parser already gives it, and with no parser change: `gan` without its `/b/` word (join-relations.md); a second discourse hook in a sentence opening (discourse-hooks.md); the topic pronoun inside a cite (quote-contents.md); `th` on a gravity word (viewpoint.md); `wubam` on either list (list-structure.md); a mid-word `x` compound where a dictionary word exists (compounds.md, which keeps the dictionary word as the preferred style). The units allowed four of these on their pages (P2 and P3). The second discourse hook and the topic pronoun in a cite were written up instead (FX5 write-ups 1 and 2), because the parser or reader does not carry the stated reading; the sitting kept both, with a code unit first. The `bl-` word on an amount came off this line in the sitting (FX4 write-up 1): measures-and-percent.md keeps its ban.

The sitting (2026-12-02) also settled these forms and readings, each on the page its write-up names: a list verb has no `-r` resume; a `/w/` degree word right before a `/th/` feeling word; the binder first or second in a `/b/` island; `thul` says outright that you give no stance; `thal` and `thel` after stance words, and `thael` as *and/or*; every hook after an earlier list item rejected (D-84 widened); the other nine join-relation pairs without their `/b/` word; `wubam` on both lists; a say word never states the act; grounds on the holder's seam word are the speaker's; pair reach `e` alone leaves the party unstated; a hook right after a written turn marker is the discourse hook; a second opening hook, the first covering the rest; `zalen` in a cite with no `/x/` word is the quoted speaker's own topic; `yu` on the noun for a change gives its size in points; a digit group with no exponent before the last counts in thousands, and a run of such groups takes three digits after the first; an adjective after `wewem` / `wewel` claims only the match; and the defaults, rows and examples in the other **Decided** lines.

## Implementation plan

At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

The run uses subagents: the decisions sit on about 50 pages in clusters that share little.

**Phases.** Three left, each one wave of units in worktrees. P1 to P3 and [the sitting](#the-sitting) are done.

| Phase | Wave | Cut after it because |
|-------|------|----------------------|
| P4 | KA, AP2, AP3, AP6 | AP4 needs KA's parser and value changes |
| P5 | KB, AP4, D1 | AP1 and AP5 need KB's parser changes |
| P6 | KR, AP1, AP5, AP7 | the plan ends |

**Why a wave's units share nothing.** Each phase has one code unit, the only unit in its wave that edits `src/`. A code unit makes the grammar edit for its own items, since a parser change ships with its grammar edit, and an AP unit in a later phase applies that page's other decisions. Pages on two units' lists sit in different phases: digitless-exponents.md and measures-and-percent.md (KA in P4, AP4 in P5), list-structure.md and more-occasions.md (KB in P5, AP1 and AP5 in P6), of-relations.md (AP3 in P4, AP5 in P6), proper-names.md (AP6 in P4, AP7 in P6), try.md (AP2 in P4, D1 in P5). `docs/meta/interpreter.md` is the code unit's in each wave; AP5 reports its holder-class line as exact text, and the orchestrator applies it with the registry edits. No unit needs another's output inside its wave: AP4 follows KA, and AP1 and AP5 follow KB.

<a id="the-sitting"></a>
**The sitting.** Done 2026-12-02. Every brief copies, for each of its items, the write-up's **Decided** line and its **If accepted:** text for the option chosen, from [Settled in the sitting](#settled-in-the-sitting). A **Settled by owner:** write-up is applied as its **If accepted:** text says.

**A write-up**, for an item logged later, has this shape: a heading (the page and section, and the question in a few words); **Found:** (what the page says, the probe line from the parser and reader, the `find-english.mjs` phrases tried); **Options:** (a), (b), … each with what the learner would then read; **Recommendation:** with its confidence, weighed by its effect on the learner; **If accepted:** the sentence or example the page gains, each form checked by `parse.mjs`. When an owning page already states the answer, it says **Settled by owner:** with the anchor and the sentence to add, in place of options. The orchestrator settles the [autonomous kinds](../../meta/procedures/proposals.md#decision-classes) itself; any other waits for the user.

**Items logged later.** P22 and later phases of the rewrite add their items of these kinds under [Logged later](#logged-later). At each consolidation the orchestrator gives each new item to a unit that has not been briefed yet and holds its page, or else to the unit of that kind with the fewest pages.

### Units

**AP1 to AP7 Apply.**
`proposal-worker`, `model: fable`, `effort: high`. AP2, AP3 and AP6 run in P4, AP4 in P5, and AP1, AP5 and AP7 in P6. AP*n* (*n* up to 6) takes the write-ups of G*n*, less those a code unit holds, and the FX write-ups listed with it; AP7 takes FX write-ups only. For each, the unit puts the settled reading on its grammar page with one example, updates the section's agent summary in the same edit, and adds a [design-decisions.md](../../meta/design-decisions.md) entry as reported text when a form is rejected for a reason. It changes no parser or reader behavior; where a form behaves otherwise than its **Decided** line says, it stops and reports.

**May edit** (under `docs/grammar/`, path from `find docs/grammar -name`):

- AP1 (P6): rank-joins.md, set-joins.md, verb-and-stance-joins.md, list-verbs.md, join-relations.md (with FX3 write-up 2), list-structure.md `#respectively` (FX3 write-up 3). Not G1 write-up 11, which KB holds.
- AP2 (P4): cause.md, feelings.md, permission-consent.md, try.md, fill-ask-jobs.md; because-and-iff.md `#choosing-a-hinge` (G2 write-up 3) and its open `baem` example (G1 write-up 2's **Decided** line); evidentiality.md `#forecast` (G2 write-up 4); want-and-decide.md `#whose-intention` (FX2 write-up 2, and G5 write-up 2's *hopes* example); stand-in-vowels.md `#stand-in` (G2 write-up 9).
- AP3 (P4): more-turn-words.md, spans.md, word-reach.md (G3 write-up 1's row), and of-relations.md `#of-relations` and english.md `#of` (G3 write-up 5's two stragglers). G3 write-up 1 adds nothing on sentence-linkers.md, and G3 write-up 5 nothing on social-ties.md or sakes.md. english.md puts P4 under the recall gate ([gates](#gates)).
- AP4 (P5): spans-as-words.md, scope-islands.md, number-markers.md, number-roles.md, digitless-exponents.md `#digitless` (G4 write-up 10), measures-and-percent.md `#percent-and-percentage-points` and the `gozerom g+2` row (G4 write-ups 13 and 14). Not G4 write-ups 11 and 12, which KA holds; FX4 write-up 1 changes no page.
- AP5 (P6): holder.md, in-clause-hooks.md, more-occasions.md `#more-occasions`, `#ranked-with-listed-occasions` and `#occasions-vs-a-dependent-when` (G5 write-ups 5 and 6, and G1 write-up 2's open `haem` list), special-values.md, of-relations.md (G5 write-up 10). G5 write-up 1's exception for the holder class in interpreter.md is reported as exact text. Not G5 write-ups 7 and 8, which KB holds; G5 write-up 2's example goes to AP2.
- AP6 (P4): abstract-landmarks.md, locative-relations.md, viewpoint.md, role-parts.md, compound-families.md, proper-names.md (G6 write-up 10's handle statement). For G6 write-up 5, it checks that a noun phrase for *Alazun's teacher* is on a page the learner has by role-parts.md, and reports it if none is.
- AP7 (P6): plurality.md `#associative` and proper-names.md (FX1 write-up 1), predication.md `#existence` and numbers.md `#counts` (FX1 write-up 2), collectives.md `#adjectives-g` (FX3 write-up 1), and compounds.md's Practice, whose Fix it item 1 still marks `zohexeboral` as an error now that the page allows it: rewrite it as a preferred-style item or replace it.

`design-decisions.md` and `unassigned-reserved.md` are the orchestrator's: every unit reports each entry as exact text.

**Notes for the AP briefs:**

- Block examples: G2 write-ups 4 and 5 (AP2), and G6 write-ups 1, 3, 4 and 5 (AP6). These units run `npm run round-trip -- --check`. So does AP4, for G4 write-up 8's forward link to `comparative-arity.md#factor`, which it drops (keeping the prose) if `lint forward links` fails.
- holder.md cannot show `thalom` (taught later on want-and-decide.md; `learning-order` refuses it), so G5 write-up 2 gets a link only.
- `zuoxuvuvul` fails learning-order at compound-families.md `#families-by-shape` (G6 write-up 8).

<a id="ka-parser-and-lint"></a>
**KA Parser, lint and digit groups** (P4).
`proposal-worker`, `model: opus`, `effort: medium`.

- The parser's rejection for `-x` after a universal join says *ua / uo*, but it covers only `zual` / `zuam` / `zuan` (`zuol` and `zul` accept `-x`, per universals-domains.md). `grep -n pluralKindAfterUniversal src/parse/constructions.ts` → `summary: "the kind word after ua / uo takes no -x"`. Correct the summary and any message built from it. (P14)
- `g+25%` trips the learning-order lint on digitless-exponents.md, though `node scripts/parse.mjs --at intermediate/digitless-exponents.md 'g+25%'` is quiet (`g-25yo`). So the `yo` / `yu` percent rows there are in words only. Reproduce by adding the form to the page in a code span and running `npm run verify -- --changed`. Make the lint agree with `--at`, then put the form in its rows. (P18)
- Digit groups (G4 write-up 11, its **Decided** line and its lead). `node scripts/parse.mjs --check-lexicon 'zogozelx g+5,860 vuzuvem.' 'zogozelx g+1,5 vuzuvem.'` → both parse (`[z-cat-x | g-5,860]`, `[z-cat-x | g-1,5]`), and `numberValue` in `src/interpret/value.ts` adds the groups, a group with no exponent counting as ones, so `g+5,860` is 865. Make a group with no exponent that is not the last count in thousands (times 1000 for each group after it), so `g+5,860` is 5860; leave a group with an exponent as it is (`g+5e3,860` is still 5860). Reject a run of such groups in which a group after the first has other than three digits (`g+1,5`), with a message that points to `g+1.5` for a decimal; report its `unassigned-reserved.md` row. On digitless-exponents.md `#group-separator`, apply G4 write-up 11's lead and add the rule with `g+5,860` as its example. `src/realize/` is not edited: if `npm run round-trip -- --check` shows a risen key, report it.
- The price example (G4 write-up 12). `node scripts/parse.mjs --at measures-and-percent#measure-phrases 'zazozon danal heham bluberem grazal veham.'` → `learning-order sentence.hUnitRule.G → dated-channel.md#counting-from-now`. Move the anchor of `hUnitRule.G` in `src/parse/constructions.ts` to `measures-and-percent.md#measure-phrases`, then add the write-up's example there.

**May edit:** `src/parse/` and its tests, `src/lint/` and its tests, `src/interpret/value.ts` and its tests, `docs/meta/interpreter.md`; `docs/grammar/intermediate/digitless-exponents.md` (the percent rows, `#group-separator`), `docs/grammar/intermediate/measures-and-percent.md` (`#measure-phrases`, the price example).

<a id="kb-hooks"></a>
**KB Hooks and the occasion gloss** (P5).
`proposal-worker`, `model: opus`, `effort: high`.

- A hook after an earlier list item (G1 write-up 11). `node scripts/parse.mjs --check-lexicon 'zodozel aol bohowel zogozel zal vowurol.'` → `z-dog | [using | b-hammer] | [z-cat | z-and] | v-walk`, and the reader leaves the second noun unplaced (`unread … (unplaced)` for `zazozon aol bohowel zalazun zal vuruyel.`). Widen `listHookNotLast` (`src/parse/enforce-structure.ts`, `constructions.ts`) from `om` to every hook, and report the `unassigned-reserved.md` row the write-up gives, beside D-84's. Apply the write-up's text on list-structure.md `#shared-after-the-join`.
- The gloss of `hal` after an `/h/` pair (G5 write-up 7). `node scripts/parse.mjs --check-lexicon 'zahelan vozuyel halam blozulul hal.'` → `… | [h-after | bl-storm] | h-never`, while the reader gives `frame occasion lexReading:restrictor "hal" occasions "halam"`. Make the gloss `h-only-when`, as the reader reads it; add the write-up's example on more-occasions.md `#occasions-vs-a-dependent-when`, and make interpreter.md's `restrictor` row allow an `/h/` word with its `/b/` as an occasion.
- A hook right after a written turn marker (G5 write-up 8). `node scripts/parse.mjs --check-lexicon 'yal al zalazun vowurol.' 'yal er zalazun vowurol.'` → `y-statement | including | z-Alazun | v-walk` (reader: `detail hook hookJob:clause al`), and `ERROR er: a resume hook (-r) points back and takes no noun on its right`. Read a hook that is the first word after a written turn marker as the discourse hook, as `al yal …` is; apply the write-up's option (b) text on discourse-hooks.md `#discourse-placements`.
- A second opening hook (FX5 write-up 1). `node scripts/parse.mjs --check-lexicon 'er al zalazun vowurol.'` → `anyway | including | z-Alazun | v-walk`, and `parse.mjs --json` on `al el zalazun vowurol.` has no `el` in the tree: `src/parse/sentence-build.ts` keeps only the first `Hook` token (`childToken(cst, "Hook")`). Keep every opening hook, the first covering the second and the rest; the reader gives one `link discourse` line per hook, and the gloss uses the discourse sense. Apply the write-up's option (a) text on discourse-hooks.md `#discourse-placements`.

The realizer still has `h-never` in `src/realize/frames-occasion.ts`; this plan edits nothing under `src/realize/`, so a risen round-trip key is reported, not fixed.

**May edit:** `src/parse/` and its tests, `src/interpret/` and its tests, `docs/meta/interpreter.md`; `docs/grammar/intermediate/list-structure.md` (`#shared-after-the-join`), `more-occasions.md` (`#occasions-vs-a-dependent-when`, the one example), `discourse-hooks.md` (`#discourse-placements`), each under `docs/grammar/`.

<a id="kr-reader"></a>
**KR Quotes and likeness** (P6).
`proposal-worker`, `model: opus`, `effort: high`.

- The topic pronoun in a cite (FX5 write-up 2). `npm run -s reading -- 'zalazun d[zalen gamezem] vezuyol.'` → `unread word.family.writingSpan … "d[zalen gamezem]" (quoteParse)`. Let the quote parse (`src/interpret/read-terms.ts`) read a cite whose `zalen` has no `/x/` word inside the brackets, with the topic unresolved: the quoted speaker's own, never the outer topic. Apply the write-up's option (a) text on quote-contents.md `#topic-quotes` (with its Fix-it 1 answer) and the matching exception on topic.md `#topic-pronoun`.
- Likeness (FX2 write-up 1, its **Decided** line and its option (c) text). With the file `zazozon wewem badozal gelazem vowurol.`, `node scripts/reading.mjs solve FILE 'yel zazozon gelazem.'` already answers `verdict unknown`, and *yes* after `zazozon gelazem vowurol.` So the tools may already read the adjective as the match only. Find why (a rule, or a reading the solver leaves: `npm run sweep -- --texts <key>`); if it is a left reading, make it a rule. Pin the answer in a solver test, and note the reading in the `slot:likeness` row of interpreter.md. Then apply the write-up's text on relations.md `#likeness`, and the sentence that after `wewem` / `wewel` the adjective names the scale and claims only the match, on relations.md `#likeness` and very-and-slightly.md `#grading-a-quality`.

**May edit:** `src/interpret/` and its tests, `docs/meta/interpreter.md`; `docs/grammar/intermediate/quote-contents.md` (`#topic-quotes`), `topic.md` (`#topic-pronoun`), `docs/grammar/beginner/relations.md` (`#likeness`), `very-and-slightly.md` (`#grading-a-quality`).

**D1 Cues and mnemonics** (P5).
`proposal-worker`, `model: fable`, `effort: medium`. Reads [claritish-editor-data.md](../../meta/claritish-editor-data.md) (cues and flows) first.

- The journal editor's *I'm going to* cue asks about a wish or a plan; intention.md lists intention and forecast. Make the cue's question match intention.md. (P2)
- try.md's Practice New-words cue and the mnemonics in `data/lexicon-overlays.csv` say *test tube* for `owal` *tube*. (P16)

**May edit:** `data/claritish-triggers.csv`, `data/claritish-flows.json` (load and save, then `npm run format-json`), `data/lexicon-overlays.csv` (the mnemonic cells for `owal`), `docs/grammar/intermediate/try.md` (that cue line).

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
- **Reserved** (the orchestrator's): the lexicon CSVs outside D1, `word-slots.csv`, `design-decisions.md`, `unassigned-reserved.md`, the drill allowlist, level reviews, cheat sheets, the round-trip ratchet, `src/lint/prose-style-baseline.json`, `scripts/lib/test-doc-reads.json`, `TODO.md`, this proposal, `src/realize/`, and every file on another unit's list.
- Stop and report, without working around it, when a premise of an item no longer holds, when an AP fix would change the parser or reader, or when you need a file on the Reserved list.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. The cap is about 40 tool calls.

**Report** (about 150 words): done (one line); the `verify` line; forms newly allowed or rejected, each with its example; entries for `design-decisions.md`, `unassigned-reserved.md` or interpreter.md as exact text; *Edited beyond the brief*; anything the orchestrator must run or fix; **left:**; **inefficient:**.

### Gates

- Each unit: `npm run verify -- --changed` in its worktree.
- After each merge, in order: `npm run cheat-sheet-blocks -- --write`, committed alone when it writes anything; the registry edits (the units' reported entries, the `TODO.md` lines a code unit's items close, and `npm run lint:prose -- --update-baseline <the wave's changed pages>`, with `git diff src/lint/prose-style-baseline.json` showing no count that rose); `npm run round-trip -- --lower`, sorting any risen key per [commits](../../meta/procedures/proposals.md#commits), step 4; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); then one full `npm run verify` against the phase's baseline.
- The `TODO.md` lines the units close: KB's second discourse hook and interpreter.md's `restrictor` row; KR's topic pronoun in a cite; AP5's of-relations.md root counts (G5 write-up 10 drops the `hozowum` row). After AP5, the `ozowum` reader line stays only if a page still names `hozowum` or `gozowum`.
- The final gate is P6's full `verify`.
- Recall gate in P4 only, since AP3 edits english.md `#of` ([proposals.md](../../meta/procedures/proposals.md#running-with-subagents), step 5). No other unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- Style gate: while `grammar-newcomer-rewrite.md` is unfinished, this plan runs no style unit, and that rewrite's unit NL1 reviews this plan's prose after its own final gate. NL1's `<rev>` is on the Status line. If that rewrite is gone when P6 starts, P6 gains a tail instead: a fresh `style-editor` (`model: fable`, `effort: high`) reviews the `npm run changed-sections -- <rev>` list.

### Commits

About 18 left, each `newcomer-rewrite-leftovers <ID>: <what> [skip-cd]` with the co-author line: one for each of the 11 units, in its worktree, staged from its **May edit** list only; the cheat-sheet blocks and the ratchet where they change, each alone; the registry edits of each phase; and each phase's consolidated proposal. P6's last commit deletes this proposal and its run-state folder.

## Open decisions

None. All 72 write-ups are settled ([Settled in the sitting](#settled-in-the-sitting)), and so are the two questions they raised (on the Status line, and in the **Decided** lines of G4 write-up 11 and FX2 write-up 1).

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

#### list-structure.md, *SHARED after the join*: a hook after an earlier list item (G1 write-up 11)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The inner `zal` over one item inside a list only groups it. KB widens `listHookNotLast` to the extra-noun hooks, with its `unassigned-reserved.md` row beside D-84, and applies the page text.

**Found:** the page says "A hook after an earlier item of the list is not a sentence. So an item with a hook of its own is the last item of its list". The old line *a hook anywhere else in the clause is an extra noun of the clause* is gone. The reproduction, from the page's own example with the hook moved to the first item:
- `zodozel om bahelan zogozel zal vowurol.` → `ERROR om: a hook + /b/ on a list item follows the last item, right before the join word: put the item with the hook last (zogozel zodozel om bahelan zal) — list-structure.md#shared-after-the-join`
- the page's form: `zodozel zogozel om bahelan zal vowurol.` → `[z-dog | [z-cat | [used-by | b-Ahelan]] | z-and] | v-walk`

The ban is a recorded decision with its cost, D-84 in design-decisions.md: "the hook would end the list there, leaving the items after it with nothing to join them. Letting the list go on past the hook's `/b/` noun would make a `/b/` list ambiguous (`om bahelan bogozel bal`: is `bogozel` a list item or part of the landmark?)". The page does not give that reason. Three things no page says:

1. The rejection covers `om` only. An extra-noun hook after the first item parses, and the old line still describes what happens: `zodozel aol bohowel zogozel zal vowurol.` → `z-dog | [using | b-hammer] | [z-cat | z-and] | v-walk` (the same shape with `uol bahelan`). The list is cut in two, and the reader cannot place the second half: for `zazozon aol bohowel zalazun zal vuruyel.` it gives `detail place hookJob:extraNoun aol of bohowel` and `unread unit:np unit:np "zalazun" (unplaced)`. So for these hooks the parser accepts what the page calls not a sentence.
2. What to do when the hooked item cannot go last: a rank or route list, where order carries the meaning, or two items with a hook each. Closing the hooked item in its own fence parses and reads: `zodozel om bahelan zal zogozel zol garolem.` → `[[[z-dog | [used-by | b-Ahelan]] | z-and] | z-cat | z-rank/more | g-heavy]`, reader `z list zol(list zal(zodozel {adjective unit:hook om of bahelan (named)}), zogozel) shared scale adjective slot:adj garolem`. Two hooked items: `zodozel om bahelan zal zogozel om bazozon zal vowurol.` → `[[[z-dog | [used-by | b-Ahelan]] | z-and] | [z-cat | [used-by | b-Azozon]] | z-and] | v-walk`.
3. A `/ɡ/` word with its `bl-` word is free on any item: `zodozel gegunum blahelan zogozel zal vowurol.` → `[[z-dog | [g-ownership | bl-Ahelan]] | z-cat | z-and] | v-walk`. The page keeps `gegunum` for legal ownership, so it is not a general way out.

Under the decision of 2026-12-02 a page loosens where the parser accepts what it forbids, unless the page states a cost. The page states none. D-84 states the cost for `om`, and for the extra-noun hooks the cost is the unplaced noun above.

`find-english.mjs` phrases tried: *Ahelan's dog* (this page and social-ties.md `#genitive`), *his dog*.

**Options:**
- (a) Keep D-84 and finish the page. It gains the reason in one sentence, and the way out for an item that cannot go last: close it with its own `zal`, then go on with the outer list. The parser's `listHookNotLast` is widened to the extra-noun hooks (`aol`, `uol`, …), so that "not a sentence" is true of every hook; that is a parser change for a code unit, with its line in `unassigned-reserved.md`.
- (b) Keep D-84 for `om` and narrow the page to match the parser: only a hook that attaches to its noun is rejected, and an extra-noun hook after an earlier item ends the list there and belongs to the clause. The learner would be taught a sentence whose second half the reader cannot place.
- (c) Lift the ban and let a hook follow any item. D-84 states the cost, an ambiguous `/b/` list, so this needs D-84 reopened.

**Recommendation:** (a), (high) for the reason and for widening the rejection, (medium) for the fence. An inner `zal` over one item is *just X* on its own, and inside a larger list it only groups; the page should say so if it teaches the form, and the user should confirm that reading.

**If accepted:** after "A hook after an earlier item of the list is not a sentence.", add: "The hook's `/b/` noun would end the list there, and the items after it would have nothing to join them." After the next sentence, add: "When the item with the hook can't go last, as in a ranked list, close it with its own `zal` first and carry on: `zodozel om bahelan zal zogozel zol garolem.` is *Ahelan's dog is heavier than the cat*." For the parser change, the line for `unassigned-reserved.md`, beside D-84's: "**closed (D-84):** an extra-noun hook + `/b/` after a list item that is not the last (`zodozel aol bohowel zogozel zal vowurol.`); put the item with the hook last (list-structure.md (`/list-structure#shared-after-the-join`)). Parser: `listHookNotLast`." D-84's row in `design-decisions.md` needs no new text.

#### list-structure.md `#respectively`: `wubam` on both lists at once (FX3 write-up 3)

**Decided 2026-12-02 (user):** (a), not the write-up's (c): the page names the doubled form, so the learner knows it is not an error. Apply its **If accepted:** text.

- **Found:** After FX3 the page says *put `wubam` right before the join word of one of the two lists*, with an example on each list. The parser also reads it on both lists in one clause: `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.` → `[z-Azozon | z-Alazun | w-respectively | z-and] | [d-cat | d-dog | w-respectively | d-and] | v-see`. The reader gives two pairing links, each list paired with the other, so the pairs are the ones a single `wubam` gives. `find-english.mjs` phrase tried: *respectively* (only this section and its practice rows).
- **Options:**
  - (a) Add one sentence: *`wubam` on both lists means the same.* The learner knows a doubled `wubam` is not an error and adds nothing.
  - (b) Say `wubam` goes on one list only. The parser accepts the doubled form, so this needs a parser change and a row in unassigned-reserved.md.
  - (c) Leave the page silent on it.
- **Recommendation:** (c) (low). The page tells the learner where to put the one `wubam` they need; a sentence about a doubled one teaches nothing they would want to say. (a) is harmless if the user prefers every accepted form to be named.
- **If accepted:** under (a), the sentence above after the second example, with the form `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.` (parses, gloss above).

### cause.md

#### cause.md#mechanism: what a plain `thahum` sentence says about how the outcome comes about (G2 write-up 1)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page calls `zalazun vobuvul thahum blavulul.` a sentence that "names fire as the reason", then says that with `thewom` "the fire is how the pouring comes about". It never says whether the plain sentence leaves the mechanism open or denies it. The hinge's owner, `because-and-iff.md#choosing-a-hinge`, gives `thahum` as "enough; condition asserted as the reason" and says nothing about mechanism. The reader differs by one frame:

- `zalazun vobuvul thahum blavulul.` → `frame hinge overlay:clause_hinge:th "thahum" hosted blavulul`
- `zalazun vobuvul thewom thahum blavulul.` → the same frame plus `frame hinge overlay:cause:th "thewom" hosted blavulul`, with `order overlay:cause:th > overlay:clause_hinge:th (rule)`

The plain sentence has no frame that denies a mechanism. `find-english.mjs` phrases tried: *makes someone* (no hit that states it).

**Settled by owner:** `knowing.md#when-unsure`: "A word that only adds a point … can always be left out, and then the sentence says nothing about that point." `thewom` is such a word, so a plain `thahum` sentence says nothing about how the outcome comes about.

**If accepted:** after "This sentence names fire as the reason:" and its example, `cause.md#mechanism` gains: "It says nothing about how the pouring comes about. The fire could be what produces it, or only the reason Alazun chooses to pour." The Agent summary gains "plain `thahum` leaves the mechanism unstated". Forms: `zalazun vobuvul thahum blavulul.` parses.

#### cause.md#make: whether tell + `dorl` leaves the act open (G2 write-up 2)

**Decided 2026-12-02 (user):** settled by owner. The *Compare with* cue reads *ask* or *tell someone to*, not *get someone to*.

**Found:** The **Compare with** paragraph gives *get someone to* (ask, persuade) as tell with `dorl`, and glosses `zazozon vezuyol balazun dorl vezuyol.` as *Azozon tells Alazun to speak*. It does not say whether Alazun speaks. With `thewom blazozon` the speaking is the claim; here the reader puts it under the telling:

- `zalazun vezuyol thewom blazozon.` → `claim verb vezuyol | z zalazun (named)`
- `zazozon vezuyol balazun dorl vezuyol.` → `claim verb vezuyol | z zazozon (named) | d clause t:0.0/d | b balazun (named)`, and under `t:0.0/d` only `claim verb vezuyol`

`find-english.mjs` phrases tried: *tells to*, *makes someone*.

**Settled by owner:** `stand-in-vowels.md#stand-in`: a stand-in "does not itself state, ask or command", and "The outer sentence stays a statement: you're reporting Azozon's instruction and giving none yourself." So the sentence states the telling and leaves open whether Alazun speaks.

**If accepted:** after the `dorl` example, `cause.md#make` gains: "This reports the instruction only. A stand-in doesn't state its clause, so the sentence leaves open whether Alazun speaks. To say that Alazun did, add it as its own sentence: `zazozon vezuyol balazun dorl vezuyol. zalazun vezuyol.`" (parses: `z-Azozon | v-tell | b-Alazun | d-to-clause | v-tell . z-Alazun | v-tell`). English *get someone to* implies they did it, so the paragraph's cue should read *ask* or *tell someone to*; that is a wording change, with no new rule.

#### cause.md#make: a person after `thewom thohem` (G2 write-up 3)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says: "A noun after a because hinge names an act or a thing, so a person who makes someone act goes right after `thewom`." It is silent on `thohem`. The owner, `because-and-iff.md#choosing-a-hinge`, states the rule for *because* only: "a noun after a because hinge names an act or a thing" and "A name right after the hinge is a named event or place (a storm, a city), so `thahum blalazun` never means the person Alazun." `causation.md#if` has no sentence about a person after `thohem`. The parser accepts both, and the reader gives the name to both frames:

- `zalazun vezuyol thewom thohem blazozon.` → `z-Alazun | v-tell | th-CAUSE | [th-if | bl-Azozon]`; reader: `frame hinge overlay:cause:th "thewom" hosted blazozon (named)`, `frame hinge overlay:clause_hinge:th "thohem" hosted blazozon (named)`
- `zalazun vezuyol thewom thahum blazozon.` parses the same way with `th-because` (the page's Fix-it uses this shape as the wrong answer)

The page states no cost for either form. The owner's sentence is a reading rule (a name there is an event or a place), not a ban, so nothing needs loosening under the 2026-12-02 decision; the open point is only what the page says about `thohem`. `find-english.mjs` phrases tried: *makes someone*, *may walk if*.

**Options:**

- (a) One rule for every condition hinge. The learner reads: "The same holds after `thohem`: a hinge's `/b/` names a condition, an act or a thing, and a name there is a named event or place. For *if Azozon makes them*, say what Azozon does in a sentence after `blarl`." The parser stays as it is.
- (b) A person after `thewom thohem` is a conditional *make*: *if Azozon is involved, Azozon is what makes Alazun speak*. The learner gets a short form, but it is a new reading (a person as a condition) that no owner states, and it breaks the parallel with `thahum`.
- (c) Say nothing. The learner who tries `thewom thohem blazozon` gets a sentence that parses and no page that says what it means.

**Recommendation:** (a) (medium). It adds no reading and keeps *if* and *because* alike. It needs the user's nod because `causation.md#if` does not state the rule for `thohem` today.

**If accepted:** `cause.md#make` gains, after "so a person who makes someone act goes right after `thewom`": "The same holds after `thohem`. For *if Azozon speaks, that is what makes Alazun speak*, say what Azozon does after `blarl`: `zalazun vezuyol thewom thohem blarl zazozon vezuyol.`" (parses: `z-Alazun | v-tell | th-CAUSE | [th-if | bl-that-clause] | z-Azozon | v-tell`; reader: both hinge frames `hosted clause t:0.0/d`). `because-and-iff.md#choosing-a-hinge` widens "a noun after a because hinge" to "a noun after a condition hinge".

### feelings.md

#### feelings.md#speaker-attitude: a *hopefully … will* example (G2 write-up 4)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. AP2 runs `npm run round-trip -- --check`.

**Found:** The page says: "To say *hopefully … will*, add an evidence channel as well: `theguyom` gives your feeling about the claim, and the channel gives what the claim is based on." It gives no example. The form parses, and the channel is taught later:

- `zazozon theguyom thubom blral vowurol.` → `z-Azozon | th-hope | [th-PATTERN | bl-later] | v-walk`
- with `--at intermediate/feelings.md#speaker-attitude`: `learning-order  overlay.ubom.th  →  evidentiality.md#evidentiality  (taught after feelings.md#speaker-attitude: rewrite with forms taught by here)`
- reader: `frame attitude slot:th "theguyom"`, `frame stance overlay:evidential:th "thubom" hosted number blral member channel`, and no `order` line: neither covers the other

`find-english.mjs` phrases tried: *hopefully will* (hits: `say-reasons.md#emotion-lookup` `thomam thurothamem` *hopeful*; `say-tense.md#future` `blral` *the world will*; no example with both).

**Options:**

- (a) The example goes on `evidentiality.md#forecast`, where every piece is taught, and the sentence on feelings.md gains a forward link to it. The learner reads the warning on feelings.md and meets the worked example when channels arrive.
- (b) The example goes on feelings.md with a learning-order exception. The learner meets `thubom blral` two pages before it is explained.
- (c) The sentence leaves feelings.md, and only evidentiality.md teaches the combination. The learner on feelings.md is then not warned that `theguyom` alone is no forecast.

**Recommendation:** (a) (high). The learner sees each form once it is taught, and the warning stays where *hopefully* is taught.

**If accepted:** feelings.md's sentence ends "…add an evidence channel as well (forecasts (`evidentiality.md#forecast`) shows one)". `evidentiality.md#forecast` gains, after the two forecast examples: "A forecast can carry your feeling about it too. `theguyom` gives the feeling, and the channel still gives what the forecast rests on:"

> `zazozon theguyom thubom blral vowurol.`
>
> z-Azozon | th-hope | [th-PATTERN | bl-later] | v-walk
>
> "Hopefully Azozon will walk, going by the pattern."

This is a new block example: the unit that adds it runs `npm run round-trip -- --check`.

#### feelings.md#feeling-strength: a degree word before a `/th/` feeling word (G2 write-up 5)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The reader drops the degree word: the orchestrator logs that gap in `TODO.md`. AP2 runs `npm run round-trip -- --check`.

**Found:** The page says to put a `/w/` degree word "right before the feeling word", and adds: "Before a `/w/` feeling it grades the feeling, not the stimulus." Every example has a `/w/` feeling word. `find.mjs --count --seq 'role=w' 'role=th,frame=sake'` gives 0 doc examples; the same query with `role=w,frame=sake` gives 7. The degree word's owner, `very-and-slightly.md#grading-a-quality`, puts it "right before the adjective or adverb it grades" and names no `/th/` word. The page states no cost against a `/th/` feeling word. The parser accepts it:

- `wamezem thawethumem.` → `[w-small | th-relatedness-unmet-modifiable-AIMED-LINGERING]`
- `wohalal thawethumoem.` → `[w-ocean | th-relatedness-unmet-modifiable-TOWARD-LINGERING]`
- `wamezem thunathumuom blalazun.` → `[[w-small | th-autonomy-unmet-modifiable-RESISTING-LINGERING] | bl-Alazun]`
- `thomam wohalal thuwathumuem.` → `th-MAY | [w-ocean | th-competence-unmet-modifiable-UNPLACED-LINGERING]`

The reader does not read the degree word there. `wamezem thawethumem.` gives `frame sake lexReading:sake "thawethumem"` and `claim verb -`, with `wamezem` in no frame and `unread` empty. Before a `/w/` feeling word it gives `{degree slot:w wamezem}`. `find-english.mjs` phrases tried: *a little upset*, *slightly anxious*.

**Options:**

- (a) The page says a `/th/` feeling word takes the degree word the same way, with one example. The learner can grade a feeling that has no stimulus (*a little uneasy, and I can't say why*). The reader has to learn to read the degree there; that is a code change for a later unit.
- (b) Strength stays on `/w/` feeling words only, and the page says so. The learner cannot grade a feeling with no stimulus, and the parser would have to reject a form it accepts. No page states a cost that would justify the ban.
- (c) Say nothing. The learner cannot tell whether `wamezem thawethumem.` is allowed.

**Recommendation:** (a) (high). The form is the intuitive one, the parser accepts it, and the page's own rule ("right before the feeling word") already reads that way.

**If accepted:** after "Before a `/w/` feeling it grades the feeling, not the stimulus.", the page gains: "A feeling word on `/th/` takes the degree word the same way:"

> `wohalal thawethumoem.`
>
> [w-ocean | th-relatedness-unmet-modifiable-TOWARD-LINGERING]
>
> "Connection is missing, overwhelmingly, and I want someone with me."

Form newly stated as allowed: a `/w/` degree word right before a `/th/` feeling word. Two things follow for the orchestrator: the reader drops the degree word silently (a gap to log, and a classification-table row when it is read), and the new block example needs `npm run round-trip -- --check`.

#### feelings.md `#speaker-attitude`: *someone else's hope is their want* cannot link the holder or show the form (FX2 write-up 2)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The example goes on want-and-decide.md, in AP2.

- **Found:** the section's last line reads *Someone else's hope is their want, which you give with how you know it*, with no form, example or link. The item asked for a link to the holder seam on holder.md and an example taken from there. Neither can land on feelings.md, so FX2 left the page as it was:
  - the link fails `lint forward links`: with it in place, `npm run verify -- --changed` reported `feelings.md:305: forward link to holder.md#what-the-holder-covers`. holder.md comes after feelings.md in the reading order.
  - holder.md `#what-the-holder-covers` states the rule in English only (*Someone else's hope is their want, so "Azozon hopes Alazun walks" is the holder with WANT, never with `theguyom`*) and shows no form.
  - the form itself is refused on feelings.md by the `learning-order` check: `node scripts/parse.mjs --check-lexicon --at feelings.md#speaker-attitude 'zalazun theyomazozon thalom vowurol.'` reports `overlay.alom.th → want-and-decide.md#want` and `word.xFamily.holder → holder.md#naming-a-holder`. WANT is homed after holder.md too, so holder.md cannot show it either; want-and-decide.md `#whose-intention` is the first section in reach.

  The reader gives the form as the owners say: `frame holder xFamily:holder "theyomazozon"`, `frame stance overlay:evidential:th "theyomazozon" member channel holderHost`, `frame intention overlay:want:th "thalom"`. `find-english.mjs` phrases tried: none, since the form is stated by its owners (want-and-decide.md `#whose-intention`: *After a holder, WANT and DECISION are the holder's*).
- **Options:**
  - (a) Cut the sentence from feelings.md and from its Agent summary, leaving *"Azozon hopes Alazun walks" is Azozon's hope, not yours, so `theguyom` cannot say it*. The learner reads what `theguyom` cannot do and is not pointed at a form the page cannot show; holder.md already states the rule where the form is in reach. This is what *teach now; don't preview later* asks for.
  - (b) Keep the sentence and say it in plain words with no link and no term from a later page: *Someone else's hope is their want, and a want in someone else's mind is their view, not yours; a later form names whose view a sentence gives.* The learner knows a form exists and cannot use it yet.
  - (c) Keep the link and give the forward-links check an exception for this line. The learner can follow it, at the cost of a pointer to a page whose channels they have not met.
  - With any of these, add the missing example where it is in reach, at want-and-decide.md `#whose-intention`, after `zazozon thebamazozon thalom vowurol.`: *English "hopes" for someone else is the same form, since someone else's hope is their want: `zalazun theyomazozon thalom vowurol.` is "I gather Azozon hopes Alazun walks".*
- **Recommendation:** (a), with the example added on want-and-decide.md (medium). The sentence answers a question the learner on feelings.md cannot act on, and the rule is already stated on holder.md and want-and-decide.md, where the form can be shown.
- **If accepted:** feelings.md `#speaker-attitude` loses the sentence *Someone else's hope is their want, which you give with how you know it.* and its summary loses *Someone else's hope = their want, given with how you know it, never `theguyom`.* (kept as *Someone else's hope: never `theguyom`.*). want-and-decide.md `#whose-intention` gains the sentence above; its form `zalazun theyomazozon thalom vowurol.` glosses `z-Alazun | th-CLUES-Azozon | th-WANT-these-days | v-walk` and was checked with `parse.mjs --check-lexicon` (parses, no unknown word).

### permission-consent.md

#### permission-consent.md#say-words: which reach vowel to write when you don't know the reach (G2 write-up 6)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page gives a fallback for the ending ("If you don't know how it was given, use `-m`.") and none for the reach vowel. It says only "`u` is this act, and most of the say words on this page have it." The vowel cannot be left out:

- `zazozon vowurol hwvam.` → `ERROR word "hwvam": Expected "ae", "ao", "oe", "ua", "ue", "uo", or [aeou] but "v" found.`
- `zazozon vowurol hwuvam.` → `z-Azozon | v-walk | h-episode-event-ALLOW-said`

The owner of the vowels, `label-seams.md#reach-vowels`, says a label with "no reach vowel … says nothing about reach, so add one only when the reach matters". A say word has no such form. `knowing.md#when-unsure` covers an optional word and an ending, not a required vowel. `design-decisions.md` D-78 names a default (`e`) only for an owner's yes with a `bl-` word. So no owner says what to write. `find-english.mjs` phrases tried: *by default*.

**Options:**

- (a) `u` is the fallback. The learner reads one rule beside the `-m` rule: "If you don't know how far the say reaches, use `u`. This act is the smallest reach, so it claims the least." No new form.
- (b) The vowel may be left out (`hwvam`) for *reach unstated*, as on a label. The learner gets the same habit as on labels (leave it out), but it is a new spelling with a parser change, and `hwv` is a three-consonant onset.
- (c) Say nothing. The learner has to pick a reach for every say word with no guidance, where the ending has guidance.

**Recommendation:** (a) (medium). It is the least claim, it matches what the page's examples already do, and it adds no form. It is a new default that no owner states, so it is the user's call.

**If accepted:** after "If you don't know how it was given, use `-m`.", `#say-words` gains: "If you don't know how far the say reaches, use `u`: this act is the smallest reach, so it claims the least." The same sentence goes into `#say-reach` after "`u` is this act", and into both Agent summaries.

#### permission-consent.md#say-words: a say word and an *if*, *because* or *maybe* in one clause (G2 write-up 7)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page says a say word "covers the whole clause", and: "That matters when the clause has an *if*, a *because*, a *maybe*, or a *contrary to* in it: the say word allows or forbids that whole thought. It says nothing about any part of the thought on its own." It gives no example, and its own examples put the say word last. The reader follows text order, so the page's sentence holds only when the say word comes first:

- `zazozon vowurol hwuvam thohem blerulal.` → `order wordFamily:say > overlay:clause_hinge:th (rule)`
- `zazozon vowurol thohem blerulal hwuvam.` → `order overlay:clause_hinge:th > wordFamily:say (rule)`
- `hwuvam zazozon vowurol thohem blerulal.` → `order wordFamily:say > overlay:clause_hinge:th (rule)`
- `zazozon hwuvam thomam vowurol.` → `order wordFamily:say > overlay:may:th:may (rule)`
- `zazozon thomam vowurol hwuvam.` → `order overlay:may:th:may > wordFamily:say (rule)`
- `verulal. thohem blarth zazozon vowurol hwuvam.` → `order overlay:clause_hinge:th > wordFamily:say (rule)`

`interpreter.md`'s pair table has the same for `say × hinge` and `say × stance`: "Text order: the earlier covers the later". `find-english.mjs` phrases tried: *may walk if*.

**Settled by owner:** `clause.md#which-covers-which`: "When one sentence has two such words, the earlier one **covers** the later one", and for a *because* or *if* word: "Keeps its clause last, so the words before it cover it. To put it over them, say its clause first and point back to it". `can-and-cant.md#intention-adverbs` says the same of an `/h/` word about the whole claim: "next to another word about the whole claim, the earlier of the two covers the later".

**If accepted:** the paragraph that starts "That matters when…" becomes: "When the clause also has an *if*, a *because*, a *maybe* or a *contrary to*, the earlier of the two words covers the later (which word covers which (`/clause#which-covers-which`)). Put the say word first, and it allows or forbids the whole thought, and says nothing about a part of it alone: `hwuvam zazozon vowurol thohem blerulal.` is *I allow this: Azozon walks if it rains*, which does not allow a walk in dry weather. Put it after the other word, and that word covers it: `zazozon vowurol thohem blerulal hwuvam.` is *If it rains, Azozon may walk*, and `zazozon thomam vowurol hwuvam.` is *Maybe Azozon is allowed to walk*." The Agent summary's last sentence changes to match. All four forms parse (glosses above; `hwuvam zazozon vowurol thohem blerulal.` → `h-episode-event-ALLOW-said | z-Azozon | v-walk | [th-if | bl-rain]`).

#### permission-consent.md: whether a say word asserts the act (G2 write-up 8)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The consent and `-r` glosses are reworded, and `#consent` gains the pair that states the act as well.

**Found:** The page's English goes both ways. Not asserted: `zazozon vowurol hwuvam.` *Azozon may walk; I'm allowing it*; `zahelan vehohel hwuval.` *The rules allow Ahelan to sit*; `zalazun vezuvel hwuvor.` *Alazun is supposed to sleep*; `zuwen vowurol hwuzal.` *I promise to walk*; `yem zuwen vehohel hwuvam.` *May I sit?* Asserted: `zahelan vehohel hwuvar.` *Ahelan sits, and no one's stopping it*; `zazozon dalazun vayebel hwudam.` *Azozon looks at Alazun, and Alazun agreed*; `zazozon dalazun vayebel hwudum.` *…and Alazun refused*; `zalazun vezuvel hwuzem.` *Alazun sleeps, by their own choice*. No sentence on the page says which holds. The reader gives every one the same shape, a say frame over the claim:

- `zazozon vowurol hwuvam.` → `frame say wordFamily:say "hwuvam" party speaker hwuvam`, `claim verb vowurol | z zazozon (named)`
- `zazozon dalazun vayebel hwudam.` → `frame say wordFamily:say "hwudam"`, `claim verb vayebel | z zazozon (named) | d dalazun (named)`
- `zahelan vehohel hwuvar.` → `frame say wordFamily:say "hwuvar"`, `claim verb vehohel | z zahelan (named)`

`interpreter.md` defines a frame as "a construction that changes the claim's truth, force, or owner", and its pair table reads `hwuvam` as *it is allowed that Azozon walks*. `contrary-to.md#contrary-to-say` says a say word after `uom` "no longer applies to the claim", and there the event is asserted. No owner states whether a plain say word asserts the act. `find-english.mjs` phrases tried: *may walk if*, *by default* (nothing on this point).

**Options:**

- (a) A say word never asserts the act. The learner reads: "The sentence states the say: who allows, refuses or asks for the act. It doesn't say whether the act takes place." The consent glosses change to match (*Alazun agreed to Azozon looking at them*; *No one's stopping Ahelan from sitting*). To say the act happened as well, the learner adds the plain sentence. This fits the reader's frame, and it is the only reading the ban, the promise and the question can have.
- (b) A say word always leaves the act asserted, as a remark on it. The learner reads `zazozon vowurol hwuvam.` as *Azozon walks, with my permission*. Then *may walk*, *I promise to walk*, a ban and *May I sit?* each need another form the page does not have.
- (c) Split by letter: `v` leaves the act open, and `z` / `d` / `b` assert it. The learner has a second rule to hold, and `hwuzal` (*I promise to walk*) and `hwuzol` (a rule set for oneself) break it.

**Recommendation:** (a) (medium). The learner gets one rule, and it matches the frame the reader builds. The cost is that *they did it, with consent* takes two sentences; the page should show that pair.

**If accepted:** `#say-words` gains, after the build table: "A say word states the say and doesn't say whether the act takes place. `zazozon vowurol hwuvam.` allows the walk, and leaves open whether Azozon walks." The English of the consent and `-r` examples is reworded (*Alazun agreed to Azozon looking at them*, *Alazun refused to be looked at by Azozon*, *No one's stopping Ahelan from sitting*, *It is Alazun's own choice to sleep*). `#consent` gains one pair that asserts the act as well: `zazozon dalazun vayebel. zazozon dalazun vayebel hwudam.` The pair parses: `z-Azozon | d-Alazun | v-see . z-Azozon | d-Alazun | v-see | h-episode-patient-ALLOW-said`.

### try.md

#### try.md#trying: a second verb before the verb (G2 write-up 9)

**Decided 2026-12-02 (user):** settled by owner, with the Fix-it item. stand-in-vowels.md `#stand-in` loses *tries to sit*: AP2 adds that page.

**Found:** The page says: "English *tries to write* looks like one verb in front of another. In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." It does not say the two-verb form is wrong, and the Fix-it drill tests only the ending. The parser rejects it:

- `zazozon vowal varuyol.` → `ERROR vowal varuyol: two nouns of one role side by side, or two verbs in one clause, close with a join word (`zazozon zalazun zal`) — joins.md#right-close`
- `zazozon howam varuyol.` → `z-Azozon | h-ATTEMPT-real-go | v-write`; reader: `frame intention overlay:attempt:h "howam"`
- `zazozon vowal dorl zazozor varuyol.` → `z-Azozon | v-tube | d-to-clause | z-←Azozon | v-write`; reader: `claim verb vowal | z zazozon (named) | d clause t:0.0/d`, with no attempt frame. It is a sentence about the plain verb of the root (the lexicon gives *tube*, with the sense *experiment*), not an attempt.

One leftover on another page points the wrong way: `stand-in-vowels.md#stand-in` lists "(*wants to sit*, *tries to sit*)" as outer sentences that take `dorl` with the inner `/z/` written. *Wants to sit* has that form (`zazozon valom dorl zazozon vehohel.`); *tries to sit* has none. `find-english.mjs` phrases tried: *tries to* (hits: `say-tense.md#will-want` `howam` *tries to*; try.md's own examples).

**Settled by owner:** `try.md#trying` owns the attempt ("the attempt is the `/h/` word, and `varuyol` is still the only verb"), and `joins.md#right-close` owns the rejection of two verbs in one clause.

**If accepted:** after "…and `varuyol` is still the only verb.", try.md gains: "Don't put the root on `/v/` in front of it: `zazozon vowal varuyol.` has two verbs in one clause, and that is not a sentence." A second Fix-it item can test it (*Azozon tries to write.* wrong: `zazozon vowal varuyol.`; right: `zazozon howam varuyol.`). In `stand-in-vowels.md#stand-in`, *tries to sit* comes out of the parenthesis. That page is outside this unit's list.

#### try.md#attempt-commitment: the try endings and the settled-to-passing scale (G2 write-up 10)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page calls `-m` "the middle" and uses the scale's cues (`-l` the full run, `-m` middle, `-r` ≈ right now), but never names the scale or links it. feelings.md names and links it for its own endings. The parser glosses the three as `h-ATTEMPT-committed`, `h-ATTEMPT-real-go`, `h-ATTEMPT-trial`; the reader gives `frame intention overlay:attempt:h "howal"` and the same for `howam`. `find-english.mjs` phrases tried: *tries to*.

**Settled by owner:** `knowing.md#settled-to-passing`: "This order is the **settled-to-passing scale**, and many later endings reuse it: each word gives `-l`, `-m`, and `-r` its own meaning, always running from settled to passing." `claritish/decisions-and-tries.md` states it for these endings ("endings follow the settled-to-passing scale … Try = how committed"), and `docs/meta/grammar-docs.md` requires that "each lesson points out when the scale comes back".

**If accepted:** in "Endings: commitment", the sentence "On `owa`, the endings `-l` / `-m` / `-r` say the same." becomes: "On `owa`, the endings `-l` / `-m` / `-r` say the same, on the settled-to-passing scale (`/knowing#settled-to-passing`): `-l` is an attempt kept up until the question is settled, and `-r` is one made right now, as a sample." The section's Agent summary gains "on the settled-to-passing scale". Forms: `howal`, `howam`, `howar` parse in `zazozon howal varuyol.` and its two partners.

### fill-ask-jobs.md

#### fill-ask-jobs.md#why: whose aim *what for?* asks about (G2 write-up 11)

**Decided 2026-12-02 (user):** settled by owner, with all five sentences, the third-person one included.

**Found:** The page says: "*What for?* asks about an aim, and in a question the aim is the listener's. So ask the one who acts:" The step from the first sentence to the second needs a rule the page leaves out: in a statement the aim `thovam` names is the speaker's, whoever does the act. Both questions parse, and the reader marks no party on the hinge, so it does not show whose aim it is:

- `yel thovam blar zawan vowurol.` → `y-question | [th-so-that | bl-wh] | z-listener | v-walk`; reader: `frame force edge:force "yel"`, `frame hinge overlay:clause_hinge:th "thovam" hosted blank blar`, `claim verb vowurol | z listener zawan`
- `yel thovam blar zazozon vowurol.` → `y-question | [th-so-that | bl-wh] | z-Azozon | v-walk`; the same frames, with `z zazozon (named)`

`find-english.mjs` phrases tried: *what for* (hits: this section; `say-reasons.md#reason-purpose-guilty`, whose table row reads "*What for?*: the listener's aim").

**Settled by owner:** `dependents.md#so-that` states the statement half: the aim is the speaker's, and "with another subject it is the speaker's aim for their act", never *Azozon wants*. `design-decisions.md` D-64 states both halves: "Purpose is `thovam`: bare, the speaker's own aim; in a question, the listener's; someone else's aim goes through a holder." No grammar page says in one sentence what the question asks when the subject is a third person; that reading follows from the two together.

**If accepted:** the two sentences become: "*What for?* asks about an aim. In a statement, the aim `thovam` names is yours, even when someone else does the act (so that (`/dependents#so-that`)). In a question you are asking, so the aim is the listener's. People can report only their own aims, so make the listener the subject:" After the example the page gains: "With another subject, the aim is still the listener's: `yel thovam blar zazozon vowurol.` asks what the listener wants from Azozon's walk, not what Azozon walks for." The Agent summary changes to match. If the user prefers not to state the third-person reading on a Beginner page, the first four sentences stand without the last.

### sentence-linkers.md

#### sentence-linkers.md `#past-a-period`: who *you* is after a call closed by a period (G3 write-up 1)

**Decided 2026-12-02 (user):** (b): word-reach.md gains the row, and its count and agent summary change with it. Its *Ends with* cell is *the next call* only, since no page says a goodbye ends it.

**Found:** The premise no longer holds. Commit `610db1aa` (grammar-gaps 2d, 2026-12-01) rewrote the sentence, and *up to the conversation* now appears nowhere under `docs/grammar/`. The page now reads: "The call still settles who *you* is: `zawan` in the next sentence is Alazun, until you call someone else", with a link to the call section. Its agent summary says the same. The owner, speech-moves.md `#vocative`, reads: "After a call, `zawan` (*you*) is the one you called, until you call someone else." The two pages agree.

Probe:

- `yalazun. zawan vowurol.` → `y-Alazun . z-listener | v-walk`
- `yalazun zawan vowurol.` → `y-Alazun | z-listener | v-walk`
- Reader, first form: turn `t:0.0` has `frame call edge:vocative "yalazun" party yalazun (named)`, and turn `t:1.0` has `claim verb vowurol | z listener zawan`. The reader prints `z listener zawan` in both forms and ties it to no name, so it gives no evidence either way. The pages are the authority here.

`find-english.mjs` phrases tried: *who you is*, *the one you called*, *whoever you last called*. None has either section in its first six hits; a grep for `zawan` on the two pages found the two sentences.

**Settled by owner:** speech-moves.md `#vocative`. sentence-linkers.md already states it, so the AP unit adds nothing there.

One thing is left, and it is a choice, so it is not for the AP unit. word-reach.md `#past-the-period` says "A few things carry on" and tables six of them (the frame, the topic, the latest content, the latest landmark, the sentence before, a question's blank). Who *you* is also carries past a period, until the next call, and the table has no row for it.

**Options:**

- (a) Leave word-reach.md as it is. The learner meets the rule twice, on speech-moves.md and sentence-linkers.md, and the closing table lists only the six.
- (b) Add a seventh row to the table: *Who you is* | read by `zawan` in a turn with no call | ends with the next call, a goodbye | taught in *Call someone*. The learner then finds every carried thing in one table. The page's count (*six*) and its agent summary change with it.

**Recommendation:** (b) (low). A learner who uses the table as the full list of what carries would otherwise conclude that the addressee resets at the period. The *Ends with* cell needs the user's word: no page says a goodbye ends it.

**If accepted:** the row above, with `yalazun. zawan vowurol.` as its example (parses, line above).

### more-turn-words.md

#### more-turn-words.md `#stacked-questions`: must a stack that holds a question word carry `?` (G3 write-up 2)

**Decided 2026-12-02 (user):** (c) as recommended; apply its **If accepted:** text.

**Found:** The section says: "Whenever either of two stacked act words is a question word, the turn sounds like a question, so it takes the question tone `?`". A learner reads *takes* as *must have*. The page's own examples then split:

- With `?`: `yal yel ?zar vegemal.`, `yal yel ? zazozon vowurol.`, `yel yal ? zazozon vowurol.`, `yel yol ? zawan vudurul.`, `yel yul ? zawan vudurul.`, `yul yel ? zawan vudurul.` (the page has 25 backticked stack forms with the mark).
- Without `?`: `yol yel vabuvul dubogal zawan.` (twice), `yom yel vabuvul dubogal zawan.`, `yol yem vabuvul dubogal zawan.`, `yalazun yol yel vabuvul dubogal.`, all in `#stacked-acts`, and `yal yel zazozon vowurol.` in the agent summary of `#quiz`. The body of `#quiz` writes that same sentence as `yal yel ? zazozon vowurol.`, so the summary disagrees with its own section.

The owner, questions.md `#question-tone`, says: "You never need it, because the act word `yel` or `yem` already makes the sentence a question. It's still recommended, because the reader then knows where your voice rises."

Probe, each pair with and without the mark:

- `yol yel vabuvul dubogal zawan.` → `y-command | y-question | v-punch | d-box | z-listener`
- `yol yel ? vabuvul dubogal zawan.` → `y-command | y-question | ? | v-punch | d-box | z-listener`
- `yal yel zazozon vowurol.` → `y-statement | y-question | z-Azozon | v-walk`
- `yal yel ? zazozon vowurol.` → `y-statement | y-question | ? | z-Azozon | v-walk`
- `yul yel zawan vudurul.` → `y-prohibition | y-question | z-listener | v-departure`
- Reader: both forms of each pair give the same two `frame force` lines and the same `order edge:force > edge:force (rule)`. The form with `?` adds `(attitude edge:tone "" mark ? rest)` to the claim's words and nothing else.

So the parser and the reader take the mark as optional in every stack, whichever word asks. The page states no cost for leaving it out, or for writing it after `yol yel`.

`find-english.mjs` phrases tried: *question tone* (first hit: questions.md `#question-tone`), *rhetorical question* (first hit: `#rhetorical`), *raised voice* (no hit on a turn word). No other page gives a rule for the mark in a stack.

**Options:**

- (a) Scope the rule to stacks whose first word asks (the earlier lean, low). The learner reads: `yel yal`, `yel yol` and `yel yul` take `?`; a stack that only sounds like a question does not. The page's `yal yel ?zar vegemal.`, `yal yel ? zazozon vowurol.` and `yul yel ? zawan vudurul.` would then break the rule and lose their marks. The page would forbid a form the parser reads, with no cost stated.
- (b) Keep *either word*, and add `?` to the six bare examples. The learner sees one uniform habit: any stack with a question word is written with `?`. The first `yol yel` example would then carry a mark that the section has not introduced yet.
- (c) Keep *either word*, and say what the owner says: the mark is recommended and never required. Leave the bare `yol yel` examples in `#stacked-acts`, which comes before the mark is introduced for stacks, as questions.md shows `yel zazozon vowurol.` before it introduces `?`. Fix the `#quiz` summary so that it matches its section.

**Recommendation:** (c) (medium). It is the only option that matches the owner and the parser, and the learner gets one sentence that explains why both spellings appear. (a) forbids a readable form for no stated cost, which the decision of 2026-12-02 rules out. Half of (c) is settled by the owner already (*never required*); the choice the user makes is between (b) and (c), whether the early examples gain the mark.

**If accepted:** in `#stacked-questions`, replace "so it takes the question tone `?`" with:

> so write the question tone (`/questions#question-tone`) `?` as you would in a plain question. As there, you never need it: `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are the same request, and the second shows the raised voice.

In the `#quiz` agent summary, `yal yel zazozon vowurol.` becomes `yal yel ? zazozon vowurol.` The section's own agent summary gains *recommended, never required*. Forms checked: both `yol yel` forms and `yal yel ? zazozon vowurol.` parse (lines above), also with `--at more-turn-words#stacked-acts`.

#### more-turn-words.md Practice, English → Ageben 6: where `?` goes when the stack's body is a fill-ask (G3 write-up 3)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** `#stacked-questions` says the mark goes "on the front of the fill-ask word when the body is a fill-ask (`yel yal ?zar dubogal vabuvul.`, the quiz above)". The body examples follow it (`yal yel ?zar vegemal.`, `yam yel ?zar vegemal.`, `yel yal ?zar dubogal vabuvul.`). The form `yel yal ? zar …` that the item names is no longer on the page. One answer still breaks the rule: Practice, English → Ageben 6, *Tell me who stopped.*, shows `yel yol ? zar vezohul.` with the gloss `y-question | y-command | ? | z-wh | v-stop`.

The owner, questions.md `#question-tone`, gives the same placement in its table: "Fill-ask | on the front of each fill-ask word (the join `-r` blank), so the raised voice falls on what you want filled".

Probe:

- `yel yol ? zar vezohul.` → `y-question | y-command | ? | z-wh | v-stop`; reader: `claim verb vezohul (attitude edge:tone "" mark ? rest) | z blank zar (attitude edge:tone "" mark ? rest)`
- `yel yol ?zar vezohul.` → `y-question | y-command | ?z-wh | v-stop`
- `yel yal ?zar dubogal vabuvul.` → reader: `z blank zar (attitude edge:tone "" mark ? word)`, and no mark on the verb or on `dubogal`
- `yel ? ?zar vowurol.` → `ERROR "? ?": a tone mark stack uses ! ? % & ; in any order, each at most twice; a space between marks is not a stack`

Both placements parse. They differ in what the raised voice covers: the free-standing mark covers the whole rest of the sentence, and the attached mark covers only the blank. The practice answer is not an error, but it is not the placement that the page and the owner teach for a fill-ask.

`find-english.mjs` phrases tried: *question tone* (first hit: questions.md `#question-tone`), *fill-ask word* (no hit on the mark). No other page places the mark in a fill-ask.

**Settled by owner:** questions.md `#question-tone` (the *Fill-ask* row of its table), which more-turn-words.md `#stacked-questions` repeats. The AP unit changes the answer of Practice, English → Ageben 6:

> `yel yol ?zar vezohul.`
>
> y-question | y-command | ?z-wh | v-stop

No sentence is added. The form parses (line above).

#### more-turn-words.md `#stacked-acts`: "a missed `yul` never leaves an order to act" (G3 write-up 4)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text.

**Found:** The page says: "So a prohibition that sounds like a command still keeps its verb late, and a missed `yul` never leaves an order to act." The example it leads to is `yul yol dubogal vabuvul.` (*Go ahead, punch the box*, sarcastic: don't).

The owner, speech-moves.md `#act-word-order`, makes a narrower claim about a single act word: "A question or prohibition whose act word gets lost sounds like a statement, never like an order to act." It also says the order is a default and not a requirement: "the body can come in any order and who did what stays the same."

Probe:

- `yul yol dubogal vabuvul.` → `y-prohibition | y-command | d-box | v-punch`
- `yol dubogal vabuvul.` (the same turn with `yul` missed) → `y-command | d-box | v-punch`
- `yol vabuvul dubogal.` → `y-command | v-punch | d-box`
- Reader: `yol dubogal vabuvul.` and `yol vabuvul dubogal.` give the same reading, `frame force edge:force "yol"` and `claim verb vabuvul | d dubogal`.
- `yul dubogal vabuvul.` with `yul` missed leaves `dubogal vabuvul.` → `d-box | v-punch`, a statement body.
- `yul yal zayan dubogal vabuvul.` with `yul` missed leaves a statement.

So the item is right. The owner's claim holds for a single `yul`, and for a stack whose second word is `yal` or `yel`. It fails for `yul yol` and `yul yom`, the pair the sentence is written for: with `yul` missed, `yol` is still there, and `yol dubogal vabuvul.` is a grammatical command to punch the box. All that is left to warn the listener is the late verb, which is not a command's default order.

`find-english.mjs` phrases tried: *sounds like a command* (first hit: `#stacked-acts`), *order to act* and *act word gets lost* (no hit on an act word). No other page makes the claim.

**Options:**

- (a) Cut the clause. The learner reads only the order rule: "So a prohibition that sounds like a command still keeps its verb late."
- (b) Replace the clause with what does hold. The learner reads that a missed `yul` leaves a command, and that its late verb is the sign that a word was lost.
- (c) Make the claim true by changing the language: reject a command word before a body with a late verb. This bans `yol dubogal vabuvul.`, which the owner allows ("the body can come in any order"), and it needs a parser change. The only cost it removes is the misheard sarcasm of one pair.

**Recommendation:** (b) (medium). The learner who uses `yul yol` should know that the pair is the one stack where a lost first word reverses the act, and (b) is the only option that says so. (a) removes the false claim and leaves that risk unsaid. The sentence in (b) follows from the owner's "if a listener misses it, the order still tells them which act you meant", but the owner does not state it for stacks, so it is the user's to accept.

**If accepted:** replace the sentence with:

> So a prohibition that sounds like a command still keeps its verb late. That matters most for `yul yol`: if the listener misses the `yul`, what's left is `yol dubogal vabuvul.`, which is still a command. Only its late verb, which is not a command's default order, shows that a word was lost.

The agent summary gains: *`yul yol` with `yul` missed = still a command (`yol dubogal vabuvul.`); only the late verb shows the loss*. Forms checked: `yul yol dubogal vabuvul.` and `yol dubogal vabuvul.` parse (lines above), also with `--at more-turn-words#stacked-acts`.

### social-ties.md

#### social-ties.md `#genitive` and sakes.md `#personal-possession`: the owner after `gegunum`, `/b/` or a `bl-` word (G3 write-up 5)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The premise no longer holds for the two pages named. Commit `8651b3da` (grammar-gaps 3c, 2026-12-01) changed both to the parser's side:

- social-ties.md `#genitive`, table: "legal ownership (*the dog Azozon owns*) | `gegunum` + a `bl-` word", and below it: "For ownership, B goes in a `bl-` word right after `gegunum`, the same pair as `gewem` *like* and its model".
- sakes.md `#personal-possession`: "use `gegunum` plus a `bl-` word for the owner", with `zanal gegunum blazozon.`

Two other pages still say `/b/`:

- of-relations.md `#of-relations`, the bullet list near its end: "Ownership is `gegunum` + `/b/`".
- english.md `#of`, table: "legal ownership (*the dog Azozon owns*) | **`gegunum`** + `/b/`".

Probe:

- `zodozel gegunum blazozon.` → `z-dog | [g-ownership | bl-Azozon]`
- `zodozel gegunum bazozon.` → `ERROR … a body with no verb and no subject + predicate is a short reply, and a short reply needs a sentence before it to answer`
- `zodozel gegunum blazozon veruvol.` → `[z-dog | [g-ownership | bl-Azozon]] | v-run`; reader: `z zodozel {adjective slot:adj gegunum of blazozon (named)}`
- `zodozel gegunum bazozon veruvol.` → `[z-dog | g-ownership] | b-Azozon | v-run`; reader: `claim verb veruvol | z zodozel {adjective slot:adj gegunum} | b bazozon (named)`
- `zodozel gewem blazozon veruvol.` → `[z-dog | [g-like | bl-Azozon]] | v-run`
- `zanal gegunum blazozon.` → `z-book | [g-ownership | bl-Azozon]`

Which side changes: the pages, and the two named ones already have. This is not a case for the decision of 2026-12-02, because the parser does not read a `/b/` word as the owner. With a verb, `bazozon` is the verb's own `/b/` role (who receives), and `gegunum` is left with no owner: the fourth probe line says *an owned dog runs to Azozon*, not *Azozon's dog runs*. That clash is the cost of a `/b/` owner, and the `bl-` word avoids it, as it does after `gewem`.

`find-english.mjs` phrases tried: *owns*, *legally*, *legal ownership*. They return social-ties.md `#genitive`, sakes.md `#personal-possession`, english.md `#of`, list-structure.md (whose examples use `gegunum blahelan`), and say-people-places.md, which names `gegunum` with no letter.

**Settled by owner:** social-ties.md `#genitive`: "For ownership, B goes in a `bl-` word right after `gegunum`". The AP unit changes the two stragglers:

- of-relations.md `#of-relations`: "Ownership is `gegunum` + `/b/`" becomes "Ownership is `gegunum` + a `bl-` word (`zodozel gegunum blazozon`)". The link after it stays.
- english.md `#of`: the cell "**`gegunum`** + `/b/`" becomes "**`gegunum`** + a `bl-` word".

Forms checked: `zodozel gegunum blazozon.` parses (line above).

### spans.md

#### spans.md `#asides-th`: what an aside around one word adds (G3 write-up 6)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text. Option (c), a reading for an `/h/` word alone in a `th(…)` aside, is not taken.

**Found:** The premise has changed. Commit `d5dd19de` (grammar-gaps 3b, 2026-12-01) took `th(hugowul)` off the page. The first example of `#asides-th` is now `zazozon vowurol th(zemem gelazem).`, and Practice, English → Ageben 6 is now `zalazun vowurol hugowul th(zazozon vudurol).`, with a plain `hugowul` and a clause in the aside. That commit also added what each letter's aside adds: "An `h(…)` aside adds a side detail of the action (how, where, when), as an adverb would, where `th(…)` adds a remark about the whole claim (what goes with it, why you say it)."

What is left is narrower. The page says: "A one-word comment with nothing to package needs no aside. Write a plain word with that role letter: `zazozon vowurol hugowul.`" It does not say whether an aside around one word is allowed, or what it would then mean. The same section teaches one, `zodozel g(gerulol) vowurol.` (*The dog (it is red) walks*), and says how it differs from the plain adjective: the aside adds something about a noun the listener already has, and the plain adjective can pick out which one. For `/h/` and `/th/` the page states no such difference. It does state the general one: "That's why you can drop the aside and the sentence means the same."

Probe:

- `zazozon vowurol hugowul.` → `z-Azozon | v-walk | h-quiet`; reader: `claim verb vowurol | z zazozon (named)` with `detail adverb unit:h hugowul` on the claim
- `zazozon vowurol h(hugowul).` → `z-Azozon | v-walk | h-ASIDE[h-quiet]`; reader: `detail aside unit:writingSpan h(hugowul)`, and under it a reading of its own, `claim verb -` with `detail adverb unit:h hugowul`
- `zazozon vowurol th(hugowul).` → `z-Azozon | v-walk | th-ASIDE[h-quiet]`; reader: the same nested reading under a `th(hugowul)` aside
- `zazozon vowurol th(thevemem).` → `z-Azozon | v-walk | th-ASIDE[th-doubt]`
- `zodozel g(gerulol) vowurol.` → `[z-dog | g-ASIDE[g-red]] | v-walk`

The parser takes an aside around one word under every aside letter. The reader keeps the word inside the aside's own reading and out of the outer claim. The page states no cost for the form.

`find-english.mjs` phrases tried: *aside* (first hit: `#asides-th`), *side comment* and *needs no aside* (no hit on an aside). No other page says what one word in an aside adds.

**Options:**

- (a) Leave the page. The learner reads *needs no aside* next to `g(gerulol)` and can't tell whether `h(hugowul)` is an error or a second way to say it.
- (b) Add one sentence after *needs no aside*: an aside around one word is allowed, and it makes the word a side comment that can be dropped, where the plain word is part of the claim. Show it with `h(hugowul)`.
- (c) (b), and also say what `th(hugowul)` means: an `/h/` word alone in a `th(…)` aside, a remark on the whole claim that has no verb to describe. No page gives that fragment a reading, so this option needs one from the user.

**Recommendation:** (b) (medium). The page states no cost and the parser reads the form, so under the decision of 2026-12-02 the page allows it. The sentence in (b) applies the page's own general rule (an aside can be dropped) and its `g(gerulol)` contrast to `/h/`. Whether *part of the claim* against *side comment* is the right contrast for an adverb is the user's call; the reader's nested reading supports it. Not (c): `th(hugowul)` was removed from the page on purpose, and its reading is not stated anywhere.

**If accepted:** after "Write a plain word with that role letter: `zazozon vowurol hugowul.`", add:

> You may still put one word in an aside. `zazozon vowurol h(hugowul).` (*Azozon walks (quietly)*) gives *quietly* as a side comment that you could drop, where the plain `hugowul` is part of what you claim.

The agent summary gains: *one word may still go in an aside: `h(hugowul)` = a droppable side comment; plain `hugowul` = part of the claim*. Form checked: `zazozon vowurol h(hugowul).` → `z-Azozon | v-walk | h-ASIDE[h-quiet]`, also with `--at spans#asides-th`.

### scope-islands.md

#### scope-islands.md `#scope-islands`: what `gul` reaches without braces (G4 write-up 1)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page shows `zodozel gerulol { gamezem gul } gal vowurol.` and says that only *not small* is grouped, but it never says what the sentence means with the braces left out. The parser gives `zodozel gerulol gamezem gul gal vowurol.` → `[z-dog | [[g-red | g-small | g-not] | g-and]] | v-walk`, and the reader gives `list gal(list gul(gerulol, gamezem))`. So `gul` closes both adjectives as a denied pair, and `gal` is left with that pair as its only member. `find-english.mjs 'neither red nor small'` finds the same pattern in list-structure.md `#fence-nesting` (`gerulol gamezem gul gelazem gal`, *big, and neither red nor small*).

**Settled by owner:** list-structure.md `#fence-nesting` ("`gul` closes *red* and *small* as a denied pair"), with set-joins.md `#exclusivity-and-denying-a-whole-list` ("Without it, `zul` denies each item").

**If accepted:** after the brace example, add: "Without the braces, `gul` would close every adjective before it and deny each one: `zodozel gerulol gamezem gul vowurol.` is *A dog that is neither red nor small walks.*" Checked `--at scope-islands#scope-islands`: `[z-dog | [g-red | g-small | g-not]] | v-walk`, no learning-order line. The sentence drops the trailing `gal`, which would have only one member to join.

#### scope-islands.md `#scope-islands`: why the binder comes second in the `/b/` island (G4 write-up 3)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The binder table says "prefer first in the island; see the `/b/` exception below", and the example `zazozon { balazun hogugem } vezuyol.` is introduced with "In this island the binder comes second, after the recipient." The page gives no reason and states no cost for the other order. The parser accepts both: `{ balazun hogugem }` → `SCOPE[b-Alazun | h-possibility]`, and `{ hogugem balazun }` → `SCOPE[h-possibility | b-Alazun]` (also clean `--at scope-islands#scope-islands`). The reader gives the two the same reading: `claim verb - | b balazun (named)` with `detail adverb unit:h hogugem`. docs/meta/realizer.md writes the island binder first, "`zazozon { hogugem balazun } vezuyol.` for `{ balazun hogugem }`", so the page's example does not come back in its own order. design-decisions.md has no entry on the order. A hosted partner is a `bl-` word, so `hogugem balazun` cannot be heard as a host and its partner.

**Options:**
- (a) Show the binder first. The learner reads `zazozon { hogugem balazun } vezuyol.`, the table loses "see the `/b/` exception below", and one sentence says the other order means the same.
- (b) Keep the binder second and add a reason. No owning page states one, so the user would have to supply it.
- (c) Keep the example as it is and replace "the binder comes second" with "the binder may come after the recipient; `{ hogugem balazun }` says the same."

**Recommendation:** (a) (high). The learner keeps one rule, binder first, with no exception to remember. The page states no cost for either order, and the parser accepts both, so under the 2026-12-02 decision the page allows both.

**If accepted:** the example becomes `zazozon { hogugem balazun } vezuyol.` with gloss `z-Azozon | SCOPE[h-possibility | b-Alazun] | v-tell` and the same English. The sentence before it becomes: "A recipient is a plain `/b/` (extra nouns (`/clause#extra-nouns`)), so it can share an island with an adverb. The binder may also follow the recipient: `{ balazun hogugem }` says the same." The table cell becomes "frames that chunk (prefer first in the island)". The Agent summary's `zazozon { balazun hogugem } vezuyol.` changes with it.

### spans-as-words.md

#### spans-as-words.md `#span-noun`: a translated example of `dwudel` after a span (G4 write-up 2)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page says "`dwudel` is another one of what the span holds" and gives no example. Parser: `zazozon d<kimchi> vayebel. zalazun dwudel vayebel.` → `z-Azozon | d-OPAQUE["kimchi"] | v-see . z-Alazun | d-←episode-patient.same.new | v-see`. Reader: `frame binder slot:newMember "dwudel" hosted pronoun dwudel -> literal d<kimchi>`. `find-english.mjs 'another one'` finds only the plain-noun examples in pronouns.md `#a-new-one` (`zazozon dugedel vayebel. zalazun dwudel vayebel.`, *Alazun sees one too*).

**Settled by owner:** pronouns.md `#a-new-one` ("a new thing, of the kind the pointer reaches").

**If accepted:** after the `dwudel` sentence, add this example, which mirrors the page's own inline `dwuder` sentence (passes `--at spans-as-words#span-noun`):

> `zazozon d<kimchi> vayebel. zalazun dwudel vayebel.`
>
> z-Azozon | d-OPAQUE["kimchi"] | v-see . z-Alazun | d-←episode-patient.same.new | v-see
>
> "Azozon saw kimchi. Alazun saw some too." (different kimchi)

One point stays open, and the example avoids it. After a cite (`zalazun d[azozon] vezuyol. zahelan dwudel varuyol.`) the reader gives `dwudel -> quote d[azozon]` as a new member, but no owning page says what a new one of a quote is. The example should use the loan word and claim nothing about a cite.

### number-markers.md

#### number-markers.md `#number-endings`: a when-unsure rule beyond the `-l` default (G4 write-up 4)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text.

**Found:** The page calls `-l` "the default" and says "Use `-m` when the number is rough or not meant literally." It does not say which ending to pick when the speaker cannot tell whether a figure is exact. Its cue column says "`-l` stands behind the amount" and "`-m` leaves the hold open". The parser marks the ending (`dragem` → `d-three.about`), and docs/meta/interpreter.md says a `number` term keeps it as its `ending` value (`-l` exact, `-m` about). A number said again with `-l` is a second unlinked term (`zalazun dragel vayebel. zazozon dragel vayebel.` → `d number dragel` twice), and with `-r` it links (`d pronoun drager -> number dragel`, `link anaphor anaphor:number`). `find-english.mjs 'about three'` finds only the english.md row "`-m` / `~` approximate amount (*about three*)", which gives the meaning and no rule. docs/meta/grammar-docs.md asks a page to "say which form to use when the reader cannot tell which fits ... wherever the page or the page that owns the subsystem states it", and no page states one here.

**Options:**
- (a) Leave it. The learner reads only that `-l` is the default.
- (b) Add a rule for `-l` against `-m`: when you would not stand behind the exact figure, use `-m`, because `-l` claims it.
- (c) Add (b) and a rule for `-r`: when you are not sure the earlier number is still in reach, say the number again with `-l`. The reader shows that this states the number afresh and links nothing, so it never points at the wrong number.

**Recommendation:** (b) (medium). It is the one choice a learner meets on almost every count, and it restates the page's own cues as a rule. (c) is safe too, but the page already says what `-r` needs.

**If accepted:** after "Use `-m` when the number is rough or not meant literally", add: "When you are not sure a figure is exact, use `-m`: `-l` claims the exact number, and `-m` claims only that it is near." The page's `zahelan dodoralx gragem vayebel.` already shows the form (clean `--at number-markers#number-endings`).

#### number-markers.md `#parts-of-speech-on-numbers`: what a bare `/z/` number counts (G4 write-up 5)

**Decided 2026-12-02 (user):** (c) as recommended; apply its **If accepted:** text.

**Found:** The example `zragel vezuvel.` is translated "Three are sleeping", which counts unnamed things. The table row for `/z/` says "the value, code, or rank as subject", which is the number itself. The page does not say which, or how the listener knows what the three are. Parser: `z-three | v-sleep`. Reader: `claim verb vezuvel | z number zragel`, a bare number term. After a named group the reader links nothing: `zogozelx vehohel. zragel veruvol.` gives `z number zragel` with no link to the cats. `find-english.mjs 'three of them'` finds say-amounts.md `#denominator-portion-of-what`: "For a count out of a group already named (*three of them*), resume the group and give the count", `zogozelx vehohel. zogozerx gragel veruvol.`

**Options:**
- (a) Say it counts things the sentence does not name. The learner reads: "A number on `/z/` is that many of something the sentence does not name. For three of a group you already named, resume the noun and count it: `zogozerx gragel`."
- (b) Say it is the value itself, and change the example's English to fit the table (*Three is sleeping* makes no sense, so the example would need a new verb).
- (c) Say both, as the page already implies: the word names an amount and no thing, so it is three of something left to context or the value three itself, and a named group needs the resumed noun.

**Recommendation:** (c) (medium). It matches what the reader holds, a number term with no link, and it keeps both the example and the table true. The second half is stated by say-amounts.md; the first half is a reading the user should confirm.

**If accepted:** after the `zragel vezuvel.` example, add: "A number on `/z/` names an amount and nothing else. The listener takes it as three of something the context supplies, or as the value three itself. It does not point back to a noun: for *three of them*, resume the noun and count it, as in `zogozelx vehohel. zogozerx gragel veruvol.` (*The cats sit. Three of them run.*)" Checked `--at number-markers#parts-of-speech-on-numbers`: `z-cat-x | v-sit . [z-←cat-x | g-three] | v-run`, no learning-order line.

### number-roles.md

#### number-roles.md `#number-as-degree` and `#number-as-stance-by-marker`: why `w#N` and `th#N` start at 2 (G4 write-up 6)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** `#number-as-degree` says "`w#N` (N from 2)" with no reason. `#number-as-stance-by-marker` says "The count starts at 2. `th#1` is not used, because first-hand is a channel word", but its table says "(N from 2)" well before that, with no reason beside it. `find-english.mjs 'second biggest'` finds comparative-arity.md `#place-on-a-scale`, which states the reason for `w#N`: "Use it from *second* on, because first place is the plain superlative." `'third-hand'` finds evidentiality.md `#hand-depth`. The parser rejects both: `zazozon zol wrobal gelazem.` → `ERROR wrobal: a number on /w/ is the how-much blank, barely / almost, or an ordinal place on a scale (wrodol)`, and `zalazun vowurol throbal.` → `ERROR throbal: th#N counts the hands between the event and you, from 2 ... first-hand is a channel word — evidentiality.md#hand-depth`. unassigned-reserved.md lists `w#1` as open ("English never says *the first biggest* (first place is the plain superlative)") and `th#1` as closed under D-38 ("first-hand is a live look or a memory, and the channels keep those apart").

**Settled by owner:** for `w#N`, comparative-arity.md `#place-on-a-scale` ("first place is the plain superlative"); number-roles.md `#number-as-degree` already shows that superlative, `zazozon zol gelazem`. For `th#N`, evidentiality.md `#hand-depth` and D-38.

**If accepted:** in `#number-as-degree`, after the example, add: "The count starts at 2, because first place is the superlative itself: `zazozon zol gelazem`, with no number." In `#number-as-stance-by-marker`, replace "`th#1` is not used, because first-hand is a channel word" with: "`th#1` is not used. First-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." Both words pass `--at number-roles#number-as-stance-by-marker` (`th-LIVE`, `th-MEMORY`), and `zazozon zol gelazem.` parses as `[z-Azozon | z-rank/more | g-big]`.

#### number-roles.md `#number-as-interjection-by-marker`: a `/y/` number before a clause (G4 write-up 7)

**Decided 2026-12-02 (user):** (c) as recommended; apply its **If accepted:** text.

**Found:** The page says the shout sits "before the act word, when a clause follows" and shows every shout alone (`yragel`, `y_3`, `yrobal`). `find-english.mjs 'three more'` finds only `yragel.` in the practice. The parser accepts a clause after it: `yrobal zahelan vrobal.` → `y-1st | z-Ahelan | v-1st`, and with an act word `yrobal yel zahelan vrobal.` → `y-1st | y-question | z-Ahelan | v-1st`. Reader: `frame attitude edge:interjection "yrobal"` and then `claim verb vrobal | z zahelan (named)`. Both pass `--at number-roles#number-as-interjection-by-marker`.

**Options:**
- (a) One block example with no act word: `yrobal zahelan vrobal.` *First! Ahelan comes in first.* It reuses the rank verb from the first section.
- (b) One example with a written act word, so the learner sees the shout before it: `yrobal yel zahelan vrobal.` *First! Did Ahelan come in first?*
- (c) Both: (a) as the block example and (b) inline after it.

**Recommendation:** (c) (medium). (a) shows the common case, and only (b) lets the learner see "before the act word".

**If accepted:** after the sentence on `ru` and `ro`, add:

> `yrobal zahelan vrobal.`
>
> y-1st | z-Ahelan | v-1st
>
> "First! Ahelan comes in first."

and then: "When the act word is written, the shout comes before it: `yrobal yel zahelan vrobal.` (*First! Did Ahelan come in first?*)"

#### number-roles.md `#number-as-degree`: whether *twice as big* uses the `/h/` factor (G4 write-up 8)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The page says "a factor goes on `/h/` (`hradol` *twice*)" and does not say where the factor stands or which join it needs. `find-english.mjs 'twice as big'` finds comparative-arity.md `#factor`: `zazozon zalazun zoel gelazem hradol.`, "Azozon is twice as big as Alazun." The parser rejects the factor in the `/w/` position: `zazozon zol hradol gelazem.` → `ERROR zol hradol: the /h/ after a rank join is a manner word`. comparative-arity.md also says: "After `zol`, a number `/h/` is not a factor; it is an ordinary *N times* on the clause."

**Settled by owner:** comparative-arity.md `#factor`. Yes: *twice as big* is the equative `zoel`, its adjective, and then `hradol`.

**If accepted:** replace the last sentence of the section with: "A count or a fraction on `/w/` (`w+3`) is not used. For *twice as big*, the factor is the `/h/` number `hradol`, placed after the adjective of an equative (factor (`comparative-arity.md#factor`))." The full sentence cannot be shown here: `--at number-roles#number-as-degree` reports `learning-order sentence.npJoinClose.factor → comparative-arity.md#factor (taught after number-roles.md#number-as-degree)`. The AP unit should check that the forward link passes the build, and drop the link and keep the prose if it does not.

#### number-roles.md `#number-as-discourse-marker-by-marker`: a when-unsure default for the `/x/` markers (G4 write-up 9)

**Decided 2026-12-02 (user):** settled by owner; apply the **If accepted:** text.

**Found:** The section gives four markers and no rule for a speaker who cannot tell whether a point corroborates or stands alone. It already says "Ordinary *firstly* / *secondly* is `x#N`" and calls `ro` the "neutral point N ... no independence framing". Parser: `xrodol zazozon veruvol.` → `x-2nd | z-Azozon | v-run` (clean at stage). `find-english.mjs 'firstly'` finds no sentence, and `'point 2'` finds only this section's `x#N` example and its practice line (`xrodol zazozon vehohel.`); no page states a default beyond them.

**Settled by owner:** number-roles.md `#number-as-discourse-marker-by-marker` itself (the `ro` row).

**If accepted:** after "Ordinary *firstly* / *secondly* is `x#N`" and its example, add: "When you are not sure how a point stands toward the others, use `x#N`. It numbers the point and claims nothing more."

### digitless-exponents.md

#### digitless-exponents.md `#digitless`: no example for `blral` / `blrul` (G4 write-up 10)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page defines "`blral` is *later* and `blrul` is *earlier*" right after a channel and shows neither in a sentence. The logged reason was that channels come on a later page. That holds for only some channels. `--at digitless-exponents#digitless` gives `zalazun thebam blral vudurul.` a `learning-order overlay.ebam.th → evidentiality.md#evidentiality` line, but `zazozon thevum blrul vowurol.` → `z-Azozon | [th-MEMORY | bl-earlier] | v-walk` is clean, and so is `zuwen thagom blral vowurol.` → `z-speaker | [th-plan-itinerary | bl-later] | v-walk`. Reader: `frame stance overlay:evidential:th "thevum" hosted number blrul member channel`. `thevum blral` is rejected ("MEMORY takes only an earlier offset"). `find-english.mjs 'earlier'` finds the owner, evidentiality.md `#forecast`, whose examples (`thubom blral verulal.`, `thubom blrul verulal.`) are all on channels taught later; `'later'` finds only the `bral` time scale in bars.md and comparative-arity.md.

**Options:**
- (a) Add one example on MEMORY: `zazozon thevum blrul vowurol.` *I saw Azozon walk earlier.* The learner sees `blrul` at work; `blral` stays a definition until the forecasts page.
- (b) Add (a) and `zuwen thagom blral vowurol.` *I plan to walk later.* This shows both words, but `thagom` is PLAN, and evidentiality.md says PLAN is "what you intend, no channel", so the page's "right after a channel" would need rewording.
- (c) Add no example and say where the two are used (the forecasts section, a later page).

**Recommendation:** (a) (medium). The learner gets a real sentence on a word already known, and the page's wording stays true. (b) is worth taking only if the user wants "channel" on this page to cover PLAN.

**If accepted:** after the `blral` / `blrul` paragraph, add:

> `zazozon thevum blrul vowurol.`
>
> z-Azozon | [th-MEMORY | bl-earlier] | v-walk
>
> "I saw Azozon walk earlier."

#### digitless-exponents.md `#group-separator`: the lead gives no when-to-use (G4 write-up 11)

**Decided 2026-12-02 (user):** settled by owner; the new lead keeps the `5e3,860` form. Decided with it (user, 2026-12-02): a group with no exponent that is not the last counts in thousands, as English commas do, so `g+5,860` is also 5860 and `g+12,345,678` is 12,345,678; a group with an exponent is still added as today (`g+5e3,860`). In a run of such groups, each group after the first has exactly three digits: `g+1,5` is rejected, because it reads as a decimal comma (*1.5* is `g+1.5`). KA makes the code change and adds this to the lead, with `g+5,860` as the example.

**Found:** The lead says "When a number has more than one digit group, you say each comma aloud as `the`" and never says when a number has more than one group. The parser takes a long count either way: `g+5860` → `g-5860` and `g+5e3,860` → `g-5e3,860`. number-markers.md, under *Writing (preferred shorthand)* › *Body*, states the rule: "For long values, break into digit groups of at most three mantissa digits; all groups still sit in one word after a single marker." The section itself gives the other two uses: a code's commas "stand where English writes the hyphens", and on a rank a comma opens a place within a place. `find-english.mjs '5860'` finds only this section's `g+5e3,860` example and table row.

**Settled by owner:** number-markers.md `#writing-preferred-shorthand` (the *Body* paragraph), with this section's own code and nested-rank text.

**If accepted:** open the section with: "A long count is broken into groups of at most three digits, where English writes its commas (*5,860*). A code is broken into its fields, and a rank takes a comma only for a place within a place (below)." The current first sentence follows it.

One thing the AP unit should not settle: `g+5,860` also parses (`g-5,860`), and the page's own counts put an exponent on every group but the last (`g+5e3,860`). No page says whether `g+5,860` is the same 5860. The new lead should keep the page's `5e3,860` form.

### measures-and-percent.md

#### measures-and-percent.md `#measure-phrases`: a price example on `heham` (G4 write-up 12)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. KA moves the anchor of `hUnitRule.G` and adds the example.

**Found:** The page says in prose "For a price (*for five grams*), put the same measure phrase in a `bl-` word after the exchange word `heham`" and shows no sentence. The parser reads one: `zazozon danal heham bluberem grazal veham.` → `z-Azozon | d-book | [h-in-exchange-for | [bl-gram | g-five]] | v-convertibility`. Reader: `detail relation overlay:exchange:h heham of bluberem {amount slot:hosted grazal}`. With `--at measures-and-percent#measure-phrases` it reports `learning-order sentence.hUnitRule.G → dated-channel.md#counting-from-now (taught after measures-and-percent.md#measure-phrases)`. The cause is the rule's anchor in `src/parse/constructions.ts`: `"hUnitRule.G": { anchor: "dated-channel.md#counting-from-now", summary: "amount on a hosted /b/ (signed offset)" }`. So this page states the rule in prose while the rule's teaching anchor is a later page. `find-english.mjs 'for five grams'`, `'buy'` and `'in exchange for'` find `heham` only with a plain noun (relations.md `#exchange`, say-people-places.md `#buy-sell`).

**Options:**
- (a) Add the block example here and move the anchor of `hUnitRule.G` to `measures-and-percent.md#measure-phrases`. The learner sees the price sentence where the rule is stated. The dated-channel page comes later, so its offset examples still pass. This is a one-line code change, for a code unit.
- (b) Keep the prose here and put the price example on a later page (dated-channel.md, or say-people-places.md `#buy-sell`). The learner reads the rule here with nothing to copy.
- (c) Cut the price sentence from this page and teach the price on the later page.

**Recommendation:** (a) (high). measures-and-percent.md owns measure phrases, and it already teaches this use; the anchor is what lags.

**If accepted:** after the price sentence, add:

> `zazozon danal heham bluberem grazal veham.`
>
> z-Azozon | d-book | [h-in-exchange-for | [bl-gram | g-five]] | v-convertibility
>
> "Azozon trades a book for five grams."

The order of the words follows relations.md `#exchange` (`zazozon danal heham blohowel veham.`).

#### measures-and-percent.md `#percent-and-percentage-points`: `yu` on a noun (G4 write-up 13)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page gives `gradoyul` as a bare word (*two percentage points*) and never puts a `yu` number on a noun or in a sentence. For a change it sends the learner to the unit `oduru` (`zuderem bodurum gradol vabuhom.`). The parser accepts `yu` wherever it accepts `yo`: `zuderem gradoyul vabuhom.` → `[z-cost | g-2yu] | v-rise`, `zabuhom gradoyul vuzuvem.` → `[z-rise | g-2yu] | v-exist`, both clean `--at measures-and-percent#percent-and-percentage-points`. Reader: `z zuderem {adjective lexReading:number gradoyul}`, the same shape as `yo`, so nothing in the reading tells the two apart but the syllable. `find-english.mjs 'percentage points'` finds only the `oduru` sentence and the table row. say-amounts.md says only that "`yu` likewise names a ÷100 magnitude, framed as *points*". No page says what a `yu` number means on a noun.

**Options:**
- (a) Teach it on the noun for the change: `zabuhom gradoyul` is *a rise of two percentage points*. The learner gets a second, shorter way beside the `oduru` phrase. This is a new stated reading.
- (b) Teach it on the noun for the rate, parallel to `yo`: `zuderem gradoyul` would be *two points of the cost*. English has no such phrase, so the learner gains little.
- (c) State no noun reading: say that `yu` is the written and spoken figure (`g+2%*`, `gradoyul`) and that in a sentence the points go in the `oduru` phrase.

**Recommendation:** (a) (low). It gives the form a job a learner would reach for, but it settles a reading no owner states, so the user decides. If the user declines, (c) says honestly what the page teaches today.

**If accepted:** after the `oduru` example, add: "On the noun for the change itself, `yu` gives its size: `zabuhom gradoyul vuzuvem.` is *There is a rise of two percentage points.*" Gloss: `[z-rise | g-2yu] | v-exist`.

#### measures-and-percent.md `#measure-phrases`: a translation of the `gozerom g+2` modifier row (G4 write-up 14)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. Option (c), the hosted `gelazem blozerom g+2`, is not taken. The orchestrator logs the reader gap (a `/ɡ/` unit + number read as two adjectives) in `TODO.md`.

**Found:** The table row "`gozerom g+2` after a noun | modifier on a noun | rare; prefer unit as `/b/` or a freestanding noun phrase" has no English. The parser reads the form flat: `zodozel gozerom g+2 vowurol.` → `[z-dog | g-meter | g-two.short] | v-walk`. The reader does not make a measure of it: `zodozel {adjective slot:adj gozerom; adjective lexReading:number gradol}`, two separate adjectives on the dog. In `/b/` it does: `zodozel bozerom gradol vowurol.` → `b bozerom {adjective lexReading:number gradol}`. With `-x` on the noun the form is open two ways: `zodozelx gozerom gradol` could be *two-meter dogs* or *two dogs*. The row's advice also changes the meaning, because a `/b/` measure belongs to the clause (*the dog walks two meters*). `find-english.mjs 'two-meter'`, `'meters tall'`, `'meters long'` and `'two meters'` find no doc sentence in which a measure describes a noun. One form the parser and reader do group is a measure hosted by an adjective: `zodozel gelazem blozerom gradol vowurol.` → `[z-dog | [g-big | [bl-meter | g-two]]] | v-walk`, reader `gelazem of blozerom {amount slot:hosted gradol}`. No page teaches it.

**Options:**
- (a) Translate the row as it stands: `zodozel gozerom g+2`, *a two-meter dog*. The learner can read the row. The reader's two-adjective reading goes to TODO.md as a gap.
- (b) Cut the row. The page calls it rare, the reader has no measure reading for it, and the form is open two ways on a plural noun. The learner loses the only noun-modifier form the page names.
- (c) Replace the row with the hosted form, `gelazem blozerom g+2` *two meters big*. The parser and reader both group it, and it is closed on a plural noun. This teaches a form no owner states, so the user decides.

**Recommendation:** (a) (medium) now, and (c) put to the user as the better long-term row (low, since it is a new taught form). (a) costs the learner nothing and fills the gap; the page's "rare" already steers them away.

**If accepted:** the row's English cell becomes "*a two-meter dog* (`zodozel gozerom g+2`); rare; prefer unit as `/b/` or a freestanding noun phrase", and the sentence under the table becomes: "The third row puts the unit in `/ɡ/` after another noun (`zodozel gozerom g+2`, *a two-meter dog*), and that is rare." Checked `--at measures-and-percent#measure-phrases`: clean. For the orchestrator: a TODO.md line that the reader gives `/ɡ/` unit + number as two adjectives on the head noun, with no measure grouping.

#### measures-and-percent.md `#measure-phrases`: what a `bl-` word on an amount says (FX4 write-up 1)

**Decided 2026-12-02 (user):** (c) as recommended; apply its **If accepted:** text. No page edit: the `bl-` word on an amount comes off the **Design authority** line, and comparative-arity.md `#factor` keeps its sentence.

- **Found:** the page says *The amount itself hosts nothing, so no `bl-` word comes after it. A plain `/b/` word there is the recipient*, and the Agent summary repeats it. **Design authority** allows the form with the parser's reading, but that reading is a shape with no meaning any page states, so the example it calls for has no translation the unit can write without inventing one. The page states no cost for the ban. The same sentence stands on comparative-arity.md `#factor` (*The factor hosts nothing, so no `bl-` word comes after it*), which is on no unit's list.
  - `zazozon duberem grazal blalazun varal.` → `z-Azozon | [d-gram | [g-five | bl-Alazun]] | v-pay`; reader: `claim verb varal | z zazozon (named) | d duberem {adjective lexReading:number grazal of blalazun (named)}`. The name is a bare `hosted` thing under the number, with no relation and no frame, and the verb has no recipient.
  - `zazozon duberem grazal balazun varal.` → `z-Azozon | [d-gram | g-five] | b-Alazun | v-pay`; reader: `… d duberem {adjective lexReading:number grazal} | b balazun (named)`. This is the page's own *Azozon pays Alazun five grams*.
  - `zazozon duberem grazal bledudal varal.` → `z-Azozon | [d-gram | [g-five | bl-tea]] | v-pay`; reader: `… {adjective lexReading:number grazal of bledudal}`, the same bare `hosted`.
  - The owner of `bl-`, clause.md `#extra-nouns`, says the `bl-` word *completes the relation* its host names (`hewem blazozon` *like Azozon*). A number names no relation, and no page says what completing one would mean. `node scripts/find.mjs --seq 'role=g,marker=.+' 'role=bl'` finds 0 doc examples.
  - So the parser's reading looks like a misread of what the writer most likely means: someone who writes `grazal blalazun` after *pays* means the one paid, and the reading drops the recipient and ties the name to *five*.
  - `find-english.mjs` phrases tried: *grams of*, *meters of*, *five of*, *of them*, *two of the* (each finds only the plain measure and count examples, and say-amounts.md `#denominator-portion-of-what`, which uses a resumed noun, `zogozerx gragel`); *cup of*, *kilo of* (no entry).

- **Options:**
  - (a) Allow it and teach only its shape. The learner reads that a `bl-` word after the amount is locked to the amount, so it is never the recipient, and that the sentence then names no one who is paid. The example's translation has to drop the name or hedge it (*Azozon pays five grams, the five being tied to Alazun*), so the learner sees a well-formed sentence the page cannot say the meaning of.
  - (b) Allow it and give it a meaning. The nearest one English has is the stuff measured, *five grams of tea* (`duberem grazal bledudal`). The learner then has two ways to say it, since the page's third table row already gives the unit as a modifier (`zazozon dedudal guberem grazal varal.` → `z-Azozon | [d-tea | g-gram | g-five] | v-pay`), which the page calls rare. This is a new reading: it needs a line in clause.md `#extra-nouns` (a number as a host) and a row in the reader for the hosted noun, and `grazal blalazun` would then be *five grams of Alazun*.
  - (c) Keep the page as it is and take the form off the **Design authority** line. The learner keeps the one rule the paragraph teaches: the one paid is a plain `/b/` word, and nothing follows the amount. The parser goes on accepting a sentence the page calls wrong, as it does today; rejecting it would be a parser change with its own unit.
  - (d) As (a), but say outright that the form has no reading yet: the page keeps *use a plain `/b/` word for the recipient* and adds that a `bl-` word there parses but says nothing a reader can use.

- **Recommendation:** (c) (medium). The paragraph exists to stop one mistake, the recipient written as `bl-`, and (a) and (d) turn that into a sentence the learner may write but cannot translate. (b) is the only option that gives the learner something new to say, and is the better choice if *five grams of tea* is wanted as a second form; it is a design decision and a reader change, so it is not this unit's to make.

- **If accepted:**
  - (c): no page edit. Drop *a `bl-` word on an amount (measures-and-percent.md)* from the **Design authority** line.
  - (a) or (d): replace *The amount itself hosts nothing, so no `bl-` word comes after it. A plain `/b/` word there is the recipient:* with *A `bl-` word right after the amount is locked to the amount, so it is not the recipient. The recipient is a plain `/b/` word:*, keep the page's example `zazozon duberem grazal balazun varal.`, and add after it the block `zazozon duberem grazal blalazun varal.` / `z-Azozon | [d-gram | [g-five | bl-Alazun]] | v-pay`, with the translation the user rules. Update the Agent summary's *The amount hosts nothing → no `bl-` word after it* to match. comparative-arity.md `#factor` needs the same ruling for its sentence.
  - (b): the block `zazozon duberem grazal bledudal varal.` / `z-Azozon | [d-gram | [g-five | bl-tea]] | v-pay` / *Azozon pays five grams of tea.*, with the clause.md line and the reader row in a code unit.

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

#### more-occasions.md `#occasions-vs-a-dependent-when`: a working example of an `/h/` word with its `/b/` as a listed occasion (G5 write-up 7)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. KB corrects the gloss, adds the example, and gives interpreter.md's `restrictor` row the `/h/` pair.

**Found:** The page says a listed occasion "can be a longer unit: an `/h/` word with its `/b/`, or a run of adjacent `/w/` words". The `/w/` run has an example further down (`werulal wanurul wael guzemel`), and the `/h/` pair has none. The parser's gloss and the reader disagree on the simplest one. Parser: `zahelan vozuyel halam blozulul hal.` → `z-Ahelan | v-sing | [h-after | bl-storm] | h-never`. Reader, same sentence: `frame occasion lexReading:restrictor "hal" occasions "halam"` with `detail adverb unit:h halam of blozulul`. So the reader does list the pair as the occasion, as the page says, and only the gloss word is the bare one. The gloss depends on the unit right before the restrictor: `herulal halam blozulul hal` also glosses `h-never` (reader: `occasions "herulal halam"`), and with a single word last, `zahelan vozuyel halam blozulul herulal hal.` glosses `[h-after | bl-storm] | h-rain | h-only-when` (reader: `occasions "halam herulal"`). Braces do not help: `{ halam blozulul } hal` is `ERROR { … }: a scope island needs one /z/, /d/, /b/, /v/, or /ɡ/ phrase after its binder`. docs/meta/interpreter.md's `restrictor` row still says "each occasion is one simple content word". `find-english.mjs 'after the storm'` finds `zazozon vehohel halam blozulul.` in dependents.md `#time-hinges`, with no restrictor.

**Options:**
- (a) Correct the gloss, so `hal` after a pair reads `h-only-when` as the reader already has it, then add the one-occasion example. This is a parser-side change, so it needs a code unit. The learner reads *Ahelan sings only after the thunderstorm*.
- (b) Add an example whose gloss is right today, with the pair first and a single word last. The learner reads a two-occasion sentence and never sees the pair alone.
- (c) Cut "an `/h/` word with its `/b/`" from the sentence and keep the `/w/` run.

**Recommendation:** (a) (high). The reader already reads the form the way the page teaches it, so only the gloss is wrong, and the one-occasion sentence is the plainest example. (b) can stand in until the gloss is fixed.

**If accepted:** for (a), after "A listed occasion doesn't have to be a single word …", add:

> `zahelan vozuyel halam blozulul hal.`
>
> z-Ahelan | v-sing | [h-after | bl-storm] | h-only-when
>
> "Ahelan sings only after the thunderstorm."

The gloss line above is the corrected one; today's is `h-never`. For (b), add `zahelan vozuyel halam blozulul herulal hal.` with `z-Ahelan | v-sing | [h-after | bl-storm] | h-rain | h-only-when`, *Ahelan sings only after the thunderstorm and when it rains* (clean `--at more-occasions#occasions-vs-a-dependent-when`). Either way the `restrictor` row of interpreter.md should say that an occasion may be an `/h/` word with its `/b/`.

### discourse-hooks.md

#### discourse-hooks.md `#discourse-placements`: `yal al …`, a hook right after a written turn marker (G5 write-up 8)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text. KB makes the parser change and applies the page text, with FX5 write-up 1.

**Found:** The placement table puts the hook before a written turn marker (`HOOK yal BODY`), and the text says "After a written turn marker, a hook inside the body is an in-clause hook", with `yal zazozon al zalazun vowurol` as *Azozon, including Alazun, walks*. The page does not cover a hook that is the first word after `yal`, and states no cost for reading it either way. Parser: `yal al zalazun vowurol.` → `y-statement | including | z-Alazun | v-walk`. Reader: `claim verb vowurol` with no subject, and `detail hook hookJob:clause al of zalazun (named)`, so Alazun is the hook's added piece and the one who walks is unnamed. The other order is the discourse hook: `al yal zalazun vowurol.` → `additionally | y-statement | z-Alazun | v-walk`, reader `link discourse edge:hook "al"`. After a call, which is also a `/y/` word, the hook is the discourse one: `yazozon al zalazun vowurol.` → `y-Azozon | additionally | …`. An `-r` hook after `yal` fails: `yal er zalazun vowurol.` → `ERROR er: a resume hook (-r) points back and takes no noun on its right`, though `er yal zalazun vowurol.` is *Anyway*. hooks.md says a hook attaches its right-hand piece "to something already said", and no page teaches a same-role hook with nothing on its left. docs/meta/design-decisions.md has no entry on the order of hook and turn marker.

**Options:**
- (a) Teach the present reading: with nothing on its left, the hook adds its piece to a subject you left out. The learner reads `yal al zalazun vowurol.` as *Someone walks, Alazun included*. No owning page states this reading, so the user would be supplying it.
- (b) Read a hook that is the first word after a written turn marker as the discourse hook, so `yal al …` and `al yal …` mean the same. This is a parser change. The learner may write the turn marker and the hook in either order, and `yal er …` works too.
- (c) Reject a hook right after a written turn marker, with a message pointing to `HOOK yal`. The learner gets an error and the fix.

**Recommendation:** (b) (medium). A learner who writes `yal al zalazun vowurol.` has learned that both words open a sentence and means *Additionally*. Today that slip parses without a warning and says something no page teaches. The page states no cost for the order, so under the 2026-12-02 decision the form should be allowed with the meaning the learner intends, and (c) would ban it for no stated cost. Medium, because it is a parser change and the user may want (a)'s reading kept.

**If accepted:** for (b), the first table row becomes "`HOOK yal BODY` or `yal HOOK BODY`", and the paragraph becomes: "A written turn marker such as `yal` may come before or after the hook: `al yal zalazun vowurol` and `yal al zalazun vowurol` are both `al zalazun vowurol` with its `yal` written out. A hook later in the body is an in-clause hook. In `yal zazozon al zalazun vowurol`, the `al` sits between two subjects, so it is *including*." The gloss of `yal al zalazun vowurol.` changes to `y-statement | additionally | z-Alazun | v-walk` once the parser does. For (a), add instead: "With nothing on its left, the hook adds its piece to someone you have not named: `yal al zalazun vowurol.` is *Someone walks, Alazun included*."

#### discourse-hooks.md `#discourse-placements`: a second discourse hook in a sentence opening is parsed and then dropped (FX5 write-up 1)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text. The order matters, as in `HOOK LINKER BODY`: the first hook covers the second and the rest of the sentence. KB makes the code change (the left edge keeps every hook, the reader gives one `link discourse` line per hook, and the gloss uses the discourse sense) and applies the page text.

- **Found:** the page says "A sentence opening takes only one discourse hook; you cannot chain them the way you chain in-clause hooks", and states no cost for it. The Design authority list allows the second hook "with the reading the parser already gives it". The parser gives it none:
  - `al el zalazun vowurol.` → `additionally | instead | z-Alazun | v-walk`. That gloss is made token by token. The parse tree (`parse.mjs --json`) has `left.hook` = `al`, and `el` appears nowhere in it. The left-edge rule (`leftEdgeRule` in `src/parse/grammar/clause-rules.ts`) consumes each hook under the label `Hook`, and the builder (`src/parse/sentence-build.ts`, `childToken(cst, "Hook")`) keeps the first one only.
  - Reader: `link discourse edge:hook "al"` and nothing for `el`. The same for `al or zalazun vowurol.` (keeps `al`) and `er al zalazun vowurol.` (keeps `er`).
  - `er al zalazun vowurol.` → `anyway | including | z-Alazun | v-walk`: the second `al` gets the in-clause gloss *including*, not *additionally*.

  So a page that allowed the form today would teach a word that the reader and the translation prompt throw away. `find-english.mjs` phrases tried: *additionally, instead*, *anyway, additionally*, *in fact, anyway*. Each finds single-hook examples only; no page has an example with two opening hooks.
- **Options:**
  - (a) Allow the second hook, after a code unit makes the tools keep it: the left edge holds every hook, the reader gives one `link discourse` line per hook, and the gloss uses the discourse sense for each. The learner reads: "A sentence opening can take a second discourse hook right after the first, and each keeps its meaning", with one example.
  - (b) Allow it on the page now, with no code change. The learner reads the same sentence, but the reader shows only the first hook, and `er al …` glosses the second as *including*.
  - (c) Keep the page's sentence, and make the parser reject the second hook, so a slip gets an error and not a silent drop. The learner reads what the page says today.
- **Recommendation:** (a) (medium). The 2026-12-02 decision allows the form and the page states no cost, so (c) goes against it. (b) leaves the learner with a sentence whose second word no tool reads. The user should also say whether the order of the two hooks matters. The page's `HOOK LINKER BODY` row says the hook "applies to the linker and the rest of the sentence together", and the same rule for two hooks would be the first hook applying to the second and the rest.
- **If accepted:** for (a), the sentence "A sentence opening takes only one discourse hook; …" becomes: "A sentence opening can take a second discourse hook right after the first. Each keeps its meaning:" with the example `er al zalazun vowurol.` / `anyway | additionally | z-Alazun | v-walk` / "Anyway, additionally, Alazun walks." The Agent summary's "A sentence opening takes only one discourse hook, no chaining" becomes "A sentence opening can take a second discourse hook after the first (`er al zalazun vowurol.` = Anyway, additionally, Alazun walks)". Checked with `parse.mjs --check-lexicon`: `er al zalazun vowurol.` and `al el zalazun vowurol.` both parse today; the gloss of the first is `anyway | including | …` until the code unit lands. `al el …` is the form the plan probed, but *Additionally, instead* is hard to read in English, so the example uses `er al`.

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

### abstract-landmarks.md

#### abstract-landmarks.md `#abstract-landmarks`: an example of a meaning the hook does not cover (G6 write-up 1)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says "If the meaning you want does not match what the hook means with a place, you can't use the hook for it; say it with its own word", and shows no such meaning. Its own table and Practice have `ael bonam` *on policy*, read as the footing you stand on (`zalazun varuyol ael bonam.` → `z-Alazun | v-write | [on | b-policy]`, *Alazun writes on policy*). English *on* also means *about* (*a report on policy*), and that meaning has its own word: `zazozon varuyol hehugom blonam.` → `z-Azozon | v-write | [h-about | bl-policy]`, reader `detail relation overlay:of_relation:h hehugom of blonam`, no learning-order line `--at abstract-landmarks#abstract-landmarks`. `find-english.mjs` phrases tried: 'about the' (finds `hehugom` in of-relations.md `#of-relations`, topic.md `#topic-question` and say-people-places.md `#as-for`: `zazozon vezuyol hehugom blalazun.` *Azozon talks about Alazun*), 'in love' (finds the compound `gagamaxolamal`, which a state hook could also be argued to cover, so it is a weaker example), 'on purpose' (finds only place uses of `ael`).

**Options:**
- (a) Show *on* in its *about* sense. The learner reads the page's own `ael bonam` beside `hehugom blonam`, and sees that the English word is the same and the Ageben word is not.
- (b) Keep the sentence with no example. The learner is told that some meanings fall outside the hooks and has to find one alone.

**Recommendation:** (a) (medium). *On policy* is already the page's example, so *on* = *about* is the wrong reading a learner is most likely to bring to it. The choice of example is the only open part: the rule and both forms are stated by their owners.

**If accepted:** after "say it with its own word", add: "English *writes on policy* can also mean *writes about policy*. That meaning is not a place meaning of `ael`, so it takes the word for *about*:" and this block (it may raise a round-trip key; the AP unit runs `npm run round-trip -- --check`):

> `zazozon varuyol hehugom blonam.`
>
> z-Azozon | v-write | [h-about | bl-policy]
>
> "Azozon writes about the policy."

### locative-relations.md

#### locative-relations.md `#locative-relations`: why `el` and `al` read *to* and *into* (G6 write-up 2)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says "In the next two sentences the goal hook is `el` *at* and then `al` *in*, where English says *to a station* and *into a train*", and gives no reason and no rule for when the hook reads as a goal. hooks.md `#extra-noun` says of the one-vowel hooks only that "the landmark is the exact place, point, source, or goal". english.md has the rule in two rows that both send the reader to this page: "goal reached (*walks to the station*, *from a house to a station*) | hook `el` (*at*) + `/b/`; for *from … to*, `ul` + the source first", and for `al` "the verb says whether anything moves". english.md is an index, not an owner, and extra-noun-hooks.md (line 247) says of one example that "`oel` names where the path ends". Parser: `zazozon ul bohahal vowurol el bezahol.` → `z-Azozon | [from | b-house] | v-walk | [at | b-station]`; `zazozon vowurol el bezahol.` → `z-Azozon | v-walk | [at | b-station]`; `zalazun veruvol al bedavol.` → `z-Alazun | v-run | [in | b-train]`; `zazozon vowurol oel bezahol.` → `z-Azozon | v-walk | [toward | b-station]`. Reader: `detail place hookJob:extraNoun el of bezahol` with the source hook and without it, so the reader keeps one place reading and marks no goal. `find-english.mjs` phrases tried: 'into', 'to a station' (both find only this page's examples and the english.md rows).

**Options:**
- (a) State english.md's rule here: the hook keeps its place meaning, and the verb says whether anything moves. After a verb of motion, `el` is the point the walk reaches and `al` is the place it ends up inside, with or without a source hook, and `oel` gives only the heading. The learner then reads `zazozon vowurol el bezahol.` as *walks to a station*, and has no separate way to say *walks about at a station* with `el`.
- (b) Tie the goal reading to the source hook: `el` reads *to* only after `ul` or `ual`, and alone it stays *at*. The learner needs a source to say *to*, and english.md's *walks to the station* row changes.
- (c) Leave the prose as it is. The learner copies the two examples without knowing when `el` is a goal.

**Recommendation:** (a) (medium). It is what english.md already tells a learner who looks up *to*, and it makes no new form. The cost is that *walks to the station* and *walks at the station* are one sentence; no page states that as a problem.

**If accepted:** before the two examples, add: "A hook keeps its place meaning, and the verb says whether anything moves. After a verb of motion, `el` is the point the walk reaches and `al` is the place it ends up inside, so English says *to* and *into*. `oel` *toward* gives only the heading." Forms checked above.

### viewpoint.md

#### viewpoint.md `#viewpoint-laterals`: a property lateral with no landmark (G6 write-up 3)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says the role letter is "`g` for a property", but every `/ɡ/` lateral it translates has a `bl-` landmark (`zanal gewuhothazozon bledalol.` *The book is left of the tree, from Azozon's view*). The Endings tables gloss the bare word `gewuhothazozon` as *Azozon's left*. The `/h/` form with no landmark is translated on the page and in review-intermediate.md: `zalazun vehohel hewuhothahelan.` → `z-Alazun | v-sit | h-west-th-Ahelan`, *Alazun sits on Ahelan's left*. Parser: `zanal gewuhothazozon.` → `z-book | g-west-th-Azozon`, no learning-order line `--at viewpoint#viewpoint-laterals`. Reader: `claim verb - | z zanal | pred gewuhothazozon (named) {adjective slot:adj gewuhothazozon}`; with the landmark it adds `of bledalol`. The bare compass word has the same gap: `zanal gewuhol.` → `z-book | g-west`. The landmark's-own-front form does need its landmark: `zodozel vehohel gazuhothel.` → `ERROR gazuhothel: a landmark lateral (DIR th e) needs its landmark in hosted /b/`. `find-english.mjs` phrase tried: 'on the left' (finds only `/h/` words and `/ɡ/` words with a `bl-` landmark).

**Options:**
- (a) With no landmark, the facing person is also what the place is measured from: `zanal gewuhothazozon.` is *The book is on Azozon's left*, the reading the `/h/` form already has.
- (b) The landmark is left unstated: *The book is to the left of something, from Azozon's view*. The learner then has no short `/ɡ/` way to say *on Azozon's left*, and must use the `/h/` form.
- (c) Give no reading and tell the learner a `/ɡ/` lateral names its landmark. The parser accepts the form and the page states no cost, so under the 2026-12-02 decision this option would need one.

**Recommendation:** (a) (medium). A learner who has read *sits on Azozon's left* will write *is on Azozon's left* the same way, and the Endings table already glosses the word so.

**If accepted:** in `#viewpoint-laterals`, after the sentence on the role letters, add this block (the AP unit runs `npm run round-trip -- --check`), and in *Viewpoint vs landmark* add after the first example: "With no `/b/` word, the place is measured from the facing person: `zanal gewuhothazozon.` is *The book is on Azozon's left*."

> `zanal gewuhothazozon.`
>
> z-book | g-west-th-Azozon
>
> "The book is on Azozon's left."

#### viewpoint.md *Endings and resume*: what `-m` on a viewpoint lateral means (G6 write-up 7)

**Decided 2026-12-02 (user):** settled by owner, with the corrected row (the open point's option (a)).

**Found:** The Endings table has the row "`-m` | soft / hedged viewpoint anchor | left of a hedged viewpoint", the prose says "with `-m` it's hedged", the agent summary says "`-m` soft / hedged anchor", and there is no example. The same paragraph says to read the ending "as you would on the anchor alone", and on a word alone `-m` is the first mention of the root's abstract sense (word-endings.md `#abstract-m`: `azozol` *swan*, `azozom` *grace*). No ending on that page hedges. Parser: `hewuhothazozom` → `h-west-th-grace`; `zalazun vehohel hewuhothodozem.` → `z-Alazun | v-sit | h-west-th-loyalty`; `zalazun vehohel hewuhothanam.` → `z-Alazun | v-sit | h-west-th-knowledge`. Reader: `detail adverb unit:h hewuhothodozem`, with no hedge. `find-english.mjs` phrase tried: 'hedged' (finds this row, and label-reach.md `#classification-packaging`, where *soft / hedged* is the `/w/` packaging of a class, a different construction).

**Settled by owner:** word-endings.md `#abstract-m`: `-m` is the root's abstract sense, on the anchor as on the word alone.

**If accepted:** the row becomes "| `-m` | the anchor in its abstract sense | `hewuhothodozem` *on loyalty's left* |", the prose becomes "with `-m` it's the anchor's abstract sense", and the summary becomes "`-m` abstract-sense anchor".

One point stays open. An abstract sense rarely has a facing (the page says a front comes from where a person faces or from an object's design or use), so the corrected row describes a word a learner will seldom need, and *on loyalty's left* is not a natural example. The user may prefer to (a) keep the corrected row with that note, or (b) drop the row and say in one sentence that an idea has no facing, so a lateral's anchor takes `-l`, `-n` or `-r`. The parser accepts the `-m` form either way, and the page states no cost for it.

### role-parts.md

#### role-parts.md `#places-tools-times`: an example for a landmark nobody named (G6 write-up 4)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The table row reads "a landmark nobody named | two sentences: a place exists, and the event happened there | *wherever it happened*", the prose repeats it, and there is no example. No owner shows that recipe: I found no stated form for a second sentence that puts an event already told at a place. What owners do state is *somewhere* in the event's own clause (here-there.md `#place-indefinites`: `el bar`, `zodozel vezuvel el bar.` *The dog sleeps somewhere*) and the pointer `er` (in-clause-hooks.md `#hook-resume`). Parser: `zazozon vezuvel el bar. zahelan vezuvel er.` → `z-Azozon | v-sleep | [at | b-something] . z-Ahelan | v-sleep | there`, no learning-order line `--at role-parts#places-tools-times`. Reader: `detail place hookJob:extraNoun el of list bar()`, then `link hookResume hookJob:resume "er" -> t:0.0`, so the pointer does reach the unnamed place. `find-english.mjs` phrases tried: 'wherever' (this row, and `el bual gohahal` *everywhere houses are* in say-people-places.md), 'somewhere', 'there is a place' (only `er` rows), 'exists' (`vuzuvem` in numbers.md `#counts`), and 'place' with `--kind root` (only `ehohe`, a synonym on the chair root).

**Options:**
- (a) Change the recipe to the owned one: say the place as *somewhere* with `el bar` in the event's clause, then point back with the hook's pointer. The learner reads a worked example made of forms from two earlier pages.
- (b) Keep the two-sentence recipe and write its literal example. That needs a way to say *the event happened there* about an event already told, which no page teaches, so it is a new construction and not written here.
- (c) Drop the row. The learner gets no answer for *wherever it happened*.

**Recommendation:** (a) (medium). It answers the row's English with forms the learner has, and the reader links the pointer.

**If accepted:** the row becomes "| a landmark nobody named | say it as *somewhere* with `el bar`, then point back with the hook's pointer | *wherever it happened* |". The paragraph "When nobody has named the landmark …" becomes: "When nobody has named the landmark, name it as *somewhere* with `el bar` (`here-there.md#place-indefinites`). The pointer then has a place to point back to:" with this block, and the section's agent summary changes to match:

> `zazozon vezuvel el bar. zahelan vezuvel er.`
>
> z-Azozon | v-sleep | [at | b-something] . z-Ahelan | v-sleep | there
>
> "Azozon sleeps somewhere. Ahelan sleeps there too."

#### role-parts.md `#reach`: who the other party is when pair reach `e` stands alone (G6 write-up 5)

**Decided 2026-12-02 (user):** (b) as recommended; apply its **If accepted:** text. AP6 also checks that a noun phrase for *Alazun's teacher* is on a page the learner has by then, and reports it if none is.

**Found:** The page says "On `/z/`, `/d/`, and `/b/`, pair reach `e` stands alone, with no `bl-` word. The party is then the one the clause already relates the person to", with no example. label-seams.md `#reach-relative`, the owner of reach, says "On a noun, `the` stands alone. To name the party, say the label on `/ɡ/` instead", and for a `/ɡ/` word with no `bl-` word it says "the party is unstated" (`zazozon gulayethem.` *Azozon is a stranger (to someone left unstated)*). It has no noun example either. So the two pages differ on who the party is. Parser: `zalazun dwezeduyol vayebel.` → `z-Alazun | d-pair-agent-teach | v-see`, no learning-order line `--at role-parts#reach`; `zwezeduyol vezuyol balazun.` → `z-pair-agent-teach | v-tell | b-Alazun`. Reader: `claim verb vayebel | z zalazun (named) | d dwezeduyol` and `claim verb vezuyol | z zwezeduyol | b balazun (named)`: it links the role word to no party. `find-english.mjs` phrase tried: 'their teacher' (finds `tho` rows and `gwezeduyol blalazun`, no pair-reach noun).

**Options:**
- (a) Keep role-parts.md's sentence: the party is the other person in the clause. `zalazun dwezeduyol vayebel.` is *Alazun sees their teacher* (Alazun's own). The learner gets a short *my teacher* / *her teacher*, and the page then has to say which noun counts when the clause has three.
- (b) Follow label-seams.md: the party is unstated. `zalazun dwezeduyol vayebel.` is *Alazun sees someone's teacher* (a teacher to one person, left unstated), and to name the party the learner says it on `/ɡ/` (`zazozon gwezeduyol blalazun.` *Azozon is Alazun's teacher*).
- (c) Show no example and keep both sentences. The learner meets two rules.

**Recommendation:** (b) (medium). It is what the reach owner says for the same vowel and what the reader gives, and it does not ask the learner to guess which noun is meant. (a) is the more useful reading in daily talk, so it is worth the user's look; it needs a rule for the three-noun clause that no page states.

**If accepted:** replace "The party is then the one the clause already relates the person to." with "The party is then left unstated, and to name it you say the label on `/ɡ/`:" and add this block (the AP unit runs `npm run round-trip -- --check`):

> `zalazun dwezeduyol vayebel.`
>
> z-Alazun | d-pair-agent-teach | v-see
>
> "Alazun sees someone's teacher." (a teacher to one person, left unstated)

#### role-parts.md `#reach`: which reach vowel when you are unsure (G6 write-up 6)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page lists four reach vowels and six pairs and names no choice for a learner who can't tell. A role word must carry one (roles.md: "a person or thing letter, then `w`, a reach vowel, a part consonant"), where other labels may leave it out (label-seams.md `#reach-vowels`: no reach vowel "says nothing about reach, so add one only when the reach matters"). roles.md `#one-time-or-a-practice` says `u` is "this episode: one act is enough, no claim about how often" and "`u` never claims a practice". Other scales do name a choice for the unsure learner: feelings.md has `-m` as "the best guess when unsure", and how-you-feel.md has `uda` and `a`. No page says that for reach. Parser: `zwuzeduyol veruvol.` → `z-episode-agent-teach | v-run`; `zazozon gwuzeduyol.` → `z-Azozon | g-episode-agent-teach`. Reader: `pred gwuzeduyol {adjective slot:adj gwuzeduyol}`. `find-english.mjs` phrase tried: 'when unsure' (finds only *when?* question rows).

**Options:**
- (a) Name `u` as the vowel for when you can't tell: it needs one act and claims nothing about how often. The learner has a safe first choice, as on the other scales.
- (b) Name no default. The learner picks by meaning each time; roles.md already shows that `u` claims the least of `u` and `o`.

**Recommendation:** (a) (medium). The owner states that `u` claims the least against `o`. It does not say `u` is true whenever `e` or `a` is, so the sentence should promise only what roles.md says.

**If accepted:** after the reach table, add: "When you can't tell which reach fits, use `u`: one act is enough for it, and it says nothing about how often (`zwuzeduyol` *someone who teaches*)."

### compound-families.md

#### compound-families.md `#families-by-shape`: an example for *one or two vowels left of `x` are never a root* (G6 write-up 8)

**Decided 2026-12-02 (user):** (a) as recommended; apply its **If accepted:** text.

**Found:** The page says "A root is at least three letters, so one or two vowels left of `x` are never a root", and nothing on the page has one or two vowels left of `x`. The words it is about are hook prefixes, which Advanced teaches (hook-compounds.md `#hook-prefixes`: `zuoxuvuvul vowurol.` *An opponent of fighting walks*). Parser: `zuoxuvuvul vowurol.` → `z-against-x-fight | v-walk`; `zaxodozel` → `z-in-x-dog`; `zeoxodozel` → `ERROR word "zeoxodozel": Expected [aeouhwdybgzmnvlr] but "x" found`. Reader: `claim verb vowurol | z zuoxuvuvul`. `--at compound-families#families-by-shape` refuses the form: `learning-order word.xFamily.hookPrefix → hook-compounds.md#hook-prefixes (taught after compound-families.md#families-by-shape …)`. The first half of the sentence also has no owner: a search of `docs/grammar/` (cheat sheets aside) finds *at least three letters* only here. `find-english.mjs` phrase tried: 'opponent' (finds the hook-prefix examples in hook-compounds.md and english.md).

**Options:**
- (a) Cut the sentence. At this stage the learner has met no word with only vowels left of `x`, and the table has no row for one. hook-compounds.md is where the hook-prefix family is taught and set against the ordinary compound.
- (b) Keep it and add a forward pointer with no form: "(Advanced builds hook prefixes (`hook-compounds.md#hook-prefixes`) from them)". The learner knows why the sentence is there and still sees no word.
- (c) Keep it and show `zuoxuvuvul`. The learning-order check refuses that, and an allowlist entry would weaken the check.

**Recommendation:** (a) (medium). The sentence answers a question the learner cannot yet ask, and its premise is stated nowhere else. If the user keeps it under (b), *a root is at least three letters* needs a home on an owning page (phonology.md or word-endings.md) first.

**If accepted:** delete "A root is at least three letters, so one or two vowels left of `x` are never a root." from the prose and from the agent summary.

#### compound-families.md `#decision-order`: a translation of `guwathamel` (G6 write-up 9)

**Decided 2026-12-02 (user):** settled by owner; the English follows how-you-feel.md's wording for a met sake with urge `e`.

**Found:** The page cites `guwathamel` as "the sake word `guwatham` with a feeling tail" and gives no English. Parser: `zanal guwathamel.` → `z-book | g-competence-met-for-a-while-AIMED-SETTLED`, no learning-order line `--at compound-families#decision-order`; `zanal guwatham.` → `z-book | g-competence-met-for-a-while`; `zanal guwathal.` → `z-book | g-competence-met-lasting` (the page's *My book serves competence in the long term*). Reader: `pred guwathamel {adjective lexReading:sake:g guwathamel (sake lexReading:sake:g "guwathamel")}`. Each part has an owner: how-you-feel.md gives the urge `e` as AIMED, *act on a target: confront, thank, press for*, and the `/ɡ/` model `zonal gawethumem blalazun.` (→ `z-memo | [g-relatedness-unmet-modifiable-AIMED-LINGERING | bl-Alazun]`) *My memo costs me connection, and I want to take it up with Alazun*; feelings.md gives the last ending `-l` as SETTLED, *it has settled in*. `find-english.mjs` phrase tried: 'competence' (finds `guwathum` and `thuwathal`, no translation of `guwathamel`).

**Settled by owner:** how-you-feel.md (the feeling word and its urge table) and feelings.md (the last ending).

**If accepted:** after "never a lateral", add: "`zanal guwathamel.` is *My book serves my competence for a while, I want to act on that, and the feeling has settled in*." The AP unit should match the English for a met sake with urge `e` to how-you-feel.md's own wording (it has *I want to thank* for `thawethamem`), since the gloss fixes the parts and not the phrasing.

#### compound-families.md `#ordinary-compound-order`: an owner for *short office handle* (G6 write-up 10)

**Decided 2026-12-02 (user):** settled by owner, by the open point's option (b): stage pages never link the recipe track, so the handle statement moves into proper-names.md and the line links there (AP6 adds proper-names.md).

**Found:** The **Compare with** line says "a short office handle is one root plus `-n`, so it has no `x` and is not this stack", and links only proper-names.md `#proper-name--n`. proper-names.md never says *office handle*; it uses *handle* once, for a name of several words. The statement lives in say-people-places.md `#named-handles`: "A long official title (bureau, act, titled group) may have a **handle**: one published root plus `-n`, used like any proper name, including on first mention. The long form is the same office spelled as a hyphenated name", with `zanan vezuyol.` *Anan announces* and the long title `zanaxalazun`. Parser: `zanan vezuyol.` → `z-Anan | v-tell`. Reader: `claim verb vezuyol | z zanan (named)`. `find-english.mjs` phrases tried: 'office', 'handle' (both find say-people-places.md `#named-handles` and `#people-handles-practice`, and initials.md).

**Settled by owner:** say-people-places.md `#named-handles`, the only page that states it.

**If accepted:** the line becomes: "**Compare with:** an office with a long title can have a short handle, one root plus `-n` (`proper-names.md#proper-name--n`), such as `zanan` (named handles (`/say-people-places#named-handles`)). It has no `x`, so it is not this stack."

One point stays open. `AGENTS.md` gives proper names to proper-names.md, and no page under `beginner/`, `intermediate/` or `advanced/` links to say-people-places.md today, so this would be the first such link. The user may prefer to (a) link the recipe page as above, or (b) move the handle statement into proper-names.md and link that.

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
