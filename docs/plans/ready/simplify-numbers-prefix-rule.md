# Simplify numbers: one numeric-prefix rule on one page

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 (the counts: A1, P1) done 2026-12-08; the accept / reject baseline is recorded. Next: phase 2.

**Decided by agent:** 2026-12-08, where the per-digit senses go: each coined `+Nx` word keeps its idiomatic sense as its own English gloss, with one sentence on numeric-derivation `#scalar-digit-morphs-n-n` that a coined word may settle on a narrower sense of its count; no lexicon rows for live `x` words (medium, not flagged, `79bb98d35`).

**Epic:** `simplify-numbers.md` (the part `#prefix-rule`, story `simplify-numbers-prefix-rule`: one prefix rule on numeric-derivation, more-numeric-prefixes folded in as its examples with a redirect, the *kind twin* reservations reworded as the rule's named gaps, `+N` read as *N parts*).

**Related:** [numeric-derivation](../../grammar/advanced/numeric-derivation.md), `docs/grammar/advanced/more-numeric-prefixes.md` (removed by phase 2), [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md#numeric-prefixes), [site-redirects.md](../../meta/site-redirects.md), [site-redirects.json](../../../scripts/site-redirects.json), [restructure-sittings.md](../../meta/procedures/restructure-sittings.md#move-heading).

**Depends on:** nothing unlanded.

## Implementation plan

Two phases left. Phase 1 rewrote the counts on both prefix pages in place: numeric-derivation `#numeric-derivation` now states the one rule as its bold-led *The rule.* paragraph, and `+N` reads *has N parts*. Phase 2 does the same for wipes, ranks, labels and hyperbole. The pages keep their own URLs until the end of phase 2, when the conductor runs the fenced `move-heading` and the tail M2 does the merge's hand work (page removed, sidebar, allowlist, redirect row, regenerated records). Phase 3 tops up the merged page's checkpoint, rewords the *kind twin* reservations (the `unassigned-reserved.md` and `design-decisions.md` edits batched at the story's end), and ends with the style tail. **No reading changes**, apart from decision 3 (`+N` before `x` reads *N parts*): no form is newly accepted or rejected, and no row id or status changes. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit, so no unit waits on another's output:

- **Reading order** (`docs/grammar/.vitepress/lib/reading-order.ts`, group *Number-built words*): `numeric-derivation` at line 289, `more-numeric-prefixes` at line 290, the last two advanced number pages. Both pages may link back to `stacked-markers`, `special-values`, `generations` and any intermediate or beginner page. numeric-derivation never links to more-numeric-prefixes (forward), and no page links forward to a later section of itself.
- **The rule's home** is `/numeric-derivation#numeric-derivation` (H3 at line 32; the rule is its *The rule.* paragraph). Every folded section links back to it. Back links for traits stated elsewhere: the mantissa class at `/special-values#infinity-zero-and-hyperbole`, the `wa` far / `wu` near line at `/special-values#special-values`, the exponent's sign cue at `/digitless-exponents#exponents`, the comma table at `/digitless-exponents#group-separator`, percent at `/measures-and-percent#percent-and-percentage-points`.
- **What stays a table** (`simplify-numbers.md#prefix-rule`): on numeric-derivation, the word-shape frame, the limit bodies, quasi, the part-count table, and `#0e` (`#rank-annihilated-morph-0e`, about line 405); phase 1 left the first four as they now stand. Every other table on the two pages has cells that follow from the free number system. It becomes a short example block: a few example lines, each form with its gloss, under a sentence that names the free body. It does not become a table of every cell. Each form a removed table held either stays in the example block or is dropped. Before dropping a form, check that no row of `numeric-prefixes.ts` quotes it (rule digest).
- **Row file.** `src/grammar/numeric-prefixes.ts` (933 lines) judges both pages. It has 20 cites on more-numeric-prefixes (lines 31, 423–424, 441–442, 457, 477, 488, 498, 508, 518, 598–600, 612, 624, 649, 663–665) and 6 noise verdicts (924–929). Every other cite and the noise lines 912–923 are on numeric-derivation. In each wave, the unit that rewrites numeric-derivation owns the row file. The unit on more-numeric-prefixes keeps quoted sentences word for word, or lists each changed quote for the conductor under **quotes for the conductor**.
- **The coined `+Nx` words** have no lexicon rows, and no unit edits `data/` (decided by agent, Status line).
- **Nothing to change** on `docs/grammar/cheat-sheets/numbers.md`: it has no prefix rows and does not name either page. `docs/grammar/english.md` (lines 604–612) and `src/english-helper/cases.tsv` (line 64) link only to anchors that stay on numeric-derivation, and give no `+4`–`+9` sense. No code holds a per-digit sense (`src/realize/numbers.ts`, `src/parse/morph-gloss-labels.ts` and `src/parse/gloss-inverse.ts` read a digit as its count word).
- **The `#_N` spelling and `±0e-1`** stay as they are: story `simplify-numbers-magnitude-and-spelling` respells `#_` and rereads `±0eK`. Keep `#label-below-zero`, `#zero-exp-prefix-by-pos` and the *engineering null* anchors.

### Phases

- **Phase 2, wipes, ranks, labels and hyperbole, then the merge.** Units: B2, P2. Tail: M2. B2 holds `numeric-derivation.md` (lines 341–713, including `## See also`) and the row file. P2 holds `more-numeric-prefixes.md` (lines 197–254) and hands its changed quotes to the conductor. After the merge and the quotes, the conductor runs the move as a fenced commit (see [After the merge](#after-the-merge)). The tail M2 then does the merge's hand work on the merged tree. The cut after this phase: the page is gone and the tree is green, and phase 3 needs only the merged page.
- **Phase 3, the checkpoint and the named gaps.** Units: K3, U3. Tail: Y9. K3 holds the merged page's `### Practice` and the allowlist row in `drill-generation.md`. U3 holds the row file, `unassigned-reserved.md` and `design-decisions.md`. They share no file. Y9 reviews every grammar section the story changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused anyway). No unit edits `src/parse/`, `src/interpret/` or `src/realize/`, so no `engine-diff` runs. The accept / reject proof is the `rejection-of` baseline in [checks](#checks).

### Units

Every brief's **Reserved** list holds the files on the other units' **May edit** lines, plus the conductor's: `AGENTS.md`, `docs/grammar/.vitepress/lib/hash-redirect.ts` (until M2), `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, and every generated block.

**B2 Wipes, ranks, labels and hyperbole on numeric-derivation** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*agent summaries*, *marking Ageben*, *read-by blocks*), `docs/meta/grammar-tables.md` (*cites and verdicts*) and `docs/meta/doc-style.md`.
(1) On [numeric-derivation](../../grammar/advanced/numeric-derivation.md), per `simplify-numbers.md#prefix-rule`, from line 341 (read the page's outline first): in the wiped / residue section (its `<a id="zero-exponent-derivation">`), turn the tables of zero × exponent bodies, the emptiness chain and the by-role `+0e` cells into example blocks, keeping every reading as it is (the next story rereads `±0eK`). Keep the `#0e` table (`#rank-annihilated-morph-0e`) and the anchors `#zero-exp-prefix-by-pos`, `engineering-null-morph`, `total-null`.
  - In `#ordinal-digit-morphs-n` and `#ordinal-morph-by-pos`, `#label-code-sense` and `#hyperbole-sense`, turn the rank, by-role rank, label and hyperbole tables into example blocks. Each opens with a sentence that says the body reads as on a free number, with a back link to its free lesson. Keep what the prefix adds (the Nth-order sense of a longer rank; a label names a code kind; hyperbole as a limit body with the mantissa added). Where a line restates the mantissa class or the `wa` / `wu` cue, cut it to what the section adds and link back (fixed points). Update the agent summaries (each section's `<!-- Agent summary` line).
  - In `## See also`, add the free-number pages more-numeric-prefixes lists that numeric-derivation lacks (`/digitless-exponents`, `/measures-and-percent#percent-and-percentage-points`, `/stacked-markers`). Leave `### Practice` as it is.
(2) In [numeric-prefixes.ts](../../../src/grammar/numeric-prefixes.ts), update each cite or noise quote on numeric-derivation from line 341 onwards that no longer matches, keeping anchor, row id and cite order. Leave every cite on more-numeric-prefixes and every reservation `note` as it is. Run `npm run -s grammar-rows -- --check src/grammar/numeric-prefixes.ts` and `npm run -s grammar-rows -- --prose numeric-derivation.md`, both clean. Then run `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `src/grammar/numeric-prefixes.ts`.

**P2 Rank from the end and the label below zero as examples of the rule** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*agent summaries*, *marking Ageben*), `docs/meta/grammar-tables.md` (*cites and verdicts*) and `docs/meta/doc-style.md`.
(1) On `docs/grammar/advanced/more-numeric-prefixes.md`, recast `#rank-from-the-end` and `#label-below-zero` (outline first; about lines 197–254) as examples of the rule, as P1 did for the counts (`simplify-numbers.md#prefix-rule`). Each opens by naming its free body (`#-N` at `/stacked-markers#from-the-end-end-relative-ordinal-marker-uo`, the negative label on its free page) and links back to `/numeric-derivation#numeric-derivation`. Cut what re-teaches the free body, and keep the examples. Keep the `#_` spelling (the next story respells it), each heading and `{#id}`, and update both agent summaries.
(2) Read the page lead (17–24) and `## See also`. Under **lead for M2**, report any sentence the merged page still needs (most of the lead names the sections, which the rule section already does), quoted exactly. Edit neither.
(3) Keep word for word every sentence `numeric-prefixes.ts` quotes from these two sections (cites at lines 508 and 518, noise at 929), or list each change under **quotes for the conductor**: one bullet each, the row id or noise line, the exact old quote and the exact new quote. Edit no row file. Then run `npm run -s grammar-rows -- --prose more-numeric-prefixes.md`, `npm run -s round-trip -- --check` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/more-numeric-prefixes.md`.

**M2 The merge's hand work** (phase 2, tail; runs after the conductor's fenced `move-heading` commit).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/restructure-sittings.md` (*Move an H3 between sittings*, *After any of these*); `docs/meta/site-redirects.md` (*Add a remap (page rename)*); `docs/meta/grammar-docs.md` (*what one sitting holds*, *read-by blocks*).
(1) The six folded sections now sit on numeric-derivation as H3s: the four counts after the `#scalar-digit-morphs-n-n` cluster, `#rank-from-the-end` after `#ordinal-digit-morphs-n`, `#label-below-zero` after `#label-code-sense`. Demote each to H4 (`####`, keeping its `{#id}`), so the page keeps its eight taught H3s, under the cap of ten. Fold each H4's agent summary into its parent H3's summary if `npm run lint:agent-summaries` asks for it. Rewrite any link on the page to itself (`/numeric-derivation#x`, or `numeric-derivation.md#x`) as `#x`. Add the sentences P2 reported under **lead for M2** where they fit.
  - Remove the old page with `git rm docs/grammar/advanced/more-numeric-prefixes.md`. Then:
    - Delete its sidebar line (line 290 of `reading-order.ts`).
    - In the allowlist in `docs/meta/procedures/drill-generation.md`, delete its row (line 365) and widen numeric-derivation's *Introduces* cell (line 364) with the bodies the deleted row names (several digits, decimal, `the` groups, an exponent, bare `+eN`, percent `yo`, `ruo`, `rue`), keeping *No `+e0`*.
    - In `docs/meta/grammar-tables.md` line 125, list only `numeric-derivation`.
    - Append to `scripts/site-redirects.json` the `pageMoves` row `{"from":"/grammar/more-numeric-prefixes.html","to":"/grammar/numeric-derivation.html","note":"…"}`, a note in the style of the others, no fragment.
    - In `src/grammar/numeric-prefixes.ts`, fix the header comment (line 1), the section comment (about line 450) and the `prose.judged` comment (about 910). Drop the noise verdict on `#more-numeric-prefixes-page` (about 925) when its sentence is gone, or move it to `#numeric-derivation-page` with the sentence.
    - Confirm that `grep -rn "more-numeric-prefixes" src scripts docs/grammar docs/meta` lists only the new `pageMoves` row, the `hash-redirect.ts` rows `move-heading` wrote, and `AGENTS.md` (the conductor's).
(2) Regenerate, each alone, so the conductor can fence it:
  - `npm run test-doc-reads -- --write scripts/grammar-rows.test.ts scripts/lib/llms-txt.test.ts scripts/lint-forward-links.test.ts src/flashcards.test.ts src/game/compose.test.ts src/game/engine.test.ts`
  - `npm run round-trip -- --check`, then `npm run round-trip -- --lower` when it reports only the 13 retired `more-numeric-prefixes.md` keys and moved ones (anything else: stop and report)
  - `npm run page-readers -- --write`
  - `npm run grammar-rows -- --render --write`
  - `npm run cheat-sheet-blocks -- --write`
  - Then report `AGENTS.md` line 52 as exact old and new text for the conductor: the `numeric-derivation.md` row no longer names `more-numeric-prefixes.md` and says *one rule, any free number body before `x`; tables for the limit bodies, quasi, the privative and `#0e`*. Run `npm run -s grammar-rows -- --check`, `npm run -s lint:forward-links` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/more-numeric-prefixes.md`, `docs/grammar/.vitepress/lib/reading-order.ts`, `docs/grammar/.vitepress/lib/hash-redirect.ts`, `docs/grammar/advanced/review-advanced.md`, `docs/meta/procedures/drill-generation.md`, `docs/meta/grammar-tables.md`, `scripts/site-redirects.json`, `src/grammar/numeric-prefixes.ts`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`.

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

**Phase 2.** In order:
1. P2's quotes, applied to `src/grammar/numeric-prefixes.ts` in one commit, with `npm run -s grammar-rows -- --check` clean after; then each regeneration the verify asks for, each a fenced commit of its own (`unit-worktree merge --generate` runs `grammar-rows --render --write` and `page-readers --write`).
2. The move. Dry-run each of the three commands below without `--write` and check where each lands. Then commit the tree, run the three commands with `--write`, and commit them alone as *simplify-numbers-prefix-rule: move-heading (fenced)*. The tree is not green between this commit and M2.
   - `npm run move-heading -- --from advanced/more-numeric-prefixes.md --ids longer-part-count,part-count-with-exponent,thousands-of-a-kind,portion-of-a-kind --into advanced/numeric-derivation.md --after scalar-digit-morphs-n-n`
   - `npm run move-heading -- --from advanced/more-numeric-prefixes.md --ids rank-from-the-end --into advanced/numeric-derivation.md --after ordinal-digit-morphs-n`
   - `npm run move-heading -- --from advanced/more-numeric-prefixes.md --ids label-below-zero --into advanced/numeric-derivation.md --after label-code-sense`

   If `--after` does not take a whole H3 cluster with its H4s, use `--before` the next H3's id. The tool rewrites `more-numeric-prefixes.md#id` references across the repo (including the row file's cites and `review-advanced.md` line 165) and writes the `hash-redirect.ts` rows.
3. The tail M2, in its own worktree off that commit. Commit its regenerations one per commit, as M2 lists them.
4. Apply M2's `AGENTS.md` line.
5. The full verify. Check that `dist/grammar/more-numeric-prefixes.html` exists (the redirect stub, `docs/meta/site-redirects.md` step 3).

**Phase 3.** Run `npm run unassigned-rows -- --write` if the verify flags the block stale, then Y9, then the accept / reject check ([checks](#checks)), then the full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: `simplify-numbers.md#prefix-rule`, decisions 2 and 3 in `simplify-numbers.md#open-decisions`. One rule on numeric-derivation: any free number body may precede `x`; the word is the kind the root names at that value; `-` is privative. Tables stay only for the limit bodies, quasi, the privative `-N` and `#0e`. **No reading changes**, except that `+N` reads *N parts*. No form is newly accepted or rejected, and no row id or status changes.
> - Fixed points: the rule's home, the back-link anchors, and what stays a table, as the plan's *Implementation plan* states. Every link you add points at an anchor that exists now. Keep every heading `{#id}` and `<a id>`, and add none. The `#_` spelling and the `±0eK` readings stay (a later story changes them).
> - Show only the current language. Stage pages never link to a cheat sheet, the recipe track or terminology, and never link forward, not even to a later section of the same page. numeric-derivation never links to more-numeric-prefixes. Check each new link with `npm run -s lint:forward-links -- --from PAGE#ID --to PAGE#ID`.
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
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **tables kept / turned to examples** (counts), **quotes changed** (count), **quotes for the conductor** (P1, P2 only: row id or line, exact old, exact new), **lead for M2** (P2 only), **AGENTS.md** (M2 only: exact old and new), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `docs/grammar/.vitepress/lib/hash-redirect.ts`, `scripts/site-redirects.json`, `docs/grammar/.vitepress/lib/reading-order.ts`, and every generated block (except for M2, whose **May edit** line names its own).

### Checks

- **Accept / reject check (end of phase 3, after Y9).** Phase 1 recorded the list (`docs/plans/run-state/simplify-numbers-prefix-rule/prefix-forms.txt`, 505 backticked spans and `reject` spellings) and `prefix-forms-before.txt` beside it. Run `node docs/plans/run-state/simplify-numbers-prefix-rule/prefix-forms.mjs prefix-forms-after.txt`, which reruns `rejection-of` on the same list. `diff` of the two files must be empty: the parser accepts and rejects the same prefix words as before (the story's Definition of Done). A difference is a bug to fix in this phase.
- At the start of each phase, run `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- Each unit runs its `grammar-rows --check` / `--prose`, `round-trip -- --check` where named, and `npm run verify -- --changed` before its commit.
- After each phase's merge and its *after the merge* steps, run one full `npm run verify -- --allow-generate` against the phase's baseline, with no separate `npm test` before it. Phase 3's full verify runs the build and the tests, so it is the final check. With the scoped checks, the empty `rejection-of` diff, `npm run -s lint:forward-links` and the stub check in phase 2, it is the story's Definition of Done: `verify -- --changed` passes, `npm run build` is clean and writes the redirect stub, and the parser accepts and rejects the same prefix words. `npm run build` does not run again after it.

### Commits

Each worker unit is committed by the conductor in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit that changes nothing makes no commit. The conductor also commits:

- phase 2's quotes from P2
- each regeneration, alone
- the fenced move
- M2, with its regenerations one per commit
- the `AGENTS.md` line
- the consolidation at each phase's end
- in phase 3, the epic's Status line: *plan `simplify-numbers-prefix-rule.md` landed <date>*, with any *Decided by agent* entries

That is about eight commits a phase. Messages start `simplify-numbers-prefix-rule B2:` and so on (`simplify-numbers-prefix-rule phase N:` for a consolidation), then the co-author line.

## Open decisions

1. **The folded sections become H4s.** Merging six H3s into numeric-derivation would give it 14 taught H3s, past the cap of ten per sitting ([what one sitting holds](../../meta/grammar-docs.md#one-sitting)). **Recommendation:** each folded section becomes an H4 under the H3 whose body it uses (the counts under `#scalar-digit-morphs-n-n`, rank from the end under `#ordinal-digit-morphs-n`, the label below zero under `#label-code-sense`), keeping its id, which suits *folds in as examples of the rule*. Class: autonomous (pages and tools in line).
