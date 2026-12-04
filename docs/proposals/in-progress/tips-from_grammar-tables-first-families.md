# Tips from grammar-tables-first-families: briefs, stubs, the call cap and `engine-diff`

**Status:** IN PROGRESS, 2026-12-04 (the one phase started). User decisions, 2026-12-04 ([decisions](#decisions)): the brief command is built here; `engine-diff` splits `sub` and `solve` over 6 child processes, 2 during a wave, with no scoping by kind; stubs stay, and the worker Reads each one as its first call; a unit whose items edit different files splits, and a worker whose items write one file goes on past 40 calls while its context is under about 100k.  
**Related:** [proposals.md](../../meta/procedures/proposals.md#running-with-subagents), [proposal-plans.md](../../meta/procedures/proposal-plans.md#the-plan-section), [grammar-tables.md](../../meta/grammar-tables.md), `.claude/agents/phase-executor.md`, `.claude/agents/proposal-worker.md`, `scripts/engine-diff.ts`, `scripts/lib/engine-diff-record.ts`, `scripts/hooks/count-calls.mjs`, `scripts/unit-worktree.ts`, `scripts/lib/wave-active.ts`. The run reviewed is the full run of `grammar-tables-first-families.md`, P1 to P8 on 2026-12-03, in a worktree: 23.8M weighted tokens over eight executor sessions and 33 workers (the runner's share was 0.4M), and 3 h 15 min from 18:23 to 21:38.  
**Order:** the working tree's uncommitted edits of 2026-12-04 to `proposals.md`, `proposal-plans.md`, `phase-executor.md` and `proposal-worker.md` (the procedure file on a unit's agent line), and the removal of `tips-from_newcomer-rewrite-leftovers.md`, are committed first: D1 and O1 edit the same files.  
**Design authority:** none. Tooling and procedure only.

## Problem

Costs are weighted tokens (cache read 0.1×, 1 h write 2×, 5 min write 1.25×, output 5×), summed per cause over every agent it touched. Call numbers are each transcript's own tool calls. Minutes are on the run's critical path: the executor's own steps plus the slowest worker of each wave.

### Tokens

1. **Executors build briefs with a scratch script each phase writes from scratch (about 590k; about 150k would do).** The review of `newcomer-rewrite-leftovers.md` found the same (about 550k) and proposed a brief command, which was never built. Here the brief-building calls (`p2-briefs.sh`, `p3-briefs.mjs`, `sources-HK1.txt` and its builder, `build.sh`, `setup.txt`, `p8/e9-probe.md`) cost P1 48k, P2 56k, P3 55k, P4 77k, P5 84k, P6 101k, P7 103k, P8 69k. proposals.md step 2 lists what a brief holds, and every plan writes its units in the shape [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section) fixes, so one command can build them.

2. **Units too big for the 40-call cap had a fresh worker finish them after the wave (about 690k before the continuations' first edits, about 350k of it avoidable; 16 minutes on the critical path).** P4 HK3 and HK4 reached the cap before their prose pass, so HK3b and HK4b cold-started at 19:39. HK4b ended at 19:44:40, 4.2 minutes after the wave's last first-round worker (HK2). P5 E6 stopped with item 3 half done, and E6b ran alone from 20:05:26 to 20:17:26, 12 minutes during which the executor had nothing else to do. P8 T1 had four items over six docs and stopped after item 1, so T1b cold-started; it ended before E9, so it cost no time. Each continuation reread the brief and the files its predecessor had already read, then rebuilt the predecessor's state from the report and the worktree diff. T1's brief broke step 1's *one item, or two only when they read the same pages*. HK3 and HK4 got no probe output on the engine sites their rows had to match, because the probe rule (`phase-executor.md` line 41) covers only a layer the unit may not edit. About 7 of the 16 minutes are E6b's and HK4b's `engine-diff` runs, also counted in finding 4.

3. **Write and Edit were refused on files the worker had not opened with Read (about 220k; about 30k would do).** P4 HK2 call 40 wrote `src/grammar/hooks/core.ts` (16.8k characters, a 75k call) over the stub the executor's setup commit made. P6 JN1 call 40 did the same to `src/grammar/joins/lists.ts` (25.3k characters, 68k). Both had to Read the stub and send the whole file again. Four Edits were refused after the worker had read the file only through `sed` or `cat`: P5 E6 (8k), P3 X1 (6k), P3 K1 (8k) and P8 E10 (13k), each followed by an extra Read. `proposal-worker.md` (line 41) and `phase-executor.md` (line 39) have both said this since 2026-12-02, and JN1's brief said it too, yet it failed in 6 of 33 workers. Every stub worker read its stub just before its Write, at call 26 to 44, so the rule depends on recall at the cap.

### Time

4. **`engine-diff` takes about 1.7 minutes on one core and ran about 30 times on the critical path (about 50 minutes; about 8 would do).** Every phase from P2 on held `npm run engine-diff -- --diff` at 0, and each worker ran it in its worktree.
   - **Executors (24 minutes), all in the foreground.** Start-of-phase saves: P2 2.0 minutes, P3 1.9, P4 0.4 (waiting on a background save), P5 1.8, P6 1.7 (a start `--diff`), P8 1.8. P3 ran a second save at its end (1.8). From P3 on, each start save recorded the same tree the previous phase's end diff had just checked at 0, unless the merge onto main had changed it. End-of-phase diffs ran before `npm test`, which itself runs before the full verify: P2 1.9, P3 1.8, P4 1.8, P5 1.7, P6 1.8, P7 1.7, P8 1.9. Nothing ran beside them, although `engine-diff` does not take the heavy-build lock.
   - **The slowest worker of each wave (26 minutes).** F2 1.7, E5 1.6, HK4 1.8 and then HK4b 1.7, E6 3.3 (two runs) and then E6b 5.1 (three), JN1 2.3, JN5 1.7, E9 6.9 (four runs, each after an edit). E9 was P8's slowest worker by 7 minutes. Each worker then ran `verify -- --changed` after its diff, one after the other.

   `scripts/engine-diff.ts` runs every doc example and substitution through the parser, reader and solver in one process, on a 12-core machine. Split over 6 processes, a run would take about 40 seconds ([research](#engine-diff-measurements)). With redundant saves dropped and the executor's diff run beside `npm test` and verify, the run would have spent about 8 minutes on it.

## Goals

- An executor writes a phase's briefs with one command and adds only its own notes (finding 1).
- A worker that fills a stub has read it before it writes anything (finding 3).
- A unit whose items edit different files never needs a continuation; a unit whose items write one file goes on while that is cheaper than a fresh start (finding 2).
- `engine-diff` runs in about 40 s, a start save costs nothing when the tree has not moved, and the executor's diff runs beside its other end checks (finding 4).

## Non-goals

- Deleting stubs per worktree (`--fresh`): the parser loads every stub through `src/grammar/index.ts` ([decision 3](#decisions)).
- Scoping `engine-diff` by what a change touches (`--only` chosen per unit), or changing what it records ([decision 2](#decisions)).
- The other sketches of the removed `tips-from_newcomer-rewrite-leftovers.md` (a detached executor, the terminology lint, page names in `lint:forward-links`, a faster recall gate). Only its brief command is built here.
- Any fix for Edits refused after a `sed` or `cat` read beyond what `proposal-worker.md` already says.

## Design

### The brief command

`npm run -s brief -- PLAN --phase ID --write DIR [--notes DIR]` writes `DIR/brief-<ID>.md` for each unit of the phase's wave and its tail, and prints one line per brief: the path, its size in lines, and its warnings. `npm run -s brief -- PLAN UNIT… --write DIR` does the same for named units. Without `--write` it prints one brief to stdout, for a person; an executor never prints a finished brief into its context.

What it parses, in the shape [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section) already fixes:

- **Phases:** each bullet of `### Phases` that starts `**Phase N` or `**PN`, with its `Wave: A, B, C.` and `Tail: S.` lists. `--phase` takes `1` or `P1`. A plan with no wave line has one wave: every unit not marked *orchestrator*.
- **Units:** each paragraph under `### Units` that starts with a bold ID (`**B1 …**`), then its agent line, its items (lines that start `(1)` or `1.`), and its `**May edit:**` line.
- **Digest:** the blockquote under `### Rule digest`, with its *Reserved* line.
- **Linked sections:** each same-page link in the unit's paragraph (`](#id)`), resolved to the heading or `<a id>` it names, to the next heading of the same or a higher level.

What a brief holds, in this order:

1. One line per stub: *Read `<wt>/FILE` now, before anything else.* A stub is a file on the unit's **May edit** list that exists in its worktree (in the checkout before `unit-worktree add`) with at most 20 lines.
2. The worktree path from `npm run -s unit-worktree -- path <ID>…` (one call for the whole wave) and the path rules of [step 9](../../meta/procedures/proposals.md#running-with-subagents). A tail unit gets none.
3. The unit's paragraph as written.
4. Each linked section.
5. The procedure file and headings from the agent line, each section to be read when the item that needs it starts.
6. **Reserved:** every file on the other wave units' **May edit** lines, plus the digest's *Reserved* line, or the defaults [step 2](../../meta/procedures/proposals.md#running-with-subagents) lists when the digest has none.
7. The turn cap: *At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.*
8. The digest, as written, with its report format.
9. `--notes DIR/<ID>.md` when it exists, under `## Orchestrator notes`: the probe output and earlier units' results the executor adds.

Warnings go on the summary line only; the brief file holds none:

- `split`: more than two items and more than one file outside `docs/proposals/` on **May edit** ([finding 2](#tokens)).
- `shared`: a file on two wave units' lists (the phase must cut).
- `shape`: no **May edit** line, or an agent line without `model` or effort.

### Stubs and the first call

The stub stays in every worktree. The brief's first lines name it (item 1 above), and the Agent call's prompt opens with the same lines before *Read your brief at `<path>` and follow it.* A Read at call 2 needs no recall at call 40.

### Unit size and the call cap

- A unit whose items edit different files launches as parallel units of one wave, when their lists share no file. Items that all write one file stay one unit, and the brief carries probe output for every engine site its rows must match. The probe rule widens from *a layer it may not edit* to *the engine code its rows or code must agree with*.
- `scripts/hooks/count-calls.mjs` still reminds at 40 calls and every 10 after, and now reads the worker's context from its transcript. Under 100k, the reminder says to go on with items whose files the worker has read; at 100k or more, to stop at the next item boundary. With no transcript or no usage in it, the reminder is today's.
- The worker's transcript is the hook input's `agent_transcript_path` when given, else `<transcript_path without .jsonl>/subagents/agent-<agent_id>.jsonl`, the layout of this project's transcripts. The hook reads only the file's last 256 KB, and the context is `input_tokens + cache_read_input_tokens + cache_creation_input_tokens` of the last assistant message's `usage`.
- A worker that stops reports **read:** beside **left:**: the file ranges it read and the facts it found there, one line each, at most about 10. A continuation's brief copies both.

### `engine-diff`

- `--jobs N` splits `sub` and `solve` over child processes: `child_process.fork` of a new entry, `scripts/lib/engine-diff-shard.ts`, with the parent's `execArgv`, so `tsx` loads it. The parent runs `parse`, builds the substitution list once, and deals each kind's sentences round robin; each child returns its values, and the parent puts them back in serial order, so the record and the `--diff` output do not change. `read` stays in the parent. The default is 6, and 2 when `waveActive(root)` or `inUnitWorktree(root)`; `--jobs 1` runs in one process as today. The timing line names the job count.
- The saved record gains `head` (the HEAD it ran on) and `clean` (no tracked change). `--save --reuse` prints `engine-diff: record reused (<sha>)` and exits 0 without running when the record's `head` is HEAD, it was clean, and the tree is clean now; otherwise it saves as `--save` does. A record with no `head` is never reused.
- `--diff --save` writes the record from the same run after a 0 diff; on any difference it writes nothing and exits 1.

### Procedure text

- [proposals.md](../../meta/procedures/proposals.md#running-with-subagents) step 1 states the split rule, the context-aware cap and the wider probe rule; step 2 builds briefs with the command and opens a stub unit's prompt with its Read lines; step 12 adds **read:**; the standing digest line agrees with the hook.
- The executor starts a plan's per-phase harness diff (`npm run engine-diff -- --diff --save`, or `sweep --diff`) in the background right before `npm test` and reads it after the full verify, and starts the start-of-phase save as `npm run engine-diff -- --save --reuse` in the background while it writes the notes.
- A worker starts its `engine-diff --diff` and its `verify -- --changed` in one message, as two Bash calls.
- [proposal-plans.md](../../meta/procedures/proposal-plans.md#the-plan-section) says the unit shape is what `npm run brief` parses, and that a unit with more than two items over more than one file splits.
- `phase-executor.md` and `proposal-worker.md` say the same in their own lines (O1).

## Implementation plan

The work runs through subagents in one phase. At its end, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Every interface a unit relies on (the command's arguments and output, the hook's text, the flags) is fixed in [design](#design), so no unit needs another's output.

Before briefing, the orchestrator checks each code unit's list with `npm run -s deps -- --importers FILE` on each file it edits. It writes the briefs by hand this once (the command does not exist yet), from the units, the digest and the linked design sections.

### Phases

- **One phase.** Wave: B1, E1, C1, D1. After the merge, O1 (*orchestrator*). B1 edits `scripts/brief.ts`, its library and test, and `package.json`; E1 edits the `engine-diff` scripts and one row of `grammar-tables.md`; C1 edits the call hook and its test; D1 edits `proposals.md`, `proposal-plans.md` and its run-state file. No file is shared. C1's change does not reach the running wave: the hook runs from the orchestrator's checkout (`$CLAUDE_PROJECT_DIR`), not from C1's worktree.

### Units

**B1 The brief command.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure [proposals.md](../../meta/procedures/proposals.md#running-with-subagents) (*Running with subagents*, steps 2 and 9 only) and [proposal-plans.md](../../meta/procedures/proposal-plans.md#the-plan-section) (*The plan section*).
Build [the brief command](#the-brief-command) as designed.
(1) `scripts/lib/brief-plan.ts`: pure parsing of a plan's text into phases (wave, tail), units (ID, paragraph, agent line, items, **May edit** list), the digest and its *Reserved* line, and linked sections. `scripts/brief.ts`: the CLI, the stub test, the worktree paths, the brief's nine parts in order, the warnings and the summary lines. `package.json`: `"brief": "tsx scripts/brief.ts"`.
(2) `scripts/brief.test.ts` on fixture plan text written in the test (never a file under `docs/proposals/`, which come and go): a plan with phases and a tail, a plan with no wave line, a linked section, each warning, the Reserved list, and the stub line (a temporary directory with a 3-line file and a 30-line file).
Check: `npm test -- scripts/brief.test.ts`; then `npm run -s brief -- docs/proposals/ready/bounded-evaluator.md --phase 1 --write tmp/scratch/brief-check` and the same for one other plan under `docs/proposals/ready/` with phases, reading only the summary lines and one brief's first 30 lines.
**May edit:** `scripts/brief.ts` (new), `scripts/lib/brief-plan.ts` (new), `scripts/brief.test.ts` (new), `package.json` (the `brief` script only).

**E1 A faster `engine-diff`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md), its tools table, for the row it edits.
Build [`engine-diff`](#engine-diff) as designed. Before any edit, run `npm run engine-diff -- --save` in the worktree with today's code: that is the reference record, and its timing line goes in the report.
(1) `--jobs N` over child processes, with `scripts/lib/engine-diff-shard.ts` as the child entry. Check: `npm run engine-diff -- --diff` (the default, 2 inside the wave), `--diff --jobs 6` and `--diff --jobs 1`, each at 0 against the reference, each in its own Bash call; report the three timing lines (other units load the machine, so the times are rough).
(2) `head` and `clean` in the record, `--save --reuse` and `--diff --save`. The reuse decision is a pure function in `scripts/lib/engine-diff-record.ts` over the record, HEAD and the tree's state, tested in `scripts/engine-diff.test.ts`, with the merge of shares back into serial order.
(3) The `engine-diff` row of the tools table in `grammar-tables.md` names `--jobs N`, `--save --reuse` and `--diff --save`, in its present style.
**May edit:** `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/lib/engine-diff-record.ts`, `scripts/lib/engine-diff-shard.ts` (new), `docs/meta/grammar-tables.md` (that row only).

**C1 A call reminder that knows the context.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
Build the hook part of [unit size and the call cap](#unit-size-and-the-call-cap) in `scripts/hooks/count-calls.mjs`.
(1) Pure exported functions: the transcript path from the hook input; the context from a transcript's tail text; the reminder from the count and the context (or none). The two texts: under 100k, *You have made N tool calls; your context is about Xk, under the 100k limit. Go on with the items whose files you have already read. Stop at the first item boundary once your context passes 100k, or now if the next item needs files you have not read; then leave the tree green and report done, **left:** (as steps), **read:** (file ranges and what you found there) and files touched.* At 100k or more, today's text with the context added. With no context, today's text unchanged. The hook still never blocks, and any read error falls back.
(2) Tests in `scripts/hooks/count-calls.test.ts`: both path forms, a fixture JSONL tail whose last assistant message carries `usage`, a tail with none, and each reminder text.
**May edit:** `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`.

**D1 The procedure text.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure [doc-style.md](../../meta/doc-style.md) (*Checklist*) for the wording.
Write [procedure text](#procedure-text) into the procedure pages, reading each by heading and slice. Name the command and flags exactly as [design](#design) gives them.
(1) [proposals.md](../../meta/procedures/proposals.md#running-with-subagents): step 1 (the split rule, the context-aware cap replacing *about 40, where a worker's context passes about 80k … briefs a fresh worker from that list*, the hook's two cases, the wider probe rule, a continuation briefed from **left:** and **read:**); step 2 (the command replaces *Build each brief by a script from parts kept in files*; the orchestrator writes only `--notes`; the stub sentence becomes the Read lines in the brief and the prompt; the standing digest line agrees with the hook); step 12 (**read:**); the per-phase harness diff and start save in the background, beside the commit steps; the worker's `engine-diff --diff` and scoped verify in one message.
(2) [proposal-plans.md](../../meta/procedures/proposal-plans.md#the-plan-section): the unit shape is what `npm run brief` parses (the phase bullet with `Wave:` and `Tail:`, the bold ID, the agent line, items as `(1)`, the **May edit:** line, the digest blockquote with its *Reserved* line); a unit with more than two items over more than one file splits.
(3) In `docs/proposals/run-state/tips-from_grammar-tables-first-families/d1.md`, the exact old and new text for `.claude/agents/phase-executor.md` (line 39, the stub; line 40, the cap; line 41, the probe; the brief-building rule; the harness diff and start save in the background) and `.claude/agents/proposal-worker.md` (the Read rule, the cap, **read:** in the report, the `engine-diff` and scoped verify in one message). O1 applies them.
**May edit:** `docs/meta/procedures/proposals.md`, `docs/meta/procedures/proposal-plans.md`, `docs/proposals/run-state/tips-from_grammar-tables-first-families/d1.md` (new).

**O1 Agent files and checks** (*orchestrator*).
After the merge: apply `d1.md`'s text to the two agent files. Record the new and changed tests with `npm run test-doc-reads -- --write scripts/brief.test.ts scripts/engine-diff.test.ts scripts/hooks/count-calls.test.ts`. Check the hook on a real transcript: write `39` into the count file of one of this wave's workers under `tmp/cache/call-counts/`, then pipe `{"agent_id": …, "agent_type": "proposal-worker", "transcript_path": <this session's transcript>}` into `node scripts/hooks/count-calls.mjs`; the reminder names that worker's context. Run `npm run engine-diff -- --save` in the main checkout (6 jobs, no wave) and put its timing line on the Status line. Run `npm run -s brief -- docs/proposals/in-progress/tips-from_grammar-tables-first-families.md UNIT… --write tmp/scratch/brief-check` on B1 to D1 and read only the summary lines: no `shared`, no `shape`.
**May edit:** `.claude/agents/phase-executor.md`, `.claude/agents/proposal-worker.md`, `scripts/lib/test-doc-reads.json`, this proposal.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. This plan changes no form, no grammar page and nothing the parser accepts.
> - Build what [design](#design) says, with its names, flags and texts exactly; a design point that does not hold is a stop, not a workaround.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Source files: about 800 lines soft, 1500 a ceiling that warns.
> - Open every file you will Edit or Write with the Read tool first (a few lines with `limit` is enough); a `sed` or `cat` read does not count, and a refused Write costs its whole content.
> - Scripted edits go in a file under `tmp/scratch/`, never inline (`node -e`, heredoc to an interpreter). No prettier.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed, each in its own Bash call; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Reserved (the orchestrator's): `AGENTS.md`, everything under `.claude/`, `scripts/lib/test-doc-reads.json`, this proposal, and every file on another wave unit's list.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words: **done**, **files touched** (count), **interface** (commands, flags and exported names as built, where they differ from the design), **timing** (E1: the reference and the three runs), **verify** line, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start, `npm run verify -- --baseline --reuse` in the background, before `npm run unit-worktree -- add B1 E1 C1 D1`.
- Each unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests; E1 also its three `engine-diff --diff` runs at 0, B1 its two brief runs.
- After the merge: O1, the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check), `npm test`, then one full `npm run verify` against the phase's baseline. It is the final gate.
- No style gate (no grammar prose), no recall gate (no `say-*.md`, `english.md` or `src/english-helper/`), no round-trip.

### Commits

One commit per unit after its gate (B1, E1, C1, D1), one for O1 (the agent files and `test-doc-reads.json`), and the last removes this proposal once its content is owned by `proposals.md`, `proposal-plans.md`, `grammar-tables.md` and the agent files: six. Messages start `tips-from_grammar-tables-first-families B1:` and so on, and end with `[skip-cd]`.

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-04, each the recommendation except 1, which the user chose.

1. **The brief command is built here.** The removed `tips-from_newcomer-rewrite-leftovers.md` proposed it, and nothing else plans it. Rejected: leaving it out and putting the stub and split rules into the procedure text only.
2. **`engine-diff`: split the work over processes, no scoping by kind.** `sub` is 75% of a run, so `--only parse,sub` saves 18 s of 90, and only units that leave the parser alone would gain from scoping. Threads stop gaining at 4; processes at 6 ([research](#engine-diff-measurements)). Rejected: `worker_threads`; `--only` following the change.
3. **Stubs stay, read first.** `--fresh` would break the parser in that worktree until the Write: both refused workers ran `grammar-rows` and `parse.mjs` before writing ([research](#stubs)). Rejected: `--fresh`; the Read rule in the system prompt alone.
4. **Unit size by files, the cap by context.** Going on would have been cheaper for HK4, E6 and T1, dearer for HK3 ([research](#continuations)); T1 split by file would have needed no continuation. Rejected: one worker per item regardless of files; a higher fixed call cap.

## Research (2026-12-04)

Probes and transcript scripts in `tmp/scratch/engine-shard/` (deleted a week after their last write).

### `engine-diff`
<a id="engine-diff-measurements"></a>

- **Where the time goes.** About 50 runs in this run's transcripts give the same split: parse 4.3 s, `sub` 66 to 72 s (168,755 substitutions, including the 8.5 s that builds their list), read 0.5 s, `solve` 17 to 18 s, about 90 s in all. Process start and doc reading make up the rest of the 1.7 minutes.
- **Threads.** The `sub` parses over `worker_threads`, shares dealt round robin, gave 0 mismatches against the serial run. Wall time on a quiet machine: serial 64 s, 2 threads 37 s, 4 threads 27 s, 6 threads 26 s, 8 threads 33 s, 11 threads 43 s. A larger young generation (`maxYoungGenerationSizeMb` 192) changed nothing.
- **Processes.** The same work as separate processes: 6 at once took 16 to 17 s each on a sixth of the list (about 11 s alone), 11 at once took 22 to 25 s each on an eleventh (about 6 s alone). Processes scale where threads stop, but even they slow about fourfold at 11.
- **Estimate.** At 6 processes for `sub` and `solve`: about 4 s parse, 8.5 s list, 17 s `sub`, about 5 s `solve` (not yet tried), plus start, about 40 s against 102 s. Four workers in a wave each running it at once would compete as the 11-process test did, hence 2 during a wave.

### Stubs

- The P4 and P6 stubs (`src/grammar/hooks/*.ts`, `src/grammar/joins/*.ts`) are imported by `src/grammar/index.ts`, which `src/parse/enforce-rows.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts` and `src/parse/cli.ts` import. A deleted stub stops the parser, `grammar-rows`, `parse.mjs` and `engine-diff` in that worktree.
- All 8 stub workers first opened their stub with Read right before their Write, never earlier: calls 26 to 44, each Write being 5k to 26k characters. Six remembered and two did not (HK2, JN1). JN1's brief said *Your stub is empty: Read it before you* write, in a context bullet 27k characters in.

### Continuations

Ramp is the continuation's cost before its first edit. *Going on* is the extra cache read had the first worker done the continuation's work itself: each of its calls at 0.1 × the first worker's end context, less the continuation's context at its first edit.

| Pair | First worker's end context | Ramp | Calls after the ramp | Going on |
|---|---|---|---|---|
| HK3 → HK3b | 128k | 5 calls, 24k | 22 | about 220k |
| HK4 → HK4b | 128k | 22 calls, 197k | 8 | about 59k |
| E6 → E6b | 76k | 13 calls, 144k | 30 | about 72k |
| T1 → T1b | 69k | 25 calls, 237k | 7 | about 0 |

- Going on was cheaper by about 140k (HK4), 70k (E6) and 240k (T1), and dearer by about 200k for HK3, whose prose pass read pages the first worker had not. HK4b did the same prose pass but reread 22 calls of code first.
- T1 hit 40 calls at 69k of context, and E6 at 76k, both under the 80k the cap stands for. T1's May edit list held six docs, and T1b took `grammar-tables.md` and the guards apart from the stale lines T1 fixed: split by file from the start, neither would have needed a continuation.
- The HK units' five items all write their own `hooks/*.ts` (rows and `prose.judged`), so splitting them would make two units edit one file. The prose pass could be a later wave's unit, but HK3b shows it costs little as a warm continuation anyway.
- `scripts/hooks/count-calls.mjs` already tells a worker at 40 calls to *finish past the cap only when what is left is a few edits on pages you have already read*. E6 and T1 stopped anyway, with whole items left.
