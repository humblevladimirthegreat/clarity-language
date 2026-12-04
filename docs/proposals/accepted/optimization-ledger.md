# Applied optimizations and their ledger

**Status:** READY, 2026-12-04. **Decided by the user 2026-12-04**, recorded in [decided](#decided): (1) a separate applier agent applies the fixes, and the retro only measures and labels; (2) the queue does not wait for the applier; (3) the thresholds: an envelope of about 3 files and 80 changed lines, three exercised runs before an entry is kept, and an opportunity bar of 500k weighted tokens or 10 critical-path minutes per run (2M or 30 minutes summed across retros). No decision is open. Plan: `optimization-ledger.md` under `docs/plans/ready/`.

**Related:** [ideas.md](../../meta/procedures/ideas.md), `runs.md`, `queues.md`, `.claude/agents/retro.md`, `scripts/run-queue.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/fold-run-state.ts`, `scripts/token-report.mjs`, `scripts/hooks/`, `AGENTS.md`.

**Depends on:** `workflow-terminology.md`. This proposal uses its names, folders and terms.

**Design authority:** *none*. Editor notes, agent files and tooling only; no page under `docs/grammar/` changes, and no form or reading changes.

## Problem

The retro writes each run's avoidable costs to `docs/proposals/ideas/optimization/tips-from_<name>.md`, and the fixes wait until the user applies them by hand (`a4c5e4b6`, `444c78b8`). Most of those fixes are small and safe: a hook pattern widened, a sentence added to an agent file, an advisory warning in `brief.ts`. Until someone applies them, every run pays the same cost again. A fix that does land is never checked afterwards. Nobody records whether a nudge fired, whether it helped, or whether it halted a worker that was doing fine, so a fix that does harm stays in place. Large gains that need a refactor sit in tips files that nobody totals across runs.

## Goals

- Apply the safe fixes from a run's tips file right after the run, with no one waiting on them.
- Keep one ledger of every applied fix: what it targets, how a later run can tell whether it helped, and its status. Each fix is one commit, so a revert is one `git revert`.
- Have later retros observe each fix on trial, and keep, revert or flag it from that evidence.
- Total the large opportunities across retros, and tell the user once, without blocking anything, when one passes the bar.

## Non-goals

- Applying anything outside the [envelope](#tiers): checks, the runner's own machinery, spending, decision classes, `AGENTS.md`, permissions, `src/`, `data/`, `docs/grammar/`.
- Push notifications. The notices go to the runner's message, the queue's status and the ledger. A push can be added later if those turn out to be missed.
- Rewriting the two tips files that exist now. Once the plan lands, the user can apply them with `npm run optimize`.

## Design
<a id="design"></a>

### Flow
<a id="flow"></a>

1. **The retro** measures as it does today, and also:
   - gives each sketch a tier label: **Tier:** `unattended`, `needs-user` (with the reason), `deferred` (with the condition that triggers it), or `opportunity` (with a stable kebab-case cause key and the estimated cost per run)
   - reads the open ledger entries (`npm run -s optimization-ledger -- --open`) and the token report's *Hook fires* section, and writes one line per open entry under a new `## Ledger watch` section of the tips file ([watch verdicts](#watch-verdicts))

   It still writes only the tips file. It writes one when it has a finding, or a watch line other than `not exercised`.
2. **The launcher**, `npm run optimize -- <name | tips path>`, then:
   - makes a worktree from `main`
   - runs the `optimization-applier` agent there as a `claude -p` process
   - lands the result on `main` with a rebase and `git merge --ff-only`, retrying when `main` moves
   - folds the worktree's run state, removes the worktree, and prints its lines ([launcher](#launcher))
3. **The applier** applies each `unattended` sketch that it re-checks against the envelope, then acts on the watch lines and the opportunities ([applier](#applier)). Everything it does not apply stays in the tips file for the user.

Where the launcher starts:

- **In a run**, the runner starts it in the background once the retro reports, and relays its lines.
- **In a queue**, the queue starts it detached after the retro, and goes on to the next ticket without waiting. Its fixes reach the run after next.

Fixes never land in the middle of a run: a run worktree keeps the tooling it was cut with, so the next run is each fix's first trial.

### Tiers
<a id="tiers"></a>

A sketch is **unattended** only when all of these hold:

- **Its kind** is one of:
  - an advisory nudge (`additionalContext`) that fires at most once per agent and never denies
  - a wider pattern on an existing deny hook, whose test uses the exact command from the transcript
  - a sentence or two added to the `worker`, `conductor` or `checkpoint-writer` agent file that names a failure
  - an advisory warning in `scripts/brief.ts`
  - a new flag or summary mode on an existing script, with no change to output that other code reads
  - a threshold moved by no more than 50% of its current value
  - procedure wording about how an agent reads, searches or waits
  - registering a new nudge-only hook in `.claude/settings.json`
- **Its size:** about 3 files and 80 changed lines at most, not counting tests.
- **Its confidence:** the retro gave its recommendation **medium** confidence or higher.
- **No conflicts:** it doesn't contradict a rule the user set, in `design-decisions.md`, an agent file, or a *Not proposed* note in a tips file.
- **Not reverted before:** it isn't a ledger entry that was reverted once.

Everything else is **needs-user**. That includes:

- a new deny hook
- anything that weakens or skips a check
- the runner's machinery: `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/fold-run-state.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`
- `.claude/agents/retro.md` and `.claude/agents/optimization-applier.md`
- spending: models, efforts, how many workers a phase runs at once, the ceiling and the budget checks
- decision classes, `AGENTS.md`, permissions
- removing a rule or a step
- anything under `src/`, `data/` or `docs/grammar/`

A sketch whose retro said *only if a later retro finds it again* is **deferred**: it goes in the ledger with that trigger, and a watch line `promote` applies it when the trigger is met.

### Watch verdicts
<a id="watch-verdicts"></a>

Each open entry gets one verdict per run, judged per unit or per worker, since runs differ in size:

- **helped:** the cost it targets is lower, or the hook fired and the calls after it show the wanted behavior
- **no effect:** what it targets came up (or the hook fired), but the cost did not drop
- **harm:** the change caused a cost: a nudge that made a worker halt early and need a continuation, a deny that blocked a command it should have let through, or a check that let a failure through
- **not exercised:** what it targets did not come up in this run
- **promote:** a deferred entry's trigger was met

**Lifecycle:**

- Three exercised runs with no harm, at least one of them helped, make an entry `kept`.
- One harm reverts an unattended entry. A user-applied entry becomes `regressed`, for the user.
- Three exercised runs in a row with no effect revert an unattended entry as ineffective.
- A refinement is a new entry that names the one it replaces. A reverted entry is never applied unattended again.

### Ledger
<a id="ledger"></a>

`docs/meta/optimization-ledger.md` has an intro that points to the procedure page, then two H2 sections.

- **`## Opportunities`** comes first, so the user sees it. Each opportunity is an H3 `### <cause key>` with these fields:
  - **Cause**
  - **Estimate:** the cost per run, the number of retros that saw it, and the total across them
  - **Fix size**
  - **Source:** the tips files, as backtick filenames
  - **Notified:** the date, and the total at that notice
  - **Status:** `open`, `queued`, `dismissed` or `done`. Only the user sets `queued` or `dismissed`.
- **`## Entries`**: each entry is an H3 `### OPT-NNN <short title>` with these fields:
  - **Tier:** `unattended` or `user-applied`
  - **Applied:** the date, the commit, and the source (`tips-from_x.md` and the finding number)
  - **Cause**
  - **Change:** the files
  - **Expected:** the saving
  - **Watch:** the check a retro runs
  - **Harm:** what would show harm
  - **Status:** one of:
    - `trial`
    - `kept`
    - `deferred` (with the trigger)
    - `reverted` (with the commit, the date and the reason)
    - `regressed`
    - `superseded by OPT-NNN`
  - **Runs:** one line per observed run: `<plan> <date>: <verdict>, <evidence>`

The user may add `user-applied` entries for fixes they make by hand, so retros watch those too.

`npm run optimization-ledger` reads the file:

- `--open` prints one clipped line per entry in `trial`, `deferred` or `regressed`, and per opportunity in `open`.
- `--opportunities` prints the open opportunities, one line each.
- `--check` checks the format: unique ids, every field present, a known status, and that each commit exists.

### Opportunities
<a id="opportunities"></a>

The bar is either of these:

- **Per run:** the cause costs 500k weighted tokens or 10 critical-path minutes per run, and it recurs: it will come back in every run of that shape, or two retros have seen it.
- **Summed:** its totals across retros reach 2M weighted tokens or 30 minutes.

When an opportunity first passes the bar, the applier marks it to notify. It marks it again only when the total has doubled since the last notice, and never when it is `dismissed`, `queued` or `done`. A notice never blocks anything. It reaches the user through:

- the launcher's `optimize: opportunity` lines, which the runner relays in its message
- `npm run run-queue -- <queue> --status`, and the summary the queue prints when it exits
- the ledger's top section

### Launcher
<a id="launcher"></a>

`scripts/optimize.ts`, run as `npm run optimize -- <name | tips path>`:

1. **Lock.** Takes `tmp/state/optimize.lock`. A second launcher waits for it.
2. **Tips file.** Finds the tips file: `docs/proposals/ideas/optimization/tips-from_<name>` with the highest `-N` suffix, or the path given. With none, it prints `optimize: nothing to apply` and exits 0.
3. **Worktree.** Makes the worktree `.claude/worktrees/opt-<name>` on branch `opt/<name>`, with the queue's run-worktree helper in `scripts/lib/run-queue-procs.ts`, which gains a branch argument for this.
4. **Applier.** Runs the applier through the queue's agent runner (role `optimization-applier`, `opus`, `high`; AGENTS.md off, as for the retro). Its result file lists what it did.
5. **Landing.** Up to five tries:
   - rebases onto `main`
   - when `main` moved, runs `npm run verify -- --since <the old base>`
   - runs `git merge --ff-only opt/<name>` in the main checkout

   A rebase conflict, a failed check, or a merge that would overwrite a dirty path ends it: it prints `optimize: FAIL …` with the branch and the worktree, leaves both, and exits 1.
6. **Cleanup.** Runs `npm run fold-run-state` on the worktree, then removes it and the branch.
7. **Output.** Prints one line: `optimize: <tips file> applied N, reverted N, needs-user N, session <uuid>`. Then it prints one line, `optimize: opportunity <key> <estimate> <idea file>`, for each opportunity marked to notify.

### Applier
<a id="applier"></a>

The `optimization-applier` agent (`.claude/agents/optimization-applier.md`, `omitClaudeMd: true`, tools Bash, Read, Edit, Write) reads `docs/meta/procedures/optimizations.md` in full, then the tips file and `npm run -s optimization-ledger -- --open`. Then:

1. **Unlabeled sketches.** When a sketch has no **Tier:**, it labels the sketch itself by the [tiers](#tiers).
2. **Unattended sketches.** For each one, it re-checks the envelope against the code as it stands, and checks that the fix is not already in place. Then it:
   - makes the edit and the test the sketch names
   - runs `npm test -- <file>` and `npm run verify -- --changed`
   - commits the fix alone: `optimization OPT-NNN: <title> [skip-cd]`
   - adds the ledger entry, with that commit's hash, in a commit of its own, so a revert of the fix keeps the record

   A sketch that fails its check and cannot be fixed within the envelope is reset with `git reset --hard` to the commit before it, and relabeled `needs-user`, with the failure as the reason.
3. **Watch lines.** For each watch line, it adds the run line to the entry, then:
   - applies the [lifecycle](#watch-verdicts)
   - for a revert, runs `git revert --no-edit <commit>` and `npm run verify -- --changed`. When the revert conflicts or fails its check, it aborts the revert and marks the entry `regressed`, for the user.
   - for `promote`, applies the deferred entry as in step 2
4. **Opportunities.** For each opportunity sketch, it adds or updates the entry by its key: it adds the retro, the totals and the source, and marks whether to notify.
5. **Tips file.** It removes from the tips file what it applied and the watch section. It deletes the file when nothing is left, and commits.
6. **Result.** It writes the result file: `{ applied: [ids], reverted: [ids], needsUser: count, opportunities: [{ key, line, notify }] }`.

It never applies a `needs-user` sketch. It never edits `src/`, `data/`, `docs/grammar/`, `AGENTS.md`, the permissions in `.claude/settings.json`, `.claude/agents/retro.md` or its own agent file.

## Open decisions

None.

### Decided
<a id="decided"></a>

User, 2026-12-04, accepting the recommendations.

1. **A separate applier.** The retro keeps measuring and labeling, and writes only its tips file. A fresh `optimization-applier` agent edits, from a context without the retro's measuring, and checks the retro's labels against the envelope. Not chosen: giving the retro edit tools.
2. **The queue doesn't wait.** The queue starts the launcher detached after the retro and goes on, so a fix reaches the run after next. Not chosen: waiting, which puts the applier on every queue's critical path.
3. **Thresholds.** The envelope: about 3 files and 80 changed lines, tests excluded, and confidence **medium** or higher. Three exercised runs make an entry `kept`. The opportunity bar: 500k weighted tokens or 10 critical-path minutes per run, or 2M tokens or 30 minutes summed across retros. A notice repeats only when the total doubles.
