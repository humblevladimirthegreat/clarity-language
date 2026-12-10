---
{
  "epic": null,
  "after": [],
  "related": [
    "calculated-points"
  ],
  "size": 3,
  "defer_until": null,
  "reload": true
}
---
The runner builds a story with **phase owners**: one session per phase that does the phase's work itself, in place of a planner, a conductor per phase and waves of parallel units. The first owner maps the story, takes the first chunk (or all of it) and, if it does not finish, writes what comes next in a **handoff** that the next owner works from. A story that fits one context runs in one phase with no plan at all.

**Design authority:** none. This is runner tooling and its meta docs only: no grammar page, `data/` file or site output changes. The settled design is this story's body, agreed with the user on 2026-12-10. Each meta page changes in the same commit as the code that changes what it describes.

**Why.** On 2026-12-10, `calculated-points` was built twice from base `ba08d7907`: by the run queue (planner, three phases, 14 units) and by one naive `claude -p` session given only the story (opus, high effort, subagents allowed, none used). The queue cost $21.98 and 52 minutes; the naive session $14.77 and 26 minutes. A blind review judged the naive branch slightly better: it met every Definition of Done item, while the queue's missed the runner log in calculated points and resolved the planner's model twice; the queue's tests were broader. The queue's units cost $11.35 together, less than the naive session; the premium was the planner ($5.74) and the conductors ($4.89, about $1.60 a phase). The queue also wrote 2.3× the output and 3.4× the cache writes, from 23 separate contexts reading the same runner files. The naive session's cost per call grows with its context (it peaked at about 365k and compacted once), which is why the design keeps phases for stories one context does not hold.

## Terms

- **Phase owner:** the agent of one phase. It does the phase's work in its own context, commits it, settles the decisions its class allows, and writes the handoff.
- **Work map:** the Definition of Done items still open, each with the files it touches, grouped into clusters. Written before any edit.
- **Cluster:** items that share files, with those files; a module's tests sit in its cluster.
- **Closed file:** a file an owner has made every change the story needs in. No later phase reopens it.
- **Handoff:** the one file passed from a phase to the next: the work map, what holds, what is closed, what is left, and the facts the rest needs.
- **Context threshold:** the context size at which the context hook tells the owner to wrap up.

## Rules that hold throughout

- **No planner role and no conductor role.** Every story starts with a phase owner on the story itself.
- **The owner does the work.** It may start a subagent only for a **leaf** (a cluster that shares no file with the rest) or for a specialist (`checkpoint-writer`, `style-editor`), never to split one cluster.
- **Every phase ends green.** The cluster it was in is finished, its tests pass, the work is committed, and the handoff is written, before the owner stops.
- **The handoff is the only thing passed between phases.** A later owner reads the story, the handoff and the files of its own clusters; it does not reread a closed file.

## 1. The phase owner agent

`.claude/agents/phase-owner.md` replaces `conductor.md` and `planner.md`. It runs with AGENTS.md (unlike the conductor, which runs with `CLAUDE_CODE_DISABLE_CLAUDE_MDS`), as the naive session did. It takes over the conductor's duties that remain: commits by AI, settling open decisions by class and parking the rest, and the phase report. Its work-selection rules are this wording, as written:

> **Choosing your work.** Map before you edit. Pair each Definition of Done item that is still open with the files it touches; find them with `grep`, `npm run -s outline` and agent summaries, and read no file whole until you edit it. Start from a handoff's map if it has one. Group the items into clusters that share files; a module's tests sit in its cluster. Take clusters in the order that settles what others build on: schemas, types and shared modules first, then their callers, then docs. Give each cluster its size with `npm run -s outline -- --cluster PATH[:START-END] …`, listing the files and line ranges it reads and edits. Split a cluster over about 100k where the tests still pass: code and tests apart from docs, or a shared module first, keeping its old form until its callers move.
>
> **Close each file you open.** Once a file is in your context, make every change the story needs in it, tests included, before you move on. A file that several items touch gets all of its edits in one pass, even if a later phase fills in what one of those edits leaves open. Do not open a file for a small edit that belongs to a cluster you won't finish; leave it for the phase that takes that cluster.
>
> **Hand off at a cluster boundary.** If a cluster's size plus your context would pass the context threshold, hand off instead of starting it. After each commit the context hook says what is left. When it warns you, finish your cluster, run its tests, commit, and stop. The handoff lists:
> - the Done items that hold;
> - the files you closed, which no later phase should reopen;
> - the clusters left, in order, each with its files;
> - for each open file, its remaining edits with line anchors;
> - the facts the remaining work needs: exported names, signatures, field names, defaults and settled choices, stated so the next owner need not open your files to learn them.
>
> **Hand off leaves.** A cluster that shares no file with the others may go to a subagent, so its files stay out of your context.

`worker.md` stays, for leaves; `checkpoint-writer.md` and `style-editor.md` stay. A leaf runs in a unit worktree (`npm run unit-worktree`), as a unit does now. `MAX_WORKERS` stays only as the cap on leaves running at once; nothing plans to it.

## 2. Preflight and parking

Before its first edit, the first owner writes the work map into the handoff and lists the decisions the story leaves open. If any is the user's to settle, it parks the story then, with each decision and its recommendation, through the same park the conductor's `BLOCKED` uses now, before any work that the answer could waste. A decision met later parks as a phase's does now.

## 3. The handoff

The handoff takes the plan's place and its path: `docs/plans/active/<id>.md` on the run branch, written at preflight, rewritten at each handoff, and deleted when the story is done, so the plumbing that moves, commits and deletes a plan carries over. Its sections are the work map, the Done items that hold, the closed files, the clusters left, the open files' remaining edits, the facts, and the decisions settled with their reasons.

A scripted **handoff check** replaces `scripts/lib/plan-check.ts`: every section is present, every Definition of Done item is either held or in a cluster left, every closed or open file path exists, and no path is both closed and open. The runner runs it after each phase that hands off; a phase whose handoff fails it is resumed once to fix the handoff, then stops the story.

A story is **ready** only when it has a top-level `## Definition of Done` with at least one bullet, so the handoff check always has items to check; a refill story counts its standing epic's `### Definition of Done` under `## Refill` instead. Without one the story is not ready, and `next --explain`, the refinement report and the runner UI name the block *no Definition of Done*. It is a readiness block, not a test failure, as a missing priority is.

After each phase that hands off, the runner also runs the full `npm test` (never `--changed`) and `npm run verify -- --since` the run's base. A failing test, or a new verify error in a file the handoff lists under *Closed files*, fails the phase as a failed handoff check does: one resume to fix it, then the story stops. A verify error in a file a later cluster still owns does not fail it. Before a done story merges, the full `npm run verify -- --since origin/main` shows no new error.

## 4. The context hook

A `PostToolUse` hook reads the session's context size (input plus cache read plus cache write of its latest call) and, the first time it passes the context threshold, tells the owner to finish its cluster and hand off. Below the threshold, after each `git commit` the owner runs, it reports the context and what is left before the threshold, so the owner can size its next cluster against it. The threshold is a settings key (`contextThreshold`), default 200k tokens, the same default as `DEFAULT_THRESHOLD` in `scripts/hooks/count-calls.mjs`. It fires once per session. Leaves, specialists and researchers (`worker`, `checkpoint-writer`, `style-editor`, `researcher`) get the same threshold from `scripts/hooks/count-calls.mjs`, which tells each of them once to finish the item it is on (a researcher: to stop reading and write its report); the per-worker call cap (40 calls, a 100k stop line) and the 25-call check in `checkpoint-writer.md` and `style-editor.md` go, and the agent files, `conducting.md` and the meta-docs allowlist drop their mentions of it.

## 5. Procedure sections at edit time

`scripts/brief.ts` puts procedure sections into a unit's brief from its **May edit** paths through the `edits=` and `runs=` tags (`scripts/lib/brief-procedure.ts`). With no plan, nothing names the paths in advance, so a `PreToolUse` hook on `Edit|Write|MultiEdit` does it at edit time: the first time a session edits a path that matches a tagged page's `edits` glob, the hook delivers that section (as added context; if the harness cannot attach context before the edit, it blocks that one edit with the section as the reason, and the retry passes). Each section is delivered once per session. The tag matching is the existing code's, reused; the `runs=` tags are matched the same way on a Bash call that runs that script. The warnings of `unitWarnings()` (such as the store warning) move to the same hook, keyed on the path.

## 6. The runner loop

- **Phases until Done.** The runner starts phase 1 on the story, then a new owner on the handoff after each phase that hands off, until an owner reports the Definition of Done holds. The phase launch is `scripts/conduct.ts`'s, with `--agent phase-owner`.
- **A cap on phases.** A settings key, default 6. A story that reaches it parks with its handoff for the user.
- **Small stories** stop being a separate path: a story done in phase 1 is one. The retro gate's rule for small stories becomes: a story done in one phase without incident skips its retro and optimize.
- **Settings.** `owner` (model and effort, default `opus` at `high`) replaces `planner`; `checker` is unchanged. A settings file that still holds `planner` loads, and the key is ignored with a note in the log.
- **Footprints.** Once the preflight map is written, its file list is the story's footprint for the slot checks. Until then, and for anything the map missed, overlap with another slot is met at the rebase, as now, by the run merger.
- **Carryovers.** The planner's carryover story goes away; a story too big for the cap parks instead.
- **Cloud runs.** `npm run run-story` follows the same loop.

## 7. The ceiling

- **No phase price.** The runner forecasts no phase cost: the per-unit and per-conductor prices retire, and no per-phase price replaces them. Older lines still read.
- **`size`** is the forecast in phases, as every story's already is; `backlog.md`'s wording (*the forecast in units*, from `calculated-points`) goes back to phases, and refinement compares it with the phases run.
- **The ceiling is the only budget check:** before each phase, a story's first included, the runner reads the window and starts the phase only while the reading is below the ceiling; at or past it, the story stops with the window's message, as the window stop does now. It predicts nothing, neither a story's `size` × a price nor one phase's price, and counts no other slot's forecast; a phase already running finishes, so a run can pass the ceiling by what its running phases spend. `size` stays the forecast refinement compares with the phases run, and no check reads it.

## 8. What goes

`planner.md`, `conductor.md`, the plan format of `planning.md` (units, waves, agent lines, **May edit**), `scripts/lib/plan-check.ts`, `scripts/lib/brief-plan.ts`, per-unit briefs in `scripts/brief.ts` (its tag matching moves to the hook of part 5), the unit cap in planning and the plan check (`scripts/lib/unit-cap.ts` keeps only the leaf cap), the runner's over-cap stop, the small-story path, the unit and conductor prices, and the phase price with the plan and phase budget checks' forecasts. Old plans, phase reports and `full-runs.jsonl` lines stay readable by `run-stats`, `token-report` and the retro.

## 9. Interactive work

`conducting.md` covered a plan conducted by the session the user talks to. It becomes the phase owner's procedure for that session: the same work map, file closure, handoff and parking, with the user there to settle decisions at once. `runs.md` (a whole plan in one session) is rewritten for phases until Done, or folded into `queues.md` if nothing is left that is its own.

## 10. Retro and ledger

- The retro and `token-report` group a run's cost by phase owner, with its leaves and specialists under it.
- The retro measures file closure: each read by a later phase of a file an earlier phase closed, with its tokens. It goes in the retro pack and on a new optimization ledger watch.
- Ledger entries whose watch names the planner, the conductor or units are re-pointed at the phase owner or retired, through `docs/meta/procedures/optimizations.md`.

## Definition of Done

- `npm test` passes, with tests for: the handoff check (each section, every Done item held or left, closed and open paths); the context hook firing once at the threshold and not for leaves; the edit-time hook delivering a tagged section once per session and the store warning on a schema edit; the runner running phases until Done, resuming once on a failed handoff, and parking at the phase cap; a story done in one phase skipping its retro; a settings file with `planner` loading; and old plans and lines still reading in `run-stats`.
- `planner.md` and `conductor.md` are gone, and nothing in `scripts/`, `.claude/` or `docs/meta/` names them as live roles.
- `planning.md`, `conducting.md`, `runs.md`, `queues.md`, `cloud-runs.md`, `backlog.md` (the `size` field) and `AGENTS.md`'s rows for plans, procedures and unit worktrees describe phase owners and the handoff, and no longer describe planners, conductors, waves or the unit cap.
- `npm test` also has tests for: the runner failing a handed-off phase on a failing `npm test` or on a new verify error in a closed file, resuming it once, then stopping the story; and the context threshold's default of 200k, shared by `contextThreshold` and `count-calls.mjs`. `phase-owner.md` carries part 1's wording as revised here (cluster sizes, and handing off rather than starting a cluster that would pass the threshold).
- `npm test` has tests for the ceiling check: a phase, a story's first included, starts while the window reading is below the ceiling and stops the story at or past it, with no forecast of its cost. No phase price is left in `scripts/` (`phasePrice`, `PHASE_WINDOW`, `DEFAULT_PHASE_USD`, the plan and phase budget checks' forecasts, other slots' forecasts), and `queues.md`, `runs.md` and `planning.md` describe the ceiling check in their place.
- `npm test` has tests for readiness: a story with no top-level `## Definition of Done` bullet is not ready, and `next --explain` names the block *no Definition of Done*; an inline `**Definition of Done:**` paragraph or a `### Definition of Done` does not count; a refill story whose standing epic's `## Refill` ends with a `### Definition of Done` list is ready. `backlog.md` describes the block.

**After it lands:** the story is `reload`, so the next story the runner takes is the first under the new loop. Its retro reports the file-closure measure and the cost against this story's figures.
