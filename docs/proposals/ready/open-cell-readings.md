# Readings for six open cells

**Status:** READY, 2026-11-25. R1 and R2 ran ahead of phase 1, on 2026-11-25. The user settled D1 to D10 on 2026-11-25 (see [Decisions](#decisions)); none is left open. 2026-11-30: the plan is being rewritten as waves and is unfinished; finish [the wave restructure](#wave-restructure-unfinished) before phase 1.

**Related:** [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [special-values.md](../../grammar/advanced/special-values.md), [questions.md](../../grammar/beginner/questions.md), [relations.md](../../grammar/beginner/relations.md), [exactly-like.md](../../grammar/intermediate/exactly-like.md), [comparatives.md](../../grammar/beginner/comparatives.md), [as-of.md](../../grammar/advanced/as-of.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md), [ranges.md](../../grammar/intermediate/ranges.md), [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), [interpreter.md § classification table](../../meta/interpreter.md#classification-table), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`tokens.ts`](../../../src/parse/tokens.ts), [`constructions.ts`](../../../src/parse/constructions.ts), [`detectors.ts`](../../../src/english-helper/detectors.ts).

**Depends on:** none. **Order:** do not interleave with `parser-structure.md` phase 4. Its parse-neutral gate compares construction counts, and this proposal adds constructions. Land that phase first, or finish this one first. The working tree had uncommitted edits to `constructions.ts`, `enforce-word.ts` and `tokens.ts` when this was written. Commit or stash them before phase 1.

**Design authority:** gives readings to these spellings, which are open now:
- `yrawul` / `yrawum` (`y+e-` / `y~+e-`)
- `yel` / `yem` + a citation (`yel azozon.`); `yul` + a citation (`yul azozon.`), per D2; a call + a citation (`yalazun azozon.`), per D3
- `/w/` likeness + `/b/` before an adjective (`wewem bohahal gelazem`, `wewel …`)
- `/h/` hooked joins on `ue` *through*, `am` *amid*, `oem` *in the direction of* (`huexual`, `hamxual`, `hoemxual`)
- a range of labelled landmarks (`al burahal g_3 oel g_5`), per D6
- hinge **-l** as the closed ending, per D7 and D8: `herol` *only while*, `thohel` / `thebel` *if and only if*, `thoval` *only so that*
- a respelling of the *if and only if* root `eho`, per D9

`yol azozon.` stays open (D2).

## Problem

[unassigned-reserved.md](../../meta/unassigned-reserved.md) keeps a cell open when no reading is natural yet. Six entries fall short of that test. Either the entry names a natural reading itself, or it gives a second route as the reason, which line 10 of the page rules out ([two ways to say one thing](../../meta/design-decisions.md)):

1. **`y+e-`**, Overlay `/y/`: "the nearest is `y+e-` *just made it!*, the mirror of `y-e-` *so close!*". `yrawul` already parses.
2. **A citation after a question word** (`yel azozon.`), Role-letter structure: kept out because "no page teaches a reading" and the lettered `yel zazozon.` exists. A learner who knows the reply `yal azozon.` will ask with `yel azozon.`, and English echo questions (*Azozon?*) are everyday speech. The parser rejects it as `citationTurn`.
3. **`wewem bazozon`**, Hosted relations: kept out because "*as big as Azozon* is the equative". The equative `zoel` only ties two list items in a clause. *A dog as big as a house* puts the comparison inside a noun phrase, and nothing says that today. The parser rejects `/w/` + `/b/` here (`clause.md#adjective-detail-w`); only the as-of pair (`wenam b_#22,7 gamahum`) has that shape.
4. **`/h/` hooked joins on `ue` / `am` / `oem`**, Hooked joins: the entry gives *throughout*, *in the thick of* and *in the run-up to*, then keeps them out because they "read close to" `a` and `habam`. The parser rejects them as `hookedJoinTime`.
5. **A range of landmarks** (*walk in rooms 3 through 5*), Hooks in-clause: a real English job, with only a clumsy workaround (`ul bX oel bY`, or the range in its own role). Borderline: it needs a design, not just a reading.
6. **`thohel`**, Closed-root endings: half of its reason is a second route (`thohem` plus a deontic). The other half, that neither **-l** guess fits a hinge, may hold on its own. Borderline.

## Goals

- Teach readings for cells 1 to 4 on their owning pages. Lift each parser rejection in the same change, add its interpreter rows, and remove or narrow its entry in `unassigned-reserved.md`.
- Settle cells 5 and 6 through research and a user decision. Then either teach them or reword their entries so each stands on a cost or a real guess conflict.
- Top up Practice where [drill-generation.md](../../meta/procedures/drill-generation.md) calls for it on a sitting that gained a form.

## Non-goals

- Other open cells. Their notes hold up.
- `yol azozon.` (a command + a citation). A request needs one action and a bare noun does not name it (*Coffee!* can be *bring me*, *I want* or *make*), so the cell stays open on that reason.
- `wewem` with no landmark. `wewem gelazem` keeps its current parse.
- Moving fault off `thahul` so that *only because* can take it.
- Hooks with no time reading on `/h/` (`ua`, `ao`, `e`, `ae`, `ue` *against*, `humxal`).

## Design

### 1. Near-made-it cheer (`yrawul`)

On `/y/`, the *a hair over* special `+e-` (`grawul`) is a cheer, the mirror of `yruwul` *so close!*:

| Form | Reading |
|------|---------|
| `yrawul` (`y+e-`) | *Just made it!* (cleared it by a hair) |
| `yrawum` (`y~+e-`) | the soft form, following the `y~-e-` row (*just about made it!*) |

Pages: the `/y/` cheer table in [special-values.md § number as interjection](../../grammar/advanced/special-values.md), and the role table under *Just short*, where `yruwul` sits. The numbers cheat sheet regenerates. The parser already accepts both forms, so the change is prose, interpreter rows (if the cheer reading is keyed by form), and the entry, which keeps `y-e`, `y_…` and the rest.

### 2. A citation after a question word

`yel azozon.` (and soft `yem azozon.`) asks whether a word is the one in play, the question twin of the reply `yal azozon.`:
- After a fill-ask, it offers a guess and asks whether it is right: `yel zar vowurol. yel azozon.` *Who walks?* *Azozon?* It fills nothing until the asker confirms.
- After any other sentence, it echoes a word from it: `zalazun veruvol. yel alazun.` *Alazun runs.* *Alazun?* (*did you say Alazun?*).

The lettered `yel zazozon.` stays as it is. Both uses go in, as one reading (D1).

`yul azozon.` is its prohibition twin, *not X!* (D2). `yul` is the prohibition act, so the citation names what is ruled out:
- After a fill-ask about what should happen, it rules a candidate out as a wish: *Who should go?* *Not Azozon!* It fills nothing.
- Anywhere else, it is a ban: *No phones!* Whatever one would do with the thing, don't.

It is not `yuel` *not that*. `yuel` is a polar answer that rejects an option as false, while `yul azozon.` is a directive about what should happen and makes no claim.

Page: [questions.md § fill-ask](../../grammar/beginner/questions.md), right after the paragraph that teaches `yal azozon.`. `yul azozon.` goes on the same page only if the prohibition act is taught at or before that point; otherwise it goes with `yul` in [speech-moves.md](../../grammar/beginner/speech-moves.md), whichever comes later in reading order. No example uses `?` or a polar reply, since both are taught later on questions.md. Parser: `enforce.ts:133` lets a question act or a prohibition act open a citation turn. The `citationTurn` summary in `constructions.ts` changes to match. Each new construction id gets an interpreter row. The `invalid-forms.test.ts:207` case changes to a `yol` turn, which stays rejected. Per D3, a call followed by a citation (`yalazun azozon.`) is a citation reply addressed to that person, like `yalazun yal azozon.` (which parses now). That one lifts a `citationInClause` rejection.

### 3. *As big as a house* (`wewem` + `/b/`)

The likeness relation on `/w/`, with a plain `/b/` model, grades the `/ɡ/` adjective right after the pair. The shape is the same as the as-of `/w/` pair:

> `zodozel wewem bohahal gelazem vowurol.` *A dog as big as a house walks.*

- `wewem` is *as … as* the model, the open match of likeness (*about as big as*, like `zoem`).
- `wewel`, from *exactly like*, is *exactly as … as*.

The equative `zoel` / `zoem` stays the clause-level tie between two list items. The relations page's Compare-with row on *as sleepy as* changes to point at both routes. Band (D4): `wewem` at beginner in relations.md, `wewel` at intermediate in exactly-like.md. If the forward-link lint shows the `/w/` + `/b/` pair needs something taught later, both go in exactly-like.md.

Pages: [relations.md § likeness](../../grammar/beginner/relations.md) teaches `wewem`; [exactly-like.md](../../grammar/intermediate/exactly-like.md) teaches `wewel`. Comparatives gets a Compare-with line only if no forward link results. Parser: the as-of pair comes in as a `WAsOf` token (`tokens.ts:456`, `isAsOfOverlay`) and `asOfWPair` rules (`sentence-grammar.ts`, `grammar/package-rules.ts`, `sentence-build.ts`, `construction-trace.ts`, `enforce-structure.ts`, `enforce-binding.ts`). The code unit either generalizes those to a hosted-relation `/w/` pair or adds a sibling, with new construction ids and their `interpret/classes.ts` rows. It keeps as-of's ids and counts unchanged.

### 4. Time bounds *throughout*, *in the thick of*, *in the run-up to*

Three more hooks bound an `/h/` restrictor by a time, each with its reading from the [extra-noun grid](../../grammar/advanced/hooked-joins.md#hooked-joins-hooks):

| Hook | Times it bounds | Ageben | English |
|------|-----------------|---------|---------|
| `uo` (`ue`) | every part of the landmark's span | `huexual blozulul` | *always, throughout the thunderstorm* |
| `am` | the busiest part of the span (the zone of `a`) | `hamxual blozulul` | *always, in the thick of the thunderstorm* |
| `oem` | the stretch leading up to it (the zone of `oe`) | `hoemxual blozulul` | *always, in the run-up to the thunderstorm* |

Page: the table and the Compare-with lines in [hooked-joins.md § bounding a time](../../grammar/advanced/hooked-joins.md#hooked-joins-time). The joins-hooks cheat sheet regenerates. Parser: `TIME_HOOKS` in `enforce-word.ts:29`, the `hookedJoinTime` summary, and the hook list in `detectors.ts:286` if it is spelled out there. All three go in (D5). The entry keeps the other hooks.

### 5. A range of labelled landmarks (D6)

Teach the range on the landmark's label: `al burahal g_3 oel g_5` *in rooms 3 through 5*; also `gragel oel grazal` *in three to five rooms* and `g#3 oel g#5`. *Room 3* is `burahal g_3` (the noun, then the `/ɡ/` label, per [number markers](../../grammar/intermediate/number-markers.md#marker-vowel-referential-identity)). [Ranges of numbers](../../grammar/intermediate/ranges.md#number-ranges) already teaches this range on a counted noun in `/z/`, `/d/` and `/b/`. Today the parser accepts it after a hook, but the reader drops it and reads `g_5` as a stray clause predicate.

This keeps the [rule that a hook right after a landmark is an extra noun on it](../../meta/design-decisions.md), because `g_5` is `/ɡ/`, not `/b/`: the role letter decides, as [ranges](../../grammar/intermediate/ranges.md#ranges) already says. One contrast is taught: `ul burahal g_3 oel g_5` is *from rooms 3 through 5*, while the path *from room 3 to room 5* keeps a `/b/` on the right (`ul burahal g_3 oel burahal g_5`). No new form. The entry narrows to *a range of named landmarks*, which stays open because no English job asks for it.

Code:
- `countedRange` in `src/interpret/read.ts` looks only in `claim.roles`. It also accepts a hook unit whose landmark ends in a `/ɡ/` number, and attaches the range to that number.
- Check that the stated range in `src/interpret/translate-helpers.ts` reaches landmarks held by a hook.
- Tests: `src/interpret/fixtures/solve-numbers.txt`, plus a reader test.
- Docs: a landmark example and the `ul … oel g_5` / `oel burahal g_5` Compare-with in `ranges.md`; the `hookJob:span` row in `interpreter.md`; the entry in `unassigned-reserved.md`; a clarifying clause in the landmark bullet of `design-decisions.md`.
- No new construction ids: the form falls under `hookJob:span`.

### 6. Hinge -l is the closed ending (D7, D8)

Clause hinges take a B (their `bl-` word or `blarl`), like hooks and same-role words. On those, [closed and open endings](../../grammar/beginner/hooks.md#closed-and-open-endings) is a beginner rule: `-m` *B may not be the only one*, `-l` *B is the whole of it*. Hinge **-l** follows the same rule: the hinge's own reading, plus *and B is the only one*. The pages already teach the open half in their own words: plain *if* "leaves room for other routes", and *only if* says "other things may also be required".

| Form | Reading | English |
|------|---------|---------|
| `herol` + B | during B, and at no other time | *only while*, *as long as* (time) |
| `thohel` / `gohel` + B | B is enough, and B is the only route | *if and only if* |
| `thebel` / `gebel` + B | B is needed, and B is the only requirement | *all it takes is B*, so also *if and only if* |
| `thoval` / `goval` + B | B is the whole aim | *only so that*, *just so that* |

Closing *if* gives *if and only if*, not *only if*. `erol` keeps plain *while* and adds *no other times*, and `thohel` likewise keeps *enough* and adds *no other routes*. `thohel` and `thebel` both land beside `thehom`, approaching it from either side. That is a second route, which is allowed.

The exception is **`thahul`**, *because* where the reason broke a norm ([fault](../../grammar/beginner/fault.md#fault)), which learners meet before hooks. It stays as taught, and *only because* has no form. The other hinges (`harum`, `huvahum`, `habam`, `halam`, `hahom`, `thezem`, `hezem`, the as-of hinges) keep **-l** open: none has a closed reading that meets an English job.

**Page.** A new section, *Closed hinges* `{#closed-hinges}`, on [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), after *Unless and even if*. The page is intermediate and comes after hooks, so it links back to [closed and open endings](../../grammar/beginner/hooks.md#closed-and-open-endings) and to [fault](../../grammar/beginner/fault.md#fault). It does not go on `dependents.md`, which comes before hooks. *Choosing the hinge* gains a Compare-with: *if and only if* is `thehom`, `thohel` or `thebel`.

**Entry and lead** in `unassigned-reserved.md`:
- Lead of *Closed-root endings*: "**-l** on a closed root follows its family. On words that take a B (hooks, same-role words, clause hinges) it is the closed ending, *B is the whole of it*, except *because* (`thahul`, *broke a norm*). It is *strongest* on *exactly like* (`hewel`), and the settled end of the [settled-to-passing scale](/knowing#settled-to-passing) on the phasals and channels (`havel`, `ubol`)."
- Entry: "**open:** clause-hinge **-l** on *until*, *by*, *before*, *after*, *so* (result), *although*, *whereas* and the as-of hinges. The closed reading meets no English job on these."
- The entry's *by* `arul` is a mistake and goes: `arul` is the plain root *timer*, and the *by* hinge is `huvahum`.

**Keeping the directions apart:**
- **The *if* cue.** `thohem`'s door cue reads "walk through only if it opens", which is *only if* wording on the sufficiency word. It becomes "🚪 *door*: open it and you're through" everywhere it appears: [causation.md](../../grammar/beginner/causation.md) lines 19, 91 and 110, and the table in [because-and-iff.md](../../grammar/intermediate/because-and-iff.md) line 21.
- **`erol` by its rule.** On [same-role-words.md](../../grammar/intermediate/same-role-words.md#same-role-while), `erol` is taught as *during B and at no other time*, not only by its gloss *only while*. That way a learner carrying it over writes `thohel` for *if and only if*, not for *only if*. A Compare-with links back to `herol` and to [closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges): necessity alone is `thebem`. Both pages come earlier, so the links point backward.

### 7. Respell the *if and only if* root (D9)

`thohem` (root `ohe`, *if*) and `thehom` (root `eho`, *if and only if*) are vowel-order mirrors, so swapping two vowels turns *if* into *if and only if*. The mirror also hints at the wrong partner: a reversed *if* suggests the converse, and the converse of *A if B* is *A only if B*, which is `thebem`. `eho` is respelled because `thehom` is the rarer form, while `thohem` is beginner core.

The new root keeps the sense *if and only if* and needs a concrete seed with the same idea, each side only with the other (now ↔️ *east-west*). It must share no vowel order with `ohe` or `ebe`. Choosing the seed and sense is a lexicon choice. The spelling comes from `npm run convert-word`, and every use moves through `retie-docs` ([respelling a row](../../meta/procedures/lexicon.md#respelling-a-row)).

## Implementation plan

Two phases, run through subagents. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Gates.**
- At the start of each phase, the orchestrator:
  - saves `npm run verify -- --baseline`
  - notes the phase-start commit
  - writes the rule digest below, with that sha, to the scratchpad
- Each unit ends with `npm run verify -- --allow-generate`, which passes before its commit.
- A unit that lifts a rejection also runs `npm run grammar-check` (U3a adds grammar rules, so the LR(1) check matters there).
- **Recall gate:** phase 1 edits `src/english-helper/detectors.ts` if U4 needs it. If so, run `npm run english-helper-recall -- --check` at phase 1's end and put the result on the Status line.
- **Cheat sheets:** after a phase's hand units are committed, the orchestrator runs `npm run cheat-sheet-blocks -- --write` and commits its output alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)).
- **The final gate** is a full `npm run verify` against an empty baseline at the end of phase 2.

**Style.** Writers of grammar prose self-check against the [checklist](../../meta/doc-style.md#checklist).
- **While `grammar-newcomer-rewrite.md` is unfinished:** no `style-editor` unit runs, since no unit creates a page.
- **Once it is done:** phase 2 ends with a `style-editor` unit (`model: opus`, effort `high`) over `npm run changed-sections -- <commit before phase 1>`, folded into that phase. It runs only if the run's grammar edits add a section or come to more than a few sentences on a page.

**Decisions.** All are settled by the user; no decision commits are needed. The brief carries the settled reading from the design section.

### Wave restructure (unfinished)

**Continue breaking this plan down before phase 1.** The phases below predate the wave rules ([step 9](../../meta/procedures/proposals.md#running-with-subagents), [phases](../../meta/procedures/proposal-plans.md#phases)): they run units one after another and end each unit with a full verify. Rewrite them as waves of up to four units that share no file and need none of each other's output, each unit gated by `npm run verify -- --changed --allow-generate`, with one full verify per phase after the merge. Notes so far, 2026-11-30:

**Files to take out of the units.** Nearly every unit edits `docs/meta/unassigned-reserved.md`, the [classification table](../../meta/interpreter.md#classification-table) and `src/interpret/classes.ts`. Proposed: treat all three as registry files for this plan. Each unit reports its exact entry and row edits, and the orchestrator applies them after the merge, before the full verify, as with the allowlist ([commits](../../meta/procedures/proposals.md#commits), step 2). A unit's own commit then lacks its interpreter rows; the coverage test is in the phase's full verify. Each C unit reports its allowlist rows the same way (the `checkpoint-writer` report already has a registry field).

**Files that still force a phase cut.** `src/parse/constructions.ts` holds code entries the units' tests need, so it cannot be a registry file. U2, U4 and U3a all edit it, so they go in three different phases. U6a and U3a both edit `src/parse/enforce-structure.ts`. U2 and U6a both edit `src/parse/parse.test.ts`; proposed: U6a puts its tests in a new `src/parse/closed-hinges.test.ts`, which `--changed` runs because it is untracked. U2 and U4 both edit `src/parse/invalid-forms.test.ts`, which they already can't share because of `constructions.ts`.

**Dependencies.** U6b needs U6a's report and U3b needs U3a's. C2 needs U1 and U4 (special-values, hooked-joins). C1 needs U2, U3b, U5, U6a and U6b. U7 must follow U6a and U6b, and must not share a wave with C1, since both edit `causation.md` and `because-and-iff.md`.

**U7's retie set.** `node scripts/find.mjs --word root=eho --all` finds examples on these pages: causation, clause-sequence, because-and-iff, collectives, evidentiality, usually-vs-must, numeric-derivation, say-reasons, say-people-places, and five cheat sheets (knowing-intending, linking-clauses, people-pointing, to-english, why-allowed). A grep for `thehom` / `gehom` adds `drill-generation.md`, `solver.md`, `src/interpret/solve.test.ts` and `src/interpret/accounting.test.ts`. None of U1, U3b, U4 or U5's pages is in that set, so U7 can share a wave with them. Running U7 before C1 rather than after also works: C1 then writes the new spelling from a fresh pack.

**U7's fence inside a worktree.** `unit-worktree merge` cherry-picks every commit on a unit's branch that the phase branch lacks ([unit-worktree.ts](../../../scripts/unit-worktree.ts), read in code), so the fence's three commits can all be made in U7's worktree. Still open: how the worker pauses for the orchestrator to commit before `retie-docs --write`. Options: split U7 into a worker step (seed, sense, `convert-word`, cue edits) and an orchestrator step (the retie and its commit), or brief a second worker for the hand fixes.

**Draft layout, not yet checked against the 20-turn budget or the single-unit rule:**
- P1: U1, U2, U5, U6a (with U6a's tests in their own file)
- P2: U3a, U6b
- P3: U4, U3b, U7. The recall gate moves here with U4.
- P4: C1 and C2, plus the style tail if it runs. Two checkpoint writers at once may claim the same roots or settings from packs built at the same moment (inferred). Either the orchestrator assigns disjoint settings in the briefs, or C2 moves into P3 after U4, which a dependency forbids. Settle this before P4 is final.

Also to rewrite: the Gates paragraph (scoped checks; the cheat-sheet rewrite and registry edits after each merge), each phase's turn estimate and commit count, the rule digest's **Verify** line (`--changed`, never the full verify, worktree path rules), and the Order lines, which a wave drops.

### Phase 1: settled readings

Phase 1 is roughly 35 orchestrator turns.

**U1 Near-made-it cheer.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 1](#1-near-made-it-cheer-yrawul). Checks `yrawul` / `yrawum` with `--check-lexicon --at special-values.md#…`, and gives them interpreter rows if `npm run class-row` shows the cheers are keyed by form.
- Narrows the Overlay `/y/` entry.
- **May edit:** `docs/grammar/advanced/special-values.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md`, `src/interpret/classes.ts`.

**U2 Citation after a question word.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 2](#2-a-citation-after-a-question-word): `yel` / `yem` + a citation, `yul` + a citation, and a call + a citation. Lifts the matching rejections.
- Narrows the Role-letter structure entry to `yol azozon.`, with the reason in Non-goals.
- **May edit:** `src/parse/enforce.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `src/interpret/classes.ts`, `docs/meta/interpreter.md`, `docs/grammar/beginner/questions.md`, `docs/grammar/beginner/speech-moves.md`, `docs/meta/unassigned-reserved.md`.

**U4 Time bounds.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 4](#4-time-bounds-throughout-in-the-thick-of-in-the-run-up-to), all three hooks, and narrows the Hooked joins entry.
- **May edit:** `src/parse/enforce-word.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/english-helper/detectors.ts`, `src/interpret/classes.ts`, `docs/meta/interpreter.md`, `docs/grammar/advanced/hooked-joins.md`, `docs/meta/unassigned-reserved.md`.

**U6a Closed hinges: forms and section.** `proposal-worker`, `model: opus`, effort `high`.
- Carries out the forms and the page section of [design § 6](#6-hinge--l-is-the-closed-ending-d7-d8):
  - adds `data/lexicon-overlays.csv` rows for `erol` (`h`, `g`), `ohel` (`th`, `g`), `ebel` (`th`, `g`) and `oval` (`th`, `g`), each anchored at `because-and-iff.md#closed-hinges`
  - updates `isHinge` in `src/parse/enforce-structure.ts`, if the hinge list does not come from overlay data. `thohel blarl` must stop tripping `standInHost`.
  - adds `clause_hinge` rows to `src/interpret/classes.ts` and `interpreter.md`. `thohel` and `thebel` read as the same biconditional as `thehom`.
  - writes the *Closed hinges* section on `because-and-iff.md`, plus the Compare-with in *Choosing the hinge*
  - checks every new form with `--check-lexicon --at because-and-iff.md#closed-hinges`
- **May edit:** `data/lexicon-overlays.csv`, `src/parse/enforce-structure.ts`, `src/parse/parse.test.ts`, `src/interpret/classes.ts`, `docs/meta/interpreter.md`, `docs/grammar/intermediate/because-and-iff.md`.

**U6b Closed hinges: entry, cue, `erol`.** `proposal-worker`, `model: opus`, effort `high`. Prose only, from U6a's report.
- Rewrites the *Closed-root endings* lead and the clause-hinge **-l** entry in `unassigned-reserved.md` with the wording in design § 6, and drops the *by* `arul` mistake.
- Fixes the *if* door cue in all four places.
- Teaches `erol` by its rule on `same-role-words.md`, with the Compare-with back to `herol` and closed hinges.
- **May edit:** `docs/meta/unassigned-reserved.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/intermediate/because-and-iff.md` (the cue row only), `docs/grammar/intermediate/same-role-words.md`.

Order: U1, U2, U4, U6a, U6b, then the cheat-sheet rewrite, which also picks up U6a's overlay rows.

**Commits:** U1, U2, U4, U6a, U6b, the cheat-sheet output, and the consolidated proposal: about seven.

### Phase 2: likeness on `/w/`, the landmark range, Practice

Phase 2 is roughly 38 orchestrator turns.

**U3a `/w/` likeness pair: code.** `proposal-worker`, `model: opus`, effort `high`.
- Builds the parse in [design § 3](#3-as-big-as-a-house-wewem--b): `wewem` *about as … as*, `wewel` *exactly as … as*.
- Before briefing, the orchestrator greps once for `isAsOfOverlay` and `asOfWPair` and adds any file the value reaches that is not listed here.
- Reports the forms, glosses and construction ids that U3b is briefed from.
- **May edit:** `src/parse/tokens.ts`, `src/parse/classify.ts`, `src/parse/types.ts`, `src/parse/sentence-grammar.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/sentence-build.ts`, `src/parse/construction-trace.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-binding.ts`, `src/parse/gloss-structure.ts`, `src/parse/constructions.ts`, the parser tests, `src/interpret/classes.ts`, `docs/meta/interpreter.md`.

**U3b `/w/` likeness pair: prose.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches U3a's result on the pages in [design § 3](#3-as-big-as-a-house-wewem--b).
- Deletes the Hosted relations entry.
- **May edit:** `docs/grammar/beginner/relations.md`, `docs/grammar/intermediate/exactly-like.md`, `docs/grammar/beginner/comparatives.md`, `docs/meta/unassigned-reserved.md`.

**U5 Range of labelled landmarks.** `proposal-worker`, `model: opus`, effort `high`.
- Carries out [design § 5](#5-a-range-of-labelled-landmarks-d6) in one unit: the reader fix and its prose, as listed under *Code* there. The design is settled, so it does not split.
- **May edit:** `src/interpret/read.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/fixtures/solve-numbers.txt`, the reader tests, `docs/grammar/intermediate/ranges.md`, `docs/meta/interpreter.md`, `docs/meta/design-decisions.md` (the landmark bullet under hooks and relations), `docs/meta/unassigned-reserved.md`.

**C1, C2 Practice top-up.** `checkpoint-writer`, `model: opus`, effort `high`.
- C1 covers the beginner and intermediate sittings that gained a form: questions (and speech-moves if `yul azozon.` landed there), relations, exactly-like, ranges, because-and-iff (closed hinges). It also adds direction drills (D10) to the causation checkpoint and one or two items to the beginner [level review](../../meta/translation-exercises.md#level-reviews). These items put *if* and *only if* on the same two clauses (*Azozon walks if it rains* against *Azozon walks only if it rains*).
- C2 covers the advanced ones: special-values, hooked-joins.
- The orchestrator rebuilds the pack with `node scripts/checkpoint-pack.mjs` right before each. It skips a sitting where [drill-generation.md](../../meta/procedures/drill-generation.md) asks for no top-up.
- **May edit:** the `### Practice` sections of its sittings, `docs/grammar/beginner/review.md` (C1), and the drill allowlist.

**U7 Respell the *if and only if* root.** `proposal-worker`, `model: opus`, effort `high`. It runs last, so the retie also moves the forms this proposal wrote.
- Reads [lexicon.md](../../meta/procedures/lexicon.md) and [retie.md](../../meta/procedures/retie.md) in full first, then carries out [design § 7](#7-respell-the-if-and-only-if-root-d9).
- Before choosing anything, checks `design-decisions.md` and the lexicon notes for a written reason behind the `ohe` / `eho` mirror. If one exists, stops and reports.
- Picks the new seed and sense, gets the spelling from `npm run convert-word`, and updates the cue on every page that names it.
- The orchestrator fences the `retie-docs --write`: commit before it, commit its output alone, then commit the hand fixes ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)).
- **May edit:** what `lexicon.md` and `retie.md` list for a respelling, and the cue text in `causation.md` and `because-and-iff.md`.

Order: U3a, U3b, U5, C1, C2, U7, the cheat-sheet rewrite, the final gate.

**Commits:** U3a, U3b, U5, C1, C2, U7 (its retie output and its hand fixes), the cheat-sheet output, and the consolidated proposal: about nine.

### Rule digest (copied into every brief)

- The language is **Ageben**. Grammar pages show only the current language.
- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **Parser and grammar:** a change to what the parser accepts or how it reads a form lands with the grammar edit that teaches it, and with an interpreter classification row for each new construction id (`npm run class-row -- KEY`).
- **The entry:** remove or narrow the cell's entry in `docs/meta/unassigned-reserved.md` in the same unit. What stays open keeps a reason that is a cost or a real guess conflict, never another route.
- **Tests:** change a test only where it expects the rejection this unit lifts. Turn such a case into one that stays rejected, or into a valid parse. Run tests with `npm test` (`npm test -- FILE`), never a bare `tsx --test` or `npx vitest`.
- **Code:** run `.ts` with `npx --no-install tsx`. Keep files under 1,500 lines; measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`. After a grammar-rule change, `npm run grammar-check` passes.
- **Ageben:** check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one batched call, with `--at <page>#<id>` for a stage page. Use `--llm-prompt` only to work out what a sentence means. Search examples with `node scripts/find.mjs`, never grep. Batch probes in one `reading.mjs probe` file.
- **Grammar prose:** follow the [checklist](../../meta/doc-style.md#checklist). No forward links on stage pages. Never link to a file under `docs/proposals/`. Find links into a page with `npm run page-refs`. Never edit text between `<!-- generated -->` markers; the orchestrator regenerates cheat sheets.
- **Reading:** list headings first, then read only the line ranges you need. When a result says *Output too large*, grep or slice the saved file.
- **Scratch files** go in `tmp/scratch/`. Write a script that edits files with the Write tool and run it; a hook blocks heredoc and inline edit scripts.
- **Verify:** end with `npm run verify -- --allow-generate`. When it reports a new error, read only that line of `tmp/logs/verify-last.log`.
- **Never commit**, and never edit `AGENTS.md` or `.claude/`. Report the change as exact old and new text.
- **Stop and report**, without working around it, when a premise no longer holds, later units would need a different design or order, or skipping would leave a broken state. Stop the same way when a needed file is outside the brief's list.
- **Decisions:** settle none the brief does not hand you. Write it up with a **Recommendation:** and a confidence, and skip the item.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
- **Report**, about 150 words, in fixed fields:
  - done, in one line
  - forms, glosses and construction ids added
  - `AGENTS.md` lines to change
  - the `verify` line
  - skips, with reasons
  - decision write-ups
  - **left:**
  - **inefficient:**

### Commits

Each commit message starts with `open-cell-readings.md` and the unit ID, then `[skip-cd]`, then the co-author line. A decision commit is named *`open-cell-readings.md`: decide <topic> (agent, <confidence>)*. Only the orchestrator commits, staging only the unit's files. The expected totals are under each phase.

## Decisions
<a id="decisions"></a>

Settled by the user, 2026-11-25. Each reading is written into the design section named.

- **D1** `yel` + a citation: one reading, *is it this word?*, a guess after a fill-ask and an echo elsewhere ([§ 2](#2-a-citation-after-a-question-word)).
- **D2** `yul` + a citation: *not X!*, ruling out a candidate after a fill-ask and a ban elsewhere ([§ 2](#2-a-citation-after-a-question-word)). `yol azozon.` stays open (Non-goals).
- **D3** A call + a citation: a citation reply addressed to that person ([§ 2](#2-a-citation-after-a-question-word)).
- **D4** `wewem` *about as … as* at beginner in relations.md, `wewel` *exactly as … as* at intermediate in exactly-like.md; both in exactly-like.md if the forward-link lint requires it ([§ 3](#3-as-big-as-a-house-wewem--b)).
- **D5** All three time hooks: `ue` *throughout*, `am` *in the thick of*, `oem` *in the run-up to* ([§ 4](#4-time-bounds-throughout-in-the-thick-of-in-the-run-up-to)).
- **D6** A range on the landmark's `/ɡ/` label, through a reader fix; *a range of named landmarks* stays open ([§ 5](#5-a-range-of-labelled-landmarks-d6)).
- **D7** Hinge **-l** is the closed ending of hooks, *B is the whole of it*, with `thahul` (fault) as the one exception. `thohel` and `thebel` mean *if and only if*, and `thoval` *only so that*. The other hinges keep **-l** open. The *if* door cue is fixed, and `erol` is taught by its rule ([§ 6](#6-hinge--l-is-the-closed-ending-d7-d8)). This replaces an earlier D7, *keep `thohel` open*, which had read closure on *if* as *only if*.
- **D8** `herol` + a `bl-` word or `blarl`: *only while* / *as long as* ([§ 6](#6-hinge--l-is-the-closed-ending-d7-d8)).
- **D9** Respell the *if and only if* root `eho`, so it no longer mirrors `ohe` ([§ 7](#7-respell-the-if-and-only-if-root-d9)).
- **D10** Drills that put *if* against *only if* go in both the causation checkpoint and the beginner level review (C1).
