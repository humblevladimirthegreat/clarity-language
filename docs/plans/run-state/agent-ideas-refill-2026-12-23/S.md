# agent-ideas-refill-2026-12-23 S: the stories

21 idea files read at `f2ff786b1` (2026-12-22): 3 in `docs/backlog/ideas/agent-created/` and 18 in `docs/backlog/ideas/root-cause/`. The stale check is beside this file: `R1.md` the solver, `R2.md` the realizer and the reader, `R3.md` the drill, the stance words, the reserved page and the permission check, `R4.md` the scripts and the runner. Every story takes one idea, is the kind `root-cause` and has `audit: review`. Ranked best first.

Four links between stories were a choice:

- `drill-compare-passes-corpus-growth` has no `after`, though `forms-composed-members` and `forms-drill-moves-by-parts` edit the same files: it helps only if it lands before them, and ranks first for that reason.
- `scoped-lints-from-build-jobs` has `effect-foundation` in `related`, not `after`: that epic has no priority, so an `after` would hold the story with no end in sight.
- `stance-word-b-jobs` has the two `simplify-joins-*` stories in `related` for the same reason. They share only `docs/meta/design-decisions.md`, where each adds an entry.
- `permission-tool-word-roots` waits on `wizard-place-query`, the last of three `wizard-*` stories in a chain that edit its files.

## Written

### drill-compare-passes-corpus-growth

- `root-cause/drill-baseline-counts-corpus.md`

### reserved-placement-by-page

- `root-cause/reserved-placement-by-page.md`

### scoped-lints-from-build-jobs

- `root-cause/scoped-jobs-from-build-jobs.md`

### solver-question-goals-by-parts

- `root-cause/question-goals-matched-by-text.md`

### realizer-new-member-walk

- `root-cause/realizer-new-member-landmark-lookup.md`

### realizer-short-reply-said-parts

- `root-cause/short-reply-said-part-from-the-rebuild.md`

### stance-word-b-jobs

- `root-cause/stance-word-b-jobs-by-kind.md`

### solver-universal-set-step

- `root-cause/universal-premise-by-step.md`

### backlog-store-field-raises

- `root-cause/optional-record-field-version-raise.md`

### runner-ui-refuses-sessions

- `root-cause/runner-guard-by-command-text.md`

### phase-report-field-reader

- `root-cause/report-field-reader.md`

### permission-tool-word-roots

- `root-cause/permission-sense-roots.md` (Ageben has a word for *read*, the dictionary compound `analayebe`; the idea and `R3.md` looked only at the roots). Its quoted Problem has one citation of a closed epic put in words, in brackets, since the backlog test refuses a citation of a file that is gone.

## Stale

- `root-cause/realizer-allowlist-job-lookups.md`: fixed by `e874faa48` (`forms-opaque-codes` C10), which put every set's job lookup in `src/forms/set-jobs.ts`. `REALIZE_IMPORTS` (`src/realize/meaning.test.ts:147-191`) has one entry for all sets, so a new set adds none.

## Left

- `agent-created/helper-summaries-effect.md`: outside the refill, since the open story `recall-baseline` names it.
- `root-cause/drill-trade-moves-one-word.md`: outside the refill, since the open story `forms-drill-moves-by-parts` names it and deletes it.
- `root-cause/drill-held-back-by-kind.md`: holds in the code, but `forms-composed-members` and `forms-drill-moves-by-parts` carry nearly all of it out, and its own sketch would change trades (`R3.md`). Stale once both land.
- `root-cause/although-beside-frames-by-pair.md`: holds; below the cap of 12, with no case since it was written. As worded, its sketch changes readings (`R1.md`). `647457773` and `913fe9125` changed MAY and a holder beside *although* after this check, so read it again before writing a story from it.
- `root-cause/equal-form-values.md`: holds; below the cap, with no case since and none open. Only a list of values for each key fits, since the realizer reads the three values it would drop (`R2.md`).
- `root-cause/resume-carries-antecedent-label.md`: holds, and more widely than written: 10 of 20 probed resumes get a wrong label, and round trip passes them all. It edits `src/realize/frames-stance.ts`, which `realizer-new-member-walk`, ranked above it, takes. First in line for the next refill.
- `agent-created/solver-readings-to-rule.md` and `agent-created/unsaid-part-terms.md`: hold in part (`470dee86a` fixed case 3 of the first, and pages state its cases 2 and 4). They need `src/interpret/translate.ts`, which `solver-universal-set-step`, ranked above them, takes. The done story `rulings-solver-terms` names both only to say that it left them, and the charter leaves out any idea a story names, so read by its letter no refill would take them.
