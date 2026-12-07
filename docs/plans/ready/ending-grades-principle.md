# Ending grades: the four traits, the exception list, DECISION `-m`

**Status:** READY, 2026-12-07, planned by the run queue. Phase 1 done 2026-12-07 (E1, W1, S1, C1, T1): `thogem` is graded `-m` (`UNGRADED_STANCE_FORMS` removed, open decision 3) and glossed `DECISION` everywhere, with *have decided to …* as its English and *can still change* taught as the implicature on want-and-decide; knowing has `### Ending traits {#ending-traits}` (seam copying in one sentence with no form, open decision 2); word-endings names the **content scale**. Open decision 4 needed nothing: `wohevem thogem` was already accepted before the phase, and engine-diff showed only `thogem` gloss changes and T1's new example. Next: phase 2.

**Epic:** `ending-grades.md` (all of it: the four traits, the content scale, the exception list, DECISION `-m`, the consonants cheat sheet).

**Related:** [knowing](../../grammar/beginner/knowing.md), [word-endings](../../grammar/beginner/word-endings.md), [want-and-decide](../../grammar/intermediate/want-and-decide.md#decision-revisability), [consonants cheat sheet](../../grammar/cheat-sheets/consonants.md), [terminology](../../grammar/terminology.md), [design-decisions](../../meta/design-decisions.md), `src/parse/overlay-grade.ts`, `data/lexicon-overlays.csv`.

**Depends on:** nothing unlanded.

## Implementation plan

One phase left, a wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 2 collapses the consonants cheat sheet onto the knowing section and brings terminology in step, since a cheat sheet restates only what its owning page already teaches ([cheat sheets](../../meta/grammar-docs.md#cheat-sheets)). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit: the new knowing section is `### Ending traits {#ending-traits}`, placed right after `### When you're not sure {#when-unsure}` (knowing.md lines 144–202) and before `### Live vs memory`. The trait names are **pinned**, **open**, **displaced** and **designated**; the content rule on word-endings is the **content scale**. The morph gloss of `thogem` becomes `DECISION` (as `thomam` is `MAY`), and its free English is plain *have decided to …*, with *and can still change that* taught once, as the implicature, in the want-and-decide prose.

### Phases

- **Phase 2, cheat sheet and terminology.** Units: T2, T3. Tail: S9. Ownership: T2 holds `consonants.md`; T3 holds `terminology.md` and `docs/meta/grammar-docs.md`. They share no file, and both read the merged knowing section, not each other. S9 is the style tail over every grammar section the plan changed.

No unit edits `say-*.md` for an English-helper job, and no recall check runs (paused). No unit edits `src/realize/`, `src/interpret/read*.ts` or `translate*.ts`, so no round-trip check is named, and no unit runs `engine-diff`.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, plus the conductor's: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, and every `*.generated.ts`.

What phase 1 left for these units: [knowing § ending traits](../../grammar/beginner/knowing.md#ending-traits) (knowing.md lines 202–230) has a trait table of five rows (pinned `-l`, open `-m`, displaced `-r` on a stance or act word, displaced `-r` on a word that refers, designated `-n`), its examples `thomal` / `thomam` / `thomar`, `dwudel`, `zodozer`, `zwuzer`, `zazozon`, `zuwen`, and `zahelan dodozel vayebel. zodozer thomar vowurol.`; the content scale is the paragraph at [word-endings](../../grammar/beginner/word-endings.md#named-n-beginner) (line 102), anchor `#named-n-beginner`.

**T2 The consonants cheat sheet** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `cheat-sheets.md` (*Changing a sheet*, *Print breaks*).
(1) In [the consonants cheat sheet](../../grammar/cheat-sheets/consonants.md), per `ending-grades.md#where`: replace the five-scales lead (lines 40–44), `### Scales and series {#scales}` (lines 56–69) and `### How the series hang {#ending-tree}` (lines 70–140: the two text trees and the Relation table) with the trait table (the five rows of knowing's, `-r` in two), each row linking to `/knowing#ending-traits` and to the section that holds its example form, plus one content-scale row linking to `/word-endings`; then an exception list, one row per item of `ending-grades.md#exceptions` with its one-line reason, each linking to the section that teaches it: `/pronouns#share` (`zwuzem`), `/resume-sense#resume-sense`, `/clause-sequence#clause-sequence` (`xan`), `/joins#choice-e` and `/rank-joins#invert-u-stacks` (`zem`), `/set-joins#set-joins-with-one-item-or-none` (`zuem`), `/ranges#ranges` (`aor`), `/exactly-like#exactly-like` and `/same-role-words#same-role-like` (`hewel` / `ewel`), `/extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m` (`om`), `/special-values#special-number-as-verb-and-adverb` (`hrawum` / `hruwum`), `/speech-moves#interjections-reactions` and `/speech-moves#vocative` (`/y/` words). Fold `## \`-n\` that is not a name {#n-not-a-name}` (lines 179–196) into the designated row and the exception list. Keep the ids `scales`, `ending-tree` and `n-not-a-name` as `<a id>` aliases on the new headings. Every row keeps the paradigm shape `src/english-helper/load.ts` reads (code-span forms, italic English, section links) and passes `scripts/lint-cheat-sheets.ts` (every form in a row appears in a section it links). Run `npm run lint:cheat-sheet-print -- --only consonants` and move `<PageBreak />` markers until it passes.
**May edit:** `docs/grammar/cheat-sheets/consonants.md`.

**T3 Terminology and the cheat-sheet note** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*cheat sheets*) and `docs/meta/doc-style.md`.
(1) On [terminology](../../grammar/terminology.md): rewrite `### Scale` (line 935), which names five ending scales, for the four traits and the content scale; check `### Cell logic` (247), `### Ending / word ending` (413), `### Fit cue` (479), `### Hangs on` (517) and `### Settled-to-passing scale` (959) against them; add an entry for the ending traits (and one per trait only if the page's other entries are that fine-grained) and one for the content scale, linking `/knowing#ending-traits` and `/word-endings`, in the page's alphabetical order. Wording per `ending-grades.md#the-four-traits` and `ending-grades.md#content-scale`.
(2) `docs/meta/grammar-docs.md` line 575 says ending exceptions (`-n` that is not a name) live on Consonants: say the ending exception list lives there, linking the new heading's id.
**May edit:** `docs/grammar/terminology.md`, `docs/meta/grammar-docs.md`.

**S9 Style tail** (phase 2, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: no procedure; `docs/meta/doc-style.md`.
(1) Review the sections `npm run changed-sections -- <rev>` lists, where `<rev>` is this plan's commit on the branch (`git log --format=%h -1 --grep='^ending-grades-principle.md: planned'`): wording only, no form, reading, id or table shape changes. Run `npm run verify -- --changed` before reporting.
**May edit:** `docs/grammar/beginner/knowing.md`, `docs/grammar/beginner/word-endings.md`, `docs/grammar/intermediate/want-and-decide.md`, `docs/grammar/say-reasons.md`, `docs/grammar/say-tense.md`, `docs/grammar/advanced/as-of.md`, `docs/grammar/claritish/decisions-and-tries.md`, `docs/grammar/claritish/cheat-sheet.md`, `docs/grammar/cheat-sheets/consonants.md`, `docs/grammar/cheat-sheets/knowing-intending.md`, `docs/grammar/terminology.md`.

### After each merge

Phase 2: `npm run cheat-sheet-blocks -- --write` (the story's Definition of Done; expected to change nothing, since `consonants.md` has no generated block), the tail S9, then the full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: the four traits, the content scale and the exception list (`ending-grades.md#the-four-traits`, `#content-scale`, `#exceptions`), and the four settled decisions (`ending-grades.md#settled`). Every current reading is kept; `thogem` reads *unstated*, with *can still change* as its implicature (landed in phase 1). Never regularize an exception, never respell, never edit a family page's own ending table.
> - Fixed names: the knowing section is `### Ending traits {#ending-traits}`, after `#when-unsure`; the traits are **pinned**, **open**, **displaced**, **designated**; the word-endings rule is the **content scale**; `thogem`'s morph gloss is `DECISION` and its free English plain *have decided to …*.
> - Show only the current language: no former readings, no *used to mean*. Stage pages never link to a cheat sheet, the recipe track or terminology, and never link forward (`npm run -s lint:forward-links`, `--from` / `--to` for one link).
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`); the conductor regenerates them after the merge.
> - Check every Ageben form you add or cite in one batch: `node scripts/parse.mjs --llm-prompt` on a file of them, once.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Find links into an id with `npm run page-refs -- PAGE --id ID`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` (and `npm test -- FILE` for a test you changed); never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. An error your item names as expected until another unit merges is reported, not worked around.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **expected errors** (each with the unit that clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, and every generated view.

### Checks

- At the start of each phase, `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- Each unit: its scoped check, `npm run verify -- --changed`, before its commit.
- After the merge and [after each merge](#after-each-merge) steps: one full `npm run verify -- --allow-generate` against the phase's baseline. Its full verify, passing against an empty baseline once nothing is left on a **generate** row, is the final check and the story's Definition of Done (with `cheat-sheet-blocks -- --write` above); `npm run build` does not run again after it.

### Commits

Each unit is committed by the conductor in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit or tail that changes nothing makes no commit. Phase 2: T2, T3, S9, the consolidation and the epic's Status line (*plan `ending-grades-principle.md` landed <date>*): about five commits. Messages start `ending-grades-principle T2:` and so on (`ending-grades-principle phase 2:` for a consolidation), then the co-author line.

## Open decisions

1. **Where the exception list is stated.** The epic places it on the consonants cheat sheet (`ending-grades.md#where`), but a cheat sheet restates no rule its owning page lacks, and the exceptions are taught on pages from Beginner to Advanced, so no one stage page can hold them before the learner meets them. **Recommendation:** (autonomous) the list lives on the cheat sheet, each row linking to the section that teaches its form and reading, with the epic's one-line reason; knowing's traits section says only that a few later words read an ending against their trait. Class: autonomous.
