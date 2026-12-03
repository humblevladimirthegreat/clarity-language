# Newcomer rewrite leftovers

**Status:** IN PROGRESS, 2026-12-03 (planned at the user's request; the commit before P1's first, for the style gates: `57dd66d2`). **P1 done 2026-12-03** (full run; RN1, B1, K1, RP1; full verify PASS; recall gate PASS at start and end; no rebase needed). Two new examples went inline until their realizer gap closes, logged in `TODO.md` (autonomous: each raised a round-trip key stored at 0): `zazozon vaorn darth.` on stand-in-roles.md and `zanal theyom blarl zol garolem zanal gamezem.` on stance-bars.md. Drift, not this plan's: the variant round-trip ratchet (`round-trip -- --variants --check`) has risen since its last write on 2026-12-02, before the earlier plan's P22 to P35; P1 left it alone. **P2 done 2026-12-03** (full run; RN2, AR1, AD1, RP2; full verify PASS; recall gate PASS at start, and on the merged wave before the helper's baseline was rewritten for RP2's table; no rebase needed). RN2: a `-rn` word on `/z/`, `/d/` or `/b/` opens its content under the same condition as a `/v/` speech verb (the next unit is a `/z/` phrase, or a verb when the series needs no subject), autonomous, following the grammar; its two realizer gaps (no doc example) are logged in `TODO.md`. AR1: F27 (5) held on the owner, as-of.md `#as-of` (*`hunom` when the moment is only a placeholder you are not claiming*); F32 (2) skipped, under [open decisions](#open-decisions). **P3 done 2026-12-03** (full run; PS1, NM1, WR1, QT1; full verify PASS; recall gate PASS at the end, no start run needed; no rebase needed). PS1: a close-all `|` closes every span still open, for every bracket pair (a closer after it is the new rejection `closedSpanBracket`; autonomous, settled by the owner, span-nesting.md `#close-forms-complete-editorial-close-all`); `than` is the new rejection `stanceJoinNamed`; one noun per role and one verb per clause is `enforceOnePerRole` in `src/parse/enforce.ts`, throwing `joinlessRun`. **For the user to look over:** the sentence PS1 added to joins.md `#right-close` (*The same goes for nouns: …*). Autonomous (writing): scope-islands.md's two Practice answers and the restrictors-spans sheet say *applies to* in place of *frames*, as the page now does; special-values.md keeps *a hair* outside the one `/h/` passage F80 (6) names (the gloss of `grawul` / `gruwul`). **P4 done 2026-12-03** (full run; SR1, WR2, PR1, TM1, tail SG1; full verify PASS; recall gate PASS at start and end; no rebase needed). **For the user to look over (F80 (4)):** terminology.md's *Cross-role recast* is retitled *Resuming in a different role*, as resume-sense.md `#resuming-in-a-different-role` names it (the entry keeps its id, `#cross-role-recast`); *Digitless*, *Ambient magnitude* and *Viewpoint laterals* keep their names, which their owners still use. Autonomous: terminology.md `#mood-labels` says HELD and SETTLED are parts of a feeling word, on `/th/`, `/ɡ/` or `/w/` (settled by owner, feelings.md; F66 had said `/w/`); terminology.md's *Sake inventory* counts nine roots, as sakes.md does; the `omam` overlay gloss in `data/lexicon-overlays.csv` says *don't go looking for it*, as knowing.md now does (F90). SG1 moved PS1's joins.md `#right-close` sentence to follow the two-verbs sentence, and left special-values.md's *a hair* in its `/ɡ/` and `/y/` lines. **P5 done 2026-12-03** (full run, in two executors: the first was stopped after its full verify, the second checked the rebase and ran the end recall gate; XT1, CH1, DP2, CV2; full verify PASS, 0 new; recall gate PASS at start and end; no rebase needed). XT1: every `/x/` return of a content word sets the topic, a linker or a resumed linker none, so a twice-resumed linker no longer sets one (autonomous, settled by owner, topic.md `#topic`). CV2: `reading.covarying` for `xoel` / `xuol` with one digitless `hral`, `gral` or `bral` per clause, only the `-l` joins the page teaches; the realizer remakes the covarying link (autonomous, following the grammar and code shape). Orchestrator: Q7's `design-decisions.md` entry; Q10's follow-ons (`g#1e0` is the eldest of the generation on the numbers sheet, say-people-places.md `#kin-words` and `syntax-test-corpus.md`). Autonomous (pages in line): generations.md's Practice English follows Q10. **Next: P6.** The earlier plan of this name shipped 2026-12-02 (its P1 to P6; the git log holds it). What is planned here is what `grammar-newcomer-rewrite.md` logged in its P22 to P35 before it closed on 2026-12-03, with its one open decision, the liter cue. Every finding carries a recommendation (2026-12-03). **Decided by the user 2026-12-03, recorded only, nothing carried out:** (1) the five two-vowel speech verbs take `-rn` (F42; landed in P1); (2) `-rn` words on `/z/`, `/d/` and `/b/` take a following sentence, the five two-vowel ones included (F43); (3) every one of Q1 to Q17, as recommended (*I accept all recommendations*; the list is under [decided](#decided)). **Researched again 2026-12-03 at the user's request** (Q17 and the low-confidence points; read-only units; `r13.md`, `r14.md`, `r17.md`): Q17 is now planned, as item (4) of PS1; Q13 and Q14 stand, now at high confidence; F85 (1) is settled by a probe. That research found two more decisions, Q18 and Q19, and the user decided both as recommended the same day (*i accept both recommendations*); P6 carries them out. No decision is open.

**Related:** the grammar pages each finding names (stage pages under [`docs/grammar/`](../../grammar/), the recipe track `english.md` and `say-*.md`, `terminology.md`, three cheat sheets); [`src/parse/classify.ts`](../../../src/parse/classify.ts) (`standInKind`), [`src/parse/sentence-build.ts`](../../../src/parse/sentence-build.ts) (`splitUnits`), [`src/parse/resolve.ts`](../../../src/parse/resolve.ts) (`namesTopicReferent`), [`src/parse/enforce.ts`](../../../src/parse/enforce.ts) (`enforce`, for the one-per-role check), [`src/realize/body-stand-in.ts`](../../../src/realize/body-stand-in.ts), [`src/grammar/numeric-prefixes.ts`](../../../src/grammar/numeric-prefixes.ts); [design-decisions.md](../../meta/design-decisions.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md), [lexicon.md](../../meta/procedures/lexicon.md), [`data/lexicon-published.csv`](../../../data/lexicon-published.csv); the research files `u1.md` to `u8.md`, `r13.md`, `r14.md` and `r17.md` under `docs/proposals/run-state/newcomer-rewrite-leftovers/`.

**Depends on:** none.

**Order:** no phase of this plan runs while a phase of `grammar-tables-first-families.md` is under way, in either order of whole phases. That plan holds every engine's output still against a harness it saves per phase, and RN1, RN2 and PS1 here (then XT1, CV2 and HB1) change what the parser or the reader gives. Once that plan's hooks or joins rows have landed, more reworded sentences here are quoted by a row, which the digest's cite rule covers.

**Design authority:** these forms and readings change, and nothing else does.

- **Decided (F43):** the five two-vowel speech verbs are `vaorn`, `vuorn`, `vaern`, `vuern` and `vuarn` (landed in P1). A `-rn` word on `/z/`, `/d/` or `/b/`, with one vowel or two (`zarn`, `daorn`), takes the following sentence as its content.
- **The parser brought in line with a page (F44, F45; landed in P3):** a close-all `|` inside a span closes every span still open; a `/th/` join with `-n` (`than`) is rejected, and stays *open* in `unassigned-reserved.md`. And with joins.md `#right-close` (Q17): a second noun on `/z/`, `/d/` or `/b/`, or a second verb, in a clause that already has one and with no join that makes the two one list, is rejected. The page already says so, and the sentence it gains settles no reading.
- **P1 to P4 otherwise** add examples, wording and translations that an owner page already states. They settle no reading.
- **Decided readings (Q1 to Q15), carried out in P5 (Q2, Q3, Q5, Q6, Q7, Q9, Q10, Q11) and P6 (the rest):** *liter* moves from the root `ubuna` to `umuda`, so the liter word is respelled; zero is a sentence on MEMORY and PLAN; a tail vowel is the job of the thing the word names, with no lexicon change; a holder word may stand right before a PLAN or WANT bar; every `/x/` return of a content word sets the topic; a channel covers the clause after a hinge's `blarl`; `zerulor` stays *that quality*, with an entry in `design-decisions.md`; a verb resumed on `/ɡ/` is *is doing so*; `e0` is needed with no mantissa and in a kin term, and a mantissa counts the focus; covarying takes `hral`, `gral` and `bral`, and the reader reads it; `ol` with a thing is *meant to get it*; a noun resumed on `/h/` is an occasion only; row 5 of say-reasons.md's feeling table becomes a denied event; `zral oel zrazal` is *from some amount, more than one, up to 5*.
- **Decided (Q18, Q19), carried out in P6:** say-reasons.md gains a row for a stimulus that is only imagined, built from rules that exist; a place never goes on `/h/`, so the two Practice items of root-tails.md that write one are replaced.

## Implementation plan

Six phases, P1 to P6 (P1 to P5 done), run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9). **At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.**

- **P1 to P4 (done) needed no decision.** They carried out the two `-rn` decisions and every point an owner settles.
- **P5 and P6 carry out the readings decided on 2026-12-03** (Q1 to Q15, Q18 and Q19), each in the recommended option, which its finding spells out.
- **A reading that no finding settles is never a worker's or the orchestrator's to settle** ([non-goals](#non-goals)). A worker that meets one skips the point and writes it up.
- **Evidence.** Each brief copies its findings from `### Findings` under Background (by F-number) and names the research file and section for its items (`u5.md` § 42.1; an `r` file by its heading), read as a slice. The files are kept until the last unit that cites them has run.

### Phases

- **P6, decided readings, second wave (wave: HB1, LX1, RS1, DP1; tail: SG2).** HB1 has the parser, the reader, bars.md and stance-bars.md; LX1 the lexicon rows, measures-and-percent.md and the numbers sheet; RS1 resume-sense.md and say-people-places.md, with two Practice items of root-tails.md (Q19); DP1 hooks.md, english.md, say-reasons.md and open-ranges.md. *After the merge:* LX1's automated rewrites, fenced, per [lexicon.md](../../meta/procedures/lexicon.md); then the orchestrator brings `docs/meta/interpreter.md` line 65 and the comment at `src/interpret/read.ts:162` in line with Q13 (`hazuror`, *on that day*, for `hazozor`, *there, where Azozon is*). Then SG2, over what P5 and P6 changed.

### Units

**HB1 A holder before a PLAN or WANT bar (Q4).**
Agent `proposal-worker`, `model: fable`, effort `high`.
F25, the second finding, option (b). Evidence: `u2.md` § 25, Part 2, which has the rule's sentence for bars.md `#bars`. A holder word right before a PLAN or WANT bar is not a second bar: it makes the bar that person's and covers only that pair. Reproduction: `zanal theyomalazun thalom zuol garolem.` → rejected by `barCount` (`parse.mjs --check-lexicon`). The rule goes on bars.md, the example on stance-bars.md, and the reader puts the holder over the bar only. Report the text for `unassigned-reserved.md` (a second comparee beside a bar stays open).
From P3 (PS1): after the parse, `enforceOnePerRole` (last in `enforceResult`, `src/parse/enforce.ts`) throws `joinlessRun` for a second `/z/`, `/d/` or `/b/` noun phrase, or a second verb phrase, in one clause, scope island or verb-list item; a phrase right after a hook unit belongs to the hook, and the content after a stand-in, hinge or speech verb is a clause of its own. Check your reproductions against it first.
From P5: `namesTopicReferent()` (`src/parse/resolve.ts`) sets the topic for every `/x/` return of a content word (XT1); CV2 added `reading.covarying` (`src/interpret/read-terms.ts`, with its type in `types.ts`) and a covarying construction in `src/parse/construction-trace.ts` and `constructions.ts`, and the realizer remakes it in `src/realize/link-remade.ts`.
**May edit:** `src/parse/` and its tests, `src/interpret/` and its tests, `docs/grammar/intermediate/bars.md`, `docs/grammar/advanced/stance-bars.md`, `docs/meta/interpreter.md` (rows for your ids).

**LX1 The liter moves to milk (Q1).**
Agent `proposal-worker`, `model: fable`, effort `high`.
F98, option (a), by [lexicon.md](../../meta/procedures/lexicon.md): moving a sense from one row to another is a replacement, not a retie. The `ubuna` row loses its abstract sense, `umuda` gains *liter*, and the four doc examples change (`node scripts/find.mjs --word root=ubuna --all`: measures-and-percent.md line 87 and the numbers sheet line 266, twice each), with the cue on measures-and-percent.md `#stock-units` (*a carton of milk is a liter*). Stop before any tool's `--write` and report the command: the orchestrator runs it and commits it alone.
**May edit:** `data/lexicon-published.csv` (the two rows), `docs/grammar/intermediate/measures-and-percent.md`, `docs/grammar/cheat-sheets/numbers.md` (the hand-written lines only).

**RS1 Two recast rows, and a place on `/h/` (Q8, Q13, Q19).**
Agent `proposal-worker`, `model: fable`, effort `high`.
F60 (2) (Q8): the row on resume-sense.md `#resuming-in-a-different-role` and the recipe row brought in line. F51 (4) (Q13), from `r13.md`, *Exact replacement text*, parts 1 to 3: on resume-sense.md the row, the word added to the lead, the paragraph with its example, and the Agent summary; on say-people-places.md `#cross-role-inventory` (summary, row and example) and `#day-when`, where RP1 wrote the lead and the place example in P1 (`zalazun dohahal vayebel. zazozon vezuvel al bohahar.` *Alazun sees the house where Azozon sleeps.*; the time example `hazuror` is described as *the role that names an occasion*), so change only what still differs. Part 4 of that text is the orchestrator's. F51 (5) (Q19): the two Practice items of root-tails.md that write `hawahal` take the items the finding gives, prompt and answer, and nothing else in that Practice changes; read the page's read-by block and what `docs/meta/procedures/drill-generation.md` asks of a changed item first. Evidence: `u8.md` § 60.2; `r13.md`, which stands where it differs from `u6.md` § 51.4.
From P5: XT1 rewrote the four `/x/` rows of say-people-places.md `#cross-role-inventory` (verb, adjective, `/w/` word and adverb antecedents) as *return: sets the [topic](/topic#topic), that … as a thing*, with their summaries and the note under the verb table; the orchestrator changed the `g#1e0` row of `#kin-words` (*eldest in a generation*). Read those lines as they stand.
**May edit:** `docs/grammar/intermediate/resume-sense.md`, `docs/grammar/say-people-places.md`, `docs/grammar/beginner/root-tails.md` (the Practice items F51 (5) names).

**DP1 Decided readings, small (Q12, Q14, Q15, Q18).**
Agent `proposal-worker`, `model: fable`, effort `medium`.
F51 (1), the example on hooks.md and the clause that tells `ol` from `thovam` (Q12); F69 (1) row 5 (Q14), from `r14.md`, *Exact replacement text*: the denied-event row and its example, the sentence above the table, the Agent summary and the **Needs** line, and the *only imagined* row with its example (Q18). Use that text as it stands, with both rows. From P4 (SR1): the sentence above the table now reads *For one that didn't happen, use NOTIONAL. The other two have an example each below the table.*, and rows 3 (relabeled *over, its outcome still in effect*) and 4 have their examples; reword that sentence with row 5. Run `npm run -s lint:forward-links` for the links it adds. F32 (1) (Q15). Evidence: `u6.md` § 51.1; `r14.md`, item 1, which stands where it differs from `u7.md` § 69.1; `u3.md` § 32.
**May edit:** `docs/grammar/beginner/hooks.md`, `docs/grammar/english.md`, `docs/grammar/say-reasons.md`, `docs/grammar/advanced/open-ranges.md`.

**SG2 Style gate for P5 and P6.**
Agent `style-editor`, `model: fable`, effort `high`.
The `npm run changed-sections -- <rev>` list, where `<rev>` is P4's last commit, the one that records *P4 done* on the Status line (`git log -1 --format=%h --grep 'P4 done'`).
**May edit:** the pages on that list.

### Rule digest (pasted into every brief)

```
Newcomer rewrite leftovers.
- Your items are findings (F-numbers) copied into this brief. Carry out each recommendation as it is
  written. The research file named for an item holds the evidence and the exact replacement text:
  grep its heading (### 42.1) and read that slice only.
- Recheck first. Line numbers are from 2026-12-03: find the place by its anchor or its words. A
  point the tree already fixes is reported as "already done", not redone.
- Settle nothing. A point marked "For the user" is yours only if this brief says its decision is
  settled, and then only in the option named. A recommendation that says "holds if" or "unless"
  is conditional: check the owner page, and if it does not say so, skip the point and write it up
  (problem, options, Recommendation with (high|medium|low)).
- Never trust a form from memory, this brief or a research file. Check every form you write in one
  batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … --at <page>#<id>
  (--at also flags a construction taught later in the reading order). Readings: npm run -s reading --
  '<text>'. Use --llm-prompt only to work out what a sentence means.
- Grammar pages show the current language only: no former spelling, no "used to be".
- A section's agent summary (an HTML comment) restates it: change the summary with the prose.
- Before you reword a sentence, grep its distinctive words in src/grammar/: a row may quote it.
  Change the quote in the same change and name it under "edited beyond the brief".
- Before you rename a heading, reshape a table or reword Practice, read the page's read-by block.
  Keep every heading id. Change no Practice item or answer unless your item says so.
- Stage pages never link to english.md, say-*.md or terminology.md, and never link forward:
  npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID] before you write a link.
  Recipe pages (english.md, say-*.md) add no form: every form there has an owner page.
- Prose: check what you write against docs/meta/doc-style.md#checklist. Write *a* / *b*, and in
  bold text put forms in backticks only. Read slices: npm run -s outline -- FILE, then the ranges.
- Code units: a parser change lands with the page edit that teaches it; a new construction id gets
  its interpreter.md row. Tests with npm test -- FILE, never a bare tsx --test. Source files: about
  800 lines soft, a 1500-line ceiling that warns. No prettier.
- Check with npm run verify -- --changed, each long check in its own Bash call. Never the full verify.
- Never edit AGENTS.md, TODO.md, files under .claude/, data/, a generated file or block, a level
  review, a cheat sheet, design-decisions.md, unassigned-reserved.md or interpreter.md unless your
  May edit list names it: report the exact old and new text. Never link to a page under
  docs/proposals/; name it by filename in backticks.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Report (about 150 words, plus any list a later unit is briefed from):
  done: one line | files: count | verify: the line | points already done | points skipped, each
  with its write-up | registry edits for the orchestrator (exact old and new text) | new ids, forms
  and glosses a later unit needs | edited beyond the brief | left: | inefficient:
```

### Gates

- **Unit:** `npm run verify -- --changed` in its worktree, plus `npm test -- FILE` for code it changed and the check its text names.
- **Phase:** after the merge, in the order of [commits](../../meta/procedures/proposals.md#commits): `npm run cheat-sheet-blocks -- --write` and `npm run realizer-tables -- --write` (each committed alone, when it writes anything), the orchestrator's edits named under the phase, `npm run round-trip -- --lower`, the tail unit, the rebase, one `npm test`, then one full `npm run verify` against the phase's baseline.
- **Recall gate, every phase:** each phase edits `english.md` or a `say-*.md` page, so each ends with `npm run english-helper-recall -- --check`, its result on the Status line ([English helper](../../meta/procedures/english-helper.md#regression-net)).
- **Style gate:** SG2 as P6's tail (SG1 ran in P4).
- **Final gate:** P6's full `verify`.
- **No checkpoint work.** No unit writes a checkpoint. RS1 changes the Practice lines its items name and nothing else there.
- **Reserved to the orchestrator:** the lexicon CSVs outside LX1, `data/word-slots.csv`, the English helper's baseline, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md` outside CV2 and HB1, every other page under `docs/meta/`, the level reviews, the cheat sheets outside LX1, every generated block and file, the round-trip ratchet, `scripts/lib/test-doc-reads.json`, `TODO.md`, `AGENTS.md` and `.claude/`.
- **Units share the parser one per phase.** HB1 has `src/parse/` and `src/interpret/` alone in P6. Before briefing a code unit, the orchestrator checks its list against the code ([step 2](../../meta/procedures/proposals.md#running-with-subagents)).

### Commits

One commit per unit after its scoped check, made in its worktree; each tool's `--write` alone after the merge ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); the orchestrator's edits named under a phase in one commit; then the consolidated proposal. Expected: P6 about 9. Messages start `newcomer-rewrite-leftovers <ID>:` and end `[skip-cd]`.

## Open decisions

The user accepted every recommendation on 2026-12-03, those of Q18 and Q19 included ([decided](#decided)). A reading met during the run that no finding settles is written up here for the user.

- **F32 (2): `oem` as the when-unsure default for an end** (AR1, P2; blocking for this run, since the plan settles no reading a finding leaves conditional, and no later phase needs it). The recommendation held only if the owner reads `oem` as leaving open where the range stops. ranges.md `#ranges` says only *`-m` makes the ends soft, so the range is roughly A through B*, and `#number-ranges` sets `oem` (soft ends) against `uem` (*not quite 5*), which reads more like `oem` still taking its blurred ends in. open-ranges.md already has `zrazal oem zrawal` *about 5 or more*; only the when-unsure sentence is missing. Options: (a) `oem` leaves open whether the end is in, and the two sentences of `u3.md` § 32.2 go on open-ranges.md; (b) `oem` takes its ends in, so there is no neutral form and no default; (c) default to `oel`, which claims the end is in. **Recommendation:** (medium) settle one clause on ranges.md, *does `oem` leave open whether the end itself is in?*; if yes, (a), else (b).

The orchestrator settles three kinds of point without the user, each recorded on the Status line when it lands: a conditional recommendation whose owner page bears it out (F32 (2)); and wording that a finding marks medium with no reading in it.

### Decided
<a id="decided"></a>

Decided by the user 2026-12-03. A unit marked (P5) has landed; the rest are carried out in P6. Each write-up, with the options not chosen, is the finding named. The confidence is the one the recommendation carried.

1. **The five two-vowel speech verbs take `-rn`** (F42; RN1): `vaorn`, `vuorn`, `vaern`, `vuern`, `vuarn`. The list verbs keep `-n`. Not chosen: respelling the list verbs; keeping the spellings and stating the parser's word-order rule.
2. **`-rn` words on `/z/`, `/d/` and `/b/` take a following sentence** (F43; RN2), the one-vowel words the page already names and the five two-vowel words (`daorn`, `duorn`, `daern`, `duern`, `duarn`). Not chosen: the page narrowed to plain nouns; the two-vowel words kept on `/v/`.
3. **Every recommendation of Q1 to Q17** (*I accept all recommendations*):

| Q | Decision | Finding | Decided | Unit |
|---|----------|---------|---------|------|
| Q1 | The liter cue | F98 | *liter* moves to 🥛 `umuda`; `ubuna` stays billiards (medium) | LX1 |
| Q2 | Zero on MEMORY or PLAN | F19 | allowed, with the two readings; no parser change (medium) | DP2 (P5) |
| Q3 | What a tail vowel means | F41 | the named thing's own job; the page rule changes and no word is respelled (high) | DP2 (P5) |
| Q4 | A holder before a PLAN or WANT bar | F25 | allowed for PLAN and WANT; it covers only that pair (medium) | HB1 |
| Q5 | Whether every `/x/` return sets the topic | F61 (1) | every return of a content word does; a linker does not (medium) | XT1 (P5) |
| Q6 | The channel over a hinge's `blarl` clause | F31 | the channel covers it (high) | CH1 (P5) |
| Q7 | *The red one* | F60 (1), the question underneath | `zerulor` stays *that quality*; *the red one* is `zar gerulor`; recorded in `design-decisions.md` (medium) | orchestrator (P5) |
| Q8 | A verb resumed on `/ɡ/` | F60 (2) | *is doing so*, with a row on resume-sense.md (medium) | RS1 |
| Q9 | Generations: where `e0` is needed | F36 (1) | with no mantissa, and in a kin term (medium) | DP2 (P5) |
| Q10 | Generations: does a mantissa count the focus | F36 (2) | it counts the whole level, the focus included (medium) | DP2 (P5) |
| Q11 | Covarying with `gral` and `bral` | F12 | the three words named and one shown; the reader reads covarying (medium) | DP2, CV2 (P5) |
| Q12 | `ol` with a thing | F51 (1) | *meant to get it*; `ol` describes the act and names no one's aim (medium) | DP1 |
| Q13 | A noun resumed on `/h/` | F51 (4) | the occasion the noun names; a place keeps its hook; a person or thing gets no reading (low to medium when decided; after `r13.md`, high, and medium for a person or thing) | RS1 |
| Q14 | NOTIONAL beside a feeling word | F69 (1), row 5 | the row becomes a denied event, `zalazun vudurul vul thawethamam.`; no new reading (low when decided; high after `r14.md`) | DP1 |
| Q15 | `zral oel zrazal` | F32 (1) | kept, and translated *from some amount, more than one, up to 5* (medium) | DP1 |
| Q16 | Points to drop or leave | F11; F15 (2); F56 (3) and (4); F80 (2); F89; F91; F94 (*Scope islands*) | dropped or left, and taken out of the findings (high) | none |
| Q17 | The parser accepts a second noun of a role, or a second verb, in one clause when the two are not adjacent | F44 (4) | first left out of the plan (low). Reopened by the user the same day (*let's try to resolve q17 so we can include it in the plan*), researched (`r17.md`) and planned: the parser rejects it, as joins.md already says (high) | PS1 |
| Q18 | A row for a stimulus that is only imagined | F69 (1) | a sixth row, *only imagined*, with `wawethumam goyom zarl zalazun theyum vudurul.`; no new reading (medium) | DP1 |
| Q19 | A place on `/h/` in root-tails.md's Practice | F51 (5) | the rule stays (*a place never goes on `/h/`*); the two items are replaced; clause.md's *where* is left (high) | RS1 |

Q13, Q14 and Q17 were recommended at low confidence and were researched again the same day, at the user's request. Q13 and Q14 keep the option decided, now at high confidence. Q17 moved into the plan. Q18 and Q19 came out of that research and were decided as recommended the same day (*i accept both recommendations*). The sentence PS1 added to joins.md in P3 is new page text, listed for the user to look over on the Status line.

### Deferred
<a id="deferred"></a>

Logged by the research of 2026-12-03 and not planned. When this plan ends, each goes to the idea that is left behind.

- **Four doc examples leave a tone mark unread** (the reader's `edge:tone`, *unplaced*; `r17.md`, the reader cross-check). Not looked into.
- **`om` + `/b/` as a short reply** (`r14.md`, item 2). `zodozel veruvol. om bazozon.` parses, and the reader adds the reply to the sentence before as a place detail, though the one-sentence form is refused and the gloss is *used by*. fill-ask-jobs.md's short replies were not read for it.
- **A feeling that is itself hypothetical** (*I'd be sad if Alazun left*) has an owner form, `thunom` (as-of.md), that say-reasons.md does not show (`r14.md`, *Needs the user*, 3). `thawethumam thunom blarl zalazun vudurul.` parses.
- **A feeling word and NOTIONAL in one clause.** No page says what the pair means, in either order, and the reader goes by text order (`r14.md`, routes 1 to 3). Neither Q14 nor Q18 depends on it.
- **Whether a phrase hosted by a hook may stand far from the phrase it goes with** (`r17.md`, *Limits*). The 243 such repeats in the docs all read cleanly.
- **PS1's side findings (P3).** Two-vowel `-rn` on `/x/` still leaks: `zazozon vayebel xaorn zalazun vehohel.` parses as a clause join, `x-in-order` (on `/ɡ/`, `/h/`, `/th/` and `doern` the one-per-role check now rejects it). `fenceJoinLabel` (`src/parse/morph-gloss-labels.ts`) glosses every `-rl` / `-rm` of a series outside a, e, o, u (`blaerl`, `blaorl`, …) as `bl-that-clause`, though none opens a clause, so a mis-shaped gloss can round-trip through one; rejecting them would be the user's (restricting the language). A stray closer with no close-all before it (`d[ azozon ] ]`) keeps a raw grammar error.
- **NM1's side findings (P3).** `u4.md` § 46.2 asks whether the `manyDigits` row's slot (`digits: { min: 2 }`, `src/grammar/numeric-prefixes.ts`) leaves label bodies out; unchecked. special-values.md `#zero-exponent` tables use *OoM −1* before the gloss that explains it. The F46 (2) sentence on numeric-derivation.md carries no link: the recommended one to `#label-code-sense` points forward on the same page.
- **RN1's side findings (P1).** `src/parse/gloss-inverse.ts` still indexes `vaon` under `v-confirm` through its `{ dependentVerb: true }` context (nothing writes it, since the realizer filters on `rn$`); the `stacked` branch of `verbalDependentIn` in `sentence-build.ts` looks unreachable; `voern` parses as `v-equal-rank` (`oe` is not a named series); `zazozon vurn vehohel.` is rejected despite `IMPLIED_SUBJECT_SERIES` (older than this plan).

## Background

### Problem

`grammar-newcomer-rewrite.md` rewrote the grammar pages for a newcomer and logged, phase by phase, what it could not settle inside a wording pass: rules stated with no example, pages that disagree with their owner, places where the parser and a page differ, and readings no page states. About a hundred points are left. Until they land, a learner meets examples that are missing or wrong (a hinge spelled with the wrong word, a table row that does not parse), and five spellings (`vaon` and its four siblings) mean two unrelated things that the parser tells apart by word order.

### Goals

- Carry out the two decisions the user has made: the `-rn` respelling of the five speech verbs, and `-rn` words on noun letters.
- Land every point an owner page already settles: the examples, the wording, the corrected rows, and the parser fixes that bring the parser in line with a page (the close-all `|`, `than`, and one noun per role and one verb per clause).
- Carry out the readings the user settled on 2026-12-03 (Q1 to Q15, Q18 and Q19), in P5 and P6.

### Non-goals

- Settling a grammar reading. Every reading here was the user's, and all were settled on 2026-12-03. A new one met during the run is written up for the user: the orchestrator of this plan settles autonomous decisions only, including where the [decision classes](../../meta/procedures/proposals.md#decision-classes) would let an agent settle a reading and report afterwards.
- A parse for covarying on a bare adjective (*the hotter the tea, …*), which F12 names as a separate gap.
- The realizer and gloss gaps listed in `TODO.md`.

### Findings

P5 landed F12, F19, F31, F36, F41, F50 and F61 whole, and F60 (1).

P4 landed F55, F66, F67, F74, F75, F80, F84, F85 and F90 whole, and F69 (1) rows 3 and 4, (2) and (3).

P3 landed F44, F45, F46, F62, F68, F70, F92, F93 and F94 whole, and these parts of others: F55 (1), (2) on say-questions.md, and (3); F61 (4) and (5); F80 (3) and (6); F85 (2), (5) and (7).

P2 landed F27, F37 and F43 whole, and these parts of others, which stay below for their parts still planned: F32 (3), F36 (3), F44 (3), F45 (1) and (3), F50 (3), F60 (1) (the settled part: RP2 put *the red one* as `zar gerulor` on say-people-places.md, with its cell, note and two Practice items), F61 (2) and (3). F32 (2) is under [open decisions](#open-decisions).

P1 landed F13, F14, F15, F20, F21, F26, F42, F56 and F76 whole, and these parts of others: F25 the first finding, F44 (1), F50 (2), F51 (1) the reword, (2), (3) and (4) the place on the hook form, F70 the `#role-title-address` count, F80 (7). Each unit below names the parts it still has. Each finding keeps the text it was logged and researched with. Its ID is **F** and its line number in the idea file as the research units read it, so `u5.md` § 42.1 is point 1 of F42. A point written (1), (2) is cited as F44 (1). F12 to F62, and F69, were checked by read-only research units against the owner page, `design-decisions.md`, `unassigned-reserved.md`, the parser and the reader, with every example parse-checked; `u1.md` to `u8.md` hold the evidence and the exact replacement text. Four points were researched again on 2026-12-03, at the user's request: F44 (4), F51 (4), F69 (1) row 5 and F85 (1). `r17.md`, `r13.md` and `r14.md` hold that evidence, and where one corrects a `u` file, the `r` file stands. F66 to F68 and F70 to F98 rest on the logged evidence and spot checks, and a **low** there names what is unchecked. **For the user** marks a point that was the user's to settle. All were settled on 2026-12-03 as recommended, so the recommendation after each such mark is the decision (its Q is under [decided](#decided)). Line numbers in the findings are from 2026-12-03.

Logged by `grammar-newcomer-rewrite.md` P24 (2026-12-02):

- **F25 Holder on a WANT bar.** stance-bars.md `#who-sets-the-bar` says that for someone else's want you put a holder on the clause, with no example. Two findings. First, a holder on the clause makes the whole comparison that person's view (holder.md `#what-the-holder-covers`; the reader agrees): `zanal thalom zuol garolem theyomalazun.` is *I gather Alazun finds the book lighter than they wanted*. **Recommendation (high), settled by owner:** add that example and the sentence saying so. Second, *the book is lighter than Alazun wanted*, with the ranking as your own claim, then has no form, though a channel bar has one (bars.md `#channel-bars`: *inside the fence, the holder covers only the bar*). The form a learner writes for it, the holder word right before the bar (`zanal theyomalazun thalom zuol garolem.`), is rejected as a second bar, yet it is what want-and-decide.md `#whose-intention`, contrary-to.md `#contrary-to-holder` and the parser's own error message for `thalom blalazun` lead to; `unassigned-reserved.md` lists a second comparee beside a bar as open. Options: (a) the example only; (b) also let a holder word stand right before a PLAN or WANT bar, covering only that pair, as after `uom`; (c) a near miss that names the form as not a sentence. **For the user. Recommendation (medium):** (b), for PLAN and WANT only: it gives *than Alazun wanted* a form by a rule three pages already teach. (c) is a ban, and blocking.

Logged by `grammar-newcomer-rewrite.md` P25 (2026-12-02):

- **F32 Missing readings on open-ranges.md.** (1) `zral oel zrazal` is shown untranslated; it is the only doc example of a range end with no digits. **For the user to look over. Recommendation (medium):** keep and translate it: *from some amount, more than one, up to 5*, the lower end an amount you don't state, with the contrast that this is not a ray (`zruwal oel zrazal` has no lower end; `zral oel zrazal` has one you leave unsaid). The other option is the blank `zrar oel zrazal`, if the end should not claim *more than one*. (2) No default when you are unsure whether an end is in. **Recommendation (medium):** `oem`: on ranges.md `#ranges`, *when you aren't sure whether an end is in, use `oem`: soft ends leave open exactly where the range stops*, and on open-ranges.md `zrazal oem zrawal` *about 5 or more*. This holds unless `oem` always includes its ends, in which case there is no neutral form. (3) The order of the ends under `oel` on a ray: all 16 doc examples put the lower end first and no rule says so. **Recommendation (high):** say that under `oel` both ends are in, so the order changes nothing (`zrawal oel zrazal` is also *5 or more*), and on ranges.md that only `uel` and `aol` depend on which end you say first.

Logged by `grammar-newcomer-rewrite.md` P28 (2026-12-03):

- **F51 Unstated on english.md and say-people-places.md** (E1 and E3 found no owner). (1) Hook `ol` + `/b/` beyond *intended get*. The owner exists: hooks.md `#extra-noun` says *who or what the act is meant for*, though every example there is a person, and english.md's *means to get* overlaps `thovam` (D-64). **Recommendation (medium):** reword the english.md row, lead and summary to the owner's words (*who or what the act is meant for*: *cooks for Alazun*, *works for a money-bag*). **For the user:** whether `ol` with a thing may read *meant to get it*, with an example on hooks.md (`zazozon vowurol ol banal.` *Azozon walks for a book.*) and a clause that `ol` describes the act and names no one's aim, which is `thovam`. The lean is yes (medium): the owner already says *or what*, and `thovam` cannot say it of someone else without a holder. (2) Why *walking* after a thing root takes a role compound. **Recommendation (high):** the row's label is wrong, not the form: it applies *when the root names a thing and not an event* (`ehohe` is *chair*, so *a sitting guard* is `dagayul gwuzehohel`, and plain `gehohel` is *is a chair*); reword the row and the summary. (3) `gegunum` (legal ownership). **Recommendation (high):** add `zagayul vehohel. zodozel gegunum blagayur veruvol.` *A guard sits. The dog that guard owns runs.* to say-people-places.md and `zodozel gegunum blazozon veruvol.` *The dog Azozon owns runs.* to english.md `#of`, and point both links at social-ties.md `#genitive`. (4) The `/h/` resume in `#day-when`. **Recommendation (medium):** keep the `/h/` resume for the time (`hazuror` *on that day*) and give the place the hook form: `zalazun dohahal vayebel. zazozon vezuvel al bohahar.` *Alazun sees the house where Azozon sleeps.* **For the user (Q13, decided; researched again in `r13.md`):** a noun resumed on `/h/` is stated only on recipe pages, and three glosses of it disagree (*on that day*; *on Azozon's account*; `interpreter.md`'s *there, where Azozon is*). **Recommendation (high for a time and for a place, medium for a person or thing):** one row on resume-sense.md `#resuming-in-a-different-role`, read as the occasion the noun names (*then*, *on that day*), with an example (`zanurul gugowul. zazozon vowurol hanurur.` *A night is quiet. Azozon walks that night.*); a place keeps its hook. An owner says so outright, which the first research did not quote: fill-ask-jobs.md `#where`, *Occasions are times or cases, so a place never goes there*. For a time noun the row adds no reading (the recast, plus `hanurul` *at night*). A place on `/h/` would also answer the wrong question: a reply keeps its blank's letter (D-79), and `har` asks *when?*. A person or thing gets no reading on `/h/`, so the inventory's example `hazozor` (*on Azozon's account*) gives way to the night example, and `interpreter.md` line 65 with the comment at `src/interpret/read.ts:162` takes `hazuror` *on that day*. No reader output changes. Not chosen: place on `/h/`; *in Azozon's case* for a person. (5) Found by that research (**for the user**, Q19, decided): root-tails.md's Practice writes a place on `/h/`, `hawahal` *in the shop* (lines 157, 161 and 182), against fill-ask-jobs.md, and clause.md `#adverbs-h` says an adverb says *how, when, or where*. The Practice writer had only clause.md to go on, because hooks are taught after root-tails.md. **Recommendation (high, given Q13):** keep the rule and replace the two items with ones taught by then (*Azozon finds a spider hastily.* `zazozon vumewel dazezul hadurom.`; *A fish got found hastily.* `devezal vumewel hadurom.`); leave clause.md's *where* (medium), which is true of compass and relation words (`hewuhol` *west*, `hedam` *between*). Not chosen: lifting the rule, so that a place noun on `/h/` is *there* or *at that place*. The form does arise on its own (clause.md's cue, this Practice set, the recipe page's lead and the gloss in `interpreter.md` all reached for it). But a reply keeps its blank's letter, so a place on `/h/` would answer `har` *when?* and never `el bar` *where?*; before a restrictor the same word is already an occasion (`hohahal hal`); and it would be the one place word that names no relation (*in*, *at*, *from*).

Logged by `grammar-newcomer-rewrite.md` P30 (2026-12-03):

- **F60 Two mismatches on say-people-places.md `#cross-role-inventory`** (E4). (1) landed in P5. (2) The verb-antecedent `/ɡ/` row says *property of having done that*, its example is translated *A radio is muted too*, and resume-sense.md has no row for it. **For the user to confirm. Recommendation (medium):** the reading predication.md `#in-progress` gives a verb root on `/ɡ/`: *is doing so*, with `zodozel vowurol. zazozon gowuror.` *A dog walks. Azozon is walking too.*, and a row for it in resume-sense.md's recast table so the reading has an owner.

Logged by `grammar-newcomer-rewrite.md` P31 (2026-12-03):

- **F69 Unstated on say-reasons.md** (E7 found no owner; rows 3 and 4, (2) and (3) landed in P4). (1) Where NOTIONAL goes in a feeling sentence (`#emotion-stimulus-time` row 5). **For the user, row 5 (*did not happen*; Q14, decided; researched again in `r14.md`):** the row's label and its cue (*relieved about what didn't happen*) are a real feeling about a real non-event, and NOTIONAL cannot say that: notional.md says the sentence *makes no claim that it happens*, and a non-event is a claim. Options: (a) change the row to a denied event, `zalazun vudurul vul thawethamam.` *Alazun didn't leave: I feel connected, and I want to stay in it* (the feeling word on the clause, per how-you-feel.md `#feeling-no-object`; the denial, per joins.md `#negation-u`; `-m`, because say-reasons.md keeps the duration `-m` unless it is the point); (b) a new reading on notional.md where NOTIONAL beside a feeling word marks only the stimulus as imagined. **Recommendation (high):** (a). (b) is not needed, and it would be an exception to *the earlier covers the later* for one pair of words. The first research rated (a) low on two facts it had wrong: NOTIONAL inside a stimulus clause does parse (its probe put `zarl` first, and `zarl` goes last), and the reader orders a feeling word and NOTIONAL by text order. **For the user (Q18, decided):** rules that exist already say *a real feeling about a scene you only imagine*: `wawethumam goyom zarl zalazun theyum vudurul.` *The thought of Alazun leaving costs me connection, and I'm sitting with it.* The shape is holder.md's (your feeling word, `goyom`, then `zarl` and a sentence with a frame of its own), NOTIONAL covers only the sentence after `zarl`, and the reader agrees. No doc example pairs the two yet. **Recommendation (medium):** add it as a sixth row, *only imagined*, with that example. It adds no reading; it is medium because the row is more than the finding asked for. Not chosen: keeping five rows.

Carried over from `grammar-newcomer-rewrite.md`, its one open decision:

**F98 The liter cue (blocking; found by LO2, P28).** measures-and-percent.md `#stock-units` pairs the liter `ubunal` *pool* with the billiards emoji 🎱 and the cue *liquid volume*, an English pun on *pool*. The pun is in the lexicon, not the page: `data/lexicon-published.csv` gives the `ubuna` row the abstract sense *liter* ("pool holds a volume of liquid"), and `ubunalobove` *billiard-ball* and `ubunalezedo` *pool-cue* fix the root as billiards, so no cue links it to liters without the pun. Options: (a) move the liter sense to a root for a liquid container with no abstract sense yet (🥛 `umuda`, 🏺 `omoda`, 🛁 `ubaha`, 🚰 `owula`), which respells the liter word on every page and sheet that uses it; (b) keep the pun. **Recommendation (medium):** (a), with 🥛 `umuda` *milk*: a carton of milk is the liter most people handle, so the cue (*a carton of milk is a liter*) works in any language, and `ubuna` stays billiards with no abstract sense. The other three are worse cues: an amphora and a bathtub hold far more than a liter, and *water* is wanted for its own sense. Blocking, because the move changes a form learners use; it goes through `lexicon.md` and `retie.md`.
