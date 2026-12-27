# Runs (editors)

How the session the user talks to carries one story through every phase, without the user starting each one. Run a story this way only when the user asks for it (*Run all of story `id`*); otherwise the [queue runner](queues.md) runs stories. A story the session builds in its own context, with no phases, is a session build and follows [session-builds.md](session-builds.md). The session drives the phases itself, one [phase owner](queues.md#the-phase-owner) after another, with the same handoff and phase report as the queue. A run never goes in `main` unless the user explicitly says to run it there. When the session is already on a branch other than `main`, run in that checkout; otherwise run in a worktree ([running in a worktree](#running-in-a-worktree)).

| Task | Load it with `npm run -s procedure -- runs <task>` when you |
|------|------|
| `run-plan` | run every phase of a story in one session, as the runner: launch each phase owner and act on its report |
| `conduct-phase` | own one phase of a run and write its phase report |
| `end-run` | end a run whose last phase reported `DONE`: merge its branch, remove its worktree, start the retro and tell the user |
| `run-retro` | go over a finished run as its retro, and need to know what the runner hands you |
| `stop-run` | stop a run before its story is done, and save its run state |
| `resume-run` | continue a parked or stopped run once the user has settled its open decisions; load `run-plan` with it |

## Roles
<!-- when: task=run-plan -->

| Role | Who | Does |
|------|-----|------|
| **Runner** | the session the user talks to | runs the [ceiling check](#phase-budget-check), starts one phase owner per phase, reads its [phase report](#phase-report), decides whether to go on |
| **Phase owner** | a top-level `claude -p` process that runs the `phase-owner` agent, started by `npm run conduct`; under the queue runner's [`transport`](queues.md#run-keys) `session`, a subagent of [the driver session](driver-session.md#the-driver-session) | one phase of the story, as [the phase owner](queues.md#the-phase-owner) says: it works from the handoff, does the work, commits, and writes the next handoff or finishes |
| **Leaf** | `worker`, `checkpoint-writer` or `style-editor`, started by the phase owner | one cluster that shares no file with the rest, or one specialist job |

The runner stays lean so that it can last the whole run:

- It reads each phase report's first line and fields, never the handoff whole, the diffs, or a leaf's report.
- It reads another procedure page only by the sections it needs: on a page with a task table, the sections of its task (`npm run -s procedure -- <page>` lists the tasks, `npm run -s procedure -- <page> <task>` prints one's sections); on any other page, its outline and the section (`npm run -s outline -- <page>`, then that range). It never reads [queues.md](queues.md) whole, since a long read is paid again on every later turn.
- It never edits the story, the handoff, or any other file, with one exception: the move in [stopping early](#stopping-early).
- It launches each phase owner with `npm run conduct -- <id> <N>` in a background Bash call, where `<N>` is the phase's number, from 1. It adds `--rest` for a phase started before (a failed launch, a stop, or a park the user has answered), `--context` only when the user names a value other than the default, and `--effort` or `--model` only when the user names one other than the story's own [`effort`](backlog.md#frontmatter-fields) or [`model`](backlog.md#frontmatter-fields), which the launcher reads from the story file (with no `model`, the tier `deep`, its alias mapped by any `--model-override FROM=TO`); `npm run conduct -- --help` lists every flag. The launcher gives the process a one-line prompt that names the phase and the staging path for its report, `tmp/state/full-runs/<id>-phase-<N>.md`. The runner then ends its turn and waits for the call's completion notice, never polling or sleeping.
- When the process starts, the launcher appends the phase to the launch log, `tmp/state/full-runs.jsonl`, so a running or crashed owner's session is on record, and at exit it adds the session's end, cost and commits to that line; `npm run conduct -- --help` lists what it writes, and `RunLine` in `scripts/lib/full-runs-line.ts` holds each field. `npm run run-stats` reports over these lines. The launcher then prints one result line, which [after each phase](#after-each-phase) step 1 reads. The process's own output goes to `tmp/logs/conduct-<id>-phase-<N>.log`; the runner never reads the log whole.

**Cross-phase data.** The handoff, `docs/plans/active/<id>.md` on the run branch, is the one file a phase passes to the next ([the phase owner](queues.md#the-phase-owner)); each owner commits it. The phase reports and the launch log are run state: while the run is going they stay where the launcher writes them, under `tmp/`. If the run ends before completion, the runner moves them to `docs/plans/run-state/<id>/`, which is git-tracked, so a resumed run can continue in another environment ([stopping early](#stopping-early)). The owner whose phase reports `DONE` deletes the handoff; one left in the tree, and its run-state folder, go as [phases and rebases](queues.md#phases-and-rebases) says.

## Running in a worktree
<a id="running-in-a-worktree"></a>
<!-- when: task=run-plan -->

A run goes in a worktree of its own, the run worktree, so the main checkout stays free for other work while it runs. Do this whenever the session is on `main` and the user has not explicitly said to run in `main`. Everything on this page holds as written, with *the main checkout* read as the run worktree; a session already on a branch runs in that checkout and skips steps 1 and 5.

1. **Where.** Make the run worktree with `git worktree add -b run/<id> .claude/worktrees/<id> main`. It must not sit under `tmp/worktrees/`: a worktree there counts as a unit worktree, so heavy builds refuse to start in it. `.claude/worktrees/` is ignored by git.
2. **Seed it.** Link `node_modules` and `.venv` to the main checkout's, unless the worktree's `package-lock.json` needs packages of its own: then remove the link and run `npm ci` in the worktree ([dependency sync](queues.md#dependency-sync)). Copy `tmp/cache/` and `tmp/state/`; the copied `rate-limits.jsonl` and `full-runs.jsonl` give the [forecast](#phase-budget-check) its history.
3. **Run from it.** The runner runs every command in the run worktree, `usage-window` and `conduct` included. The launcher starts the phase owner in the worktree it runs from, so reports, logs and the launch log land in that worktree's `tmp/`. A leaf's unit worktree still goes under the main checkout's `tmp/worktrees/`, seeded from the run worktree, and merges onto the run branch. Its folder and branch are named `<name>.<ID>` (`<name>` being the run worktree's folder), so two runs can both have a `U1`; `unit-worktree` commands still take the plain ID. The run worktree has a heavy-build lock of its own, shared with its unit worktrees, so its builds never wait on the main checkout's or another run's. Several runs at once each run their own full build, which only a machine with the memory for them should do.
4. **Stops.** A [stop](#stopping-early) commits its run state on the run branch. A `PARKED` phase [parks](stops.md#a-parked-story) the story instead: its open decisions go in the [store](backlog-store.md#story-state-files), and nothing is committed on `main`, so the user answers them with `npm run backlog -- decide` from their own checkout and never edits the run worktree. A [resumed run](#resuming-a-stopped-run) continues in the same worktree, after the runner rebases the run branch onto `main`. The stop message names the branch and the worktree's path.

### Merging the run branch
<a id="merging-the-run-branch"></a>
<!-- when: task=end-run -->

5. **End.** When the run ends at [step 5](#ending-the-run), the runner merges the branch into `main` and removes the worktree, in this order, unless the user said not to:
   1. Rebases the run branch onto `main` in the run worktree. It settles each conflict in a file a tool writes as [rebasing onto `main`](conducting.md#rebasing-onto-main) says: `main`'s side (`git checkout --ours FILE`, `git add FILE`, `git rebase --continue`), then, after the rebase, each such tool rerun and its output committed alone. Only on a conflict in a file written by hand does it run `git rebase --abort`, stop, and tell the user. Step 2's verify covers the result.
   2. When `main`'s new commits change anything the build reads (anything outside `docs/meta/`, `docs/backlog/`, `docs/plans/` and root Markdown), runs the full `npm run verify` in the run worktree, and stops on a failure.
   3. In the main checkout, checks that `main` is still an ancestor of `run/<id>` (`git merge-base --is-ancestor main run/<id>`), and stops if `main` moved after the rebase; then runs `git merge --no-ff --no-edit -m "<id>: merge run/<id>" run/<id>`. The merge commit groups the run on `main`: `git log --first-parent` shows one line per run and `git revert -m 1` undoes one. Unstaged changes in the main checkout do not block it: git moves the paths the merge changes and leaves every dirty path as it is. If git refuses because the merge would overwrite a dirty or untracked path, or because the index has staged changes, the runner stops and tells the user the paths; it never stashes, commits or discards another session's work to get past it.
   4. In the main checkout, runs `npm run fold-run-state -- .claude/worktrees/<id> --caches`, so the token report and `run-stats` keep the run's history: it merges the run worktree's launch log and usage readings into the main checkout's and copies its phase reports. `--caches`, which the runner passes, also copies its build caches, so that the next run's first build starts warm.
   5. Removes the worktree with `git worktree remove .claude/worktrees/<id>` and the branch with `git branch -d run/<id>`. Both refuse unmerged or uncommitted work; on a refusal the runner stops and tells the user, never forcing it.
   6. Starts the retro in the main checkout, in the background, unless [the retro gate](queues.md#the-retro-gate) skips it, and doesn't wait for it: the retro commits its idea file and any follow-ups it added, alone, straight onto `main`. When the retro reports, the runner starts `npm run optimize -- <id>` in the background, in the main checkout, and relays its lines ([ending the run](#ending-the-run); [applying retro optimizations](optimizations.md)).

   Its [end-of-run message](#ending-the-run) gives the merged commit count and the new head of `main`, or, when it stopped, which step stopped it and the branch and worktree it left. Any worktree of a run branch that is fully merged into `main` and clean is removed the same way.

## Ceiling check
<a id="phase-budget-check"></a>
<!-- when: task=run-plan -->

The 7-day usage window is account-wide. Before each phase the runner reads it with `npm run usage-window -- --label "before <id> phase N"`, which saves the reading to `tmp/state/rate-limits.jsonl`. After each phase it runs the same command with `after` in place of `before`. `npm run usage-window -- --deltas` then lists what each phase cost in the window.

**The check.** The phase starts only while the `before` reading is below the queue runner's ceiling, the story's first phase included ([the window](queues.md#the-window)); at or past it, the story stops. It forecasts nothing: no phase price, no story `size`, no other slot's work. A run in one session has no window limit: it takes the readings so `npm run run-stats` keeps its dollars per point.

When the run stops on the window, the runner tells the user the reading, the ceiling, the clusters the handoff has left, and the prompt that resumes the run: *Continue the run of story `id`*. It also does the [stopping early](#stopping-early) move.

## Phase report
<a id="phase-report"></a>
<!-- when: task=conduct-phase -->

The phase owner writes its report to the staging path its prompt names, as its last act, after its last commit. The runner pays for every report on every later turn, so it holds only these lines, in about 150 words:

```
HANDOFF
- Incidents: none
- Checks: verify: PASS …
- Inefficient: none
- Same fix again: none
- Approach check: none
- Resized: none
```

- **First line:** the outcome alone. `DONE` when the story's Definition of Done holds and the handoff is deleted; `HANDOFF` when a next phase goes on from the handoff this phase wrote; `PARKED` when a decision is the user's ([a parked story](stops.md#a-parked-story)).
- **`- Incidents:`** each leaf that failed or was started again, each handoff the phase had to fix, and anything else the next phase or the retro must know, or `none`.
- **`- Checks:`** the phase's final verify line.
- **`- Inefficient:`** anything wasteful in the phase, or `none`.
- **`- Same fix again:`** each root-cause idea the phase wrote by [the same-fix-again rule](conducting.md#same-fix-again), or `none`. The runner reads a report with no such line as `none`.
- **`- Approach check:`** what [the approach check](conducting.md#approach-check) found, in the words its section gives, or `none`. The retro reads it.
- **`- Resized:`** phase 1 only: the old and the new size and the cost the map found ([preflight](conducting.md#phases)), or `none`. When it resized, it also names each open story of the epic that the owner judges does the same kind of work, from their titles and Definitions of Done only, as a hint for the [retro](queues.md#retro-and-optimize), which resizes them; the owner does not.
- **`- Split:`** only on a `DONE` from the final phase that cut the story at a landable end ([the cut at the phase cap](final-phase.md#cap-cut)): the id of the new story that takes the rest. The runner takes it only on a `DONE` from the phase the `phaseCap` allows last, naming a story file on the run branch whose `from` names the story; any other `- Split:` stops the story with the reason ([the loop](queues.md#the-loop), step 5).

[The retro gate](queues.md#the-retro-gate) reads the first line and **Incidents:**: a phase whose report is not `DONE`, or whose **Incidents:** is missing or anything but `none`, makes the story's retro run.

On `PARKED` the report ends, after the fields, with an `## Open decisions` section that holds the whole write-up, in the [shape](decisions.md#open-decisions) an epic's Open decisions take. The section does not count toward the 150 words, and the runner records it as the decisions of the story's park ([a parked story](stops.md#a-parked-story)). A section that departs from the shape parks nothing: the runner stops the story with the check's reasons, as it stops on a report with no outcome.

## After each phase
<!-- when: task=run-plan -->

The runner:

1. Reads the launcher's `conduct:` line. On `FAIL report missing`, on a nonzero exit, or on a report whose first line is not an outcome, it stops the run and tells the user the line and the log's path, because an owner that died can leave commits or half-made work behind. Otherwise it reads the report at the path the line names.
2. Runs the usage reading labeled `after` ([ceiling check](#phase-budget-check)).
3. Reads the checkout's status (`git status`). If the tree is dirty, it stops and tells the user, because an owner that crashed can leave half-made work. The one exception is a dirty path that looks like another session's work and that the build doesn't read. The runner goes on when every dirty path is all of these:
   - Markdown under `docs/meta/`, `docs/backlog/` or `docs/plans/`, which the build doesn't read (`npm run build` is skipped for them, per `AGENTS.md`)
   - not the story's handoff or story file
   - not named in the handoff (`grep -c` on the path)

   It names those paths in its next message to the user. It doesn't tell the next phase owner about them, because an owner stages only its own files. A local run's state is in the [store](backlog-store.md#story-state-files), so it dirties no tree. In a [cloud run](cloud-runs.md#a-story-in-the-cloud) the story's record file (`docs/plans/run-state/<id>/record.json`) never stops the run either: the runner writes it in the run tree, so it is dirty after every phase until the runner commits it. Any other dirty path, including a source file, data file, or grammar page, still stops the run.
4. Acts on the outcome:
   - `DONE`: [ends the run](#ending-the-run).
   - `HANDOFF`: runs [the handoff check](queues.md#the-handoff-check), `npm run -s handoff-check -- docs/plans/active/<id>.md docs/backlog/stories/<id>.md`. Once the handoff passes, it runs [the gate](queues.md#the-gate): the full `npm test`, then `npm run verify -- --since main`, which fails on a failing test or on a new error in a file the handoff lists under **Closed files**. On an issue from either it launches the same phase once more, with `--fix-handoff` or `--fix-gate`, runs both again, and stops when one still fails. Then the [rebase between phases](#rebase-between-phases), the ceiling check, and the next phase. The phase whose number equals [`phaseCap`](queues.md#standing-keys), its rest and fixes included, runs with `--final`, and its owner cuts the story at a landable end when the Definition of Done will not hold ([the cut at the phase cap](final-phase.md#cap-cut)). Only when that phase reports `HANDOFF` is the phase whose number would pass `phaseCap` not launched: the runner asks the user whether to raise the cap or split the rest into a story of its own.
   - `PARKED`: [parks](stops.md#a-parked-story) the story, unless its Open decisions depart from their shape, which stops it instead: moves the run state on the run branch ([stopping early](#stopping-early), steps 1 to 4), records the report's open decisions as the story's park in the [store](backlog-store.md#story-state-files), and commits nothing on `main`. It tells the user what the report says and that `npm run backlog -- decide` answers it. Once each decision is answered, it [takes the story up](#resuming-a-stopped-run).

### Ending the run
<a id="ending-the-run"></a>
<!-- when: task=run-plan, end-run, run-retro -->

The runner:

5. When a phase reports `DONE` and the handoff is gone ([phases and rebases](queues.md#phases-and-rebases)), ends the run. A run in a worktree first merges and cleans up ([merging the run branch](#merging-the-run-branch)). Then, unless [the retro gate](queues.md#the-retro-gate) skips it, it starts the `retro` agent once, in the background and in the main checkout, with the story's id, every session id of the run (its own, and each phase owner's from `tmp/state/full-runs.jsonl`), and each phase report's **Inefficient:** and **Same fix again:** lines, and doesn't wait for it. It tells the user:
   - the phases run
   - the decisions the phase owners settled for review, the story's lines of the [agent decisions ledger](refinement.md#agent-decisions) (`npm run backlog -- review`)
   - what the run cost in both windows (`--deltas`)
   - the command for the per-phase token breakdown, `npm run token-report -- --story <id>`
   - whether the retro is running, and later, when it reports, its findings, one line each, and the idea file it wrote

   When the retro reports, the runner starts `npm run optimize -- <id>` in the background, in the main checkout, and doesn't wait for it: the launcher applies the retro's tips in a worktree of its own and lands them on `main` ([applying retro optimizations](optimizations.md)). When the launcher's lines arrive, the runner relays its summary line and each opportunity line (`npm run optimize -- --help` names them). On a failure line, it tells the user the line, with the branch and the worktree the launcher kept.

### Rebase between phases
<a id="rebase-between-phases"></a>

The runner, never the phase owner, brings `main`'s new work into the run. Before each new phase, when `main` has commits the run branch lacks, it rebases the branch onto them: in a run worktree onto local `main` (`git merge-base --is-ancestor main HEAD` fails, then `git rebase main`); in a checkout already on a branch onto `origin/main` after `git fetch origin main`, with `git push --force-with-lease` as that branch's next push when it was pushed before; in a cloud session onto the clone's `main`, which `git fetch origin main:main` has just brought to `origin/main`, each push after the rebase taking a lease on the tip `origin` held before it ([in the session](cloud-runs.md#in-the-session)). It settles conflicts as [the run merger](queues.md#the-run-merger) does. No verify follows: the next phase's own checks take `main`'s changes in. When a dirty path from step 3 of [after each phase](#after-each-phase) is still in the tree, the rebase waits for a later phase, and the run's end catches up in any case.

## Stopping early
<a id="stopping-early"></a>
<!-- when: task=stop-run -->

When the run terminates before completion, the runner moves the run state into the story's run-state folder, so a later session can resume from git. This covers every stop of a run, and a `PARKED` phase's park: a failed launch or nonzero exit, a report with no outcome, a dirty tree, a handoff that still fails its check, `PARKED`, and a stop the user asks for. A run that ends at [step 5](#ending-the-run) doesn't move anything.

1. Creates `docs/plans/run-state/<id>/` if it is missing.
2. Moves each phase report, `tmp/state/full-runs/<id>-phase-<N>.md`, into it with `mv`. The files are untracked, so `git mv` doesn't apply.
3. Copies this story's lines from `tmp/state/full-runs.jsonl` into `docs/plans/run-state/<id>/full-runs.jsonl`. The shared log stays in `tmp/`, because it also holds other stories' lines and the token report reads it there.
4. Commits the moved files, and nothing else: `git add` with only the new paths, then `git commit -m "run state of <id>, stopped at phase N" -- <paths>`, ending the message with the attribution line. The `-- <paths>` form keeps other dirty paths out of the commit, including any that caused the stop.
5. Tells the user the commit hash and the paths, and what stopped the run. A `PARKED` phase commits nothing on `main`: its open decisions are the story's park in the [store](backlog-store.md#story-state-files), and the reply says that `npm run backlog -- decide` answers them.

A stop never moves a file that the build reads. When the story goes on, the runner copies the moved phase reports back to `tmp/state/full-runs/` of the run worktree, so the retro and the token report read every phase's; a session does the same with `cp -p`.

## Resuming a stopped run
<a id="resuming-a-stopped-run"></a>
<!-- when: task=resume-run -->

A phase owner learns a decision only from the story file, its epic, the handoff and the story's record in the [store](backlog-store.md#story-state-files): the launcher passes no more than the phase and its flags. So the answer to a decision that parked the story is recorded before another owner starts, and nothing in the [run worktree](#running-in-a-worktree) is edited by hand:

1. The user answers each decision with `npm run backlog -- decide <id> <n> "<answer>"` (or `--accept`, `--accept-all`), or the runner UI's buttons ([lifting a park](stops.md#lifting-a-park)), which commit each answer into the story file on `main` and record it in the store. When the user answers the runner session instead, the runner runs `decide` for them. Nobody edits the story file's decisions by hand.
2. While a decision is open, the park stays and the story waits. The last answer lifts the park.
3. The runner rebases the run branch onto `main` in the run worktree, settling conflicts as the [rebase between phases](#rebase-between-phases) does, so the story file with the user's answers is on the run branch.
4. The runner runs the [ceiling check](#phase-budget-check), then launches the parked phase again with `--rest`; its owner reads the answers in the story file and lands each one.

A stop that is not a park resumes the same way from step 3, once the user has fixed what stopped it, with `--rest` on the phase that stopped.

## Keeping in step
<!-- when: edits=docs/meta/procedures/runs.md -->

A [run queue](queues.md) does the runner's steps in `scripts/run-queue.ts` instead of a session: the ceiling check, the checks [after each phase](#after-each-phase), [stopping early](#stopping-early) and step 5 of [running in a worktree](#running-in-a-worktree). When one of those changes here, change the script in the same commit.
