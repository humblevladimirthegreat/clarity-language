# Simplify numbers: explicit magnitude and a stack that spells its vowels

**Status:** IN PROGRESS, phase 1 done 2026-12-10 (S1, S2, E1, tail K1): `_-` is the negative label in the engine, the witness rows and the pages, and `g#_1` no longer parses (no row yet); the conversation-set exponent is gone from digitless-exponents and terminology, and its hashes redirect to `/digitless-exponents#exponents`. Settled 2026-12-10 (autonomous): Open decision 1 (a), `number.labelUnsigned` keeps `-_`, `_+`, `+_` and its two cites word for word; Open decision 2 (a), the bare stack glosses by its symbols (`g-_-`, `g-_--e-`), which read back once the code-label match in `gloss-leaf-number-label.ts` skips a leading `-`. Next: phase 2.

**Epic:** `simplify-numbers.md` (the part `#magnitude-and-spelling`, story `simplify-numbers-magnitude-and-spelling`: the negative label written `_-`, the conversation-set exponent removed, every `±0eK` read literally, and the `unassigned-reserved.md` and `design-decisions.md` edits batched at the end).

**Related:** [stacked-markers](../../grammar/advanced/stacked-markers.md), [digitless-exponents](../../grammar/intermediate/digitless-exponents.md), [special-values](../../grammar/advanced/special-values.md), [numeric-derivation](../../grammar/advanced/numeric-derivation.md), [number-markers](../../grammar/intermediate/number-markers.md), the [numbers cheat sheet](../../grammar/cheat-sheets/numbers.md), [terminology](../../grammar/terminology.md), [hash-redirect.ts](../../grammar/.vitepress/lib/hash-redirect.ts); the parser grammar [word.peggy](../../../src/parse/word.peggy), [number-body.ts](../../../src/parse/number-body.ts), [morph-gloss-labels.ts](../../../src/parse/morph-gloss-labels.ts), [value.ts](../../../src/interpret/value.ts), [realize/numbers.ts](../../../src/realize/numbers.ts); the rows [markers.ts](../../../src/grammar/numbers/markers.ts), [roles.ts](../../../src/grammar/numbers/roles.ts), [exponents.ts](../../../src/grammar/numbers/exponents.ts), [special-values.ts](../../../src/grammar/numbers/special-values.ts), [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts); meta [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [drill-generation.md](../../meta/procedures/drill-generation.md).

**Depends on:** nothing unlanded (`simplify-numbers-grid`, `simplify-numbers-trait-lines` and `simplify-numbers-prefix-rule` landed 2026-12-07 and 2026-12-08).

## Implementation plan

Phase 1 has landed (Status line). Phase 2 changes the engine so that every digitful `±0eK` is an ordinary number, free and before `x`. Phase 3 teaches that reading on the two advanced pages and the cheat sheet, makes the batched meta edits, and ends with the style tail. The `±0eK` work is split by layer across phases 2 and 3, parser first and teaching second, because the teaching units write glosses and prefix words that only the new parser accepts; the whole story still merges into `main` as one change, so each parser change lands beside the grammar-doc edit that teaches it. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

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
- Free words: the parser already accepts `g+0e2`, `g-0e-3` and `g+0e0` as plain groups. Only `0e-1` is folded into a digitless body today, and that fold goes. Before `x`: `±0eK` is accepted for every K but `0`; `±0e0` before a root stays open with the other prefix `e0` rows (Open decision 4).
- On any role letter a digitful `0eK` reads as the number zero reads there, with its place stated. The pages teach that once and add no table row per K.
- Glosses follow the generic number path, as `g+0e-2` glosses `g-0e-2` and `zrawadoyagexolamal` glosses `z-three-e-two-x-love` today. The labels `deci-null` and `deci-residue` go (Open decision 3).

### Phases

- **Phase 2, `±0eK` in the engine.** Units: Z1, V2. They share no file: Z1 holds the parser, the gloss and realizer labels and the two row files; V2 holds `src/interpret/value.ts` and two interpreter tests. V2's rule is written and tested against `g-0e-3`, which already has the stem shape Z1 gives `0e-1`, so it needs nothing from Z1. The cut after this phase: the parser reads every `±0eK`, the tree is green, and phase 3 needs only that.
- **Phase 3, the teaching pages and the batched meta edits.** Units: Z2, Z3, U3. Tail: Y9. Z2 holds special-values, the cheat sheet and `special-values.ts`. Z3 holds numeric-derivation and `numeric-prefixes.ts`. U3 holds `markers.ts`, `design-decisions.md` and `unassigned-reserved.md`. They share no file, and each writes from the fixed points, not from another's prose. Y9 reviews every grammar section the story changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs.

### Units

Every brief's **Reserved** list holds the files on the other units' **May edit** lines, plus the conductor's: `AGENTS.md`, `docs/backlog/follow-ups.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

**Z1 Every digitful `±0eK` is an ordinary number in the engine** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-tables#changing grammar-tables#statuses`; `read-ageben parse`.
(1) Change the parser and its labels, per `simplify-numbers.md#magnitude-and-spelling` and the [zero fixed points](#zero-fixed-points). Run `npm run engine-diff -- --save --reuse` first. In `src/parse/word.peggy`: `numericBodyOk` (104–131) stops rejecting a prefix body of mantissa `0` with exponent digits (line 127), while line 126 still keeps every `e0` out; `foldBareExponent` (134–147) loses the `0e-1` fold (144–145), so `0e-1` is a group like any `0eK`; `WritingDigitlessExp` (489–492) loses `"0e-1"`; the comment at 105 follows. Then `npm run generate:word`.
  - Every consumer of the `0e-1` digitless body follows (`grep -rn '0e-1' src`): `src/parse/number-body.ts` (41, 61, 93, 105); `ZERO_EXPONENT_KIND` in `src/parse/morph-gloss-labels.ts` (246–254) and in `src/realize/numbers.ts` (240–248), its inverse in `src/parse/gloss-built.ts` (27–35), and `LABELED_BODIES` in `src/parse/gloss-inverse.ts` (281–288, `rawubayamo` and `ruwubayamo`). The labels `deci-null` and `deci-residue` go, and a digitful `±0eK` glosses on the generic number path (Open decision 3). `digitlessExpClass` in `src/parse/construction-trace.ts` (45–60) gives a mantissa-`0` group with exponent digits the id `number.exp.zero`, as it gives `0e-1` today.
  - Reproduction: `npm run -s rejection-of -- 'zrawadoyamoxaram vayebel.'` → `WordParseError numeric.reserved.wipeAtScale`. It is the prefix `+0e2`, and after the change it is accepted.
(2) Rows, tests and the lines the checks then name. In `src/grammar/numeric-prefixes.ts`: remove `numeric.reserved.wipeAtScale` (762–783), since its spellings now have a reading, and move its three rejects into the accepts of `numeric.body.zeroExponent` (382–392), with one accept at K = 1; widen that row's `slots` body and comment (383) to an exponent with any digits but `0`, and keep its cite. Leave every `note` to Z3. In `src/grammar/numbers/special-values.ts`, `number.exp.zero` (27–37): the summary reads `zero × exponent 0e / ±0eK`, and the accepts gain a free form at a K other than −1 (`zogozelx g+0e-2 vuzuvem.`). Leave its cite quote and the `prose` verdicts to Z2. Fix the tests under `src/parse/` and `src/realize/` that assert `deci-null`, `deci-residue` or a digitless `0e-1`.
  - Where a check names a doc line whose printed gloss the change breaks (the `0e-1` forms on special-values.md 431–481, numeric-derivation.md 546–582 and 834, and the cheat sheet 408–409), bring only that gloss in line, leave the prose (phase 3 rewrites it), and list each line you touched in the report.
  - Then run `npm run -s grammar-rows -- --check src/grammar/numeric-prefixes.ts src/grammar/numbers/special-values.ts`, the tests you changed with `npm test -- FILE…`, `npm run engine-diff -- --diff`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`. The expected engine difference is the glosses and readings of the `0e-1` forms and prefix `±0eK` substitution probes that are newly accepted; anything else is a bug to fix or report.
**May edit:** `src/parse/`, `src/generated/word-parser.js`, `src/realize/`, `src/interpret/read-context.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/special-values.ts`, `docs/grammar/advanced/special-values.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/cheat-sheets/numbers.md`.

**V2 A residue has no point value** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) In `src/interpret/value.ts`, `numberValue` (lines 53–60): a `-` / `ru` number whose one group has the mantissa `0` and exponent digits returns `undefined`, as a digitless residue does, because `-0eK` is a residue at that precision and not zero ([zero fixed points](#zero-fixed-points), Open decision 5). `+0eK` stays the scalar `0`. Say so in the file's header comment (lines 1–14). Run `npm run engine-diff -- --save --reuse` first.
  - Reproduction: `count("g-0e-3")` in `src/interpret/value.test.ts` → `{ kind: "scalar", value: -0 }`, which compares equal to `g+0`.
  - Add the cases to `src/interpret/value.test.ts` (`g-0e-3` and `g-0e2` have no value; `g+0e-3` and `g+0e2` are the scalar `0`) and to `src/interpret/numeric-kind.test.ts` (the digitful bodies `-0e2` and `-0e-3` beside the kept residues at 41–44, `+0e2` and `+0e-3` beside the wipes at 56–60). The regexes at `src/interpret/numeric-kind.ts` 23 and 47 already cover them, so that file does not change. Then run `npm test -- src/interpret/value.test.ts src/interpret/numeric-kind.test.ts`, `npm run engine-diff -- --diff` (expected: no difference, since no doc example holds a `-0eK`) and `npm run verify -- --changed`.
**May edit:** `src/interpret/value.ts`, `src/interpret/value.test.ts`, `src/interpret/numeric-kind.test.ts`.

**Z2 Zero × exponent read literally on special-values and the cheat sheet** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-docs#agent-summaries grammar-docs#present-the-current-language-only`; `grammar-tables#verdicts`.
(1) On [special-values](../../grammar/advanced/special-values.md) `#zero-exponent` (lines 384–519 when planned; outline first, since phase 2 touched glosses there), per `simplify-numbers.md#magnitude-and-spelling` and the [zero fixed points](#zero-fixed-points): teach the digitful `±0eK` as zero measured to the 10^K place, and `ru` as a residue at that precision. The engineering null goes as a reading and as a name: the agent summary (387), the opening sentence (396), and lines 420, 431–434, 444, 448, 466, 469, 481 and 518. The digitless forms keep their rows and readings. A digitful `0eK` on a role letter reads as the number zero reads there with its place stated, so the per-role blocks lose their `e-1` rows and gain none per K. Lines 471 and 518 lose the *asserting* `e0` wording: `Ne0` is the ones place written out ([exponent fixed points](#exponent-fixed-points)). The value-class row at 82 and the `value-exceptions` row at 651 follow. Keep every heading id and `<a id>` in the section. Practice does not change (its item at 728 is the digitless `gramowal`).
  - On the [numbers cheat sheet](../../grammar/cheat-sheets/numbers.md): the roles-grid row at 392, the prose at 397, the table at 401–410 (the two `e-1` rows at 408–409 become one row for `g+0eK` and one for `g-0eK`), and lines 420 and 506. Each row links to its owning section and shows a form that section holds.
(2) In `src/grammar/numbers/special-values.ts`: bring the cite quote of `number.exp.zero` (line 34) to the reworded opening sentence; drop the `pending` verdict at 124, whose sentence (*Only amounts take the engineering null…*) goes with the engineering null, and state nothing new about a rank with `0eK`; bring each `noise` quote of this section (116) in step. Check every form you add or cite in one `node scripts/parse.mjs` batch. Then run `npm run -s grammar-rows -- --check src/grammar/numbers/special-values.ts`, `npm run -s grammar-rows -- --prose special-values.md`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/special-values.md`, `docs/grammar/cheat-sheets/numbers.md`, `src/grammar/numbers/special-values.ts`.

**Z3 The prefix twin on numeric-derivation** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-docs#agent-summaries grammar-docs#marking-ageben grammar-docs#one-current-heading grammar-docs#present-the-current-language-only`; `grammar-tables#verdicts grammar-tables#statuses`.
(1) On [numeric-derivation](../../grammar/advanced/numeric-derivation.md), the wiped / residue section (`<a id="zero-exponent-derivation">`, lines 514–603 when planned; outline first), per `simplify-numbers.md#magnitude-and-spelling` and the [zero fixed points](#zero-fixed-points): `±0eKxROOT` reads as the kind measured as zero, or as a residue, at the 10^K place, for any K but `0`. The *engineering null* and *engineering residue* go as names: the agent summary (518), lines 546, 550, 553, 565 and 569, the spelling-order note at 555, `#zero-exp-prefix-by-pos` (571–583, line 582) and the mention at 834. Show one example at a K other than −1, a word `numeric.body.zeroExponent` accepts, checked with `node scripts/parse.mjs`. The digitless bodies and `#0e` keep their rows. Delete `<a id="engineering-null-morph">` (516), which no link names; keep `zero-exponent-derivation`, `total-null`, `zero-exp-prefix-by-pos` and `rank-annihilated-morph-0e`. Practice does not change (its items use digitless bodies).
(2) In `src/grammar/numeric-prefixes.ts`: bring the cite and `noise` quotes of this section in step (the cite at 389, the noise at 918–921; line numbers moved in phase 2). Reword the `note` of `numeric.reserved.scaleAssert` (about 723), which says *a numeric prefix has no ambient magnitude to break out of*: no page teaches an ambient magnitude now, so the gap is that `Ne0`, the ones place written out, adds nothing in front of a root. Reword the `note` of `numeric.reserved.zeroAtMagnitude` (about 699) to the literal reading: `±0e0` before a root stays a named gap with the other prefix `e0` bodies (Open decision 4). Add no reading and change no status, `reject`, `wordShape` or advice. Then run `npm run -s grammar-rows -- --check src/grammar/numeric-prefixes.ts`, `npm run -s grammar-rows -- --prose numeric-derivation.md`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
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

**Phase 2.** Regenerate as the verify asks: `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` (the `wipeAtScale` line goes), `npm run page-readers -- --write`, and `npm run round-trip -- --lower` when `--check` reports only changed keys of `0e-1` forms. Then the full verify.

**Phase 3.** Regenerate as in phase 2 (Z3's notes change two generated lines of `unassigned-reserved.md`). Then run Y9, then the proofs in [checks](#checks), then the full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: `simplify-numbers.md#magnitude-and-spelling`, decisions 4 to 6 in `simplify-numbers.md#open-decisions`. The plan's three *fixed points* sections state what every unit may rely on; write from them, never from another unit's prose.
> - Show only the current language: no former spelling, no *formerly*, no *engineering null* and no *ambient* on a grammar page or in parser advice. Stage pages never link to a cheat sheet, the recipe track or terminology, and never link forward. Check each new link with `npm run -s lint:forward-links -- --from PAGE#ID --to PAGE#ID`.
> - Keep every heading `{#id}` and `<a id>` your item does not name, and add none.
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- read-by … -->`, `<!-- generated:… -->`). The conductor regenerates them after the merge; a stale block your scoped verify names is the conductor's, so report it.
> - A row's quote must appear in its cited section as written in the Markdown (only whitespace, `*` and `_` are ignored). Reword a quoted sentence only with its quote in the same change, in a row file on your **May edit** line. Otherwise keep it word for word, or list it under **quotes for the conductor**. Run `npm run -s grammar-rows -- --check FILE` and `--prose PAGE` before the scoped verify (6 seconds against 2 minutes).
> - A unit with an engine item runs `npm run engine-diff -- --save --reuse` before the item and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop. Its item states the difference to expect.
> - Add no `>` example sentence that is not already on the page. If one is needed, run `npm run -s realize -- view '<sentence>'` on it first: a `trip:` line naming a gap means write it inline in prose and report it. Run `npm run -s round-trip -- --check` after editing examples or `src/realize/`; it writes nothing, and the ratchet file is the conductor's.
> - Check every Ageben form you add or cite in one batch: one `node scripts/parse.mjs` call (and one `npm run -s rejection-of` call for spellings that should be rejected).
> - Read slices: `npm run -s outline -- <file>` and `--summaries` first, then the line ranges your item names. Line numbers are as planned on 2026-12-09 and move once an earlier phase lands. Find links into an id with `npm run page-refs -- PAGE --id ID`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline. No prettier.
> - Check with `npm run verify -- --changed`; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **forms newly accepted / newly rejected** (engine units), **engine-diff** line, **doc lines touched** (Z1 only), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `docs/backlog/follow-ups.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

### Checks

- At the start of each phase, run `npm run verify -- --baseline`. Phase 2 holds engine units, so also run `npm run engine-diff -- --save --reuse` before `npm run unit-worktree -- add`, so each unit worktree copies the record of its fork commit.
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

- phase 2: each regeneration alone, then the consolidated plan
- phase 3: each regeneration alone, Y9, each review-later decision in its own commit with its *Decided by agent* entry, then the landing commit that removes the plan

Messages start `simplify-numbers-magnitude-and-spelling:` and name the unit or the step (`… Z1 every digitful ±0eK in the engine`, `… grammar-rows render (fenced)`).

## Open decisions

3. **The gloss of a digitful `±0eK`** (autonomous: following the grammar). Today `0e-1` has named labels (`deci-null`, `deci-residue`) and every other free `0eK` glosses as a plain number (`g-0e-2`, `g-minus-0e-3`). Options: (a) the generic path for every digitful `0eK`, free and before `x`, and the two labels go; (b) a named label per K (`null-at-e-2`).
   **Recommendation:** (medium) (a). The decided reading is *no special rule*, and the generic gloss already shows the mantissa and the exponent, which is the whole reading; (b) adds a label family nothing else uses.
4. **`0e0`** (review later: it gives a reading to a spelling `unassigned-reserved.md` lists as unassigned). The hand entry *Mantissa `0` + named exp `0`* reserves `g+0e0` and its twins, though the parser already accepts the free word, and the prefix `+0e0x` is the open row `numeric.reserved.zeroAtMagnitude`. Options: (a) a free `±0e0` reads by the two decided rules (zero measured to the ones place; `Ne0` is the ones place written out), the entry narrows to the ordinal `#0e0`, and the prefix `±0e0x` stays a named gap with `±Ne0x`; (b) as (a), and the prefix reads too; (c) the free `0e0` stays reserved and the parser starts rejecting it.
   **Recommendation:** (medium) (a). It follows from decisions 5 and 6 with no new rule, and it matches what the parser does. (b) would open the prefix `e0`, which decision 2 left as a named gap. (c) would make K = 0 the one exception to the literal rule.
5. **The value of `-0eK` in the interpreter** (autonomous: following the grammar). `numberValue` gives `g-0e-3` the scalar `-0`, equal to zero, while the page will call it a residue. Options: (a) no point value, as a digitless residue has none; (b) a new residue kind with its place.
   **Recommendation:** (medium) (a). Nothing compares residues yet, and *not zero* is the one fact the solver must not get wrong. V2 is written to (a).
6. **The old writing `#_`** (autonomous: following the grammar; the epic allows the line). After phase 1 it fails with a generic parse error. Options: (a) a closed reservation row with a `design-decisions.md` entry and advice that names `_-`; (b) an open row; (c) no row.
   **Recommendation:** (high) (a). The user chose `_-` over `#_` for stated reasons, which is what *closed* means, and the advice gets a writer to the current form in one step. U3 is written to (a).
