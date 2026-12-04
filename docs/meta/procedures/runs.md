# Full execution (editors)

How one session carries out a whole proposal, every phase, without the user starting each one. This is optional. The default is one phase per session, per [proposals.md](proposals.md#phases), and every other procedure page assumes it. Run a proposal this way only when the user asks for it (*Run all of `name.md`*); any `READY` or `IN PROGRESS` plan may run this way. A full run never goes in `main` unless the user explicitly says to run it there. When the session is already on a branch other than `main`, run in that checkout; otherwise run in a worktree ([running in a worktree](#running-in-a-worktree)). Everything in [proposals.md](proposals.md) still holds except where this page says otherwise.

## Roles

| Role | Who | Does |
|------|-----|------|
| **Runner** | the session the user talks to | runs the [usage gate](#usage-gate), starts one phase executor per phase, reads its [phase report](#phase-report), decides whether to go on |
| **Phase executor** | a top-level `claude -p` process that runs the `phase-executor` agent (`.claude/agents/phase-executor.md`), started by `npm run phase-exec`; a `phase-executor` subagent is the [fallback](#subagent-fallback) | the orchestrator of [proposals.md](proposals.md) for one phase, with the [changes below](#phase-executor) |
| **Worker** | `proposal-worker`, `checkpoint-writer`, `style-editor`, `Explore`, started by the executor | one unit, unchanged |

A process executor is a session of its own, so its workers sit one layer below it, and its prompt cache lasts an hour: a worker that runs past five minutes doesn't make it write its context again. Like its workers and a subagent executor, it starts without `AGENTS.md`: `claude -p --agent` ignores the agent file's `omitClaudeMd`, so the launcher sets `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` in its environment. It also sets `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`: by default `claude -p` terminates 600 seconds after its last turn while background tasks still run, which kills a worker the executor is waiting on. An agent definition cannot limit which agent types it starts (a type list in its `tools` is ignored), so the agent file names the allowed types. The executor passes each unit's `model` and `effort` from the plan as Agent tool parameters ([step 7](proposals.md#running-with-subagents)). A `claude -p` process's Agent tool takes `effort` only from Claude Code 2.1.332 on, so the launcher checks `claude --version` first and refuses to start an older one; upgrade the `claude` on `PATH`, then launch again.

The runner stays lean so that it can last the whole run:

- It reads the proposal's Status line and phase list only (`npm run outline -- <proposal>`, then that range), never the items, diffs, or worker reports.
- It never edits the proposal or any other file, with two exceptions: the move in [stopping early](#stopping-early), and recording the user's answers in the proposal when a stopped run [resumes](#resuming-a-stopped-run).
- It launches each executor with `npm run phase-exec -- <proposal> <phase>` in a background Bash call, where `<phase>` is the phase's name as the plan gives it: a number (`3`) or a label (`P5a`), never a number the runner makes up for a lettered phase (`<N>` and *phase N* on this page stand for that name). It adds `--rest` for the rest of a split phase, and `--model` or `--effort` when the plan names values other than `opus` and `high` for the phase. The launcher gives the process a one-line prompt that names the phase and the staging path for its report, `tmp/state/full-runs/<name>-phase-<N>.md`. The runner then ends its turn and waits for the call's completion notice, never polling or sleeping.
- When the process starts, the launcher appends the phase to `tmp/state/full-runs.jsonl` with its session id and start time, so a running or crashed executor's session is on record; at exit it adds the end time, exit code and report path to that line. It then prints one line, `phase-exec: <report path> exit <code> session <uuid>`, or `phase-exec: FAIL report missing …` with the same fields. The process's own output goes to `tmp/logs/phase-exec-<name>-phase-<N>.log`, which the runner never reads whole.

**Cross-phase data.** Anything one phase leaves for a later phase or for the end of the run, such as phase reports and the launch log, is run state. While the run is going it stays where the launcher writes it, under `tmp/`. If the run ends before completion, the runner moves it to `docs/proposals/run-state/<name>/`, which is git-tracked, so a resumed run can continue in another environment ([stopping early](#stopping-early)). The `grammar-newcomer-rewrite.md` proposal keeps its run state in the same folder. The folder goes when the proposal closes ([consolidate](proposals.md#consolidate)).

<a id="subagent-fallback"></a>
**Subagent fallback.** The runner starts the executor as a subagent instead when the plan names a subagent executor for the phase, or when the launcher fails without running an executor: `claude` would not start (`FAIL report missing …` with `exit 127`; the log says why), or the launcher itself failed in a way the runner can't fix. It launches it with `subagent_type: "phase-executor"`, `model: "opus"` and `effort: "high"`, unless the plan names other values, and a one-line prompt: *Carry out phase N of `name.md` as a full-run phase executor.* The subagent returns its report instead of staging it. Its workers sit two layers below the runner, inside Claude Code's default nesting limit of three.

## Running in a worktree
<a id="running-in-a-worktree"></a>

A run goes in a checkout of its own, so the main checkout stays free for other work while it runs. Do this whenever the session is on `main` and the user has not explicitly said to run in `main`. Everything on this page holds as written, with *the main checkout* read as the run checkout; a session already on a branch runs in that checkout and skips steps 1 and 5.

1. **Where.** Make the run checkout with `git worktree add -b run/<name> .claude/worktrees/<name> main`. It must not sit under `tmp/worktrees/`: a checkout there counts as a unit worktree, so heavy builds refuse to start in it. `.claude/worktrees/` is ignored by git.
2. **Seed it.** Link `node_modules` and `.venv` to the main checkout's. Copy `tmp/cache/` and `tmp/state/`; the copied `rate-limits.jsonl` and `full-runs.jsonl` give the [forecast](#usage-gate) its history.
3. **Run from it.** The runner runs every command in the run checkout, `usage-window` and `phase-exec` included. The launcher starts the executor in the checkout it runs from, so reports, logs and the launch log land in that checkout's `tmp/`. Unit worktrees still go under the main checkout's `tmp/worktrees/`, seeded from the run checkout, and merge onto the run branch. Their folder and branch are named `<name>.<ID>` (`<name>` being the run checkout's folder), so two runs can both have a `U1`; `unit-worktree` commands still take the plain ID, `list` shows only this run's units, and `path <ID>` prints the path a brief names. The run checkout has a heavy-build lock of its own, shared with its unit worktrees, so its builds never wait on the main checkout's or another run's. Several runs at once each run their own full build, which only a machine with the memory for them should do.
4. **Stops.** A [stop](#stopping-early) commits its run state on the run branch, and a [resumed run](#resuming-a-stopped-run) continues in the same checkout. The stop message names the branch and the checkout's path.
5. **End.** When the run ends at [step 5](#after-each-phase), the runner merges the branch into `main` and removes the checkout, in this order, unless the user said not to:
   1. Rebases the run branch onto `main` in the run checkout. It settles each conflict in a file a tool writes as [Rebase before the final check](proposals.md#rebase-before-the-final-check) says: `main`'s side (`git checkout --ours FILE`, `git add FILE`, `git rebase --continue`), then, after the rebase, each such tool rerun and its output committed alone. Only on a conflict in a file written by hand does it run `git rebase --abort`, stop, and tell the user. Step 2's verify covers the result.
   2. When `main`'s new commits change anything the build reads (anything outside `docs/meta/`, `docs/proposals/` and root Markdown), runs the full `npm run verify` in the run checkout, and stops on a failure.
   3. In the main checkout, checks that `main` is still an ancestor of `run/<name>` (`git merge-base --is-ancestor main run/<name>`), and stops if `main` moved after the rebase; then runs `git merge --no-ff --no-edit -m "<name>: merge run/<name> [skip-cd]" run/<name>`. The merge commit groups the run on `main`: `git log --first-parent` shows one line per run and `git revert -m 1` undoes one. Unstaged changes in the main checkout do not block it: git moves the paths the merge changes and leaves every dirty path as it is. If git refuses because the merge would overwrite a dirty or untracked path, or because the index has staged changes, the runner stops and tells the user the paths; it never stashes, commits or discards another session's work to get past it.
   4. In the main checkout, runs `npm run fold-run-state -- .claude/worktrees/<name>`, so the token report and the [forecast](#usage-gate) keep the run's history: it merges the run checkout's launch log and usage readings into the main checkout's and copies its phase reports.
   5. Removes the checkout with `git worktree remove .claude/worktrees/<name>` and the branch with `git branch -d run/<name>`. Both refuse unmerged or uncommitted work; on a refusal the runner stops and tells the user, never forcing it.
   6. Starts the [run reviewer](#after-each-phase) in the main checkout, in the background, and doesn't wait for it: the reviewer commits its idea file alone, straight onto `main`.

   Its [end-of-run message](#after-each-phase) gives the merged commit count and the new head of `main`, or, when it stopped, which step stopped it and the branch and checkout it left. Any worktree of a run branch that is fully merged into `main` and clean is removed the same way.

## Usage gate
<a id="usage-gate"></a>

The 7-day usage window is account-wide: every session, subagent, and claude.ai chat counts toward it. Before each phase the runner reads it with `npm run usage-window -- --label "before name.md phase N"`, with the phase's name from the plan. That makes one minimal haiku call, under $0.001, and saves the reading to `tmp/state/rate-limits.jsonl`. After each phase it runs the same command with `after` in place of `before`. `npm run usage-window -- --deltas` then lists what each phase cost in the window.

**Forecast.** The next phase's cost is its unit count times the cost of a unit, plus a quarter for margin. The cost of a unit is the median of (phase delta ÷ the phase's units) over this run's finished phases, or over earlier full runs in `--deltas` when this run has none. A delta marked *window reset* doesn't count. With no history at all, assume a phase costs 1 point of the 7-day window.

**Limit.** Start the phase only when current use plus the forecast stays under **99%** of the 7-day window.

When the limit would be crossed:

| Case | Runner |
|------|--------|
| 7-day limit | Stops the run for human review. |
| The reading fails or has no windows | Stops the run before the phase. A guess near the limit is the overrun the gate exists to prevent. |

To stop for review, the runner tells the user the reading, the forecast, the phases left, and the prompt that resumes the run: *Continue the full run of `name.md`*. It also does the [stopping early](#stopping-early) move.

## Phase executor
<a id="phase-executor"></a>

The executor reads the sections of [proposals.md](proposals.md) an orchestrator uses (*Open decisions*, with *Audited runs* only for an audited plan; *Stop and alert*; *Phases*; *Running with subagents*; *Commits*; *Resuming* only when it resumes) and runs the phase as its orchestrator: baseline, briefs, gates, commits, consolidation. These things change, the first four because no user is there to answer:

- **No questions.** It never waits for the user. Where [proposals.md](proposals.md) says to tell the user something, it puts it in the [phase report](#phase-report).
- **Stop and alert.** A [stop-and-alert](proposals.md#stop-and-alert) finding still stops the run. The executor carries out the steps there up to telling the user, then returns `STOPPED`, with the finding and the options it sees in the report.
- **End of phase.** After the phase's last commit and the consolidated proposal's commit, it writes the report to the staging path its prompt names, as its last act, and also returns it, instead of naming the next prompt. A subagent executor, whose prompt names no path, only returns it. When it ends a phase early on budget ([phases](proposals.md#phases)), it reports `SPLIT`, and the runner starts a fresh executor for the rest (`--rest`), after the usage gate. The launcher's background Bash call is killed 2 hours after it starts, so the prompt names the start time, and the executor also returns `SPLIT` at the first unit boundary 90 minutes or more after it.
- **Open decisions.** It settles the autonomous and review-later ones, and skips past the blocking ones ([agent decisions](#agent-decisions)).
- **One wave.** It launches every unit of the phase's wave in one message, each in its own worktree ([proposals.md](proposals.md#running-with-subagents), step 9), then ends its turn, never polling or sleeping. It handles each completion notice as it comes, by committing that unit in its worktree. After the last one it merges the wave, regenerates, makes the registry edits, runs the tail unit, and runs the full verify ([commits](proposals.md#commits)).
- **Foreground verify.** A process executor runs the phase's full verify in the foreground, with a 600000 ms Bash timeout, and runs it again if it times out. [proposals.md](proposals.md#running-with-subagents) step 5 runs it in the background, but a `claude -p` process exits as soon as its turn ends with only a background Bash call running, which kills the verify and leaves the phase without a report. The start baseline may still run in the background as step 5 says, because the executor does not end its turn before `unit-worktree add`, which waits for the baseline in the foreground. A subagent executor follows step 5.
- **Reading the proposal.** It lists the proposal's headings (`npm run -s outline`) and reads from the top to `### Units`, leaving out Background; then only its own phase's unit blocks, and every section after the *Rule digest* (*Gates*, *Commits*, and *Open decisions* and *Findings* when they come after). It skips the *Rule digest*, which each brief carries, and opens Background only when a unit needs it.

## Agent decisions
<a id="agent-decisions"></a>

The executor sorts and settles open decisions as [decision classes](proposals.md#decision-classes) and [settling a decision](proposals.md#settling-a-decision) say, the same as in a one-phase run. Only blocking decisions change, because nobody answers until the run ends:

- The executor leaves a blocking decision under Open decisions, skips the items that need it, lists it in the [phase report](#phase-report), and goes on with the rest.
- When later phases build on the skipped items, it [stops the run](proposals.md#stop-and-alert) instead.

In an [audited run](proposals.md#audited-runs) fewer decisions are blocking, and the executor logs what it settles in the ledger instead of on the Status line.

## Phase report
<a id="phase-report"></a>

The runner pays for every report on every later turn, so the executor keeps it to these fields, in about 150 words:

- **Outcome:** `DONE`, `SPLIT` (and where it split) or `STOPPED`
- **Phase:** which phase, and the point reached
- **Commits:** hashes, one line
- **Decided by agent:** each review-later decision's topic, its confidence, and whether it is flagged; in an audited run, the summary line of `npm run grammar-rows -- --rulings` instead
- **Blocking:** each blocking decision's topic, and whether a later phase needs it
- **Stop:** the finding and its options, only when `STOPPED`
- **Gate:** the final verify line, and the recall gate when the phase ran it
- **Units:** how many ran, for the forecast
- **Inefficient:** anything wasteful in the run, or none

## After each phase

The runner:

1. Reads the launcher's `phase-exec:` line. On `FAIL report missing`, or on a nonzero exit, it stops the run and tells the user the line and the log's path, because an executor that died can leave commits or half-made work behind. The one exception is `exit 127` with no report, where `claude` never started: the runner starts the [subagent fallback](#subagent-fallback) for the phase instead. Otherwise it reads the report at the path the line names.
2. Runs the usage reading labeled `after`.
3. Checks `git status --short`. If the tree is dirty, it stops and tells the user, because an executor that crashed can leave half-made work. The one exception is a dirty path that looks like another session's work and that the build doesn't read. The runner goes on when every dirty path is all of these:
   - Markdown under `docs/proposals/` or `docs/meta/`, which the build doesn't read (`npm run build` is skipped for them, per `AGENTS.md`)
   - not the running proposal
   - not named in the running proposal (`grep -c` on the path)

   It names those paths in its next message to the user. It doesn't tell the next executor about them, because executors stage only their own files ([commits](proposals.md#commits)). Any other dirty path, including a source file, data file, or grammar page, still stops the run.
4. Acts on the outcome:
   - `DONE`: the usage gate, then the next phase.
   - `SPLIT`: the usage gate, then a fresh executor for the rest (`--rest`).
   - `STOPPED`: tells the user what the report says and waits. When the user answers, it [resumes the run](#resuming-a-stopped-run).
5. When the proposal has been deleted or turned back into an idea ([consolidate](proposals.md#consolidate)), ends the run. It starts the `run-reviewer` agent once, in the background, with the proposal's filename, every session id of the run (its own, and each process executor's from `tmp/state/full-runs.jsonl`), and each phase report's *Inefficient* line, and doesn't wait for it. A run in a worktree first merges and cleans up, and starts the reviewer last, in the main checkout ([running in a worktree](#running-in-a-worktree), step 5). It tells the user:
   - the phases run
   - the *Decided by agent* list, flagged entries first, or in an audited run the ledger's count of unreviewed rulings
   - the blocking decisions still open
   - what the run cost in both windows (`--deltas`)
   - the command for the per-phase token breakdown, `npm run token-report -- --session <ids>`, with the runner's session id and each executor's from `tmp/state/full-runs.jsonl`, comma-separated; it nests each executor's workers under it with a subtotal; it also lists each transcript's cache writes by kind (`w5m` / `w1h`) and its longest gap between calls, flagged over 5 minutes
   - that the run reviewer is running, and later, when it reports, its findings, one line each, and the idea file it wrote

## Stopping early
<a id="stopping-early"></a>

When the run terminates before completion, the runner moves the run state into the proposal's run-state folder, so a later session can resume from git. This covers every stop above: the usage-gate stops, `STOPPED`, a failed launch or nonzero exit, a dirty tree, and a stop the user asks for. A run that ends at step 5 doesn't move anything.

1. Creates `docs/proposals/run-state/<name>/` if it is missing.
2. Moves each phase report, `tmp/state/full-runs/<name>-phase-<N>.md`, into it with `mv`. The files are untracked, so `git mv` doesn't apply.
3. Copies this proposal's lines from `tmp/state/full-runs.jsonl` into `docs/proposals/run-state/<name>/full-runs.jsonl`. The shared log stays in `tmp/`, because it also holds other proposals' lines and the token report reads it there.
4. Commits the moved files, and nothing else: `git add` with only the new paths, then `git commit -m "run state of <name>.md, stopped at phase N [skip-cd]" -- <paths>`, ending the message with the attribution line. The `-- <paths>` form keeps other dirty paths out of the commit, including any that caused the stop.
5. Tells the user the commit hash and the paths, and what stopped the run.

A stop never moves a file that the build reads.

## Resuming a stopped run
<a id="resuming-a-stopped-run"></a>

An executor learns a decision only from the proposal: the launcher passes no more than the phase and its flags, and a later session resumes from the proposal and its Status line ([resuming](proposals.md#resuming)). So when the user settles a blocking decision that stopped the run, the runner writes the answer there before it starts another executor:

1. Reads the proposal's Open decisions section, and under each decision the user settled, adds a line that starts **User decision (date):** and names the option chosen, in a clause.
2. Changes the restart note on the Status line to say the decision is settled and where the phase restarts.
3. Commits the proposal alone: `git commit -m "name.md: record the user's decisions on <topics> [skip-cd]" -- <proposal>`, ending the message with the attribution line.
4. Runs the [usage gate](#usage-gate), then launches the stopped phase with `--rest`, even when the executor reverted all of it and the phase starts over: the Status line says where it restarts.

The executor then lands each decision the way any user decision lands ([settling a decision](proposals.md#settling-a-decision)). A decision the user leaves open stays blocking, and the run stays stopped while later phases need it.

## Keeping in step

A [run queue](run-queue.md) does the runner's steps in `scripts/run-queue.ts` instead of a session: the usage gate, the checks [after each phase](#after-each-phase), [stopping early](#stopping-early) and step 5 of [running in a worktree](#running-in-a-worktree). When one of those changes here, change the script in the same commit.

`.claude/agents/phase-executor.md` restates the [phase executor](#phase-executor) changes, [agent decisions](#agent-decisions), and the [phase report](#phase-report). When you change one of those here, make the same change there. It also counts as one of the agent files that [proposals.md](proposals.md#running-with-subagents) keeps in step.
