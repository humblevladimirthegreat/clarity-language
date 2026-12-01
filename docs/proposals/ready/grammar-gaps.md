# Grammar gaps: what is left

**Status:** READY 2026-12-01. Rewritten from the idea of the same name, itself cut down from the plan whose three phases shipped on 2026-12-01: the solver answers a question over a `u` list item by item, and has rows 48–50 for the sake frame, a reported question's blank and a `xan`/`xun` clause sequence ([solver.md](../../meta/solver.md#translation-table)); a citation reply fills an `aor` range blank's role; a number blank inside `derl` stays with the inner clause ([fill-ask-roles.md § blank-in-dependent](../../grammar/intermediate/fill-ask-roles.md#blank-in-dependent)); the realizer spells a hinge whose `bl-` word stands for a clause, a `/ɡ/` feeling word whose urge has a landmark, and a role word's stem by its verb sense; the 31 keys the gap map sorted as coverage (`508a083d`) and `slot:newMember`'s rise (130 → 175) were accepted in [`round-trip-ratchet.json`](../../../src/round-trip/round-trip-ratchet.json).  
**User decisions (2026-12-01):**
- **D1.** At the start of a sentence, `xan` reads as `xevewom` and `xun` as `xevewom` with its clause denied; a sentence-initial `xen` is rejected, because a finished sentence can't become one of two options.
- **D3.** A whole-stem resume takes the most recent word with its stem *of its own kind*. The noun roles `/z/`, `/d/` and `/b/` are one kind, and every other role letter is its own. It reaches a word of another kind (a recast) only when no word of its own kind has that stem.
- **D5.** The solver keeps a sequence's order as a `then(E1, E2)` term and answers a question that is itself a sequence.
- **D6.** At the start of a sentence, `xuon` reads as *before that*: its clause is asserted and linked to the sentence before, as now. A sentence-initial `xaen` is rejected, for `xen`'s reason.
- **D4 closed, not applied.** The recommendation (a question's `-m` horizon matches any horizon) contradicts the user decision in `unsure-defaults.md` that `…tham` means *for a while*, a middle that a lasting payoff doesn't imply. Row 48 already keeps each ending as its own claim, which is right under that reading, so nothing changes here.
- Earlier: ratchet rises that the map sorts as coverage are accepted with a reason, and each regression is fixed. A trailing hinge stand-in stays unread and is not rejected.

**Decided by agent:** 2026-12-01: a digitless number word inside `derl` under a statement is the reported question's blank, as `zar` is (D2, for G9; taught in [fill-ask-roles.md § blank-in-dependent](../../grammar/intermediate/fill-ask-roles.md#blank-in-dependent)); medium; not flagged; `fbea3f10`.  
**Related:** [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), [resume-sense.md](../../grammar/intermediate/resume-sense.md), [pronouns.md](../../grammar/beginner/pronouns.md#resume-r), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [solver.md](../../meta/solver.md#translation-table), [interpreter.md](../../meta/interpreter.md#classification-table), [`linkers.ts`](../../../src/parse/linkers.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`resolve.ts`](../../../src/parse/resolve.ts), [`read.ts`](../../../src/interpret/read.ts), [`translate.ts`](../../../src/interpret/translate.ts), [`translate-links.ts`](../../../src/interpret/translate-links.ts), [`claim.ts`](../../../src/realize/claim.ts).  
**Order:** runs between phases of `grammar-newcomer-rewrite.md`, never during one; that plan's GG1 style review covers this plan's grammar prose, since it reviews every section changed since `97441608`. `unsure-defaults.md` never runs during a phase of this plan (its own Order line). If `tips-from_grammar-gaps.md` has landed, U3's brief names solver.md § Adding a row instead of the anatomy below.  
**Depends on:** none.  
**Design authority:**
- `xan` and `xun` at the start of a sentence: new readings, as `xevewom` and `xevewom` … `vul`, taught in sentence-linkers.md.
- `xuon` at the start of a sentence: its reading (*before that*, the clause asserted) is taught in list-verbs.md.
- `xen` and `xaen` at the start of a sentence: rejected, with one closed entry in unassigned-reserved.md and one design-decisions.md entry.
- Whole-stem resume binding: same kind first (D3), taught in resume-sense.md.
- No other form or reading changes. The solver and realizer items carry out what the pages already say.

## Problem

Each defect has a reproduction; the verdicts are from 2026-12-01.

- **G8. A sentence-initial sequence join asserts its clause.** The reader takes the join as a linker note. `reading.mjs probe` with `zazozon vehohel. xun zazozor vowurol.` then `? zazozor vowurol.` gives **yes**; in one sentence (`… vehohel xun zazozor …`) it gives no. A sentence-initial `xen` also gives yes (`zazozon vowurol. xen zazozor veruvol.` then `? zazozor veruvol.`), though the in-sentence `xen` holds only one of its clauses ([clause-sequence.md](../../grammar/beginner/clause-sequence.md) :62).
- **G10. A resume binds across kinds.** `node scripts/parse.mjs 'zazozon welazem gelazem. zalazun welazer gugowul.'` glosses `welazer` as `w-←big`, bound to the adjective `gelazem`, not the degree word `welazem` (*very*, the same stem). No page gives an adjective → `/w/` recast a reading ([resume-sense.md](../../grammar/intermediate/resume-sense.md) :142–148), and :48 teaches `welazer` as *very* once more.
- **Sequence questions.** After `zazozon vehohel xan zazozor vowurol.`, asking the same sentence back gives **unknown**, and so does the reversed order. Row 50 has no question side and no order term.
- **Nested lists share an id.** `reading.mjs probe --program --terms holds,member` on `zodozel zogozel zal vanam darl zar vowurol.` gives `holds(ana(z(ls("t:0.0",z)),d(cl(owuro(z(ls("t:0.0",z)))))))`: the inner `zar` (*someone*) and the outer list of the dog and the cat are one term, so the solver reads *the dog and the cat know that they walk*. The list id comes from `ls(${ctx.id},${place})` in `translate.ts` (about :232), keyed by the outer reading.
- **Realizer bracketing.** `npm run realize -- view 'zazozon guzemel hwuzel.'` gives `gap:noSpell wordFamily:say`: the parse gloss brackets a verbless noun-plus-`/ɡ/` clause with words after it (`[z-Azozon | g-sleepy]`) and the realizer doesn't. The same gap stops nested-dependents.md:15, special-values.md:187, :193 and :406, and usually-vs-must.md:73.

## Goals

- A learner who opens a sentence with `xan` or `xun` gets what `xevewom` (… `vul`) says, and one who opens with `xen` gets an error that names the fix.
- A resume reaches the word a learner means when two kinds of word share a stem, and every taught example keeps its binding.
- The solver answers a sequence question, in order, and keeps a nested clause's lists apart from the outer clause's.
- The five texts above round-trip.

## Non-goals

- Solver rows for the other `/h/` time hinges (`harum`, `huvahum`, `habam`, `halam`). They have the reader's next-sentence link and stay `noRow` in the sweep.
- A `then` term across a period (a sentence-initial `xan`, or `xevewom`): the next-sentence link has no row, like the time hinges'.
- A rule that makes `then` one-way, so that the reversed order answers no. The same two events can happen twice, in either order.
- Rejecting a hinge stand-in with nothing after it (user decision, 2026-12-01).
- A checkpoint item for `thabem throdol`.
- **The stance-list hinge**, an item of the idea, is left for the idea this plan returns to at close. A hinge whose landmark is a clause never reaches a stance list: in `zazozon vowurol thohem blalazun thahum blarl thol zalazun vehohel.` the reader puts `thol` on the dependent clause as an adverb, and forms no `stanceList`. The realizer then stops at `gap:noRule … a hinge over another with a different condition`. Where the stand-in's clause begins relative to a stance-list join is a grammar question for the user. Once it is settled, `stanceListGloss` in `frames-stance.ts` passes a `ClauseLandmark` to `hingeGloss`, as `placeHinges` does in `frames-hinge.ts`.

## Design

### D1: a sequence join at the start of a sentence

| Sentence | Reads as | `? zazozor vowurol.` |
|----------|----------|----------------------|
| `zazozon vehohel. xan zazozor vowurol.` | `zazozon vehohel. xevewom zazozor vowurol.` | yes |
| `zazozon vehohel. xun zazozor vowurol.` | `zazozon vehohel. xevewom zazozor vowurol vul.` | no |
| `zazozon vowurol. xen zazozor veruvol.` | rejected: join the two clauses in one sentence, `zazozon vowurol xen zazozor veruvol.` | — |
| `zazozon vehohel. xuon zazozor vowurol.` | *Azozon sits. Before that, Azozon walks.* (as now) | yes |
| `zazozon vehohel. xaen zazozor vowurol.` | rejected, as `xen` | — |

*Reads as* is exact: the same link to the sentence before, the topic cleared as after `xevewom`, and for `xun` the clause denied as `vul` denies it. The morph gloss keeps the join's own label (`x-and-then`, `x-and-then-not`). The teaching goes in [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), where `xevewom` is taught: a sentence in [Continue (`/x/`): overview](../../grammar/intermediate/sentence-linkers.md#continue-x), on the clause-join row, and one beside the `xevewom` row of [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#sentence-linkers). clause-sequence.md is a Beginner page and can't name `xevewom`, so it is unchanged. The two-vowel sequence joins come later, in [list-verbs.md](../../grammar/intermediate/list-verbs.md) (:38), so their sentence there gains one more: at the start of a sentence, `xuon` links its clause to the sentence before (*before that*), and `xaen` can't open a sentence. The `xuon` reading is what the reader already does (asserted clause, `unit:linker` link), so it needs only that sentence and a probe to confirm it.

### D3: same kind first

| Text | Resume | Binds to |
|------|--------|----------|
| `zazozon welazem gelazem. zalazun welazer gugowul.` | `welazer` | `welazem`, *very* (now `gelazem`) |
| `zodozel vowurol. zazozon dodozel vayebel. zodozer veruvol.` | `zodozer` | `dodozel`, the dog Azozon sees (unchanged: both are nouns) |
| `zazozon vehohel. zalazun vazozor.` | `vazozor` | `zazozon`, a recast (unchanged: no `/v/` word has that stem) |

The rule goes in [resume-sense.md](../../grammar/intermediate/resume-sense.md): one sentence after the `/w/` resume paragraph (:48) with the `welazem gelazem` example, and one in [Cross-role recast](../../grammar/intermediate/resume-sense.md#cross-role-recast) saying a recast reaches a word of another kind only when no word of the resume's own kind has the stem. [pronouns.md](../../grammar/beginner/pronouns.md#resume-r) is unchanged: in Beginner, *the most recent word with that stem* already gives the same answer for every example.

### D5 and the list ids: solver

- **`then`.** Row 50 adds `holds(then(E1, E2))` for each `xan` step, built like row 47's `while(E1, E2)` (`duringOf` in `translate-links.ts`). A question that is a sequence asks each member's claim, and `then` for each `xan` step; a `xun` step asks its denial. After `zazozon vehohel xan zazozor vowurol.`, the same sentence asked back gives yes, and the reversed order gives unknown.
- **List ids.** A list term is keyed by the reading that holds it, so the inner `zar` above becomes `ls("t:0.0/d",z)` (or whatever id the nested reading has), apart from the outer list. The worker checks `nm(…)` first-mention ids for the same collision and fixes them the same way.

## Plan

One phase, one wave of four units, no tail. U1 edits the parser's linker and rejection files, the reader, and the sentence-linker pages; U2 the resolver's anaphor file and resume-sense.md; U3 the solver; U4 the realizer. They share no file, and none needs another's output. U1 and U2 both touch `src/parse/`, so each lists single files, checked against the code on 2026-12-01: U1's rejection is in `enforce.ts` and its reading in `linkers.ts` (`topicEffect`, `linkerEnglish`), while U2's binding is `bindContent` in `resolve.ts`, which the orchestrator moves out first. `resolve.ts` calls `topicEffect` but U1 changes only what it returns. If a unit finds that it needs a file on another unit's list, it stops and reports. At the end of the phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate). Since this is the only phase, consolidation is closing: what is left (the stance-list hinge) goes back to `ideas/` as an idea with `git mv`, cut down to that remainder; if nothing is left, `git rm` deletes this file.

### Before the wave (orchestrator)

1. `npm run verify -- --baseline`, in the background.
2. Move the content binding out of `resolve.ts` (1498 lines, at the 1500 ceiling): `npm run -s deps` on it, then `npm run -s move-decl -- --dry-run src/parse/resolve.ts bindContent,bindLatest src/parse/resolve-anaphor.ts`, adding any helper only those two use, then the same without `--dry-run`. Commit it alone once `npm run verify -- --since HEAD~1` passes.
3. Write one probe file from the reproductions in [Problem](#problem) and the tables in [Design](#design), run `node scripts/reading.mjs probe` on it once, and paste each case's verdict line into the brief of the unit that owns it.
4. `npm run unit-worktree -- add U1 U2 U3 U4`.

### U1: a sequence join at the start of a sentence

`proposal-worker`, `model: opus`, effort `high`.

1. **Reading.** A sentence-initial `xan` or `xun` reads exactly as `xevewom` (… `vul`), per [D1](#d1-a-sequence-join-at-the-start-of-a-sentence): the same `unit:linker` link and topic effect as `xevewom`, and for `xun` the clause denied, as `vul` denies it. Where the reader already denies the later clause of an in-sentence `xun` (`read.ts`, about :988), reuse that. `read.ts` is 1478 lines: put new code in a new file under `src/interpret/` if it would pass 1500 (`npm run move-decl`).
2. **Rejection.** A sentence-initial `xen` or `xaen` throws one new `ConstructionError` in `enforce.ts`, beside `linkerAlone`, whose message names the fix (join the two clauses in one sentence). Register the id where `linkerAlone` is registered (`constructions.ts`), and add a case for each join to `invalid-forms.test.ts`. A sentence-initial `xuon` stays as it is; confirm with the probe.
3. **Grammar.** The two sentences in sentence-linkers.md that [D1](#d1-a-sequence-join-at-the-start-of-a-sentence) names, with one example each (the first two rows of its table), and the sentence in list-verbs.md, with the `xuon` row's example; the affected Agent summaries. One closed entry in unassigned-reserved.md for a sentence-initial `xen` and `xaen`, naming the parser id, and one design-decisions.md entry with the next free `D-` number and the reason (a finished, asserted sentence can't become one of two options). Self-check the prose against the [doc-style checklist](../../meta/doc-style.md#checklist).
4. **Interpreter.** A new construction id gets its row in the [classification table](../../meta/interpreter.md#classification-table), from sentence-linkers.md.

Check: the probe cases for G8 and the D1 table give the verdicts in the table; `npm run verify -- --changed`; `npm test -- src/parse/invalid-forms.test.ts` and the reader tests it touched.

**May edit:** `src/parse/linkers.ts`, `src/parse/enforce.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/interpret/read.ts`, a new file under `src/interpret/` and its test, `src/interpret/classes.ts`, the reader tests under `src/interpret/` it touches (not `translate*`), `scripts/lib/test-doc-reads.json`, `docs/grammar/intermediate/sentence-linkers.md`, `docs/grammar/intermediate/list-verbs.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `docs/meta/interpreter.md`.

### U2: same kind first

`proposal-worker`, `model: opus`, effort `high`.

1. **Measure.** Before changing the rule, add a temporary counter to `bindContent` (in `resolve-anaphor.ts`) that logs each bind where the same-kind rule would pick a different word than the most-recent rule. Run `npm run -s lint:ageben` once, which parses every doc example, and keep the count and the texts. Remove the counter.
2. **Rule.** `bindContent` takes the most recent antecedent with the stem and the resume's own kind (noun roles `/z/`, `/d/`, `/b/` together; every other role letter alone), and falls back to the most recent of any kind. A `-rl` / `-rm` sense pin narrows both passes as it does now. Add tests for the three rows of the [D3 table](#d3-same-kind-first).
3. **Grammar.** The two sentences in resume-sense.md that [D3](#d3-same-kind-first) names, with the `welazem gelazem` example and its Agent summaries. Self-check against the [doc-style checklist](../../meta/doc-style.md#checklist).
4. **Ripple.** Each doc example from step 1 whose morph gloss changes: fix its gloss when the new binding is the meant one, and report it when the page meant the old one. An example on U1's pages (sentence-linkers.md) is reported, not edited.

Check: `node scripts/parse.mjs` on the D3 table; `npm run verify -- --changed`; `npm test` on the resolver tests touched. Report the step 1 count and texts.

**May edit:** `src/parse/resolve-anaphor.ts`, `src/parse/resolve.ts`, the resolver tests under `src/parse/`, `scripts/lib/test-doc-reads.json`, `docs/grammar/intermediate/resume-sense.md`, and morph glosses on other grammar pages per step 4.

### U3: sequence questions and list ids

`proposal-worker`, `model: opus`, effort `high`.

1. **`then`** per [D5](#d5-and-the-list-ids-solver). A row's anatomy: the module with its `xOf(reading)` / `xRow` pair taking the `Translator` (model: `duringOf` in `translate-links.ts`); its dispatch line in `reading()` or `term()` of `translate.ts`; the parts accounting, as `nounHinge` does it; the predicate name in `RESERVED` (`translate-helpers.ts`); a `translate-<name>.test.ts`; and the row 50 line in [solver.md](../../meta/solver.md#translation-table). Find where a sequence question drops out (`solve.ts`, the fill path) from the probe, not by reading `translate.ts` whole.
2. **List ids** per [D5](#d5-and-the-list-ids-solver), with a test on the Problem's reproduction, and a sentence in solver.md where list terms are described.

Check: the probe cases for both items; `npm run verify -- --changed`; `npm test` on the translate tests touched.

**May edit:** `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/solve.ts`, a new `src/interpret/translate-*.ts` and their tests, `scripts/lib/test-doc-reads.json`, `docs/meta/solver.md`.

### U4: realizer bracketing

`proposal-worker`, `model: opus`, effort `medium`.

1. In `claim.ts`'s noun-package logic, bracket a verbless noun-plus-`/ɡ/` clause with words after it as the parse gloss does. Before editing, run one batched `npm run realize -- view` on `zazozon guzemel hwuzel.` and the five doc texts in [Problem](#problem); after, the same call shows each `trip: ok`. Add a test.

Check: `npm run verify -- --changed`; `npm test` on the realizer tests touched. Never run `realizer-tables --write` or `round-trip --lower`: the orchestrator runs them after the merge.

**May edit:** `src/realize/claim.ts`, the realizer tests it touches, `scripts/lib/test-doc-reads.json`.

### Rule digest

Copied into every brief.

- Call the language **Ageben**. Grammar pages show only the current language.
- **Parser changes ship with grammar changes**: what the parser accepts, rejects or how it reads a form lands with the page that teaches it, plus unassigned-reserved.md for a rejected spelling and design-decisions.md when the reason is more than *no reading yet*. A new parser construction id gets its classification row in interpreter.md.
- Check forms with one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`, adding `--at <page>#<id>` for examples on a stage page. Probe readings and verdicts in one `node scripts/reading.mjs probe FILE` (cases separated by `---`); re-probe only what surprised you. Never add `--program` to a batch.
- Run `.ts` with `npx --no-install tsx`, never plain `node`. Tests: `npm test -- FILE`. Record a new or edited test with `npm run test-doc-reads -- --write FILE`.
- Source files: about 800 lines soft, 1500 a ceiling that warns. Split with `npm run move-decl`, never by hand.
- No prettier; match the surrounding formatting. Scripted edits go in a script file under `tmp/scratch/`, never an inline heredoc, `-c` or `-e`.
- Never edit a `*.generated.ts` file or a generated cheat-sheet block. Never link a page under `docs/proposals/`.
- Before reshaping a table or renaming a heading id on a grammar page, read the page's read-by block. Grammar prose meets the [doc-style checklist](../../meta/doc-style.md#checklist).
- Read slices: list headings first (`npm run -s outline -- FILE`), then read the ranges you edit.
- Worktree: every Bash command starts `cd <wt> && `, and every Read, Edit and Write path starts `<wt>/`.
- Check with `npm run verify -- --changed`, never a full `verify`, `npm run build` or a full `npm test`. Read only the new error lines of `tmp/logs/verify-last.log`.
- Settle no decision the brief doesn't hand you: write it up (problem, options, **Recommendation:** with confidence), skip the item, and go on. Stop and report when a premise fails or you need a file outside your list.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.

**Report** (about 150 words): done (one line); new ids; the `verify` line; tests added; skips and decisions written up, with recommendations; anything the orchestrator must run or fix; **left:**; **inefficient:**.

### Gates

- Each unit: `npm run verify -- --changed`, plus its probe cases and tests.
- After the merge, in order: `npm run cheat-sheet-blocks -- --write` (U1 may touch the linking-clauses table), committed alone; `npm run realizer-tables -- --write`, committed alone when it writes anything; `npm run round-trip -- --lower`, sorting any risen key now (a failing text new in this phase's diff is coverage, accepted with `--lower --accept KEY … --reason "coverage: PAGE"`; one that passed before is a regression, sent back to its unit); the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); then one full `npm run verify` against the phase's baseline. With no **generate** rows, that run is the final gate.
- No recall gate: no `say-*.md`, `english.md` or `src/english-helper/` edit. No style gate: the memory rule limits style reviews to new pages until `grammar-newcomer-rewrite.md` is done, and its GG1 reviews this prose.

### Commits

Six to nine, each `grammar-gaps <ID>: <what> [skip-cd]` with the co-author line: the `bindContent` move; U1 to U4, each in its worktree, staged from its **May edit** list only; the cheat-sheet blocks and the realizer tables, each alone and only when they write anything; the ratchet; and the close (the cut-down idea, or the deletion).

## Open decisions

None.
