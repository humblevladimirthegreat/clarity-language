# Runs (editors)

How one session carries out a whole plan, every phase, without the user starting each one. This is optional. The default is one phase per session, per [conducting.md](conducting.md#phases), and every other procedure page assumes it. Run a plan this way only when the user asks for it (*Run all of `name.md`*); any `READY` or `IN PROGRESS` plan may run this way. A run never goes in `main` unless the user explicitly says to run it there. When the session is already on a branch other than `main`, run in that checkout; otherwise run in a worktree ([running in a worktree](#running-in-a-worktree)). Everything in [conducting.md](conducting.md) still holds except where this page says otherwise.

## Roles

| Role | Who | Does |
|------|-----|------|
| **Runner** | the session the user talks to, or the queue script of [queues.md](queues.md) | runs the [phase budget check](#phase-budget-check), starts one conductor per phase, reads its [phase report](#phase-report), decides whether to go on |
| **Conductor** | a top-level `claude -p` process that runs the `conductor` agent (`.claude/agents/conductor.md`), started by `npm run conduct`; a `conductor` subagent is the [fallback](#subagent-fallback) | the conductor of [conducting.md](conducting.md) for one phase, with the [changes below](#conductor) |
| **Worker** | `worker`, `checkpoint-writer`, `style-editor`, `Explore`, started by the conductor | one unit, unchanged |

A process conductor is a session of its own, so its workers sit one layer below it, and its prompt cache lasts an hour: a worker that runs past five minutes doesn't make it write its context again. Like its workers and a subagent conductor, it starts without `AGENTS.md`: `claude -p --agent` ignores the agent file's `omitClaudeMd`, so the launcher sets `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` in its environment. It also sets `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`: by default `claude -p` terminates 600 seconds after its last turn while background tasks still run, which kills a worker the conductor is waiting on. An agent definition cannot limit which agent types it starts (a type list in its `tools` is ignored), so the agent file names the allowed types. The conductor passes each unit's `model` and `effort` from the plan as Agent tool parameters ([step 7](conducting.md#running-with-subagents)). A `claude -p` process's Agent tool takes `effort` only from Claude Code 2.1.332 on, so the launcher checks `claude --version` first and refuses to start an older one; upgrade the `claude` on `PATH`, then launch again.

The runner stays lean so that it can last the whole run:

- It reads the plan's Status line and phase list only (`npm run outline -- <plan>`, then that range), never the items, diffs, or worker reports.
- It reads another procedure page only by its outline and the section it needs (`npm run -s outline -- <page>`, then that range), and never reads [queues.md](queues.md) whole: a 244-line read at 61k of context cost one run about 105k weighted tokens of carry. For a story with no plan, the section is [the planner](queues.md#the-planner).
- It never edits the plan, its epic, or any other file, with two exceptions: the move in [stopping early](#stopping-early), and recording the user's answers when a stopped run [resumes](#resuming-a-stopped-run).
- It launches each conductor with `npm run conduct -- <plan> <phase>` in a background Bash call, where `<phase>` is the phase's name as the plan gives it: a number (`3`) or a label (`P5a`), never a number the runner makes up for a lettered phase (`<N>` and *phase N* on this page stand for that name). It adds `--rest` for the rest of a `PARTIAL` phase, and `--model` or `--effort` when the plan names values other than `opus` and `high` for the phase. The launcher gives the process a one-line prompt that names the phase and the staging path for its report, `tmp/state/full-runs/<name>-phase-<N>.md`. The runner then ends its turn and waits for the call's completion notice, never polling or sleeping.
- When the process starts, the launcher appends the phase to `tmp/state/full-runs.jsonl` with its session id and start time, so a running or crashed conductor's session is on record; at exit it adds the end time, exit code and report path to that line, and the session's cost from the process's `--output-format json` result: `cost_usd` (its `total_cost_usd`), `turns`, `api_ms`, the input, output, cache-read and cache-write token counts, and `models`, the cost of each model it used. It also records what the session committed: the start line holds `head_start`, the commit hash of `HEAD` at launch, and at exit the line gains `head_end` and the counts of `git diff head_start head_end`: `files_changed`, `lines_added`, `lines_removed`, and `lines_modified`, the smaller of each hunk's removed and added counts, since git has no notion of a modified line. Uncommitted changes are not counted; another process's commits in the same checkout during the session are. A line written now is `schema: 2` and adds, as far as the data exists, these fields. Identity: `schema`, `role` (`phase` on a conductor's line, the agent's role on the runner's own), `story`, `epic` (null for a lone story), `run_id`, shared by every session of one queue pass over a story, `step`, the runner's step, and on a phase line `phase` (the plan's label, a numeric phase as `P<n>`), `phase_index`, its 1-based place in the plan, and `rest`. Usage, which the runner writes onto the line by session id after its after-reading, so a phase launched outside the runner has none: `usage`, the readings before and after the step, `points_7d` and `points_5h`, their differences (null when a reading failed or the window reset), and `budget_points`, the 7-day points the plan budgeted for the phase. Exclusivity: `concurrent`, the number of other sessions active during this one, and `exclusive`, true when that is 0. Lines: beside the four totals, `lines` holds `{ added, removed, moved }` per kind of path, as `pathKind` in `scripts/lib/git-line-stats.ts` classifies it. Outcome: `outcome` (`done`, `partial`, `failed` or `stopped`), `units_planned`, `units_done`, `commits` and `verify`. Time and agents: `wall_ms`, `heavy_wait_ms` and `agents`, one entry per subagent type. A planner's line also has `phases_planned` and `small`. `npm run run-stats` reports over these lines, and `npm run run-stats -- --backfill` fills what it can on older lines (`--write` saves it). It then prints one line, `conduct: <report path> exit <code> session <uuid>`, or `conduct: FAIL report missing …` with the same fields. The process's own output goes to a log of the plan and phase under `tmp/logs/` (its stderr, then its final text), with the JSON result beside it as a `.json` file; the runner never reads the log whole.

**Cross-phase data.** Anything one phase leaves for a later phase or for the end of the run, such as phase reports and the launch log, is run state. While the run is going it stays where the launcher writes it, under `tmp/`. If the run ends before completion, the runner moves it to `docs/plans/run-state/<name>/`, which is git-tracked, so a resumed run can continue in another environment ([stopping early](#stopping-early)). The folder goes when the plan lands: its last phase deletes the plan and its run state ([consolidate](conducting.md#consolidate)).

<a id="subagent-fallback"></a>
**Subagent fallback.** The runner starts the conductor as a subagent instead when the plan names a subagent conductor for the phase, or when the launcher fails without running a conductor: `claude` would not start (`FAIL report missing …` with `exit 127`; the log says why), or the launcher itself failed in a way the runner can't fix. It launches it with `subagent_type: "conductor"`, `model: "opus"` and `effort: "high"`, unless the plan names other values, and a one-line prompt: *Carry out phase N of `name.md` as a run's conductor.* The subagent returns its report instead of staging it. Its workers sit two layers below the runner, inside Claude Code's default nesting limit of three.

## Running in a worktree
<a id="running-in-a-worktree"></a>

A run goes in a worktree of its own, the run worktree, so the main checkout stays free for other work while it runs. Do this whenever the session is on `main` and the user has not explicitly said to run in `main`. Everything on this page holds as written, with *the main checkout* read as the run worktree; a session already on a branch runs in that checkout and skips steps 1 and 5.

1. **Where.** Make the run worktree with `git worktree add -b run/<name> .claude/worktrees/<name> main`. It must not sit under `tmp/worktrees/`: a worktree there counts as a unit worktree, so heavy builds refuse to start in it. `.claude/worktrees/` is ignored by git.
2. **Seed it.** Link `node_modules` and `.venv` to the main checkout's, unless the worktree's `package-lock.json` needs packages of its own: the [queue runner](queues.md#the-loop) then removes the link and runs `npm ci` in the worktree. Copy `tmp/cache/` and `tmp/state/`; the copied `rate-limits.jsonl` and `full-runs.jsonl` give the [forecast](#phase-budget-check) its history.
3. **Run from it.** The runner runs every command in the run worktree, `usage-window` and `conduct` included. The launcher starts the conductor in the worktree it runs from, so reports, logs and the launch log land in that worktree's `tmp/`. Unit worktrees still go under the main checkout's `tmp/worktrees/`, seeded from the run worktree, and merge onto the run branch. Their folder and branch are named `<name>.<ID>` (`<name>` being the run worktree's folder), so two runs can both have a `U1`; `unit-worktree` commands still take the plain ID, `list` shows only this run's units, and `path <ID>` prints the path a brief names. The run worktree has a heavy-build lock of its own, shared with its unit worktrees, so its builds never wait on the main checkout's or another run's. Several runs at once each run their own full build, which only a machine with the memory for them should do.
4. **Stops.** A [stop](#stopping-early) commits its run state on the run branch. A `BLOCKED` stop also records the run state and the open decisions in one commit on `main`, so the user settles them in their own checkout and never edits the run worktree. A [resumed run](#resuming-a-stopped-run) continues in the same worktree, after the runner rebases the run branch onto `main`. The stop message names the branch and the worktree's path.
5. **End.** When the run ends at [step 5](#after-each-phase), the runner merges the branch into `main` and removes the worktree, in this order, unless the user said not to:
   1. Rebases the run branch onto `main` in the run worktree. It settles each conflict in a file a tool writes as [rebasing onto `main`](conducting.md#rebasing-onto-main) says: `main`'s side (`git checkout --ours FILE`, `git add FILE`, `git rebase --continue`), then, after the rebase, each such tool rerun and its output committed alone. Only on a conflict in a file written by hand does it run `git rebase --abort`, stop, and tell the user. Step 2's verify covers the result.
   2. When `main`'s new commits change anything the build reads (anything outside `docs/meta/`, `docs/backlog/`, `docs/plans/` and root Markdown), runs the full `npm run verify` in the run worktree, and stops on a failure.
   3. In the main checkout, checks that `main` is still an ancestor of `run/<name>` (`git merge-base --is-ancestor main run/<name>`), and stops if `main` moved after the rebase; then runs `git merge --no-ff --no-edit -m "<name>: merge run/<name>" run/<name>`. The merge commit groups the run on `main`: `git log --first-parent` shows one line per run and `git revert -m 1` undoes one. Unstaged changes in the main checkout do not block it: git moves the paths the merge changes and leaves every dirty path as it is. If git refuses because the merge would overwrite a dirty or untracked path, or because the index has staged changes, the runner stops and tells the user the paths; it never stashes, commits or discards another session's work to get past it.
   4. In the main checkout, runs `npm run fold-run-state -- .claude/worktrees/<name>`, so the token report and the [forecast](#phase-budget-check) keep the run's history: it merges the run worktree's launch log and usage readings into the main checkout's and copies its phase reports.
   5. Removes the worktree with `git worktree remove .claude/worktrees/<name>` and the branch with `git branch -d run/<name>`. Both refuse unmerged or uncommitted work; on a refusal the runner stops and tells the user, never forcing it.
   6. Starts the [retro](#after-each-phase) in the main checkout, in the background, and doesn't wait for it: the retro commits its idea file and any follow-ups it added, alone, straight onto `main`. When the retro reports, the runner starts `npm run optimize -- <name>` in the background, in the main checkout, and relays its lines ([after each phase](#after-each-phase), step 5; [applying retro optimizations](optimizations.md)).

   Its [end-of-run message](#after-each-phase) gives the merged commit count and the new head of `main`, or, when it stopped, which step stopped it and the branch and worktree it left. Any worktree of a run branch that is fully merged into `main` and clean is removed the same way.

## Phase budget check
<a id="phase-budget-check"></a>
<a id="usage-gate"></a>

The 7-day usage window is account-wide: every session, subagent, and claude.ai chat counts toward it. Before each phase the runner reads it with `npm run usage-window -- --label "before name.md phase N"`, with the phase's name from the plan. That makes one minimal haiku call, under $0.001, and saves the reading to `tmp/state/rate-limits.jsonl`. After each phase it runs the same command with `after` in place of `before`. `npm run usage-window -- --deltas` then lists what each phase cost in the window.

**Forecast.** The next phase's cost is its unit count times the cost of a unit, plus a quarter for margin. The cost of a unit is the median of (phase delta ÷ the phase's units) over this run's finished phases, or over earlier runs in `--deltas` when this run has none. A delta marked *window reset* doesn't count. With no history at all, assume a phase costs 1 point of the 7-day window.

**No limit of its own.** The check reads the window and forecasts the phase; it sets no limit. The only limit is the queue runner's ceiling ([the window](queues.md#the-window)), which stops a queue run before a phase whose forecast would pass it, or whose reading fails or has no windows. A one-session run started by hand has no window limit: it takes the readings so the forecast keeps its history.

When the ceiling stops a run, the runner tells the user the reading, the forecast, the phases left, and the prompt that resumes the run: *Continue the run of `name.md`*. It also does the [stopping early](#stopping-early) move.

## Conductor
<a id="conductor"></a>

The conductor reads the sections of [conducting.md](conducting.md) a conductor uses (*Open decisions*, with *Audited epics* only for an audited epic's plan; *Stop and alert*; *Phases*; *Running with subagents*; *Commits*; *Resuming* only when it resumes) and conducts the phase: baseline, briefs, checks, commits, consolidation. These things change, the first four because no user is there to answer:

- **No questions.** It never waits for the user. Where [conducting.md](conducting.md) says to tell the user something, it puts it in the [phase report](#phase-report).
- **Stop and alert.** A [stop-and-alert](conducting.md#stop-and-alert) finding still stops the run. The conductor carries out the steps there up to telling the user, but moves no epic and edits no epic's or story's Open decisions; it returns `BLOCKED`, with the finding and the options it sees under the report's `## Open decisions` ([phase report](#phase-report)).
- **End of phase.** After the phase's last commit and the consolidated plan's commit, it writes the report to the staging path its prompt names, as its last act, and also returns it, instead of naming the next prompt. A subagent conductor, whose prompt names no path, only returns it. When it ends a phase early on budget ([phases](conducting.md#phases)), it reports `PARTIAL`, and the runner starts a fresh conductor for the rest (`--rest`), after the phase budget check. The launcher's background Bash call is killed 2 hours after it starts, so the prompt names the start time, and the conductor also returns `PARTIAL` at the first unit boundary 90 minutes or more after it.
- **No rebase.** It never rebases, fetches or pulls: the runner rebases the run branch [between phases](#rebase-between-phases) and at the run's end, so the phase starts on `main` as it stood and its full verify runs on the branch it built.
- **Open decisions.** It settles the autonomous and review-later ones; a blocking one stops the run, and the conductor writes it only into its report ([agent decisions](#agent-decisions)).
- **All units at once.** It launches every unit of the phase in one message, each in its own worktree ([conducting.md](conducting.md#running-with-subagents), step 9), then ends its turn, never polling or sleeping. It handles each completion notice as it comes, by committing that unit in its worktree. After the last one it merges the units, regenerates, makes the registry edits, runs the tail, and runs the full verify ([commits](conducting.md#commits)).
- **Foreground verify.** A process conductor runs the phase's full verify in the foreground, with a 600000 ms Bash timeout, and runs it again if it times out. [conducting.md](conducting.md#running-with-subagents) step 5 runs it in the background, but a `claude -p` process exits as soon as its turn ends with only a background Bash call running, which kills the verify and leaves the phase without a report. The start baseline may still run in the background as step 5 says, though `unit-worktree add` no longer waits for it: while it runs, the units' workers keep the process alive, since each worker's first scoped check waits on the parent's lock for the baseline to end, and the conductor reads its `BASELINE` line before the merge. A subagent conductor follows step 5.
- **Reading the plan.** It lists the plan's headings (`npm run -s outline`) and reads from the top to `### Units`; then only its own phase's unit blocks, and every section after the *Rule digest* (the checks, *Commits*, and *Open decisions* and *Findings* when they come after). It skips the *Rule digest*, which each brief carries, and opens the epic only when a unit needs more of it than the sections its cites bring into the brief.

## Agent decisions
<a id="agent-decisions"></a>

The conductor sorts and settles open decisions as [decision classes](conducting.md#decision-classes) and [settling a decision](conducting.md#settling-a-decision) say, the same as in a one-phase session. Only blocking decisions change, because nobody answers until the run ends. A blocking decision found during a run:

- goes only into the conductor's [phase report](#phase-report), under `## Open decisions`. The conductor moves no epic and edits no epic's or story's Open decisions: the runner records the decision on `main` ([stopping early](#stopping-early)), and the epic stays in `docs/backlog/epics/ready/`, so its other stories go on;
- stops the run: the conductor carries out [stop and alert](conducting.md#stop-and-alert) up to telling the user and returns `BLOCKED`.

For an [audited epic](conducting.md#audited-runs) fewer decisions are blocking, and the conductor logs what it settles in the ledger instead of on the plan's Status line.

## Phase report
<a id="phase-report"></a>

The runner pays for every report on every later turn, so the conductor keeps it to these fields, in about 150 words:

- **Outcome:** `DONE`, `PARTIAL` (and where it stopped) or `BLOCKED`
- **Phase:** which phase, and the point reached
- **Commits:** hashes, one line
- **Decided by agent:** each review-later decision's topic, its confidence, and whether it is flagged; for an audited epic, the summary line of `npm run grammar-rows -- --rulings` instead
- **Blocked:** only when `BLOCKED`: the decisions, named in one line
- **Checks:** the final verify line, and the recall check when the phase ran it
- **Units:** how many ran, for the forecast
- **Incidents:** each continuation briefed, each unit that failed or was started again, and each change to the plan's phases or units beyond the consolidation, or `none`
- **Inefficient:** anything wasteful in the run, or none

The runner's [retro gate](queues.md#the-loop) reads **Outcome:** and **Incidents:**: a phase whose report is not `DONE`, or whose **Incidents:** is missing or anything but `none`, makes the story's retro run.

On `BLOCKED` the report ends, after the fields, with an `## Open decisions` section that holds the whole write-up, in the shape an epic's Open decisions take ([open decisions](conducting.md#open-decisions)): each decision numbered, with the problem, its options lettered, and a **Recommendation:** line with its confidence. A stop-and-alert finding goes there too, as a decision with the options the conductor sees. The section does not count toward the 150 words, and the runner copies it into the story's body as it stands ([stopping early](#stopping-early)).

## After each phase

The runner:

1. Reads the launcher's `conduct:` line. On `FAIL report missing`, or on a nonzero exit, it stops the run and tells the user the line and the log's path, because a conductor that died can leave commits or half-made work behind. The one exception is `exit 127` with no report, where `claude` never started: the runner starts the [subagent fallback](#subagent-fallback) for the phase instead. Otherwise it reads the report at the path the line names.
2. Runs the usage reading labeled `after`.
3. Reads the checkout's status entries (`statusEntries`, `git status --porcelain=v1 -z` through the untrimmed `gitRaw`), each a two-letter code and a path, a rename's new one. If the tree is dirty, it stops and tells the user, because a conductor that crashed can leave half-made work. The one exception is a dirty path that looks like another session's work and that the build doesn't read. The runner goes on when every dirty path is all of these:
   - Markdown under `docs/meta/`, `docs/backlog/` or `docs/plans/`, which the build doesn't read (`npm run build` is skipped for them, per `AGENTS.md`)
   - not the running plan
   - not named in the running plan (`grep -c` on the path)

   It names those paths in its next message to the user. It doesn't tell the next conductor about them, because conductors stage only their own files ([commits](conducting.md#commits)). The story's own state file (`docs/backlog/stories/<id>.state.json`) never stops the run either: the runner writes it, and in a [cloud run](queues.md#a-story-in-the-cloud) the run tree is the checkout that holds it, so it is dirty after every phase until the runner commits it. Any other dirty path, including a source file, data file, or grammar page, still stops the run.
4. Acts on the outcome:
   - `DONE`: the [rebase between phases](#rebase-between-phases), the phase budget check, then the next phase.
   - `PARTIAL`: the phase budget check, then a fresh conductor for the rest (`--rest`). No rebase comes before the rest: its unit worktrees may still branch from the run branch's old commits.
   - `BLOCKED`: [stops](#stopping-early): records the run state and the report's open decisions in one commit on `main`, the decisions in the story's own body (`docs/backlog/stories/<id>.md`) under **Open decisions**, and leaves the epic in `ready/`. It tells the user what the report says and where the decisions are, and waits. When the user has settled them, it [resumes the run](#resuming-a-stopped-run).
   <a id="rebase-between-phases"></a>
   **Rebase between phases.** The runner, never the conductor, brings `main`'s new work into the run. Before each new phase, when `main` has commits the run branch lacks, it rebases the branch onto them: in a run worktree onto local `main` (`git merge-base --is-ancestor main HEAD` fails, then `git rebase main`); in a checkout already on a branch onto `origin/main` after `git fetch origin main`, with `git push --force-with-lease` as that branch's next push when it was pushed before. It settles conflicts as [rebasing onto `main`](conducting.md#rebasing-onto-main) says and stops on a hand-written one that forces a choice. No verify follows: the next conductor's start baseline takes `main`'s changes in, so that phase's verify shows only its own errors. When a dirty path from step 3 is still in the tree, the rebase waits for a later phase, and the run's end catches up in any case.
5. When the plan has been deleted (its last phase deletes it, [consolidate](conducting.md#consolidate)), ends the run. It starts the `retro` agent once, in the background, with the plan's filename, every session id of the run (its own, and each process conductor's from `tmp/state/full-runs.jsonl`), and each phase report's *Inefficient* line, and doesn't wait for it. A run in a worktree first merges and cleans up, and starts the retro last, in the main checkout ([running in a worktree](#running-in-a-worktree), step 5). It tells the user:
   - the phases run
   - the *Decided by agent* list, now on the epic's Status line, flagged entries first, or for an audited epic the ledger's count of unreviewed rulings
   - what the run cost in both windows (`--deltas`)
   - the command for the per-phase token breakdown, `npm run token-report -- --session <ids>`, with the runner's session id and each conductor's from `tmp/state/full-runs.jsonl`, comma-separated; it nests each conductor's workers under it with a subtotal; it also lists each transcript's cache writes by kind (`w5m` / `w1h`) and its longest gap between calls, flagged over 5 minutes
   - that the retro is running, and later, when it reports, its findings, one line each, and the idea file it wrote

   When the retro reports, the runner starts `npm run optimize -- <name>` in the background, in the main checkout, and doesn't wait for it: the launcher applies the retro's tips in a worktree of its own and lands them on `main` ([applying retro optimizations](optimizations.md)). When the launcher's lines arrive, the runner relays its summary line (`optimize: <tips file> applied N, …`) and each `optimize: opportunity` line. On `optimize: FAIL`, it tells the user the line, with the branch and the worktree the launcher kept.

## Stopping early
<a id="stopping-early"></a>

When the run terminates before completion, the runner moves the run state into the plan's run-state folder, so a later session can resume from git. This covers every stop above: the phase budget check's stops, `BLOCKED`, a failed launch or nonzero exit, a dirty tree, and a stop the user asks for. A run that ends at step 5 doesn't move anything.

1. Creates `docs/plans/run-state/<name>/` if it is missing.
2. Moves each phase report, `tmp/state/full-runs/<name>-phase-<N>.md`, into it with `mv`. The files are untracked, so `git mv` doesn't apply.
3. Copies this plan's lines from `tmp/state/full-runs.jsonl` into `docs/plans/run-state/<name>/full-runs.jsonl`. The shared log stays in `tmp/`, because it also holds other plans' lines and the token report reads it there.
4. Commits the moved files, and nothing else: `git add` with only the new paths, then `git commit -m "run state of <name>.md, stopped at phase N" -- <paths>`, ending the message with the attribution line. The `-- <paths>` form keeps other dirty paths out of the commit, including any that caused the stop.
5. On `BLOCKED` only, records the stop on `main`, in the main checkout, in one commit:
   - copies `docs/plans/run-state/<name>/` from the run worktree into the same path, byte for byte, so that when the run branch later rebases onto `main`, git drops the run branch's copy as already applied;
   - copies the phase report's `## Open decisions` section into the story's own body, `docs/backlog/stories/<id>.md`, under **Open decisions**, for a story in an epic as for a lone story;
   - commits those paths alone: `git commit -m "<id>: phase N BLOCKED, its open decisions and run state" -- <paths>`, ending the message with the attribution line.

   The epic stays in `docs/backlog/epics/ready/`, so the epic's other stories go on. When a decision turns out to bear on them too, the user moves the epic to `refining/` on `main` while settling it.
6. Tells the user the commit hash and the paths, and what stopped the run. On `BLOCKED` it names the run state's path on `main`, `docs/plans/run-state/<name>/`, and the story body that holds the open decisions.

A stop never moves a file that the build reads.

## Resuming a stopped run
<a id="resuming-a-stopped-run"></a>

A conductor learns a decision only from the story, its epic and the plan: the launcher passes no more than the phase and its flags, and a later session resumes from the plan and its Status line ([resuming](conducting.md#resuming)). So the answer to a blocking decision that stopped the run is written down on `main` before another conductor starts, and nothing in the run worktree is edited by hand:

1. Under each decision the user settled, in the story's body on `main` (`docs/backlog/stories/<id>.md`, under **Open decisions**), the user adds a line that starts **User decision (date):** and names the option chosen, in a clause, and commits it. Once every decision has its line, the same commit deletes the story's `parked` frontmatter flag when it has one ([settling a parked story](conducting.md#open-decisions)). When the user answers the runner session instead, the runner adds the lines, and deletes the flag, in the main checkout and commits the story alone: `git commit -m "<id>: record the user's decisions on <topics>" -- <story path>`, ending the message with the attribution line.
2. When a decision is still open, the run stays stopped.
3. The runner rebases the run branch onto `main` in the run worktree, settling conflicts as the [rebase between phases](#rebase-between-phases) does, so the story's body with the user's decision is on the run branch. Git drops the run branch's run-state commit as already applied.
4. The runner changes the restart note on the plan's Status line to say the decision is settled and where the phase restarts, and commits the plan alone, on the run branch: `git commit -m "name.md: the user's decisions are recorded, phase N restarts" -- <plan>`, ending the message with the attribution line.
5. The runner runs the [phase budget check](#phase-budget-check), then launches the stopped phase with `--rest`, even when the conductor reverted all of it and the phase starts over: the Status line says where it restarts, and the prompt names the story's body as where the decision is recorded.

The conductor then lands each decision the way any user decision lands ([settling a decision](conducting.md#settling-a-decision)). A decision the user leaves open keeps the run stopped.

## Keeping in step

A [run queue](queues.md) does the runner's steps in `scripts/run-queue.ts` instead of a session: the phase budget check, the checks [after each phase](#after-each-phase), [stopping early](#stopping-early) and step 5 of [running in a worktree](#running-in-a-worktree). When one of those changes here, change the script in the same commit.

`.claude/agents/conductor.md` restates the [conductor](#conductor) changes, [agent decisions](#agent-decisions), and the [phase report](#phase-report). When you change one of those here, make the same change there. It also counts as one of the agent files that [conducting.md](conducting.md#running-with-subagents) keeps in step.
