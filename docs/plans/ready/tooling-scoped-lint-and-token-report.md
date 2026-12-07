# Tooling: the scoped terminology lint and `token-report --agent main`

**Status:** READY, 2026-12-07, planned by the run queue.

**Epic:** `follow-ups.md`, the part story `tooling-scoped-lint-and-token-report.md` names (both of its items).

## Implementation plan

One phase of two worker units that share no file and need none of each other's output. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

### Phases

- **P1, two script fixes.** Units: A, B. A edits the terminology lint's caller (`scripts/lint-ageben-docs.ts`) and its test; B edits `scripts/token-report.mjs` and adds its first test. No file is shared, and neither reads the other's change. No tail: nothing under `docs/grammar/` changes.

### Units

**A The terminology lint sees every page in a scoped run.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `docs/meta/code-layout.md` (*Test hooks*) for the test.
(1) Reproduction: `npm run -s lint:ageben -- docs/grammar/terminology.md` (the scoped form `verify --changed` runs) → about 300 findings `terminology (link to missing page …)` and `terminology (… the Teach cell must link a grammar page)`, while the whole-corpus `npm run -s lint:ageben` passes. Cause: in `scripts/lint-ageben-docs.ts`, `pageMarkdown` (declared line 380) is filled in `main()` (line 561) only with the sitting files of the run (`isSittingFile`, line 127), and the terminology block (lines 575–588) builds `names` from it and passes it to `lintTerminology` (`src/lint/terminology-docs.ts` line 107, which reads `pages.get(page) ?? ""` at line 116 and reports a missing page at line 220). Fix: in that block, give the terminology lint (both `names` and `lintTerminology`'s `pages` argument) a map of every sitting page's Markdown: the pages already in `pageMarkdown`, plus each sitting file of `listMarkdown(grammarDir)` the run did not load, read from disk and passed through `fillSelf` as `main()` does at line 559. Read the extra pages only when `terminology.md` is in the run, and leave `pageMarkdown` itself as it is, so every other lint stays scoped. Keep `lintTerminology`'s signature unless a helper you extract for the test needs a change in `src/lint/terminology-docs.ts`. A scoped run on `terminology.md` alone must report what the whole-corpus run reports for that page, and nothing more. (2) Add a test that shows it: either a test of the scoped CLI path (run `scripts/lint-ageben-docs.ts` on `docs/grammar/terminology.md` alone with `npx --no-install tsx`, and assert its output holds no `terminology` finding), or a small exported helper that builds the page map, tested in `src/lint/terminology-docs.test.ts` with a fixture where a page outside the loaded set is linked from the terminology page and is not reported missing. A test file that names a grammar path is a page reader: when the build's read-by check names it, list it as `scripts/page-readers.ts` asks, and record the doc read with `npm run test-doc-reads -- --write FILE`. (3) Run `npm test -- src/lint/terminology-docs.test.ts` (and the CLI test file, if separate), `npm run -s lint:ageben -- docs/grammar/terminology.md` (no *missing page* finding), and `npm run -s lint:ageben` (passes as before), and give each result in the report.
**May edit:** `scripts/lint-ageben-docs.ts`, `src/lint/terminology-docs.ts`, `src/lint/terminology-docs.test.ts`, `scripts/lint-ageben-docs.test.ts`, `scripts/page-readers.ts`.

**B `token-report --agent main` selects the main transcript.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `docs/meta/procedures/planning.md` (*Where the tokens go*, the `--agent`, `--session`, `--calls` and `--show` bullets) for what the options promise; `docs/meta/code-layout.md` (*Test hooks*) for the test.
(1) Reproduction: `npm run -s token-report -- --session <a session id> --agent main --calls` → `No transcript in … matches --session … --agent main.`, though `--show main:<from>-<to>` with the same `--session` works. Cause: in `scripts/token-report.mjs`, `selected` (lines 409–414) returns `x.sub && …` once `opts.agent` is set, so a main transcript (`sub: false`, pushed at line 159) can never be picked. Fix: when `opts.agent` is `main` (case-insensitive), select the main transcript of each session the `--session` filter keeps, and no subagent; without `--session`, the main transcripts in the window. Every other `--agent` value keeps selecting subagents only, as now. Check that `withDescendants` (lines 416–423) and the report sections after it (the `mains` / `subs` split at lines 464–465, the Subagents table, *Recurring shapes* at line 602) print sensibly for a selection of main transcripts only, so `--session <id> --agent main --calls` lists the main transcript's calls by cost the way `--show main:<from>-<to>` addresses it. Update the usage comment at the top of the file (the `--agent` lines, 9–14, and the `--session` line, 15–17) to name `main`, and the usage line printed by `parseArgs` (line 90). (2) The script has no test: add `scripts/token-report.test.ts`, which writes a small fixture transcript folder under `tmp/scratch/` (one session `.jsonl` with a few assistant API calls carrying `usage` and a tool call, and one subagent under `<session>/subagents/` with its meta file, in the shapes `transcripts()` at lines 145–175 reads), runs the script on it with `--dir`, and asserts that `--session <id> --agent main --calls` lists the main transcript's calls and none of the subagent's, and that `--agent <the subagent's id prefix or description>` still lists only the subagent. Register any `beforeEach` / `afterEach` inside a `describe`. (3) Run `npm test -- scripts/token-report.test.ts` and give its result in the report.
**May edit:** `scripts/token-report.mjs`, `scripts/token-report.test.ts`.

### Rule digest

> Tooling fix `tooling-scoped-lint-and-token-report`: two report and lint scripts read less than their question needs; each unit fixes one and adds a test that shows it.
>
> - Read `AGENTS.md` first; it routes. This is tooling: change no grammar page, no data file, no form or reading, and no lint's verdict on a page other than the false findings the item names.
> - Read slices: `npm run -s outline -- FILE` first, then the ranges you need. Grep with `-l` or `-c` first. Source files: about 800 lines soft, 1500 a ceiling that warns.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (`node -e`, a heredoc to an interpreter). No prettier: match the file's formatting by hand.
> - A test registers `beforeEach` / `afterEach` inside a `describe`, never at its top level. Run one test file with `npm test -- FILE`.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or a full `npm test`.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Stop and report, without working around, when: a premise here no longer holds (a line number, a function or a filter is not as the item says); the fix would change another lint's findings or another option's output; or the fix needs a file not on your **May edit** line.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `package.json`, `src/realize/`, every file not on the unit's **May edit** line.
>
> *Report* (about 120 words): **done** | **files touched** (count) | **tests** (each `npm test -- FILE` line) | **proof** (each Definition of Done command the unit names, with its result) | **verify** line | **edited beyond the brief** | **skips** with reasons | **left** | **inefficient**. Do not commit.

### Checks

- At the start of the phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- **A:** `npm test -- src/lint/terminology-docs.test.ts` (and its CLI test file, if it adds one); `npm run -s lint:ageben -- docs/grammar/terminology.md` reports no *missing page* finding; `npm run -s lint:ageben` passes as before; `npm run verify -- --changed`.
- **B:** `npm test -- scripts/token-report.test.ts`; `npm run verify -- --changed`.
- **The phase:** after the merge, the rebase onto `main`, then one full `npm run verify` against the phase's baseline: the final check, passing with no new errors, with nothing run after it. Before it, the conductor runs the story's Definition of Done once on the merged tree: `npm test -- src/lint/terminology-docs.test.ts scripts/token-report.test.ts`, `npm run -s lint:ageben -- docs/grammar/terminology.md` (no *missing page*), `npm run -s lint:ageben` (passes), and `npm run verify -- --changed` (no new errors). No style tail, recall check or round-trip check: nothing under `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/` changes.

### Commits

One commit per unit after its checks, by the conductor: `tooling-scoped-lint-and-token-report A: scoped terminology lint reads every page` and `tooling-scoped-lint-and-token-report B: token-report --agent main`, then the consolidation. Expected: three, each ending with the co-author line.
