# Optimization

**Status:** READY, 2026-12-05. Story `lint-line-index.md`: plan `lint-line-index.md` landed 2026-12-06 (`lineIndex` in `src/retie/tokens.ts`, used by `lintPage` and the morph-gloss lint; output unchanged). Story `morph-conflicts-memo.md`: plan `morph-conflicts-memo.md` landed 2026-12-07 (bounded `morphConflictMemo` by surface in `src/parse/ambiguity.ts`, returning copies; output unchanged). Story `number-stem-memo.md`: plan `number-stem-memo.md` landed 2026-12-07 (bounded `numberStemMemo` by input in `src/parse/word.ts`, misses cached, returning the shared stem; output unchanged). Story `resolve-verbless-split.md`: plan `resolve-verbless-split.md` landed 2026-12-07 (the verbless-body classifier, 14 declarations, moved from `src/parse/resolve.ts` to `src/parse/verbless.ts`; output unchanged). Story `solve-clingo-questions-split.md`: plan `solve-clingo-questions-split.md` landed 2026-12-07 (the *Clingo* section of `src/interpret/solve.ts`, with `MAX_PROGRAM_BYTES`, moved to `src/interpret/solve-clingo.ts`, the only importer of `clingo-wasm`, and its *Questions* section, with `follows` and `couldBe`, to `src/interpret/solve-questions.ts`, which `solve-browser.ts` loads on its own; `solve.ts` 1340 to 822 lines; output unchanged). Story `gloss-inverse-test-shared-index.md`: plan `gloss-inverse-test-shared-index.md` landed 2026-12-07 (the bare gloss index built once in `src/parse/gloss-inverse.test.ts`, the line index derived from a copy of it, and passed to `spellDocMisses`'s new `index` parameter; output unchanged; the test file 25.1 s to 11.6 s). Story `dead-exports-engine.md`: plan `dead-exports-engine.md` landed 2026-12-07 (deleted the unused `hookJobForm`, `CoordNode`, `isAnyRootShape` and `cloneWorld`; output unchanged). Story `dead-exports-tools.md`: plan `dead-exports-tools.md` landed 2026-12-07 (deleted the unused `spareCores` with its `availableParallelism` import, `markerSurface` and `isTerminal`; output unchanged). Story `runner-skips-finished-phases.md`: plan `runner-skips-finished-phases.md` landed 2026-12-07 (the runner records the phases a story finished in its state file and runs next only a phase with units it has not finished, so a folded `Done` bullet no longer relaunches a phase; a parked phase the plan no longer lists resumes at the next phase, fresh). Story `runner-reload-after-story.md`: plan `runner-reload-after-story.md` landed 2026-12-07 (the runner reloads between stories after a merged story whose frontmatter has `"reload": true`, or whose merge changes a file in its import closure, `runnerCode` and `reloadReason` in `scripts/lib/run-queue-reload.ts`; `npm run backlog -- new --reload`; the tests' fake world moved to `scripts/lib/run-queue-world.ts`). Story `engine-diff-reuse-plan-only.md`: plan `engine-diff-reuse-plan-only.md` landed 2026-12-07 (`engine-diff --save --reuse` keeps a clean record across commits that touch only `PLAN_ONLY_PATHS`, `docs/plans/`, `docs/backlog/`, `tmp/`, in `scripts/lib/engine-diff-record.ts`, and renames its `head` to HEAD; agent-settled: the rename, autonomous). Story `conductor-drops-settled-row-units.md`: plan `conductor-drops-settled-row-units.md` landed 2026-12-07 (a conductor leaves out a batch row unit whose every row the previous phase's field-unit report lists as unstatable under *Fields*, recorded in a `## Settled` section of its run-state file, as *dropped* on the plan's Status line and on the phase report's **Units:** line; *A row unit the Fields report settled* in `docs/meta/grammar-tables.md`, and `.claude/agents/conductor.md`). Story `brief-empty-wave-error.md`: plan `brief-empty-wave-error.md` landed 2026-12-07 (`brief --phase` and `plan-check` refuse a phase whose wave line names no units unless it says *no wave* or *no units*, `PlanPhase.noWave` in `scripts/lib/brief-plan.ts`; a `units:` line that names no id no longer hides the bullet's `wave:` list; every plan that worked prints the same; agent-settled: the error's wording and `plan-check`'s prefix, autonomous). Story `changed-scope-stale-block-keys.md`: plan `changed-scope-stale-block-keys.md` landed 2026-12-07 (`verify --changed` counts as expected a grammar page's stale read-by block when the change touches `src/` and leaves the page alone, and the `grammar rows` job's `--prose` summary lines once every other key of the job is explained, `regeneratedReaderKeys` and `ROWS_FRAME_KEY` in `scripts/lib/changed-scope.ts`; OPT-006's worker sentence retired from `.claude/agents/worker.md`, `conducting.md` step 5 widened). *Decided by agent* (`changed-scope-stale-block-keys.md`): 2026-12-07, OPT-006's ledger **Status:** set by hand to `kept: worker sentence retired …`, since `optimization-ledger --set` takes only an opportunity key (high, not flagged, `c495392`). Story `harness-diff-wait.md`: plan `harness-diff-wait.md` landed 2026-12-07 (`npm run engine-diff -- --wait` and `npm run sweep -- --wait` block on a harness lock, `holdHarnessLock` in `scripts/lib/heavy-lock.mjs`, which every engine-reaching `engine-diff` run and every `sweep --diff` holds, and print the last run's exit line from `tmp/state/engine-diff-run.json` / `sweep-run.json`, exiting 0; `--diff`/`--save` output unchanged; the sentence added to `conducting.md` *Commits* and `.claude/agents/conductor.md`).
**Standing:** stories 5, back-off 7
**Priority:** 1
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md), [optimization-ledger.md](../../../meta/optimization-ledger.md), [code layout](../../../meta/code-layout.md), [backlog.md](../../../meta/procedures/backlog.md)
**Design authority:** none (code and tooling only; output unchanged)

## Charter
<a id="charter"></a>

Make the repo's code and tooling cheaper to read, change and run, without changing any output. It covers:

- **Structure:** refactors, file splits and moves of declarations between files (files past the size targets first), and dead code: exports, functions and files that nothing imports or calls.
- **Algorithms:** a faster algorithm for the same result, in a hot spot that test, build or script timings show.
- **Lookup tables:** a table or index built once where code scans the same list or file again and again. A lookup table is generated, never maintained: code builds it from its source at load, or a generator script writes it and the build fails when the file is stale, as `npm run realizer-tables -- --write` does for the realizer's tables. A table kept by hand beside the data it copies is a candidate too, to be generated in its place.
- **Script speed:** a script under `scripts/` that runs faster with the same output.
- **The ledger:** the open opportunities in `docs/meta/optimization-ledger.md` that pass the bar of the optimizations procedure (*Opportunities*).

Output never changes: no parse, reading, realization, built page, generated file or script output differs before and after a story of this epic. A change that would alter output is out of scope here, whatever it saves.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list.

| Kind | Tier | Rules |
|------|------|-------|
| `move` | auto | `npm run move-decl` moves or a file split per [code layout](../../../meta/code-layout.md#splitting-a-file); importers change only their import lines |
| `dead-code` | auto | removes code nothing imports or calls; about 3 files at most |
| `lookup` | auto | a table or index replaces a repeated scan, or a generated table replaces one kept by hand; the table is built from its source at load or written by a generator script the build checks, never edited by hand; about 3 files at most |
| `script-speed` | auto | under `scripts/` only; the script's output on the repo is byte-identical before and after |
| `refactor` | auto | under `src/` too, but only when the story's Definition of Done runs `engine-diff --diff` (no difference), `round-trip -- --check` (no change) and `npm test`; about 3 files at most |
| `algorithm` | review | a different algorithm for the same output |
| `ledger` | review | a fix for a ledger opportunity |
| `other` | review | anything else |

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: the planner copies them into its plan's checks.

## Turned down
<a id="turned-down"></a>

## Refill
<a id="refill"></a>

### Phases

- **P1, scouts and the synthesizer.** Units: S1, S2, S3, S4. Tail: Y. The four scouts are read-only, one per lens, and each writes only its own file in `docs/plans/run-state/{story}/`, so no file is on two lists and none needs another's output. Y, the tail, reads the merged scout files and writes the stories.

### Units

**S1 Structure scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; `docs/meta/code-layout.md` (*Splitting a file*, size limits).
(1) Read-only: change no file but your own. Find candidates of the kinds `move`, `dead-code` and `refactor` in the scope of `optimization.md#charter`: files past the size targets (`npm run -s deps -- --over 1500`, then `--over 800`, and `npm run -s lint:source-size`), splits a file's groups suggest (`npm run -s deps -- FILE`), and exports, functions and files nothing imports or calls (`npm run -s deps -- --uses NAME`, `npm run -s deps -- --importers FILE`). Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/{story}/S1.md`: at most 5 candidates, best first by expected benefit, each a `##` section with a proposed story id (lowercase, hyphens, unique among `docs/backlog/stories/`), its kind, the evidence (a measurement or count, with file and line), the change in words a planner with no other context can plan from, the files it touches, and the commands that prove output unchanged (`npm run engine-diff -- --save --reuse` before and `npm run engine-diff -- --diff` after for any `src/` change, `npm run round-trip -- --check`, `npm test`). Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/{story}/S1.md`.

**S2 Speed scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Read-only: change no file but your own. Find candidates of the kinds `algorithm`, `script-speed` and `refactor` in the scope of `optimization.md#charter`: hot spots in the slowest test files (`scripts/lib/test-times.tsv`, seconds per file), the slowest jobs of the last verify (the times on its `✓` lines in `tmp/logs/verify-last.log` of the main checkout, when it has one), and slow scripts under `scripts/`. Time a candidate before you propose it, and name the command you timed. Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/{story}/S2.md` in the shape of S1's file: at most 5 candidates, best first by expected benefit, each with a proposed story id, its kind, the evidence (the timing and the command, with file and line), the change, the files, and the commands that prove output unchanged (for a `script-speed` candidate, the script's output on the repo saved before and compared byte for byte after). Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/{story}/S2.md`.

**S3 Lookup scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Read-only: change no file but your own. Find candidates of the kind `lookup` in the scope of `optimization.md#charter`: code under `src/` and `scripts/` that scans the same array, map or file again inside a loop or on each call (`.find(`, `.filter(`, `.some(`, `.includes(` on a list built elsewhere, a file read or parsed more than once in one run), where a table or index built once would serve every lookup; and tables kept by hand that copy data held elsewhere (a map or list in code, or a table in a doc, that must be edited whenever its source changes). Every table you propose is generated, never maintained: built from its source at load, or written by a generator script with a build check that fails when it is stale; name which, and the source. Count or time each one, so the evidence says how often the scan runs. Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/{story}/S3.md` in the shape of S1's file: at most 5 candidates, best first by expected benefit, each with a proposed story id, its kind, the evidence (the count or timing, with file and line), the change, the files, and the commands that prove output unchanged. Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/{story}/S3.md`.

**S4 Ledger scout.**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/optimizations.md` (*Opportunities*, *The ledger script*).
(1) Read-only: change no file but your own. List the ledger's open opportunities with `npm run -s optimization-ledger -- --opportunities`, and keep those that pass the bar of *Opportunities*; read each one's section in `docs/meta/optimization-ledger.md`. For each, find the cause in the code or the run logs it names, and a fix that keeps output unchanged in the scope of `optimization.md#charter`. The kind is `ledger`, or a narrower kind of `optimization.md#kinds` when the fix is one (a `move`, a `lookup`); check it against that kind's rules and the always-review list. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/{story}/S4.md` in the shape of S1's file: at most 5 candidates, best first by the opportunity's cost, each with a proposed story id, the opportunity's key, its kind, the evidence (the ledger's totals, with file and line), the change, the files, and the commands that prove output unchanged. Write `None.` when no opportunity passes the bar. Commit the file alone.
**May edit:** `docs/plans/run-state/{story}/S4.md`.

**Y The synthesizer (tail).**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*).
(1) Read `docs/plans/run-state/{story}/S1.md` to `S4.md`, the **Standing:** line and `optimization.md#kinds`, and the open stories of the epic (`npm run -s backlog -- graph --epic optimization.md`). Drop a candidate listed under `optimization.md#turned-down`, one an open story covers, and one that would change output; merge candidates two scouts found. (2) Choose at most 5 stories (the **Standing:** line's `stories`), best first by expected benefit for the cost. Label a story `auto` only when its kind's tier is `auto`, it meets that kind's rules, and it touches nothing on the always-review list; label every other story `review`. (3) Write each with `npm run backlog -- new <id> --epic optimization.md --kind K --audit auto|review`, adding `--opportunity KEY` for a ledger opportunity and `--cloud` for a story that is cloud-safe by the `cloud` field's rule in `docs/meta/procedures/backlog.md` (*Stories*): everything its plan and its Definition of Done need is in git or made during the run. That rules out a local transcript, a file under the local `tmp/`, a key from `.env`, a check done by hand, and a probe commit left on the run branch. Write proof commands a cloud session can run wherever the change allows. Never pass `--priority`: every story you write keeps `priority: null`, and the auditor sets the priority of an `auto` story it passes. Then write the story's body after its frontmatter: the whole change, in words a planner with no other context can plan from; the evidence (the measurement, with file and line); the files it touches; and a **Definition of Done:** line with the proof commands, which the planner copies into its plan's checks. Set `size` to the phases it needs, usually 1. (4) For each story that takes a ledger opportunity, `npm run -s optimization-ledger -- --set KEY "queued: <id>"`, then `npm run -s optimization-ledger -- --check`. (5) When no candidate is worth a story, write none. End your report with the line `refill: written N, auto N`.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/meta/optimization-ledger.md` (through `--set` only).

### Rule digest

> Optimization refill `{story}`: scouts find candidates, the synthesizer writes the stories.
>
> - Terms are the backlog's (`docs/meta/procedures/backlog.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Never *task* for a unit.
> - Output never changes: a candidate that would change a parse, a reading, a built page, a generated file or a script's output is out of scope. Never propose anything on the epic's `## Turned down` list or already an open story of the epic.
> - Scouts change no file but their own `docs/plans/run-state/{story}/<unit>.md`: no code, no data, no page. Probe in `tmp/scratch/` and delete nothing you did not make.
> - Every candidate carries evidence (a measurement or count, with file and line) and the commands that prove output unchanged. No evidence, no candidate.
> - The synthesizer writes stories only with `npm run backlog -- new`, with `--cloud` on each story that is cloud-safe (`backlog.md`, the `cloud` field), never sets a priority, and changes the ledger only with `npm run -s optimization-ledger -- --set`.
> - Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/epics/`, `data/`, `docs/grammar/`, `src/`, `scripts/`, `package.json`, and every file another unit of the phase may edit.
>
> *Report* (about 100 words): done: one line | candidates or stories: count, with ids and kinds | files: count | check: the line, or none for a scout | anything that needs the user (an `other` or always-review candidate worth a word) | **left:** | **read:** | inefficient:

### Checks

- **Scouts:** none beyond the file: a scout's only edit is its run-state file, which no build reads.
- **Y:** `npm run verify -- --changed`, after `npm run -s optimization-ledger -- --check` when it set an opportunity.
- **The phase:** after Y's merge, one full `npm run verify` against the phase's baseline; it is the final check. No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per scout, its file alone: `{story} S1: structure candidates` (S2 speed, S3 lookup, S4 ledger). One commit for Y: `{story} Y: write N stories`, with the stories and the ledger lines it set. Then the consolidated plan. Expected: about 6.
