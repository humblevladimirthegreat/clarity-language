# Readings for six open cells

**Status:** IN PROGRESS, 2026-12-01. Phase 2 done (U3a, U5, U6b, and U3b moved up from P3; 3113b8d..03c517e): the `/w/` likeness pair `wewem` / `wewel` + a `/b/` model, parsed, read, realized and taught on relations.md and exactly-like.md (design § 3); the range on a labelled landmark's `/ɡ/` number on ranges.md (design § 5); the closed-hinge entry and lead, the *if* door cue and `erol` by its rule (design § 6). U3b ran in P2 because U3a's constructions failed the phase gate untaught, so P3 holds U4 and U7. Phase 1 done (U1, U2, U6a). The user settled D1 to D10 on 2026-11-25; none is left open. Agent decisions, all autonomous: the likeness `/w/` overlay rows `ewem,w` / `ewel,w` (high); `wewem` + adjective with no `/b/` model rejected as `likenessIntroduceModel`, the as-of shape D4 names, with an open entry (medium). No review-later decision. The commit before P1, for S1, is `0a82fd1`. Next: *Carry out phase 3 of `open-cell-readings.md`*.

**Related:** [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [special-values.md](../../grammar/advanced/special-values.md), [questions.md](../../grammar/beginner/questions.md), [relations.md](../../grammar/beginner/relations.md), [exactly-like.md](../../grammar/intermediate/exactly-like.md), [comparatives.md](../../grammar/beginner/comparatives.md), [as-of.md](../../grammar/advanced/as-of.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md), [ranges.md](../../grammar/intermediate/ranges.md), [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), [interpreter.md § classification table](../../meta/interpreter.md#classification-table), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`tokens.ts`](../../../src/parse/tokens.ts), [`constructions.ts`](../../../src/parse/constructions.ts), [`detectors.ts`](../../../src/english-helper/detectors.ts).

**Depends on:** none. **Order:** none. `parser-structure.md`, which this once had to stay clear of, is no longer under `docs/proposals/`, and the working tree was clean on 2026-11-30.

**Design authority:** gives readings to these spellings, which are open now:
- `/w/` likeness + `/b/` before an adjective (`wewem bohahal gelazem`, `wewel …`)
- `/h/` hooked joins on `ue` *through*, `am` *amid*, `oem` *in the direction of* (`huexual`, `hamxual`, `hoemxual`)
- a range of labelled landmarks (`al burahal g_3 oel g_5`), per D6
- hinge **-l** as the closed ending, per D7 and D8: `herol` *only while*, `thohel` / `thebel` *if and only if*, `thoval` *only so that*
- a respelling of the *if and only if* root `eho`, per D9


## Design

### 3. *As big as a house* (`wewem` + `/b/`)

**Built in P2 (U3a):** the parse, the reader and the realizer for the pair. Two overlay rows on `/w/` in `data/lexicon-overlays.csv`, `ewem,w` (gloss `like`, anchor relations.md#likeness) and `ewel,w` (`exactly-like`, exactly-like.md#exactly-like), so `wewem` / `wewel` no longer parse as the content word *reflection* (no example used it). A sibling token `WLikeness` and rule `likenessWPair` beside as-of's (as-of ids unchanged). Glosses: `zodozel wewem bohahal gelazem vowurol.` → `[z-dog | [[w-like | b-house] | g-big]] | v-walk`; `wewel` gives `w-exactly-like`. Ids: `overlay.ewem.w`, `overlay.ewel.w` (row `overlay:likeness:w`); `sentence.likenessWPair.W`, `sentence.likenessWPair.B`, `sentence.gPackage.likenessWPair` (row `slot:likeness`, detail:likeness, relations.md#likeness). The reader gives the adjective a `slot:likeness` detail that hosts the model. Without a `/b/` model (`wewem gelazem`) the form is rejected, `likenessIntroduceModel`, the as-of shape D4 names (agent, autonomous, medium), with an open entry under *Hosted relations* in `unassigned-reserved.md`. `parse.mjs --at relations.md#likeness` passes the `wewem` sentence. The read-by blocks on relations.md and exactly-like.md went stale with the new overlay anchors.

**Taught in P2 (U3b, moved up from P3 because U3a's code needed its teaching to pass the gate):** `wewem` on relations.md#likeness (`zodozel wewem bohahal gelazem vowurol.`), with the *as sleepy as* Compare-with row pointing at both routes; `wewel` on exactly-like.md (`zodozel wewel badozal gelazem vowurol.`); the `wewem bazozon` entry deleted and the no-model entry reworded. No Compare-with on comparatives.md: it comes before relations.md, so it would be a forward link.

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

**Done in P2 (U5).** `countedRange` in `src/interpret/read.ts` takes the landmark's number from a hook, so `al burahal g_3 oel g_5` reads as `g_3 {range hookJob:span oel of number g_5}`; ranges.md#number-ranges teaches it with the `ul … oel g_5` / `oel burahal g_5` Compare-with; the entry is narrowed to *a range of named landmarks*. C1c drills it on `ranges.md`.

Not done, and not planned here (both predate the unit): the translation drops the range, because `Translator.detail()` translates a hook-held term with `asserted:false`, so the landmark becomes a kind name and loses its details (fixing it would change `solve-links.lp`, `solve-lists.lp` and maybe the sweep goldens); and the realizer writes no number with a range detail (`numberDetailLeaf` in `src/realize/numbers.ts`), so the new example joined the ratchet under `hookJob:extraNoun` and `slot:newMember` as an accepted rise.

### 6. Hinge -l is the closed ending (D7, D8)

**Built in P1 (U6a):** the overlay rows, the *Closed hinges* section `{#closed-hinges}` on because-and-iff.md (after *Unless and even if*, with Practice items for seven of the eight forms; `gohel` is not drilled), and the Compare-with in *Choosing the hinge*. That Compare-with says to close *if* or *only if* with **-l** rather than naming `thohel` / `thebel`, which the learning-order lint flags there. Forms, glosses and ids (each closed form has its own dotted gloss, since a shared gloss broke the gloss inverse): `herol` / `gerol` `while.only` (`overlay.erol.h`, `.g`; key `overlay:clause_hinge:*:while.only`, detail:time); `thohel` / `gohel` `iff.enough` and `thebel` / `gebel` `iff.needed` (`overlay.ohel.*`, `overlay.ebel.*`; keys `overlay:clause_hinge:th` / `:g`, as `thehom`, and `CONDITIONAL` in `translate-helpers.ts` reads both as `iff`); `thoval` / `goval` `so-that.only` (`overlay.oval.*`). `hingeSense()` in `src/parse/scope.ts` maps a closed gloss to its plain hinge. `gohel` was the content word *door*; the overlay now takes it. The realizer writes no hosted clause (`… blarl` + a clause) on any hinge yet, and a new key with a failing trip cannot be accepted in the round-trip ratchet, so the section teaches `herol` with a noun time (`herol blozulul`); examples of `herol blarl` with a clause wait for that realizer work. The section also shows each `/ɡ/` form (`gerol` on a noun; `gohel`, `gebel`, `goval` as predicates). `src/generated/english-wordnet.json` had only its inputs hash recomputed, because the proxy blocks the OEWN download; rerun `npm run english-helper-wordnet` when it can fetch. **Built in P2 (U6b):** the *Closed-root endings* lead and entry in `unassigned-reserved.md` (the *by* `arul` mistake gone, and the RESIDUE/FORMER **-l** reason aligned with the lead), the *if* door cue (*open it and you're through*) in all four places, and `erol` taught by its rule on same-role-words.md#same-role-while with a Compare-with back to `herol`, `thohel` and [closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges).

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

### 7. Respell the *if and only if* root (D9)

`thohem` (root `ohe`, *if*) and `thehom` (root `eho`, *if and only if*) are vowel-order mirrors, so swapping two vowels turns *if* into *if and only if*. The mirror also hints at the wrong partner: a reversed *if* suggests the converse, and the converse of *A if B* is *A only if B*, which is `thebem`. `eho` is respelled because `thehom` is the rarer form, while `thohem` is beginner core.

The new root keeps the sense *if and only if* and needs a concrete seed with the same idea, each side only with the other (now ↔️ *east-west*). It must share no vowel order with `ohe` or `ebe`. Choosing the seed and sense is a lexicon choice. The spelling comes from `npm run convert-word`, and every use moves through `retie-docs` ([respelling a row](../../meta/procedures/lexicon.md#respelling-a-row)).

## Implementation plan

Four phases (P1 and P2 done), each one wave run through subagents ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

| Phase | Wave | Tail | Needs |
|-------|------|------|-------|
| P3 | U4, U7 | none | U6a and U6b landed (U7) |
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
  4. `npm run grammar-check`, in a phase whose wave lifted a rejection (P3)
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

Where only one unit of a wave touches such a file, it is on that unit's **May edit** list instead.

The drill allowlist and the lexicon `core` column are registry files by rule ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). The C units report their rows and cells in the `checkpoint-writer` report's registry field, and the orchestrator applies them after the merge in the order C1a, C1b, C1c, C2.

**Style.** Writers of grammar prose self-check against the [checklist](../../meta/doc-style.md#checklist).
- **While `grammar-newcomer-rewrite.md` is unfinished:** no `style-editor` unit runs, since no unit creates a page.
- **Once it is done:** P4 has a tail, **S1**, a `style-editor` unit (`model: fable`, effort `high`) over `npm run changed-sections -- 0a82fd1`. It runs after P4's merge, in the main checkout, and only if the run's grammar edits add a section or come to more than a few sentences on a page.

**Decisions.** All are settled by the user; no decision commits are needed. The brief carries the settled reading from the design section.

### Phase 3: time bounds, the respelling

About 24 orchestrator turns. That is a few over the budget, because U7's fence costs the orchestrator about five turns and U7 fits no other phase: it must follow U6b (both edit `causation.md` and `because-and-iff.md`), it cannot share a wave with the C units for the same reason, and a phase never holds one unit.

**Why one wave.** U4 edits the time-hook code and `hooked-joins.md`. U7's retie set, measured on 2026-11-30 with `node scripts/find.mjs --word root=eho --all` and a grep for `thehom`, `gehom` and the bare root, holds neither:
- grammar pages: causation, clause-sequence, because-and-iff, collectives, evidentiality, usually-vs-must, numeric-derivation, say-reasons, say-people-places
- five cheat sheets: knowing-intending, linking-clauses, people-pointing, to-english, why-allowed
- meta: `unassigned-reserved.md`, `drill-generation.md`, `solver.md`
- code and data: `data/lexicon-published.csv`, `src/interpret/solve.test.ts`, `src/interpret/accounting.test.ts`, `src/interpret/fixtures/solve-maybe.txt`, `src/interpret/fixtures/solve-hinges.txt`, `src/lexicon-place.test.ts`, `src/game/recast.test.ts`

The retie rewrites `unassigned-reserved.md`, so U4 sends its entry as a patch, which applies on top of the retied file after the merge. The orchestrator repeats the measurement before the wave starts; if a P1 or P2 unit put the root on one of U4's pages, it stops and reports.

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

**Commits:** U4, three for U7 (hand edits, `convert-word` output, `retie-docs` output) and a fourth if the review list asks for hand fixes, the cheat-sheet output, the registry patches, and the consolidated proposal: eight or nine.

### Phase 4: Practice

About 22 orchestrator turns, and about 26 with the S1 tail.

**Why one wave.** Each unit edits only the `### Practice` sections of its own sittings, and no sitting is in two units. C1b alone edits the level review. No unit needs another's output. The two shared resources are handled by rule:

- **Roots.** Every sitting here has a checkpoint already, and a top-up keeps its setting and bank ([drill-generation.md](../../meta/procedures/drill-generation.md)). So no unit picks a setting or introduces a `core` root. A unit that cannot write an item from its bank and Review words reports the root it wants in its registry field and skips that item; the orchestrator grants the cells after the merge, in unit order, and a clash goes to the later unit as a **left:** item.
- **Packs.** The orchestrator builds all four packs with `node scripts/checkpoint-pack.mjs` right before the wave, after the phase baseline, and gives each brief its pack's absolute path in the main checkout.

All four are `checkpoint-writer`, `model: opus`, effort `high`. Each skips a sitting where [drill-generation.md](../../meta/procedures/drill-generation.md) asks for no top-up. **May edit**, for each: the `### Practice` sections of its sittings. Allowlist rows and `core` cells go in the report's registry field.

**C1a Beginner: the citation and likeness.** Sittings: `questions.md` (`yel` / `yem` / `yul` + a citation and a call + a citation, all on § fill-ask), `relations.md` (U3b already added Ageben → English item 6, `zagayul wewem bazozon guzezam vowurol.`, and the Review row *slow* `uzezam`; English → Ageben is at its cap).

**C1b Beginner: *if* against *only if* (D10).** Sitting: `causation.md`. Adds direction drills to its checkpoint, and one or two items to the beginner [level review](../../meta/translation-exercises.md#level-reviews). These items put *if* and *only if* on the same two clauses (*Azozon walks if it rains* against *Azozon walks only if it rains*). **May edit** also: `docs/grammar/beginner/review.md`.

**C1c Intermediate.** Sittings: `exactly-like.md` (`wewel` + `/b/`, taught in P2, has no item yet), `ranges.md`, `because-and-iff.md` (closed hinges; U6a already drilled seven of the eight forms, so top up only `gohel` and what U6b adds).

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

Each commit message starts with `open-cell-readings.md` and the unit ID (or *cheat sheets*, *registry*, or the tool's command for a fenced rewrite), then `[skip-cd]`, then the co-author line. A decision commit is named *`open-cell-readings.md`: decide <topic> (agent, <confidence>)*. Only the orchestrator commits, staging only the unit's **May edit** files. The expected totals are under each phase; P2 made nine (U3a, U5, U6b, cheat sheets, registry, a ratchet accept, page readers, U3b, a ratchet lowering) plus its consolidation; P1 made fourteen (two for the move, U1, two for U2, U6a, cheat sheets, registry, two U6a fixes after the phase verify, the WordNet inputs hash, and three ratchet lowerings) plus this consolidation.

## Decisions
<a id="decisions"></a>

Settled by the user, 2026-11-25. Each reading is written into the design section named.

- **D1 to D3** (citations after `yel`, `yul` and a call) are taught on questions.md § fill-ask; `yol azozon.` stays open (Non-goals).
- **D4** `wewem` *about as … as* at beginner in relations.md, `wewel` *exactly as … as* at intermediate in exactly-like.md; both in exactly-like.md if the forward-link lint requires it ([§ 3](#3-as-big-as-a-house-wewem--b)).
- **D5** All three time hooks: `ue` *throughout*, `am` *in the thick of*, `oem` *in the run-up to* ([§ 4](#4-time-bounds-throughout-in-the-thick-of-in-the-run-up-to)).
- **D6** A range on the landmark's `/ɡ/` label, through a reader fix; *a range of named landmarks* stays open ([§ 5](#5-a-range-of-labelled-landmarks-d6)).
- **D7** Hinge **-l** is the closed ending of hooks, *B is the whole of it*, with `thahul` (fault) as the one exception. `thohel` and `thebel` mean *if and only if*, and `thoval` *only so that*. The other hinges keep **-l** open. The *if* door cue is fixed, and `erol` is taught by its rule ([§ 6](#6-hinge--l-is-the-closed-ending-d7-d8)). This replaces an earlier D7, *keep `thohel` open*, which had read closure on *if* as *only if*.
- **D8** `herol` + a `bl-` word or `blarl`: *only while* / *as long as* ([§ 6](#6-hinge--l-is-the-closed-ending-d7-d8)).
- **D9** Respell the *if and only if* root `eho`, so it no longer mirrors `ohe` ([§ 7](#7-respell-the-if-and-only-if-root-d9)).
- **D10** Drills that put *if* against *only if* go in both the causation checkpoint and the beginner level review (C1).

## Background

### Problem

[unassigned-reserved.md](../../meta/unassigned-reserved.md) keeps a cell open when no reading is natural yet. Six entries fall short of that test. Either the entry names a natural reading itself, or it gives a second route as the reason, which line 10 of the page rules out ([two ways to say one thing](../../meta/design-decisions.md)):

1. **`y+e-`**, Overlay `/y/`: "the nearest is `y+e-` *just made it!*, the mirror of `y-e-` *so close!*". `yrawul` already parses.
2. **A citation after a question word** (`yel azozon.`), Role-letter structure: kept out because "no page teaches a reading" and the lettered `yel zazozon.` exists. A learner who knows the reply `yal azozon.` will ask with `yel azozon.`, and English echo questions (*Azozon?*) are everyday speech. The parser rejects it as `citationTurn`.
3. **`wewem bazozon`**, Hosted relations: kept out because "*as big as Azozon* is the equative". The equative `zoel` only ties two list items in a clause. *A dog as big as a house* puts the comparison inside a noun phrase, and nothing says that today. The parser rejects `/w/` + `/b/` here (`clause.md#adjective-detail-w`); only the as-of pair (`wenam b_#22,7 gamahum`) has that shape.
4. **`/h/` hooked joins on `ue` / `am` / `oem`**, Hooked joins: the entry gives *throughout*, *in the thick of* and *in the run-up to*, then keeps them out because they "read close to" `a` and `habam`. The parser rejects them as `hookedJoinTime`.
5. **A range of landmarks** (*walk in rooms 3 through 5*), Hooks in-clause: a real English job, with only a clumsy workaround (`ul bX oel bY`, or the range in its own role). Borderline: it needs a design, not just a reading.
6. **`thohel`**, Closed-root endings: half of its reason is a second route (`thohem` plus a deontic). The other half, that neither **-l** guess fits a hinge, may hold on its own. Borderline.

### Goals

- Teach readings for cells 1 to 4 on their owning pages. Lift each parser rejection in the same change, add its interpreter rows, and remove or narrow its entry in `unassigned-reserved.md`.
- Settle cells 5 and 6 through research and a user decision. Then either teach them or reword their entries so each stands on a cost or a real guess conflict.
- Top up Practice where [drill-generation.md](../../meta/procedures/drill-generation.md) calls for it on a sitting that gained a form.

### Non-goals

- Other open cells. Their notes hold up.
- `yol azozon.` (a command + a citation). A request needs one action and a bare noun does not name it (*Coffee!* can be *bring me*, *I want* or *make*), so the cell stays open on that reason.
- `wewem` with no landmark. `wewem gelazem` keeps its current parse.
- Moving fault off `thahul` so that *only because* can take it.
- Hooks with no time reading on `/h/` (`ua`, `ao`, `e`, `ae`, `ue` *against*, `humxal`).
