# Simplify numbers: explicit magnitude and a stack that spells its vowels

**Status:** IN PROGRESS, phases 1 and 2 done 2026-12-10. Phase 1 (S1, S2, E1, tail K1): `_-` is the negative label in the engine, the witness rows and the pages, and `g#_1` no longer parses (no row yet); the conversation-set exponent is gone from digitless-exponents and terminology, and its hashes redirect to `/digitless-exponents#exponents`. Phase 2 (Z1, V2): the parser reads every digitful `±0eK` as an ordinary group, free and before `x` (`zrawadoyamoxaram` glosses `z-zero-e-two-x-debt`), `numeric.reserved.wipeAtScale` is gone and its spellings are accepts of `numeric.body.zeroExponent`, and `numberValue` gives `-0eK` no value. Settled 2026-12-10 (autonomous): Open decision 1 (a), `number.labelUnsigned` keeps `-_`, `_+`, `+_` and its two cites word for word; Open decision 2 (a), the bare stack glosses by its symbols (`g-_-`, `g-_--e-`); Open decision 3 (a), every digitful `±0eK` glosses on the generic number path and `deci-null` / `deci-residue` are gone; Open decision 5 (a), `-0eK` has no point value; the prefix `±0e-0` stays rejected with `±0e0` (`expZero` in `word.peggy` covers both signs), since K = 0 either way. *Decided by agent:* 2026-12-10, Open decision 4 (a), a free `±0e0` reads as any `±0eK` (zero measured to the ones place), the `unassigned-reserved.md` entry narrows to the ordinal `#0e0`, and the prefix `±0e0x` stays a named gap with `±Ne0x` (medium, not flagged, this commit). Next: phase 3.

**Epic:** `simplify-numbers.md` (the part `#magnitude-and-spelling`, story `simplify-numbers-magnitude-and-spelling`: the negative label written `_-`, the conversation-set exponent removed, every `±0eK` read literally, and the `unassigned-reserved.md` and `design-decisions.md` edits batched at the end).

**Related:** [stacked-markers](../../grammar/advanced/stacked-markers.md), [digitless-exponents](../../grammar/intermediate/digitless-exponents.md), [special-values](../../grammar/advanced/special-values.md), [numeric-derivation](../../grammar/advanced/numeric-derivation.md), [number-markers](../../grammar/intermediate/number-markers.md), the [numbers cheat sheet](../../grammar/cheat-sheets/numbers.md), [terminology](../../grammar/terminology.md), [hash-redirect.ts](../../grammar/.vitepress/lib/hash-redirect.ts); the parser grammar [word.peggy](../../../src/parse/word.peggy), [number-body.ts](../../../src/parse/number-body.ts), [morph-gloss-labels.ts](../../../src/parse/morph-gloss-labels.ts), [value.ts](../../../src/interpret/value.ts), [realize/numbers.ts](../../../src/realize/numbers.ts); the rows [markers.ts](../../../src/grammar/numbers/markers.ts), [roles.ts](../../../src/grammar/numbers/roles.ts), [exponents.ts](../../../src/grammar/numbers/exponents.ts), [special-values.ts](../../../src/grammar/numbers/special-values.ts), [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts); meta [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [drill-generation.md](../../meta/procedures/drill-generation.md).

**Depends on:** nothing unlanded (`simplify-numbers-grid`, `simplify-numbers-trait-lines` and `simplify-numbers-prefix-rule` landed 2026-12-07 and 2026-12-08).

## Implementation plan

Phases 1 and 2 have landed (Status line): the engine reads every digitful `±0eK` as an ordinary number, free and before `x`, and no printed gloss on the pages changed. Phase 3 teaches that reading on the two advanced pages and the cheat sheet, makes the batched meta edits, and ends with the style tail. The whole story merges into `main` as one change, so the parser change of phase 2 lands beside the grammar-doc edits that teach it. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Measured on 2026-12-09:

- **No `>` example holds a digitful `0eK`**, so no `find.mjs` rewrite runs: those forms are inline only (special-values 10, numeric-derivation 8, the cheat sheet 2).
- **`hrawum` / `hruwum` and the `g-N` host** stay as they are (decisions 7 and 8): nothing to land.

### Spelling fixed points

- The negative label is written `_-` (`g_-1`, `_-N` before `x`) and spoken `rue`; `/stacked-markers#stacked-markers` states the stack rule (*a stack writes the symbols of its two vowels, and the vowels are spoken `u` first*). No Ageben word changed.
- The old `#_` no longer parses and has no row. U3 adds its closed reservation row in phase 3 (Open decision 6).

### Exponent fixed points

- `/digitless-exponents#exponents` is where a learner reads that a number with no exponent is always the ones place, and that `Ne0` is the same number with the ones place written out (`g+3e0` is `gragel`). Nothing on any page says a conversation can set an exponent; the old section's hashes redirect there.
- A numeric prefix still takes no `e0`: `numeric.reserved.scaleAssert` and `numeric.reserved.zeroAtMagnitude` stay open rows, and only their notes change (Z3).

### Zero fixed points

- A digitful `±0eK` (mantissa `0`, an exponent with digits, either sign) is an ordinary number word with one stem shape, a group, like any `NeK`. `+0eK` is zero measured to the 10^K place. `-0eK` (`ru`) is a residue at that precision: not zero, but too small for the 10^K place to show. The *engineering null* goes, as a reading and as a name.
- The digitless forms keep their stems, labels and readings: `±0e`, `±0e-` and `#0e` (total null, sterile, absolute residue, micro-residue, disqualified).
- Free words: the parser accepts every digitful `±0eK` as a plain group (`g+0e2`, `g-0e-3`, `g+0e-1`, `g+0e0`). Before `x`: `±0eK` is accepted for every K but `0` (`zrawabayamoxaram`, `zrawadoyamoxaram`, `zruwudoyamoxaram`, all accepts of `numeric.body.zeroExponent`); `±0e0` and `±0e-0` before a root stay rejected with the other prefix `e0` bodies (Open decision 4).
- On any role letter a digitful `0eK` reads as the number zero reads there, with its place stated. The pages teach that once and add no table row per K.
- Glosses follow the generic number path (`zruwubayamoxaram` glosses `z-minus-zero-e-minus-one-x-debt`); the labels `deci-null` and `deci-residue` are gone. A free `-0eK` has no point value in the interpreter, and `+0eK` is the scalar `0`.

### Phases

- **Phase 3, the teaching pages and the batched meta edits.** Units: Z2, Z3, U3. Tail: Y9. Z2 holds special-values, the cheat sheet and `special-values.ts`. Z3 holds numeric-derivation and `numeric-prefixes.ts`. U3 holds `markers.ts`, `design-decisions.md` and `unassigned-reserved.md`. They share no file, and each writes from the fixed points, not from another's prose. Y9 reviews every grammar section the story changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs.

### Units

Every brief's **Reserved** list holds the files on the other units' **May edit** lines, plus the conductor's: `AGENTS.md`, `docs/backlog/follow-ups.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

**Z2 Zero × exponent read literally on special-values and the cheat sheet** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-docs#agent-summaries grammar-docs#present-the-current-language-only`; `grammar-tables#verdicts`.
(1) On [special-values](../../grammar/advanced/special-values.md) `#zero-exponent` (lines 384–519 when planned; outline first), per `simplify-numbers.md#magnitude-and-spelling` and the [zero fixed points](#zero-fixed-points): teach the digitful `±0eK` as zero measured to the 10^K place, and `ru` as a residue at that precision. The engineering null goes as a reading and as a name: the agent summary (387), the opening sentence (396), and lines 420, 431–434, 444, 448, 466, 469, 481 and 518. The digitless forms keep their rows and readings. A digitful `0eK` on a role letter reads as the number zero reads there with its place stated, so the per-role blocks lose their `e-1` rows and gain none per K. Lines 471 and 518 lose the *asserting* `e0` wording: `Ne0` is the ones place written out ([exponent fixed points](#exponent-fixed-points)). The value-class row at 82 and the `value-exceptions` row at 651 follow. Keep every heading id and `<a id>` in the section. Practice does not change (its item at 728 is the digitless `gramowal`).
  - On the [numbers cheat sheet](../../grammar/cheat-sheets/numbers.md): the roles-grid row at 392, the prose at 397, the table at 401–410 (the two `e-1` rows at 408–409 become one row for `g+0eK` and one for `g-0eK`), and lines 420 and 506. Each row links to its owning section and shows a form that section holds.
(2) In `src/grammar/numbers/special-values.ts`: bring the cite quote of `number.exp.zero` (line 34; phase 2 already set its summary to `zero × exponent 0e / ±0eK` and added the accept `zogozelx g+0e-2 vuzuvem.`) to the reworded opening sentence; drop the `pending` verdict at 123–124, whose sentence (*Only amounts take the engineering null…*) goes with the engineering null, and state nothing new about a rank with `0eK`; bring each `noise` quote of this section (108–122) in step. Check every form you add or cite in one `node scripts/parse.mjs` batch. Then run `npm run -s grammar-rows -- --check src/grammar/numbers/special-values.ts`, `npm run -s grammar-rows -- --prose special-values.md`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/special-values.md`, `docs/grammar/cheat-sheets/numbers.md`, `src/grammar/numbers/special-values.ts`.

**Z3 The prefix twin on numeric-derivation** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-docs#agent-summaries grammar-docs#marking-ageben grammar-docs#one-current-heading grammar-docs#present-the-current-language-only`; `grammar-tables#verdicts grammar-tables#statuses`.
(1) On [numeric-derivation](../../grammar/advanced/numeric-derivation.md), the wiped / residue section (`<a id="zero-exponent-derivation">`, lines 514–603 when planned; outline first), per `simplify-numbers.md#magnitude-and-spelling` and the [zero fixed points](#zero-fixed-points): `±0eKxROOT` reads as the kind measured as zero, or as a residue, at the 10^K place, for any K but `0`. The *engineering null* and *engineering residue* go as names: the agent summary (518), lines 546, 550, 553, 565 and 569, the spelling-order note at 555, `#zero-exp-prefix-by-pos` (571–583, line 582) and the mention at 834. Show one example at a K other than −1, a word `numeric.body.zeroExponent` accepts, checked with `node scripts/parse.mjs`. The digitless bodies and `#0e` keep their rows. Delete `<a id="engineering-null-morph">` (516), which no link names; keep `zero-exponent-derivation`, `total-null`, `zero-exp-prefix-by-pos` and `rank-annihilated-morph-0e`. Practice does not change (its items use digitless bodies).
(2) In `src/grammar/numeric-prefixes.ts`: bring the cite and `noise` quotes of this section in step (the cite at 390, the noise from 893, `#zero-exp-prefix-by-pos` at 903; phase 2 already removed `numeric.reserved.wipeAtScale` and widened `numeric.body.zeroExponent` to an exponent with any digits but `0`). Reword the `note` of `numeric.reserved.scaleAssert` (723), which says *a numeric prefix has no ambient magnitude to break out of*: no page teaches an ambient magnitude now, so the gap is that `Ne0`, the ones place written out, adds nothing in front of a root. Reword the `note` of `numeric.reserved.zeroAtMagnitude` (701) to the literal reading: `±0e0` before a root stays a named gap with the other prefix `e0` bodies (Open decision 4). Add no reading and change no status, `reject`, `wordShape` or advice. Then run `npm run -s grammar-rows -- --check src/grammar/numeric-prefixes.ts`, `npm run -s grammar-rows -- --prose numeric-derivation.md`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `src/grammar/numeric-prefixes.ts`.

**U3 The batched meta edits and the closed `#_`** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-tables#statuses grammar-tables#changing`.
(1) Close the old writing `#_` (Open decision 6). In `src/grammar/numbers/markers.ts`, add one reservation row after `number.labelUnsigned`: copy that row's `wordShape` positions with `spell: ["#_"]`, and give it `status: "closed"`, `decision` the new D-id, `noWord: true`, an `advice` that names only the current writing (*The label below zero is written `_-` (`g_-1`).*), a cite of the stack rule sentence on `stacked-markers.md#stacked-markers` quoted as it stands now, and the reject `zazozon debebul g#_1 vozedal.`. In `docs/meta/design-decisions.md`, add three rows after D-91 in `## By design` (the format is the page's lines 1–24), each with its reason from `simplify-numbers.md#open-decisions` (decisions 4, 5 and 6): the stack `#_` (a stack writes its base marker first and `-` second, and `#_` mirrors the calendar ordinal `_#`), owning page `/stacked-markers#stacked-markers`; no exponent set by the conversation (a silent ×1000 that no word shows works against honest precision), owning page `/digitless-exponents#exponents`; no null special to one scale (every `±0eK` reads literally), owning page `/special-values#zero-exponent`.
(2) In `docs/meta/unassigned-reserved.md`, the hand-written entries: *Other `±0eN` / `±0e-N` for `N≠1`* (lines 64–66) goes, since those spellings read now. *Mantissa `0` + named exp `0`* (60–62) narrows per Open decision 4. For the `/y/` zero-exp entry (78–80) and the `/x/` entries at 86, probe each spelling they name in one `npm run -s rejection-of` batch, and keep an entry only for a spelling that is still rejected or that no page teaches. Line 85 names the end-relative marker `rue`; it is `ruo`, so correct it. Never edit inside a `<!-- generated:unassigned-rows … -->` block by hand: run `npm run unassigned-rows -- --write` for the new row's line. Then run `npm run -s grammar-rows -- --check src/grammar/numbers/markers.ts`, `npm run -s lint:anchors` and `npm run verify -- --changed`.
**May edit:** `src/grammar/numbers/markers.ts`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`.

**Y9 Style tail** (phase 3, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: no procedure.
(1) Review the sections that `npm run changed-sections -- <rev>` lists, where `<rev>` is this plan's commit on the branch (`git log --format=%h -1 --grep='^simplify-numbers-magnitude-and-spelling.md: planned'`). Make wording changes only, with no form, reading, id, link or table-shape change. A removed section changes what comes before and after it, so check the lead and the neighbours of `#exponents` on digitless-exponents. Before the verify, run `npm run -s grammar-rows -- --check | tail -5`: a `[cite] … the section no longer holds` finding means a quoted sentence was reworded, so put its words back. Then run `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/stacked-markers.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/cheat-sheets/numbers.md`, `docs/grammar/terminology.md`.

### After the merge

Each regeneration is a fenced commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)), run only when the verify or a check names it stale.

**Phase 3.** Regenerate as the verify asks: `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` (Z3's notes change two generated lines of `unassigned-reserved.md`), `npm run page-readers -- --write`, and `npm run round-trip -- --lower` when `--check` reports only changed keys. Then run Y9, then the proofs in [checks](#checks), then the full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: `simplify-numbers.md#magnitude-and-spelling`, decisions 4 to 6 in `simplify-numbers.md#open-decisions`. The plan's three *fixed points* sections state what every unit may rely on; write from them, never from another unit's prose.
> - Show only the current language: no former spelling, no *formerly*, no *engineering null* and no *ambient* on a grammar page or in parser advice. Stage pages never link to a cheat sheet, the recipe track or terminology, and never link forward. Check each new link with `npm run -s lint:forward-links -- --from PAGE#ID --to PAGE#ID`.
> - Keep every heading `{#id}` and `<a id>` your item does not name, and add none.
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- read-by … -->`, `<!-- generated:… -->`). The conductor regenerates them after the merge; a stale block your scoped verify names is the conductor's, so report it.
> - A row's quote must appear in its cited section as written in the Markdown (only whitespace, `*` and `_` are ignored). Reword a quoted sentence only with its quote in the same change, in a row file on your **May edit** line. Otherwise keep it word for word, or list it under **quotes for the conductor**. Run `npm run -s grammar-rows -- --check FILE` and `--prose PAGE` before the scoped verify (6 seconds against 2 minutes).
> - Add no `>` example sentence that is not already on the page. If one is needed, run `npm run -s realize -- view '<sentence>'` on it first: a `trip:` line naming a gap means write it inline in prose and report it. Run `npm run -s round-trip -- --check` after editing examples or `src/realize/`; it writes nothing, and the ratchet file is the conductor's.
> - Check every Ageben form you add or cite in one batch: one `node scripts/parse.mjs` call (and one `npm run -s rejection-of` call for spellings that should be rejected).
> - Read slices: `npm run -s outline -- <file>` and `--summaries` first, then the line ranges your item names. Line numbers are as planned on 2026-12-09 and move once an earlier phase lands. Find links into an id with `npm run page-refs -- PAGE --id ID`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline. No prettier.
> - Check with `npm run verify -- --changed`; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **forms newly accepted / newly rejected** (engine units), **engine-diff** line, **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `docs/backlog/follow-ups.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

### Checks

- At the start of each phase, run `npm run verify -- --baseline`.
- Each unit runs the checks its items name and `npm run verify -- --changed` before its commit.
- After each phase's merge and its *after the merge* steps, run one full `npm run verify -- --allow-generate` against the phase's baseline, with no separate `npm test` before it.
- **A full verify that passes in seconds ran no build.** The retro of `simplify-numbers-prefix-rule` found that `node_modules/.bin/vue-tsc` is missing (it still was on 2026-12-09), so the build dies on its `tsc vitepress` job before the tests run and the baseline hides the crash. When the full verify passes in under a minute, run the build from a scratch copy of `scripts/build.mjs` with only the `tsc vitepress` job removed (`tmp/scratch/build-novue.mjs`), and report that in the phase report. Do not diagnose it again.
- **The story's Definition of Done**, run by the conductor at the end of phase 3, after Y9:
  - `npm test -- src/interpret/numeric-kind.test.ts` passes.
  - `node scripts/parse.mjs --check-lexicon 'zazozon debebul g_-1 vozedal.' 'zogozelx g+0e-2 vuzuvem.' 'zogozelx g-0e2 vuzuvem.' 'zrawadoyamoxaram vayebel.' 'zruwudoyamoxaram vayebel.'` prints a gloss for each sentence and no error line: the `g_-1` shorthand and the new `0eK` readings, free and before `x`.
  - `npm run -s rejection-of -- 'zazozon debebul g#_1 vozedal.'` names U3's closed row and its advice.
  - `npm run -s grammar-rows -- --check`, `npm run -s lint:forward-links` and `npm run -s lint:anchors` are clean.
  - The phase's full verify runs the build and the tests (or the scratch build above does), so it is the final check: `verify -- --changed` passes and `npm run build` is clean. `npm run build` does not run again after it.

### Commits

Each worker unit is committed by the conductor in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit that changes nothing makes no commit. A tail is committed in the conductor's checkout. The conductor also commits:

- phase 3: each regeneration alone, Y9, each review-later decision in its own commit with its *Decided by agent* entry, then the landing commit that removes the plan

Messages start `simplify-numbers-magnitude-and-spelling:` and name the unit or the step (`… Z1 every digitful ±0eK in the engine`, `… grammar-rows render (fenced)`).

## Open decisions

4. **`0e0`** (review later: it gives a reading to a spelling `unassigned-reserved.md` lists as unassigned). The hand entry *Mantissa `0` + named exp `0`* reserves `g+0e0` and its twins, though the parser already accepts the free word, and the prefix `+0e0x` is the open row `numeric.reserved.zeroAtMagnitude`. Options: (a) a free `±0e0` reads by the two decided rules (zero measured to the ones place; `Ne0` is the ones place written out), the entry narrows to the ordinal `#0e0`, and the prefix `±0e0x` stays a named gap with `±Ne0x`; (b) as (a), and the prefix reads too; (c) the free `0e0` stays reserved and the parser starts rejecting it.
   **Recommendation:** (medium) (a). It follows from decisions 5 and 6 with no new rule, and it matches what the parser does. (b) would open the prefix `e0`, which decision 2 left as a named gap. (c) would make K = 0 the one exception to the literal rule.
6. **The old writing `#_`** (autonomous: following the grammar; the epic allows the line). After phase 1 it fails with a generic parse error. Options: (a) a closed reservation row with a `design-decisions.md` entry and advice that names `_-`; (b) an open row; (c) no row.
   **Recommendation:** (high) (a). The user chose `_-` over `#_` for stated reasons, which is what *closed* means, and the advice gets a writer to the current form in one step. U3 is written to (a).
