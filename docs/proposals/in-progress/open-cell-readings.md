# Readings for six open cells

**Status:** IN PROGRESS, phase 1 started 2026-12-01 (from READY, 2026-11-25). R1 and R2 ran ahead of phase 1, on 2026-11-25. The user settled D1 to D10 on 2026-11-25 (see [Decisions](#decisions)); none is left open. 2026-11-30: the plan was rewritten as four waves, P1 to P4 ([implementation plan](#implementation-plan)); no phase has started. Next: *Carry out phase 1 of `open-cell-readings.md`*.

**Related:** [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [special-values.md](../../grammar/advanced/special-values.md), [questions.md](../../grammar/beginner/questions.md), [relations.md](../../grammar/beginner/relations.md), [exactly-like.md](../../grammar/intermediate/exactly-like.md), [comparatives.md](../../grammar/beginner/comparatives.md), [as-of.md](../../grammar/advanced/as-of.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md), [ranges.md](../../grammar/intermediate/ranges.md), [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), [interpreter.md § classification table](../../meta/interpreter.md#classification-table), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`tokens.ts`](../../../src/parse/tokens.ts), [`constructions.ts`](../../../src/parse/constructions.ts), [`detectors.ts`](../../../src/english-helper/detectors.ts).

**Depends on:** none. **Order:** none. `parser-structure.md`, which this once had to stay clear of, is no longer under `docs/proposals/`, and the working tree was clean on 2026-11-30.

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

Page: the table and the Compare-with lines in [hooked-joins.md § bounding a time](../../grammar/advanced/hooked-joins.md#hooked-joins-time). The joins-hooks cheat sheet regenerates. Parser: `TIME_HOOKS` in `src/parse/series.ts`, the `hookedJoinTime` summary, and the hook list in `detectors.ts:286` if it is spelled out there. All three go in (D5). The entry keeps the other hooks.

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

Four phases, each one wave run through subagents ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

| Phase | Wave | Tail | Needs |
|-------|------|------|-------|
| P1 | U1, U2, U6a | none | nothing |
| P2 | U3a, U5, U6b | none | U6a's report (U6b) |
| P3 | U3b, U4, U7 | none | U3a's report (U3b); U6a and U6b landed (U7) |
| P4 | C1a, C1b, C1c, C2 | S1, if it runs | every U unit |

**Gates.**
- At the start of each phase, the orchestrator:
  - saves `npm run verify -- --baseline`
  - notes the phase-start commit
  - writes the rule digest below, with that sha, to the scratchpad
  - runs `npm run unit-worktree -- add <ID>…` for the wave, which copies the baseline into each worktree
- Each unit ends with its scoped check, `npm run verify -- --changed --allow-generate`, run in its worktree. No unit runs the full `verify`, `npm run build` or a full `npm test`.
- The orchestrator commits each unit in its worktree as its worker reports, staging only the files on its **May edit** list, then merges it with `npm run unit-worktree -- merge <ID>`.
- After the last merge, in this order:
  1. `npm run cheat-sheet-blocks -- --write`, committed alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); no commit when it changes nothing
  2. the [registry patches](#registry-files), committed together
  3. `npm run round-trip -- --lower`
  4. `npm run grammar-check`, in a phase whose wave lifted a rejection (P1, P2, P3)
  5. the tail unit (P4 only)
  6. one full `npm run verify -- --allow-generate` against the phase's baseline
- Then `npm run unit-worktree -- remove <ID>…`.
- **Recall gate:** if U4's commit touches `src/english-helper/`, run `npm run english-helper-recall -- --check` at P3's end and put the result on the Status line.
- **The final gate** is a full `npm run verify` against an empty baseline at the end of P4. It replaces P4's phase verify.

### Registry files

Three files are edited by nearly every unit, so in this plan they count as registry files: `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md` (the [classification table](../../meta/interpreter.md#classification-table)) and `src/interpret/classes.ts`. Where a unit lists one under **Registry patch:**

- The worker edits the file in its own worktree, so its scoped check and its tests run with the entry and the rows in place. `classes.ts` has a sibling test, so the scoped check runs it.
- As its last step the worker saves `git diff -- <its registry files>` to `<main checkout>/tmp/scratch/registry/<ID>.patch` (an absolute path, given in the brief) and names the file in its report.
- The orchestrator never stages those files in the worktree. They go when the worktree is removed.
- After the merge, the orchestrator applies each patch in the main checkout with `git apply --3way`, one at a time. When two patches add rows at the same place, it resolves the conflict by keeping both sets of rows. It commits the result once, as *registry*.

A unit's own commit therefore lacks its entry and its interpreter rows. The coverage test sees them in the phase's full verify.

Where only one unit of a wave touches such a file, it is on that unit's **May edit** list instead (U3a, U6b).

The drill allowlist and the lexicon `core` column are registry files by rule ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). The C units report their rows and cells in the `checkpoint-writer` report's registry field, and the orchestrator applies them after the merge in the order C1a, C1b, C1c, C2.

**Style.** Writers of grammar prose self-check against the [checklist](../../meta/doc-style.md#checklist).
- **While `grammar-newcomer-rewrite.md` is unfinished:** no `style-editor` unit runs, since no unit creates a page.
- **Once it is done:** P4 has a tail, **S1**, a `style-editor` unit (`model: fable`, effort `high`) over `npm run changed-sections -- <commit before P1>`. It runs after P4's merge, in the main checkout, and only if the run's grammar edits add a section or come to more than a few sentences on a page.

**Decisions.** All are settled by the user; no decision commits are needed. The brief carries the settled reading from the design section.

### Phase 1: the cheer, the citation, closed-hinge forms

About 18 orchestrator turns: three units at four turns each, the merge, the cheat-sheet rewrite (U6a's overlay rows), three registry patches, and the full verify.

**Why one wave.** No unit needs another's output. Outside the registry files, U1 edits one advanced page, U2 edits `enforce.ts`, `constructions.ts`, two parser tests and two beginner pages, and U6a edits the overlay data, `enforce-structure.ts`, a test file of its own and `because-and-iff.md`. No file is on two lists.

**U1 Near-made-it cheer.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 1](#1-near-made-it-cheer-yrawul). Checks `yrawul` / `yrawum` with `--check-lexicon --at special-values.md#…`, and gives them interpreter rows if `npm run class-row` shows the cheers are keyed by form.
- Narrows the Overlay `/y/` entry.
- **May edit:** `docs/grammar/advanced/special-values.md`.
- **Registry patch:** `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md`, `src/interpret/classes.ts`.

**U2 Citation after a question word.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 2](#2-a-citation-after-a-question-word): `yel` / `yem` + a citation, `yul` + a citation, and a call + a citation. Lifts the matching rejections.
- Narrows the Role-letter structure entry to `yol azozon.`, with the reason in Non-goals.
- Reports which page `yul azozon.` landed on, for C1a.
- **May edit:** `src/parse/enforce.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `docs/grammar/beginner/questions.md`, `docs/grammar/beginner/speech-moves.md`.
- **Registry patch:** `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md`, `src/interpret/classes.ts`.

**U6a Closed hinges: forms and section.** `proposal-worker`, `model: opus`, effort `high`.
- Carries out the forms and the page section of [design § 6](#6-hinge--l-is-the-closed-ending-d7-d8):
  - adds `data/lexicon-overlays.csv` rows for `erol` (`h`, `g`), `ohel` (`th`, `g`), `ebel` (`th`, `g`) and `oval` (`th`, `g`), each anchored at `because-and-iff.md#closed-hinges`
  - updates `isHinge` in `src/parse/enforce-structure.ts`, if the hinge list does not come from overlay data. `thohel blarl` must stop tripping `standInHost`.
  - adds `clause_hinge` rows to `src/interpret/classes.ts` and `interpreter.md`. `thohel` and `thebel` read as the same biconditional as `thehom`.
  - writes the *Closed hinges* section on `because-and-iff.md`, plus the Compare-with in *Choosing the hinge*
  - checks every new form with `--check-lexicon --at because-and-iff.md#closed-hinges`
- Puts its parser tests in a new file, `src/parse/closed-hinges.test.ts`, because U2 holds `parse.test.ts`. The scoped check runs an untracked test file. The file names no grammar path, so it needs no `page-readers.ts` row.
- Reports the forms, glosses, ids and the section's anchor, which U6b and C1c are briefed from.
- **May edit:** `data/lexicon-overlays.csv`, `src/parse/enforce-structure.ts`, `src/parse/closed-hinges.test.ts` (new), `docs/grammar/intermediate/because-and-iff.md`.
- **Registry patch:** `docs/meta/interpreter.md`, `src/interpret/classes.ts`.

**Commits:** U1, U2, U6a, the cheat-sheet output, the registry patches, and the consolidated proposal: six.

### Phase 2: `/w/` likeness code, the landmark range, closed-hinge prose

About 18 orchestrator turns, and about 22 if U3a stops at its cap and a fresh worker takes its **left:** list.

**Why one wave.** U6b is briefed from U6a's report, which P1 produced; nothing in P2 feeds another P2 unit. U3a edits parser files and the two interpreter registry files. U5 edits reader files under `src/interpret/`, `ranges.md` and `design-decisions.md`. U6b edits prose on three other pages and `unassigned-reserved.md`. Only `interpreter.md` and `unassigned-reserved.md` are on two lists (U3a with U5, U5 with U6b), so U5 sends both as patches.

**U3a `/w/` likeness pair: code.** `proposal-worker`, `model: opus`, effort `high`.
- Builds the parse in [design § 3](#3-as-big-as-a-house-wewem--b): `wewem` *about as … as*, `wewel` *exactly as … as*.
- Before briefing, the orchestrator greps once for `isAsOfOverlay` and `asOfWPair` and adds any file the value reaches that is not listed here. On 2026-11-30 the grep found only files on this list.
- Runs `npm run grammar-check` in its worktree, since it adds grammar rules.
- Reports the forms, glosses and construction ids that U3b is briefed from.
- **May edit:** `src/parse/tokens.ts`, `src/parse/classify.ts`, `src/parse/types.ts`, `src/parse/sentence-grammar.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/sentence-build.ts`, `src/parse/construction-trace.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-binding.ts`, `src/parse/gloss-structure.ts`, `src/parse/constructions.ts`, the tests under `src/parse/`, `src/interpret/classes.ts`, `docs/meta/interpreter.md`.

**U5 Range of labelled landmarks.** `proposal-worker`, `model: opus`, effort `high`.
- Carries out [design § 5](#5-a-range-of-labelled-landmarks-d6) in one unit: the reader fix and its prose, as listed under *Code* there. The design is settled, so it does not split.
- **May edit:** `src/interpret/read.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/fixtures/solve-numbers.txt` and its `solve-numbers.lp` golden, `src/interpret/read.test.ts`, `docs/grammar/intermediate/ranges.md`, `docs/meta/design-decisions.md` (the landmark bullet under hooks and relations).
- **Registry patch:** `docs/meta/interpreter.md` (the `hookJob:span` row), `docs/meta/unassigned-reserved.md`.

**U6b Closed hinges: entry, cue, `erol`.** `proposal-worker`, `model: opus`, effort `high`. Prose only, from U6a's report.
- Rewrites the *Closed-root endings* lead and the clause-hinge **-l** entry in `unassigned-reserved.md` with the wording in design § 6, and drops the *by* `arul` mistake.
- Fixes the *if* door cue in all four places.
- Teaches `erol` by its rule on `same-role-words.md`, with the Compare-with back to `herol` and closed hinges.
- **May edit:** `docs/meta/unassigned-reserved.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/intermediate/because-and-iff.md` (the cue row only), `docs/grammar/intermediate/same-role-words.md`.

**Commits:** U3a, U5, U6b, the cheat-sheet output if it changed, U5's registry patches, and the consolidated proposal: five or six.

### Phase 3: `/w/` likeness prose, time bounds, the respelling

About 24 orchestrator turns. That is a few over the budget, because U7's fence costs the orchestrator about five turns and U7 fits no other phase: it must follow U6b (both edit `causation.md` and `because-and-iff.md`), it cannot share a wave with the C units for the same reason, and a phase never holds one unit.

**Why one wave.** U3b is briefed from U3a's report, which P2 produced. U4 edits the time-hook code and `hooked-joins.md`; U3b edits `relations.md`, `exactly-like.md` and `comparatives.md`. U7's retie set, measured on 2026-11-30 with `node scripts/find.mjs --word root=eho --all` and a grep for `thehom`, `gehom` and the bare root, holds none of those files:
- grammar pages: causation, clause-sequence, because-and-iff, collectives, evidentiality, usually-vs-must, numeric-derivation, say-reasons, say-people-places
- five cheat sheets: knowing-intending, linking-clauses, people-pointing, to-english, why-allowed
- meta: `unassigned-reserved.md`, `drill-generation.md`, `solver.md`
- code and data: `data/lexicon-published.csv`, `src/interpret/solve.test.ts`, `src/interpret/accounting.test.ts`, `src/interpret/fixtures/solve-maybe.txt`, `src/interpret/fixtures/solve-hinges.txt`, `src/lexicon-place.test.ts`, `src/game/recast.test.ts`

The retie rewrites `unassigned-reserved.md`, so U3b and U4 send their entries as patches, which apply on top of the retied file after the merge. The orchestrator repeats the measurement before the wave starts; if a P1 or P2 unit put the root on one of U3b's or U4's pages, it stops and reports.

**U3b `/w/` likeness pair: prose.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches U3a's result on the pages in [design § 3](#3-as-big-as-a-house-wewem--b).
- Deletes the Hosted relations entry.
- **May edit:** `docs/grammar/beginner/relations.md`, `docs/grammar/intermediate/exactly-like.md`, `docs/grammar/beginner/comparatives.md`.
- **Registry patch:** `docs/meta/unassigned-reserved.md`.

**U4 Time bounds.** `proposal-worker`, `model: opus`, effort `high`.
- Teaches [design § 4](#4-time-bounds-throughout-in-the-thick-of-in-the-run-up-to), all three hooks, and narrows the Hooked joins entry.
- The change reads `TIME_HOOKS`, which lives in `src/parse/series.ts`. `enforce-word.ts` and `gloss-inverse.ts` import it, so the set is the only place the hook list changes; `gloss-inverse.ts` needs no edit (grep of 2026-11-30).
- **May edit:** `src/parse/series.ts`, `src/parse/enforce-word.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/english-helper/detectors.ts`, `docs/grammar/advanced/hooked-joins.md`.
- **Registry patch:** `docs/meta/unassigned-reserved.md`, `docs/meta/interpreter.md`, `src/interpret/classes.ts`.

**U7 Respell the *if and only if* root.** `proposal-worker`, `model: opus`, effort `high`. One unit in two steps, with the orchestrator's fence between them. All of it happens in U7's worktree, and `unit-worktree merge` cherry-picks every commit on the unit's branch.

1. **Worker: the choice and the hand edits.**
   - Reads [lexicon.md](../../meta/procedures/lexicon.md) and [retie.md](../../meta/procedures/retie.md) in full first, then carries out [design § 7](#7-respell-the-if-and-only-if-root-d9).
   - Before choosing anything, checks `design-decisions.md` and the lexicon notes for a written reason behind the `ohe` / `eho` mirror. If one exists, stops and reports.
   - Picks the new seed and sense and edits the row. Previews the spelling with `npm run convert-word -- <english>` (never `--lexicon`) and confirms it shares no vowel order with `ohe` or `ebe`.
   - Updates the cue text on `causation.md` and `because-and-iff.md`.
   - Runs no `--write` and no `--lexicon`, and no scoped check: the row and its root disagree until the orchestrator's step. Reports the seed, the sense, the previewed spelling and the literal for `--only`.
2. **Orchestrator: the fence**, each step as `( cd <wt> && … )`:
   - commits the worker's hand edits
   - runs `npm run convert-word -- --lexicon --only <literal>` and commits its output alone
   - runs `npm test -- src/root-tails.test.ts`, `npm test -- src/lexicon-published-lint.test.ts` and `node scripts/pegs.mjs --check` for seams the new spelling opens ([before the retie](../../meta/procedures/retie.md#before)), then the `npm run retie-docs` dry run, reading every `blocking`, `warning` and `review` line
   - runs `npm run retie-docs -- --write`, then `npm run verify -- --changed --allow-generate`, and commits the tool's output alone
3. **Hand fixes** from the `--write` review list ([what to read after `--write`](../../meta/procedures/retie.md#docs)). The orchestrator makes them when they are a few short edits. Otherwise it briefs a fresh `proposal-worker` in the same worktree from the review list, as it would from a **left:** list. They are U7's third commit.

- **May edit:** what `lexicon.md` and `retie.md` list for a respelling, and the cue text in `causation.md` and `because-and-iff.md`.

**Commits:** U3b, U4, three for U7 (hand edits, `convert-word` output, `retie-docs` output) and a fourth if the review list asks for hand fixes, the cheat-sheet output, the registry patches, and the consolidated proposal: eight or nine.

### Phase 4: Practice

About 22 orchestrator turns, and about 26 with the S1 tail.

**Why one wave.** Each unit edits only the `### Practice` sections of its own sittings, and no sitting is in two units. C1b alone edits the level review. No unit needs another's output. The two shared resources are handled by rule:

- **Roots.** Every sitting here has a checkpoint already, and a top-up keeps its setting and bank ([drill-generation.md](../../meta/procedures/drill-generation.md)). So no unit picks a setting or introduces a `core` root. A unit that cannot write an item from its bank and Review words reports the root it wants in its registry field and skips that item; the orchestrator grants the cells after the merge, in unit order, and a clash goes to the later unit as a **left:** item.
- **Packs.** The orchestrator builds all four packs with `node scripts/checkpoint-pack.mjs` right before the wave, after the phase baseline, and gives each brief its pack's absolute path in the main checkout.

All four are `checkpoint-writer`, `model: opus`, effort `high`. Each skips a sitting where [drill-generation.md](../../meta/procedures/drill-generation.md) asks for no top-up. **May edit**, for each: the `### Practice` sections of its sittings. Allowlist rows and `core` cells go in the report's registry field.

**C1a Beginner: the citation and likeness.** Sittings: `questions.md`, `speech-moves.md` (only if `yul azozon.` landed there, per U2's report), `relations.md`.

**C1b Beginner: *if* against *only if* (D10).** Sitting: `causation.md`. Adds direction drills to its checkpoint, and one or two items to the beginner [level review](../../meta/translation-exercises.md#level-reviews). These items put *if* and *only if* on the same two clauses (*Azozon walks if it rains* against *Azozon walks only if it rains*). **May edit** also: `docs/grammar/beginner/review.md`.

**C1c Intermediate.** Sittings: `exactly-like.md`, `ranges.md`, `because-and-iff.md` (closed hinges).

**C2 Advanced.** Sittings: `special-values.md`, `hooked-joins.md`.

**S1 Style review (tail, conditional).** `style-editor`, `model: opus`, effort `high`. See **Style** above.

**Commits:** C1a, C1b, C1c, C2, the cheat-sheet output if it changed, the registry edits (allowlist rows and `core` cells), S1 if it runs, and the consolidated proposal: six to eight.

### Rule digest (copied into every brief)

- The language is **Ageben**. Grammar pages show only the current language.
- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **Worktree:** yours is `<wt>` (an absolute path). Start every Bash command with `cd <wt> && ` and put `<wt>/` on every Read, Edit and Write path. Never touch the main checkout, except to write your registry patch.
- **Parser and grammar:** a change to what the parser accepts or how it reads a form lands with the grammar edit that teaches it, and with an interpreter classification row for each new construction id (`npm run class-row -- KEY`).
- **The entry:** remove or narrow the cell's entry in `docs/meta/unassigned-reserved.md` in the same unit. What stays open keeps a reason that is a cost or a real guess conflict, never another route.
- **Registry patch:** for each file your brief lists under *Registry patch*, edit it in your worktree as usual. As your last step, after the scoped check passes, save `git diff -- <those files>` to the patch path in your brief and name it in your report.
- **Tests:** change a test only where it expects the rejection this unit lifts. Turn such a case into one that stays rejected, or into a valid parse. Run tests with `npm test -- FILE`, never a bare `tsx --test` or `npx vitest`.
- **Code:** run `.ts` with `npx --no-install tsx`. Keep files under 1,500 lines; measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`.
- **Ageben:** check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one batched call, with `--at <page>#<id>` for a stage page. Use `--llm-prompt` only to work out what a sentence means. Search examples with `node scripts/find.mjs`, never grep. Batch probes in one `reading.mjs probe` file.
- **Grammar prose:** follow the [checklist](../../meta/doc-style.md#checklist). No forward links on stage pages. Never link to a file under `docs/proposals/`. Find links into a page with `npm run page-refs`. Never edit text between `<!-- generated -->` markers and never run `cheat-sheet-blocks --write`; the orchestrator regenerates cheat sheets after the merge, and a stale block your change explains counts as expected.
- **Reading:** list headings first, then read only the line ranges you need. When a result says *Output too large*, grep or slice the saved file.
- **Scratch files** go in `<wt>/tmp/scratch/`. Write a script that edits files with the Write tool and run it.
- **Verify:** end with `npm run verify -- --changed --allow-generate`. Never run the full `verify`, `npm run build`, a full `npm test`, or `npm run grammar-check` unless your brief says so. When the check reports a new error, read only that line of `tmp/logs/verify-last.log`. A job under *baseline only* is not yours to check.
- **Never commit**, and never edit `AGENTS.md` or `.claude/`. Report the change as exact old and new text.
- **Stop and report**, without working around it, when a premise no longer holds, later units would need a different design or order, or skipping would leave a broken state. Stop the same way when a needed file is outside the brief's lists.
- **Decisions:** settle none the brief does not hand you. Write it up with a **Recommendation:** and a confidence, and skip the item.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
- **Report**, about 150 words, in fixed fields:
  - done, in one line
  - forms, glosses and construction ids added
  - the registry patch file, or registry rows and cells
  - `AGENTS.md` lines to change
  - the `verify` line
  - skips, with reasons
  - decision write-ups
  - **left:**
  - **inefficient:**

### Commits

Each commit message starts with `open-cell-readings.md` and the unit ID (or *cheat sheets*, *registry*, or the tool's command for a fenced rewrite), then `[skip-cd]`, then the co-author line. A decision commit is named *`open-cell-readings.md`: decide <topic> (agent, <confidence>)*. Only the orchestrator commits, staging only the unit's **May edit** files. The expected totals are under each phase: 25 to 29 in all.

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
