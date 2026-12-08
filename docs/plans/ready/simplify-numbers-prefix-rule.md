# Simplify numbers: one numeric-prefix rule on one page

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 (the counts: A1, P1) done 2026-12-08; the accept / reject baseline is recorded. Phase 2 (wipes, ranks, labels and hyperbole: B2, P2; the merge: move-heading, M2) done 2026-12-08: more-numeric-prefixes is merged into numeric-derivation and removed, with its redirect. Next: phase 3.

**Decided by agent:** 2026-12-08, where the per-digit senses go: each coined `+Nx` word keeps its idiomatic sense as its own English gloss, with one sentence on numeric-derivation `#scalar-digit-morphs-n-n` that a coined word may settle on a narrower sense of its count; no lexicon rows for live `x` words (medium, not flagged, `79bb98d35`).

**Epic:** `simplify-numbers.md` (the part `#prefix-rule`, story `simplify-numbers-prefix-rule`: one prefix rule on numeric-derivation, more-numeric-prefixes folded in as its examples with a redirect, the *kind twin* reservations reworded as the rule's named gaps, `+N` read as *N parts*).

**Related:** [numeric-derivation](../../grammar/advanced/numeric-derivation.md), [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md#numeric-prefixes), [site-redirects.md](../../meta/site-redirects.md), [site-redirects.json](../../../scripts/site-redirects.json), [restructure-sittings.md](../../meta/procedures/restructure-sittings.md#move-heading).

**Depends on:** nothing unlanded.

## Implementation plan

One phase left. Phases 1 and 2 recast every section of both prefix pages as examples of the one rule (numeric-derivation `#numeric-derivation`, its bold-led *The rule.* paragraph; `+N` reads *has N parts*), then merged more-numeric-prefixes into numeric-derivation: its six sections are H4s there (`#longer-part-count`, `#part-count-with-exponent`, `#thousands-of-a-kind`, `#portion-of-a-kind` under `#scalar-digit-morphs-n-n`; `#rank-from-the-end` under `#ordinal-digit-morphs-n`; `#label-below-zero` under `#label-code-sense`), the old page is gone, and its URL redirects. Phase 3 tops up the merged page's checkpoint, rewords the *kind twin* reservations (the `unassigned-reserved.md` and `design-decisions.md` edits batched at the story's end), and ends with the style tail. **No reading changes**, apart from decision 3 (`+N` before `x` reads *N parts*): no form is newly accepted or rejected, and no row id or status changes. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit, so no unit waits on another's output:

- **Reading order** (`docs/grammar/.vitepress/lib/reading-order.ts`, group *Number-built words*): `numeric-derivation` at line 289, the last advanced number page. It may link back to `stacked-markers`, `special-values`, `generations` and any intermediate or beginner page; no section links forward to a later section of the page.
- **The rule's home** is `#numeric-derivation` (H3 at line 38; the rule is its *The rule.* paragraph). The merged page (938 lines) has eight taught H3s; the six folded H4s are at lines 347–507, 657–686 and 739–766, `### Practice` at 814.
- **Row file.** `src/grammar/numeric-prefixes.ts` (932 lines) judges numeric-derivation alone now; its cites all name `numeric-derivation.md#…`. A unit that rewords a quoted sentence updates the quote, or (Y9) puts the words back.
- **The coined `+Nx` words** have no lexicon rows, and no unit edits `data/` (decided by agent, Status line).
- **The `#_N` spelling and `±0e-1`** stay as they are: story `simplify-numbers-magnitude-and-spelling` respells `#_` and rereads `±0eK`. Keep `#label-below-zero`, `#zero-exp-prefix-by-pos` and the *engineering null* anchors.

### Phases

- **Phase 3, the checkpoint and the named gaps.** Units: K3, U3. Tail: Y9. K3 holds the merged page's `### Practice` and the allowlist row in `drill-generation.md`. U3 holds the row file, `unassigned-reserved.md` and `design-decisions.md`. They share no file. Y9 reviews every grammar section the story changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused anyway). No unit edits `src/parse/`, `src/interpret/` or `src/realize/`, so no `engine-diff` runs. The accept / reject proof is the `rejection-of` baseline in [checks](#checks).

### Units

Every brief's **Reserved** list holds the files on the other units' **May edit** lines, plus the conductor's: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

**K3 Top up the merged page's checkpoint** (phase 3).
Agent `checkpoint-writer`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/drill-generation.md` (*Execute*, steps 1–6; *Allowlist*, row 18 for `numeric-derivation.md`).
(1) Top up `### Practice` `{#advanced-practice}` on [numeric-derivation](../../grammar/advanced/numeric-derivation.md) so it also covers the folded examples (longer counts, exponent counts, `+eN`, percent, rank from the end, the label below zero), in the page's setting (*a foundry*). Keep its four sub-lists and their ids. Use only what the page and earlier pages teach, per *What you may read*. Read the page's outline, the six H4s M2 placed, and the Practice section, not the whole page. Bring the allowlist row's *Introduces* cell in line with what the checkpoint now drills. Then run `npm run -s lint:ageben` on the page and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `docs/meta/procedures/drill-generation.md`.

**U3 The *kind twin* reservations as the rule's named gaps** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-tables.md` (*statuses*, *cites and verdicts*), `docs/meta/design-decisions.md` (read `#numeric-prefixes` only).
(1) In [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts), reword the `note` of the six reservations worded *kind twin of free X* as gaps the one rule names, per `simplify-numbers.md#prefix-rule` and decision 2 (`simplify-numbers.md#open-decisions`). For example: *the rule gives no reading yet: the free `g+e0` / `g+e-1` has none in front of a root*. Add no reading, and change no status, `reject`, `wordShape` or advice. The six: `numeric.reserved.onesBand` (about line 679), `zeroAtMagnitude` (701), `scaleAssert` (723), `rankExponent` (833), `rankFromEndSpecial` (860), `minusSize` (869). Bring the other open notes (745, 767, 789, 811, 891) to the same wording only where they also cite *twin*.
(2) Regenerate `unassigned-reserved.md` with `npm run unassigned-rows -- --write`. Then read its numeric-prefix section (lines 89–113): line 91's hand-written `Source:` names only numeric-derivation and stays.
(3) In `docs/meta/design-decisions.md` `#numeric-prefixes` (lines 202–207), and the rows D-57 / D-58 (lines 56–57), bring any sentence in line with the one rule: no per-digit sense, no second page. Edit nothing else there. Report *none* if nothing needs it. Run `npm run -s grammar-rows -- --check src/grammar/numeric-prefixes.ts` and `npm run verify -- --changed`.
**May edit:** `src/grammar/numeric-prefixes.ts`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`.

**Y9 Style tail** (phase 3, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: no procedure; `docs/meta/doc-style.md`.
(1) Review the sections that `npm run changed-sections -- <rev>` lists, where `<rev>` is this plan's commit on the branch (`git log --format=%h -1 --grep='^simplify-numbers-prefix-rule.md: planned'`). Make wording changes only, with no form, reading, id, link or table-shape change. A merge changes what comes before a section, so check each lead, first-use gloss and preview on the merged page. Before the verify, run `npm run -s grammar-rows -- --check | tail -5`. A `[cite] … the section no longer holds` finding means a quoted sentence was reworded: put its words back. Then `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/review-advanced.md`.

### After the merge

**Phase 3.** Run `npm run unassigned-rows -- --write` if the verify flags the block stale, then Y9, then the accept / reject check ([checks](#checks)), then the full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: `simplify-numbers.md#prefix-rule`, decisions 2 and 3 in `simplify-numbers.md#open-decisions`. One rule on numeric-derivation: any free number body may precede `x`; the word is the kind the root names at that value; `-` is privative. Tables stay only for the limit bodies, quasi, the privative `-N` and `#0e`. **No reading changes**, except that `+N` reads *N parts*. No form is newly accepted or rejected, and no row id or status changes.
> - Fixed points: the rule's home, the back-link anchors, and what stays a table, as the plan's *Implementation plan* states. Every link you add points at an anchor that exists now. Keep every heading `{#id}` and `<a id>`, and add none. The `#_` spelling and the `±0eK` readings stay (a later story changes them).
> - Show only the current language. Stage pages never link to a cheat sheet, the recipe track or terminology, and never link forward, not even to a later section of the same page. Check each new link with `npm run -s lint:forward-links -- --from PAGE#ID --to PAGE#ID`.
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- read-by … -->`). The conductor regenerates them after the merge.
> - A row's quote must appear in its cited section as written in the Markdown (only whitespace, `*` and `_` are ignored). Reword a quoted sentence only with its quote in the same change, in a row file on your **May edit** line. Otherwise keep it word for word, or list it under **quotes for the conductor**. Before you drop a form, `grep -n` it in `src/grammar/numeric-prefixes.ts`. `npm run -s grammar-rows -- --check FILE` and `--prose PAGE` stay clean; run them before the scoped verify (6 seconds against 2 minutes).
> - Add no `>` example sentence that is not already on one of the two pages. If one is needed, run `npm run -s realize -- view '<sentence>'` on it first. A `trip:` line naming a gap means: write it inline in prose and report it. Run `npm run -s round-trip -- --check` after editing examples; it writes nothing.
> - Check every Ageben form you add or cite in one batch: `node scripts/parse.mjs --llm-prompt` on a file of them, once.
> - Read slices: `npm run -s outline -- <file>` and `--summaries` first, then the line ranges your item names. Find links into an id with `npm run page-refs -- PAGE --id ID`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed`; never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **tables kept / turned to examples** (counts), **quotes changed** (count), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `docs/grammar/.vitepress/lib/hash-redirect.ts`, `scripts/site-redirects.json`, `docs/grammar/.vitepress/lib/reading-order.ts`, and every generated block.

### Checks

- **Accept / reject check (end of phase 3, after Y9).** Phase 1 recorded the list (`docs/plans/run-state/simplify-numbers-prefix-rule/prefix-forms.txt`, 505 backticked spans and `reject` spellings) and `prefix-forms-before.txt` beside it. Run `node docs/plans/run-state/simplify-numbers-prefix-rule/prefix-forms.mjs prefix-forms-after.txt`, which reruns `rejection-of` on the same list. `diff` of the two files must be empty: the parser accepts and rejects the same prefix words as before (the story's Definition of Done). A difference is a bug to fix in this phase.
- At the start of each phase, run `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- Each unit runs its `grammar-rows --check` / `--prose`, `round-trip -- --check` where named, and `npm run verify -- --changed` before its commit.
- After each phase's merge and its *after the merge* steps, run one full `npm run verify -- --allow-generate` against the phase's baseline, with no separate `npm test` before it. Phase 3's full verify runs the build and the tests, so it is the final check. The shared `node_modules` lacks `vue-tsc` (`docs/backlog/follow-ups.md`): while it does, the build dies spawning it before the test job, and `verify` reports PASS against the baseline's one build key having run nothing. Phase 2 then ran `scripts/build.mjs` from an untracked copy with the `tsc vitepress` job deleted (every other job passed). With the scoped checks, the empty `rejection-of` diff, `npm run -s lint:forward-links` and phase 2's stub check (`dist/grammar/more-numeric-prefixes.html` written), it is the story's Definition of Done: `verify -- --changed` passes, `npm run build` is clean and writes the redirect stub, and the parser accepts and rejects the same prefix words. `npm run build` does not run again after it.

### Commits

Each worker unit is committed by the conductor in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit that changes nothing makes no commit. The conductor also commits:

- each regeneration, alone
- the consolidation at each phase's end
- in phase 3, the epic's Status line: *plan `simplify-numbers-prefix-rule.md` landed <date>*, with any *Decided by agent* entries

That is about eight commits a phase. Messages start `simplify-numbers-prefix-rule B2:` and so on (`simplify-numbers-prefix-rule phase N:` for a consolidation), then the co-author line.

## Open decisions

1. **The folded sections become H4s.** Merging six H3s into numeric-derivation would give it 14 taught H3s, past the cap of ten per sitting ([what one sitting holds](../../meta/grammar-docs.md#one-sitting)). **Recommendation:** each folded section becomes an H4 under the H3 whose body it uses (the counts under `#scalar-digit-morphs-n-n`, rank from the end under `#ordinal-digit-morphs-n`, the label below zero under `#label-code-sense`), keeping its id, which suits *folds in as examples of the rule*. Class: autonomous (pages and tools in line).
