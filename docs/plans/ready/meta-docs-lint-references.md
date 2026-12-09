# The reference lint for meta docs, `npm run lint:meta-docs`

**Status:** IN PROGRESS, planned by the run queue 2026-12-09. Phase 1 (the rules: A1 to A7 and the tail A8) done 2026-12-09: `npm run -s lint:meta-docs` runs the five reference rules and exits 1 on 21 findings, the worklist of phase 2; it is in no build job yet. The full verify passed with the build stopped at the missing `vue-tsc`, and a full `npm test` passed. The four `findings-*.md` files of the run state were never written: the Write tool refuses a subagent's file of that name (*Subagents should return findings as text, not write report files*), so each unit's triage went through its report into A8's brief, and `worklist.md` holds the result. Kept as the plan recommended (autonomous, 2026-12-09): one anchor with rule names in a table; in a test file only comments and titles are checked; `paths` checks a resolved page's `#id` and `code-cites` the `§ Heading` form; a `#D-<n>` cite resolves against the rows of `design-decisions.md`; identifiers are matched against declarations, with no shape on the word-match fallback. Settled autonomous, 2026-12-09: a link's existence is checked by its plain path from the page, not through `linkTargetFile` (A2); site-path links (`](/page#id)`, 282 on the scanned pages, all live) are not candidates of `paths`, since the epic's rule names repo paths (A2 recommended adding them, medium); `docs/grammar/.vitepress/` stays out of the identifier scan at a cost of 3 entries (A4 recommended adding it, medium). *Decided by agent:* 2026-12-09, the 16 allowlist entries of phase 1, each a false positive with its `why` (high, not flagged; they landed with their units, not in commits of their own): `PATHS_ALLOW` 1 (*.claude/worktrees*, made at run time; `68a5f7327`); `CODE_CITES_ALLOW` 1 (*docs/meta/grammar-map.md*, the file `grammar-map -- --write` makes and nobody commits; `595873f91`); `IDENTIFIER_ALLOW` 14 (`240ab2fbe`): `performSelfAnalysis(`, `getSerializedGastProductions(`, `peggy.generate` and `json.dumps` (a library's); `AGEBEN_CSS` (declared in `scripts/flashcards-package.py`, which the rule does not read); `xOf(`, `xRow(`, `Class.member` and `Class.name` (placeholders, each for one page); `lessonPages(`, `layoutMap(` and `AGEBEN_APKG_PATHS` (declared under `docs/grammar/.vitepress/lib`); `CITE.about` (a gloss); `tell.call` (an action label of a fixture). Next: phase 2.

**Epic:** `meta-docs-trim.md`, part 1, the reference lint (story `meta-docs-lint-references.md`, all of it)

**Related:** [meta-docs.md](../../meta/meta-docs.md), [code-layout.md](../../meta/code-layout.md), `scripts/lint-anchors.ts`, `scripts/build.mjs`, `scripts/lib/changed-scope.ts`, `src/lint/sections.ts`, `src/tmp-paths.ts`.

## Implementation plan

The design is `meta-docs-trim.md#part-1-the-reference-lint`, with the report-mode groups of `meta-docs-trim.md#part-5-the-shape-and-content-lint`. Line numbers were checked against the tree on 2026-12-09. A dead reference this plan quotes is written in italics, not backticks, so that the plan check does not read it as a path.

What the survey found:

- **The pages.** 50 pages are scanned: 24 flat pages under `docs/meta/`, the 15 procedures, `AGENTS.md` and the 10 agent definitions. The eight record files (`docs/meta/meta-docs.md` line 72) are left out. `scripts/lint-anchors.ts` reads `docs/` and the root files, never `.claude/agents/`, and never looks inside a code span.
- **The build.** `scripts/build.mjs` runs its lints at once from the `jobs` array (lines 124-158; `lint anchors` is line 134). The scoped verify runs every entry of `LINT_JOBS` (`scripts/lib/changed-scope.ts` lines 45-69, `lint anchors` at line 53) on every run, with no path condition, and the labels of the two lists must match. A lint's issue is keyed, in the footer and in the verify baseline, by a line that starts `file:line` (`PATH_LINE`, `scripts/lib/verify.ts` line 25). `npm test` takes `scripts/*.test.ts` and `scripts/lib/*.test.ts` and no subfolder of `scripts/lib/` (`scripts/lib/test-files.ts` lines 5-12).
- `vue-tsc` is not installed in the shared `node_modules`, which has stopped `npm run build` at its `tsc vitepress` job in the stories before this one.

What phase 1 built, for phase 2:

- **The command.** `npm run -s lint:meta-docs` prints one line per finding to stderr as `file:line: rule: span`, plus ` (note)`, then the `Fix:` line, and exits 1; with none it prints `OK: N pages, N rules`. `FILE…` keeps the findings in those files and `--rule NAME` one rule (a name in neither list exits 2). `-- --report` runs the shape and content rules too, prints a line per page, writes `tmp/logs/meta-docs-report.txt` and exits 0.
- **The modules.** `scripts/lib/meta-docs-paths.ts` (`PATHS_ALLOW`), `meta-docs-commands.ts` (`COMMANDS_ALLOW`, for `commands` and `flags`, empty), `meta-docs-identifiers.ts` (`IDENTIFIER_ALLOW`), `meta-docs-code-cites.ts` (`CODE_CITES_ALLOW`), `meta-docs-shape.ts`, `meta-docs-content.ts`, `meta-docs-pages.ts` and `meta-docs-types.ts`. The page set and the code sources are listed with `git ls-files`, so an untracked file is not scanned.
- **The worklist.** `docs/plans/run-state/meta-docs-lint-references/worklist.md` holds the 21 findings, one section per unit: B1 5, B2 3, B3 6 (4 in procedures, 2 for the conductor), B4 5, B5 2. No section is empty and none is over 15, so every unit launches and none is split. By rule: `paths` 13, `identifiers` 1, `code-cites` 7, `commands` 0, `flags` 0.
- **The report**, on the tree at the end of phase 1, 593 findings: `anchor-on-heading` 37, `section-size` 43, `file-size` 50 (one per page, 359,036 tokens in all), `history` 137, `tool-output` 42, `restated` 263.
- **`AGEBEN_CSS` is not dead** (`flashcards.md` line 71): `scripts/flashcards-package.py` declares it, so it has an entry and B1 has nothing to fix there.
- **The seven lint tests** have their records in `scripts/lib/test-doc-reads.json`.

Phase 2 fixes what the references group finds, and its tail puts the lint into the build and the scoped verify, where it starts green.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Contract

Every module of the lint keeps to this:

- **Files.** The command is `scripts/lint-meta-docs.ts`. Its modules sit flat in `scripts/lib/` as `meta-docs-<name>.ts`, each with its test beside it. Each file opens with a one-sentence header comment.
- **Rule functions are pure.** One takes the pages (or the code sources) and what it resolves against as plain values or callbacks (`exists(path)`, `read(path)`, the `scripts` object of `package.json`, a `Set` of declared names) and returns `MetaFinding[]`. Its test feeds it strings, as `scripts/lint-anchors.test.ts` does, and holds at least one failing fixture per rule and one passing fixture per skip. A `load…(root)` function beside the rule builds the real inputs from the file system.
- **Rule names.** References: `paths`, `commands`, `flags`, `identifiers`, `code-cites`. Shape: `anchor-on-heading`, `section-size`, `file-size`. Content: `history`, `tool-output`, `restated`.
- **Scanned pages.** The tracked `docs/meta/*.md` and `docs/meta/procedures/*.md` but the eight record files, `AGENTS.md`, and `.claude/agents/*.md`.
- **Exceptions.** A false positive is removed by a skip rule (a pattern) where one fits, else by an entry `{ span, why }` (with `file` when the span is fine elsewhere) in the module's one exported `…_ALLOW` array. A real dead reference never gets an entry: it is fixed, or reported.

### Phases

- **Phase 2, the fixes and the build.** Units: B1, B2, B3, B4, B5. Tail: B6. Then the steps in [after phase 2](#after-phase-2).
  - Ownership: B1 and B2 hold the flat pages, split by name; B3 the procedures; B4 comments under `src/`; B5 comments under `scripts/`. No file sits on two lists, and each unit reads only its own section of the worklist. A unit whose section is empty is not launched. B6 runs after the merge and the conductor's edits, when the command prints no finding.

### Units

**B1 Fix the flat pages, *ageben-spec* to *grammar-tables*** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*Cut or move*, *What the build checks*).
(1) Fix every finding in the B1 section of `docs/plans/run-state/meta-docs-lint-references/worklist.md`, by [the fix rule](#the-fix-rule). `npm run -s lint:meta-docs --` with your files prints them now and must print none when you are done, apart from the false positives you report. Expected from the survey: the link *../grammar/word-endings.md* (`doc-style.md` line 306, the page is under `docs/grammar/beginner/`), the *../examples/* links (`grammar-docs.md` 467 and 621) and the sentence about two deleted files (`grammar-tables.md` 3).
**May edit:** `docs/meta/ageben-spec.md`, `docs/meta/agents-md.md`, `docs/meta/claritish-editor-data.md`, `docs/meta/claritish-style.md`, `docs/meta/code-layout.md`, `docs/meta/doc-style.md`, `docs/meta/feature-criteria.md`, `docs/meta/flashcards.md`, `docs/meta/glosses.md`, `docs/meta/grammar-docs.md`, `docs/meta/grammar-tables.md`.

**B2 Fix the flat pages, *interpreter* to *wizard-game*** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*Cut or move*, *What the build checks*).
(1) Fix every finding in the B2 section of `docs/plans/run-state/meta-docs-lint-references/worklist.md`, by [the fix rule](#the-fix-rule). `npm run -s lint:meta-docs --` with your files prints them now and must print none when you are done, apart from the false positives you report. Expected from the survey: the *docs/examples* links (`translation-exercises.md` lines 37 and 51) and *values.unfilled* (`realizer.md` 303, a key no code and no commit holds).
**May edit:** `docs/meta/interpreter.md`, `docs/meta/language-name.md`, `docs/meta/learning-levels.md`, `docs/meta/meta-docs.md`, `docs/meta/mind-map.md`, `docs/meta/orientation-style.md`, `docs/meta/parser-pipeline.md`, `docs/meta/realizer.md`, `docs/meta/releases.md`, `docs/meta/site-redirects.md`, `docs/meta/solver.md`, `docs/meta/translation-exercises.md`, `docs/meta/wizard-game.md`.

**B3 Fix the procedures, and report the edits for `AGENTS.md` and the agent definitions** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*Cut or move*, *What the build checks*).
(1) Fix every finding of the B3 section of `docs/plans/run-state/meta-docs-lint-references/worklist.md` that sits in a procedure, by [the fix rule](#the-fix-rule). `npm run -s lint:meta-docs -- docs/meta/procedures/*.md` prints them now and must print none when you are done, apart from the false positives you report. Expected from the survey: *docs/grammar/questions.md* and *docs/grammar/joins.md* (`drill-generation.md` lines 8 and 20, both pages are under `docs/grammar/beginner/`) and *docs/examples* (`drill-generation.md` 57, `read-ageben.md` 47).
(2) For each finding of the section in `AGENTS.md` or under `.claude/agents/`, edit nothing: report the exact old and new text, by the same rule, for the conductor to apply. Expected: *docs/proposals/* in the *After editing Markdown* note (`AGENTS.md` line 148) and *docs/examples* (`.claude/agents/checkpoint-writer.md` line 21).
**May edit:** `docs/meta/procedures/`.

**B4 Fix the cites in `src/`** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*What the build checks*).
(1) Fix every finding in the B4 section of `docs/plans/run-state/meta-docs-lint-references/worklist.md`, by [the fix rule](#the-fix-rule): point each cite at the page and id that hold the content now (`grep -n '^#\|<a id' PAGE` lists a page's headings and ids). Edit comments, doc comments and test titles only; a cite inside a string that code reads or prints is not yours to change: report it. Expected from the survey: *glosses.md § Specials* (`src/parse/morph-gloss-tables.ts` line 39; now the *Special pronouns* paragraph under *Senses are separate roots*), *glosses.md § Say words* (`src/parse/morph-gloss.ts` 469; now the *Say words* item under *Round trip* of `docs/meta/glosses.md`, not the heading of `unassigned-reserved.md`), *unassigned-reserved.md § Number markers on* (`src/grammar/numbers/roles.ts` 156; no heading of that page names number markers) and the placeholder *#id* (`src/grammar/expand.ts` 96 and `src/grammar/types.ts` 52; `design-decisions.md#<id>` is not read as a cite). `npm run -s lint:meta-docs -- --rule code-cites` must print none under `src/` when you are done.
**May edit:** `src/`.

**B5 Fix the cites in `scripts/`** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*What the build checks*).
(1) Fix every finding in the B5 section of `docs/plans/run-state/meta-docs-lint-references/worklist.md`, by [the fix rule](#the-fix-rule): point each cite at the page and id that hold the content now. Edit comments, doc comments and test titles only, and no file of the lint (`scripts/lint-meta-docs.ts`, `scripts/lib/meta-docs-*.ts`); a cite inside a string that code reads or prints is not yours to change: report it. Expected from the survey: *optimization-ledger.md#ledger* (`scripts/optimization-ledger.ts` line 4) and *optimization-ledger.md#launcher* (`scripts/optimize.ts` line 2), both now ids of `docs/meta/procedures/optimizations.md`. `npm run -s lint:meta-docs -- --rule code-cites` must print none under `scripts/` when you are done.
**May edit:** `scripts/`.

**B6 Put the lint into the build and the scoped verify** (phase 2, tail).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/code-layout.md` (*Test hooks*); the [contract](#contract).
(1) The exceptions. The conductor's brief lists the false positives B1 to B5 reported. Remove each by a skip rule or an entry with its `why` in its rule's module, with a fixture for a new skip rule, and list every entry you add in the report. Then `npm run -s lint:meta-docs` must print `OK` and exit 0: a finding still there is fixed when it sits in the lint's code, else reported.
(2) The wiring. Add `run("lint meta docs", bin("tsx"), ["scripts/lint-meta-docs.ts"])` to the `jobs` array of `scripts/build.mjs` beside line 134, and `["lint meta docs", "scripts/lint-meta-docs.ts"]` to `LINT_JOBS` in `scripts/lib/changed-scope.ts` beside line 53, with the same label; bring the header comment of `changed-scope.ts` (lines 1-18) and the doc comment of `scripts/verify.ts` (lines 36-57) in line only where they list the lints. The job has no path condition: nearly every change touches a file the lint scans or resolves against, and no entry of `LINT_JOBS` has one. Report how long `npm run -s lint:meta-docs` takes. Run `npm test -- scripts/lib/changed-scope.test.ts scripts/lib/verify.test.ts scripts/lint-meta-docs.test.ts`, then `npm run verify -- --changed`, and report its line for `lint meta docs`.
**May edit:** `scripts/build.mjs`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts`, `scripts/lint-meta-docs.ts`, `scripts/lint-meta-docs.test.ts`, `scripts/lib/meta-docs-paths.ts`, `scripts/lib/meta-docs-paths.test.ts`, `scripts/lib/meta-docs-commands.ts`, `scripts/lib/meta-docs-commands.test.ts`, `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-identifiers.test.ts`, `scripts/lib/meta-docs-code-cites.ts`, `scripts/lib/meta-docs-code-cites.test.ts`.

### The fix rule

A finding is a reference to something that is not there. For each one:

1. **Correct it** when what it names still exists under another name or place: `git log --diff-filter=DR --name-status -1 -- PATH` shows where a file went, `git log -S NAME --oneline -3` when an identifier changed, and `ls docs/grammar/*/NAME.md` finds a grammar page in its band folder. Change the reference and nothing else in the sentence.
2. **Delete its sentence** when what it names is gone and the sentence says nothing else that still holds, or only records that something was removed (`docs/meta/meta-docs.md`, *Cut or move*: history goes). Give each deleted sentence in the report.
3. **Never change what a rule means.** A reference inside a rule that still holds is corrected, or the reference alone is dropped; a rule that looks wrong goes in the report, for `docs/backlog/follow-ups.md`.
4. **A false positive** (the reference is right and the lint is wrong) is not edited away, and no fix unit edits the lint: report it as `file:line | rule | span | why`, for B6.

### After phase 2

1. Merge the wave. Apply the edits B3 reported for `AGENTS.md` and `.claude/agents/` (phase 1's triage worded them: in `AGENTS.md` line 148, *docs/proposals/* becomes `docs/backlog/` in the list of folders, or the item goes; in `.claude/agents/checkpoint-writer.md` line 21, the sentence ends at *never a later sitting.*), and in `AGENTS.md` line 92 end the `meta-docs.md` row's Owns cell with *…, where a new sentence goes, what the build checks.* Then run the tail B6 with the false positives of B1 to B5 in its brief. When B6 changed a test file of the lint, run `npm run test-doc-reads -- --write` with those files after it and commit the record alone.
2. The story's proofs: `npm run -s lint:meta-docs` prints `OK` and exits 0; `npm test --` with the seven test files of the lint passes, each reference rule with a failing fixture; `npm run -s lint:anchors` exits 0.
3. One full `npm run verify` against the phase's baseline, with no `npm test` before it, then `npm run build` only if the verify did not build. The build's log must show `✓ lint meta docs`. If `vue-tsc` is still missing, run a full `npm test` as well and report the build as blocked by it, with the `lint meta docs` line from `tmp/logs/build-last.log`.
4. The phase report gives the count of findings fixed per rule, the sentences deleted, every allowlist entry as *Decided by agent*, and the totals of `npm run -s lint:meta-docs -- --report` per rule: the worklist of the later stories.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 1. This story builds a lint and corrects dead references. It changes no rule's meaning, no engine output, and no code but the lint, the build's job lists, and comments.
> - Keep to the plan's contract: file names, the two types, pure rule functions, rule names, the output line.
> - Reuse, do not rewrite: `codeSpans` (`src/lint/sections.ts`), `blankCode`, `pageIds`, `githubSlug`, `linkTargetFile` (`scripts/lint-anchors.ts`), `TMP_TIERS` and `tmpPath` (`src/tmp-paths.ts`), `clip` (`scripts/lib/build-output.ts`).
> - A file under `scripts/` or `src/` that names a `docs/grammar` path in its code must be on `WHOLE_SITE` in `scripts/page-readers.ts`, or the build fails. Name none.
> - An allowlist entry or a skip rule is for a false positive only, with its reason. A real dead reference is never allowed: fix it, or report it. List every entry you add in the report.
> - Tests: `beforeEach` and `afterEach` only inside a `describe`; fixtures are strings in the test, not files. Leave `scripts/lib/test-doc-reads.json` alone: the conductor records a changed test.
> - A source file stays under 1,500 lines, and near 800 where it can.
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never write a file named `findings-*.md` or `report*.md`: the Write tool refuses a subagent's report file. Put findings in your report.
> - Never run `git stash`: every checkout and worktree shares the stash stack. To set changes aside, copy the files under `tmp/scratch/`.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Grep with `-l` or `-c` first. Never paste build output into your context.
> - Scripts and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`); a `.ts` file that imports `src/` or `scripts/` runs with `npx --no-install tsx` and relative imports. No prettier: match the code around you by hand.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds (a line number that moved is not one: find the text); skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added, with signatures), **counts** (the triage or fix counts your item asks for), **allowlist** (each entry and its why, or none), **conductor edits** (exact old and new text, or none), **false positives** and **deleted sentences** (phase 2), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `docs/grammar/`, `docs/backlog/` and `data/`, the eight record files of `docs/meta/meta-docs.md`, `scripts/lib/test-doc-reads.json`, and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add` with the wave's units.
- **Each unit:** `npm run verify -- --changed` and `npm test -- FILE` for each test file its items name, before its commit. A phase 2 unit also runs the `lint:meta-docs` line its item names.
- **After the merge:** the steps in [after phase 2](#after-phase-2). The full verify of phase 2 is the final check. No engine item, so no `engine-diff`; no recall check; no grammar prose, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. Phase 2: up to five unit commits, the conductor's edits to `AGENTS.md` and `.claude/agents/` in one commit, B6's, and the landing (the plan and its run state removed, the epic's Status line). Messages start `meta-docs-lint-references B1:` and so on (`meta-docs-lint-references phase 2:` for the conductor's own), then the co-author line.

## Open decisions

- **Review later: every allowlist entry** (B6; phase 1's 16 are on the Status line). The epic's design gives the lint an allowlist with a reason per entry (`meta-docs-trim.md#part-1-the-reference-lint`, rule 4), so adding one for a false positive while the lint is built is the design, not a weaker check. Each entry is still listed in the phase report as *Decided by agent*, for the user to look over. An entry for a real dead reference, to get the build green, would be the blocking *weaker checks* class: the conductor stops on one. **Recommendation:** (high) keep it.
- **Autonomous: the scoped verify runs the lint on every run** (B6; *code shape*). The epic asks for it *when a file it scans, or a file it resolves against, changed*. It scans the meta pages and all code under `src/` and `scripts/`, and resolves against every repo path a page names, so nearly every change is one of those; `LINT_JOBS` has no path condition for any lint today. An unconditional entry covers the epic's case and adds no selection code. **Recommendation:** (high) keep it, unless the lint takes more than a few seconds on the tree, which B6 reports.
