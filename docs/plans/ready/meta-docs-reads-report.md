# The reads report: which meta pages each agent type reads

**Status:** READY, 2026-12-09, planned by the run queue.

**Epic:** `meta-docs-by-task.md`, part 1, the reads report (story `meta-docs-reads-report.md`, all of it)

**Related:** [`scripts/token-report.mjs`](../../../scripts/token-report.mjs), [`scripts/lib/token-report-parse.ts`](../../../scripts/lib/token-report-parse.ts), [`scripts/lib/token-report-story.ts`](../../../scripts/lib/token-report-story.ts), [`scripts/lib/ledger-probe.ts`](../../../scripts/lib/ledger-probe.ts), [code-layout.md](../../meta/code-layout.md) (*Script output*).

## Implementation plan

The design is `meta-docs-by-task.md#part-1-the-reads-report`. Line numbers are of the tree at `370f230de`. What the code holds now: `analyse` (`scripts/lib/token-report-parse.ts` line 326) gives each transcript's tool calls as `ToolCallRow` (line 50) with the raw tool input, the result tokens `tok` and the call's carry cost `carry`, and the transcript's weighted cost `Analysis.cost`. A subagent's agent type is `Transcript.type`; a main session has none, and its role is known only from a run line (`lineRole`, `scripts/lib/full-runs-line.ts` line 100). A window without `--session` reads one project folder (`scripts/token-report.mjs` line 229), so it misses the run worktrees, where conductors and their workers run. No section sums cost by agent type.

### Phases

- **Phase 1, the view and its baseline.** Units: M1, M2. Then [after the merge](#after-the-merge). M1 owns the new module, the parse and the probe helpers; M2 owns the entry script and the story module; no file is on both lists. Neither needs the other's output: [the join](#the-join) fixes the three signatures they meet at, and M2 loads M1's module with a dynamic import, so every other view of the script runs in M2's worktree. The test of the flag from end to end is the conductor's, after the merge.

### Units

**M1 The collector and its lines** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `meta-docs-by-task.md#part-1-the-reads-report`, [the join](#the-join), `docs/meta/code-layout.md` (*Script output*).
(1) The collector, in a new `scripts/lib/token-report-meta-reads.ts`, with tests in a new `scripts/lib/token-report-meta-reads.test.ts`. A **meta page** is the repo-relative path `AGENTS.md`, or a path under `docs/meta/` or `.claude/agents/`. Make each path repo-relative with `repoPath` (`scripts/lib/ledger-probe.ts` line 192), which strips a run or unit worktree's prefix. For each call of each `Analysis`: a `Read` counts by `input.file_path`, **whole** when it has no `offset` and no `limit`, or when its `offset` is 1 or absent and its `limit` is at least the page's line count under `mainRoot` (the long-read hook tells a reader to take a whole page that way), else a **range**. A `Bash` call counts for each meta page one of its simple commands prints: `cat FILE…` and `git show REV:FILE` whole; `sed -n … FILE`, `head` and `tail` a range; `npm run [-s] outline -- FILE…` an **outline**. Split the command as `bashReadPaths` does (`scripts/lib/ledger-probe.ts` line 167): export its segmenting as a helper, never copy it, and leave `bashReadPaths` returning what it returns now. A redirect target is not a print (`cat > FILE`). A Bash call that prints several meta pages counts once for each and splits its `tok` and `carry` evenly among them. A call whose result was an error is not counted: add an optional `error?: boolean` to `ToolCallRow`, set from the result's `is_error` (line 429 reads it), with a case in `scripts/lib/token-report-parse.test.ts`. Per agent type (`opts.typeOf`): its transcripts, its weighted cost (the sum of `Analysis.cost`), the carry of its meta reads, and that carry's share of the cost; per type and page: calls, whole, range, outline, result tokens, carry. Tests, with the fixture built as `threeCalls` is (`scripts/lib/token-report-parse.test.ts` line 9, a `Transcript` through `analyse`): the epic's proof, one transcript with a whole Read, a ranged Read and a Bash print of one page, gives that page one row with 3 calls and the right kinds, tokens and carry; a path under `.claude/worktrees/<id>/` and one under `tmp/worktrees/<id>/` land on the same row as the plain path; a page outside the three places (a grammar page, a backlog file) is not listed; a Read with `limit` at the page's line count is whole; `sed -n`, `head`, `git show` and `outline` each get their kind; a Bash call that prints two meta pages splits its tokens; an error call is skipped; two types each get their own share.
(2) The lines, `metaReadLines` in the same module, with tests in the same test file. First the shares table: one row per type (type, transcripts, weighted cost, meta carry, share), largest meta carry first, then a total row; a type with no meta read keeps its row at 0%. Then, per type with a meta read, its pages by carry, largest first (page, calls, whole, range, outline, result tokens, carry): the first `top` rows (default 10) and one line for the rest with their count and carry. Then the ten largest pages over all types, each with the types that read it. Close with one line that says what is counted: tool reads only, so `AGENTS.md` as every session loads it and an agent's own definition as its system prompt are not in it. Use `pct` and `k` of `scripts/lib/token-report-sections.ts` (lines 11 and 13). The module must load under plain `node`, which runs `scripts/token-report.mjs`: `import type` for types, no enum, no parameter property. Check: `npm test -- scripts/lib/token-report-meta-reads.test.ts scripts/lib/token-report-parse.test.ts scripts/lib/ledger-probe.test.ts`; a probe file under `tmp/scratch/` that imports the module and prints `metaReadLines` of one fixture, run with `node`; then `npm run verify -- --changed`.
**May edit:** `scripts/lib/token-report-meta-reads.ts`, `scripts/lib/token-report-meta-reads.test.ts`, `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-parse.test.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/ledger-probe.test.ts`.

**M2 The flag, the window over every folder, and roles** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `meta-docs-by-task.md#part-1-the-reads-report`, [the join](#the-join).
(1) In `scripts/lib/token-report-story.ts`, with tests in `scripts/lib/token-report-story.test.ts` (which points `TOKEN_REPORT_PROJECTS` at a temp folder, lines 77 and 82): `sessionRoles` and `windowTranscripts` of [the join](#the-join). `sessionRoles` reads every line of the main checkout's `tmp/state/full-runs.jsonl` with `readRunLines` and `lineRole`, a `phase` line as `conductor`, as `resolveStory` does for one story (line 126). `windowTranscripts` runs `listTranscripts` over each folder of `repoProjectDirs` (line 69). `listTranscripts` reads every file of a folder whole before it tests the window, and the repo's folders hold gigabytes, so pass it as `skip` each session whose file was last written before `since`. Tests: sessions in two project folders of one repo both come back; a session whose file is older than `since` is skipped unread; a role comes from a run line, and a `phase` line reads as `conductor`.
(2) The flag `--meta-reads`, in `scripts/token-report.mjs`. Parse it as a switch (line 145) and refuse it with `--retro`, `--show` or `--calls`, as the checks at lines 158 to 193 refuse other pairs. Transcripts: with `--story`, the story's, as now; with `--dir` or `--session`, as now; with neither, `windowTranscripts(mainCheckoutRoot(), window)` in place of the one folder (line 234), and the *No API calls* message (line 278) then names the repo's folders. `--agent` and `--session` narrow the view as they narrow any other (line 268). The type of a transcript: a subagent's `type`, or `unknown`; a main session's role from the story's `run.sessions` under `--story`, else from `sessionRoles`, else `session` (a session no run line names is one a user ran). After the two header lines (line 302), print `metaReadLines(all, { typeOf, mainRoot, top })` and exit 0, before the other sections; `--top N` sets the rows per type. Load the module there with `await import("./lib/token-report-meta-reads.ts")`, not at the top of the file: M1 writes it in the same phase, so in your worktree the flag fails on that import and every other view must still run. In the help header (the comment block of lines 2 to 109, which `--help` prints) add the flag's entry: what a meta page is, the three kinds of read, that a Bash call's tokens are split among the pages it prints, that the share is the meta reads' carry over the type's weighted cost, how a main session gets its type, and that without `--dir`, `--session` or `--story` it reads every folder of the repo. Add the flag to `USAGE` (line 122). Check: `npm test -- scripts/lib/token-report-story.test.ts scripts/lib/token-report.test.ts`; `npm run -s token-report -- --help` shows the entry; `npm run -s token-report -- --meta-reads --since 2026-12-09` fails on the missing module and on nothing else, which is expected until the merge, so report its one error line; then `npm run verify -- --changed`.
**May edit:** `scripts/token-report.mjs`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`.

### The join

The three signatures M1 and M2 meet at. Neither changes one without reporting it.

```ts
// scripts/lib/token-report-meta-reads.ts (M1)
export type MetaReadOptions = {
  /** A transcript's agent type: a subagent's type, a main session's role. */
  typeOf: (a: Analysis) => string;
  /** The main checkout's root: paths are made repo-relative against it, and a page's line count is read under it. */
  mainRoot: string;
  /** Rows per type; default 10. */
  top?: number;
};
export function metaReadLines(analyses: Analysis[], opts: MetaReadOptions): string[];

// scripts/lib/token-report-story.ts (M2)
/** Each session a run line names, with its role; a `phase` line is `conductor`. */
export function sessionRoles(mainRoot: string): Map<string, string>;
/** The transcripts in the window across every project folder of the repo, each with its subagents. */
export function windowTranscripts(mainRoot: string, window: { since: Date | null; until: Date | null; skip: string[] }, projects?: string): Transcript[];
```

### After the merge

The conductor, in order, after merging M1 and M2:

1. Add one test to `scripts/lib/token-report.test.ts`, on the pattern of lines 149 to 152 (a temp folder, `transcript([...])`, the script run with `--dir`): a main transcript and a `worker` subagent (its `.meta.json` as lines 51 to 57 write one) that each read one page under `docs/meta/`; `--dir <folder> --since 2020-01-01 --meta-reads` exits 0 and prints a share row for `session`, one for `worker`, and the page's row. Run `npm test -- scripts/lib/token-report.test.ts scripts/lib/token-report-meta-reads.test.ts`. A failure here that is a mismatch between the two units is fixed in the unit's file, to the signatures of [the join](#the-join).
2. The phase's full verify, `npm run verify -- --allow-generate`, against the phase's baseline. When its build job stops at a key the baseline already holds (the last run's was the missing `vue-tsc`), run a full `npm test` once after it, as that run did.
3. The baseline. Settle [the baseline's window](#open-decisions) first. Run `npm run -s token-report -- --meta-reads --since 2026-12-09T19:47:15Z`, the time `370f230de` merged the trim's last story, with its output sent to `tmp/logs/meta-reads-baseline.txt`, and any second window the decision names to a file beside it.
4. The phase report holds, under a heading *Baseline*: each window's bounds and its counts of sessions and subagents; the shares table; each type's ten largest pages; the ten largest pages over all types. An agent type with no transcript in a window (a retro, an auditor, a style editor, a checkpoint writer may have none) is listed as *not measured*, never as under 3%, and a type with fewer than 3 transcripts is marked *thin*: the scope rule of `meta-docs-by-task.md#part-1-the-reads-report` is applied by the planners of parts 3 and 4, who can run the command again over the runs they have by then.
5. Land the plan ([consolidate](../../meta/procedures/conducting.md#consolidate)). Its clause on the epic's Status line gives the shares: *plan `meta-docs-reads-report.md` landed <date>: meta reads' share of weighted cost over <window>, <type> N% (K transcripts), …*, with the *not measured* types named.

### Checks and commits

Each unit's scoped check is in its items. The story's proofs are the part's **Proof** line: M1's fixture test (a whole read, a ranged read and a Bash print of one page), and the *Baseline* tables in the phase report. Commits: one per unit after the merge (`meta-docs-reads-report phase 1: …`), one for the conductor's test, one that lands the plan. At the end of the phase, and if the run is stopped partway, the conductor consolidates the plan before its session ends.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-by-task.md`, part 1: a view of `npm run token-report` that lists, by agent type, the meta pages a transcript read, and each type's share of its weighted cost. Tooling only: no procedure, agent definition or grammar page changes, and no other view of the report changes what it prints.
> - What a flag does is stated in the script's help header, which `--help` prints, and nowhere under `docs/`.
> - Read slices: run `npm run -s outline -- <file>` first (on a `.ts` file it lists the declarations), then read the ranges you need. Never paste build or report output into your context; grep it.
> - Line numbers are of the tree at `370f230de`. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`). Run a `.ts` probe with `npx --no-install tsx <file>`. Edit code by hand in the file's own format; never run prettier.
> - Tests use `node:test` and `node:assert/strict`, with fixtures built in code into a `mkdtempSync` folder or in memory, never fixture files on disk. Register `beforeEach` and `afterEach` inside a `describe`.
> - Never run `git stash`: every checkout and worktree shares the stash stack.
> - Check with `npm run verify -- --changed`, plus `npm test -- <file>` for each test file your item names. Never run the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A job under baseline only is not yours to check. A failure your item names as expected is reported, not fixed.
> - Stop and report, without working around, when a premise here no longer holds, when skipping would leave the tree broken, or when enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on; once it passes 100k, stop at the next item boundary. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words:
>   - **done:** one line.
>   - **exports:** each export you added or changed, with its signature, and any difference from the join.
>   - **tests:** the tests added, and each check's result line.
>   - **files:** the files touched.
>   - **inefficient:** a line naming a large read, a rerun or a search that went wide.
> - *Reserved:* `AGENTS.md`, every file under `.claude/` and under `docs/`, and `package.json` are the conductor's.

## Open decisions

### The baseline's window

**Class:** review later (how a measurement the epic asks for is taken; later stories read it, so it is logged, though each can run the command again).

The epic says the story runs the report *over the runs since the trim landed*. The trim's last story merged at `370f230de`, 2026-12-09 14:47 -0500, two minutes before this story was planned. So the runs since then are this story's own (a planner with three `Explore` units, a conductor, two workers) and whatever ran beside it. Most agent types have no transcript in that window.

- **A.** The literal window alone. It is what the epic names, and it is too thin to rank pages or to show a share for most types.
- **B.** A second window from when the procedures were trimmed (`9ca4b586b`, 2026-12-09T18:11:33Z). It adds three stories, all of the trim itself, whose workers read meta pages because trimming them was the work, so their shares run high.
- **C.** The literal window as the baseline, and beside it a reference window of the seven days before the trim's first story started: `--since 2026-12-02 --until 2026-12-09T15:13:00Z` (`trait-badges-followups` merged at 15:12:56Z, and the trim's stories ran after it). It holds every agent type on ordinary stories. Its pages are at their sizes before the trim, so its shares are an upper bound for what the trimmed pages cost, and it is labelled *before the trim* wherever it is printed.

**Recommendation:** C. The phase report gives both windows under *Baseline*, each labelled; the Status clause gives the literal window's shares with their transcript counts, and the reference window's share beside each type the literal window does not measure, marked *before the trim*.
