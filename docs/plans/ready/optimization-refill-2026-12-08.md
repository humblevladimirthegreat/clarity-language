# Optimization: refill `optimization-refill-2026-12-08`

**Status:** READY, 2026-12-08.

**Epic:** `optimization.md` (refill)

## Implementation plan

<a id="refill"></a>

### Phases

- **P1, scouts and the synthesizer.** Units: S1, S2, S3, S4. Tail: Y. The four scouts are read-only, one per lens, and each writes only its own file in `docs/plans/run-state/optimization-refill-2026-12-08/`, so no file is on two lists and none needs another's output. Y, the tail, reads the merged scout files and writes the stories.

### Units

**S1 Structure scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; `docs/meta/code-layout.md` (*Splitting a file*, size limits).
(1) Read-only: change no file but your own. Find candidates of the kinds `move`, `dead-code` and `refactor` in the scope of `optimization.md#charter`: files past the size targets (`npm run -s deps -- --over 1500`, then `--over 800`, and `npm run -s lint:source-size`), splits a file's groups suggest (`npm run -s deps -- FILE`), and exports, functions and files nothing imports or calls (`npm run -s deps -- --uses NAME`, `npm run -s deps -- --importers FILE`). Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/optimization-refill-2026-12-08/S1.md`: at most 5 candidates, best first by expected benefit, each a `##` section with a proposed story id (lowercase, hyphens, unique among `docs/backlog/stories/`), its kind, the evidence (a measurement or count, with file and line), the change in words a planner with no other context can plan from, the files it touches, and the commands that prove output unchanged (`npm run engine-diff -- --save --reuse` before and `npm run engine-diff -- --diff` after for any `src/` change, `npm run round-trip -- --check`, `npm test`). Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/optimization-refill-2026-12-08/S1.md`.

**S2 Speed scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Read-only: change no file but your own. Find candidates of the kinds `algorithm`, `script-speed` and `refactor` in the scope of `optimization.md#charter`: hot spots in the slowest test files (`scripts/lib/test-times.tsv`, seconds per file), the slowest jobs of the last verify (the times on its `✓` lines in `tmp/logs/verify-last.log` of the main checkout, when it has one), and slow scripts under `scripts/`. Time a candidate before you propose it, and name the command you timed. Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/optimization-refill-2026-12-08/S2.md` in the shape of S1's file: at most 5 candidates, best first by expected benefit, each with a proposed story id, its kind, the evidence (the timing and the command, with file and line), the change, the files, and the commands that prove output unchanged (for a `script-speed` candidate, the script's output on the repo saved before and compared byte for byte after). Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/optimization-refill-2026-12-08/S2.md`.

**S3 Lookup scout.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Read-only: change no file but your own. Find candidates of the kind `lookup` in the scope of `optimization.md#charter`: code under `src/` and `scripts/` that scans the same array, map or file again inside a loop or on each call (`.find(`, `.filter(`, `.some(`, `.includes(` on a list built elsewhere, a file read or parsed more than once in one run), where a table or index built once would serve every lookup; and tables kept by hand that copy data held elsewhere (a map or list in code, or a table in a doc, that must be edited whenever its source changes). Every table you propose is generated, never maintained: built from its source at load, or written by a generator script with a build check that fails when it is stale; name which, and the source. Count or time each one, so the evidence says how often the scan runs. Check each candidate against the rules of its kind and the always-review list in `optimization.md#kinds`. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/optimization-refill-2026-12-08/S3.md` in the shape of S1's file: at most 5 candidates, best first by expected benefit, each with a proposed story id, its kind, the evidence (the count or timing, with file and line), the change, the files, and the commands that prove output unchanged. Write `None.` when you find nothing worth a story. Commit the file alone.
**May edit:** `docs/plans/run-state/optimization-refill-2026-12-08/S3.md`.

**S4 Ledger scout.**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/optimizations.md` (*Opportunities*, *The ledger script*).
(1) Read-only: change no file but your own. List the ledger's open opportunities with `npm run -s optimization-ledger -- --opportunities`, and keep those that pass the bar of *Opportunities*; read each one's section in `docs/meta/optimization-ledger.md`. For each, find the cause in the code or the run logs it names, and a fix that keeps output unchanged in the scope of `optimization.md#charter`. The kind is `ledger`, or a narrower kind of `optimization.md#kinds` when the fix is one (a `move`, a `lookup`); check it against that kind's rules and the always-review list. Skip anything listed under `optimization.md#turned-down`, and anything an open story of the epic already covers (`npm run -s backlog -- graph --epic optimization.md`, then read those stories). (2) Write `docs/plans/run-state/optimization-refill-2026-12-08/S4.md` in the shape of S1's file: at most 5 candidates, best first by the opportunity's cost, each with a proposed story id, the opportunity's key, its kind, the evidence (the ledger's totals, with file and line), the change, the files, and the commands that prove output unchanged. Write `None.` when no opportunity passes the bar. Commit the file alone.
**May edit:** `docs/plans/run-state/optimization-refill-2026-12-08/S4.md`.

**Y The synthesizer (tail).**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*).
(1) Read `docs/plans/run-state/optimization-refill-2026-12-08/S1.md` to `S4.md`, the **Standing:** line and `optimization.md#kinds`, and the open stories of the epic (`npm run -s backlog -- graph --epic optimization.md`). Drop a candidate listed under `optimization.md#turned-down`, one an open story covers, and one that would change output; merge candidates two scouts found. (2) Choose at most 5 stories (the **Standing:** line's `stories`), best first by expected benefit for the cost. Label a story `auto` only when its kind's tier is `auto`, it meets that kind's rules, and it touches nothing on the always-review list; label every other story `review`. (3) Write each with `npm run backlog -- new <id> --epic optimization.md --kind K --audit auto|review`, adding `--opportunity KEY` for a ledger opportunity and `--cloud` for a story that is cloud-safe by the `cloud` field's rule in `docs/meta/procedures/backlog.md` (*Stories*): everything its plan and its Definition of Done need is in git or made during the run. That rules out a local transcript, a file under the local `tmp/`, a key from `.env`, a check done by hand, and a probe commit left on the run branch. Write proof commands a cloud session can run wherever the change allows. Never pass `--priority`: every story you write keeps `priority: null`, and the auditor sets the priority of an `auto` story it passes. Then write the story's body after its frontmatter: the whole change, in words a planner with no other context can plan from; the evidence (the measurement, with file and line); the files it touches; and a **Definition of Done:** line with the proof commands, which the planner copies into its plan's checks. Set `size` to the phases it needs, usually 1. (4) For each story that takes a ledger opportunity, `npm run -s optimization-ledger -- --set KEY "queued: <id>"`, then `npm run -s optimization-ledger -- --check`. (5) When no candidate is worth a story, write none. End your report with the line `refill: written N, auto N`.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/meta/optimization-ledger.md` (through `--set` only).

### Rule digest

> Optimization refill `optimization-refill-2026-12-08`: scouts find candidates, the synthesizer writes the stories.
>
> - Terms are the backlog's (`docs/meta/procedures/backlog.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Never *task* for a unit.
> - Output never changes: a candidate that would change a parse, a reading, a built page, a generated file or a script's output is out of scope. Never propose anything on the epic's `## Turned down` list or already an open story of the epic.
> - Scouts change no file but their own `docs/plans/run-state/optimization-refill-2026-12-08/<unit>.md`: no code, no data, no page. Probe in `tmp/scratch/` and delete nothing you did not make.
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

One commit per scout, its file alone: `optimization-refill-2026-12-08 S1: structure candidates` (S2 speed, S3 lookup, S4 ledger). One commit for Y: `optimization-refill-2026-12-08 Y: write N stories`, with the stories and the ledger lines it set. Then the consolidated plan. Expected: about 6.
