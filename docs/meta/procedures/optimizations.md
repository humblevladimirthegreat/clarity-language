# Applying retro optimizations (editors)

How the fixes a retro proposes get applied without the user, and how [the optimization ledger](../optimization-ledger.md) records and watches them. A retro writes a tips file in `docs/backlog/ideas/optimization/` ([ideas.md](ideas.md)); `npm run optimize` runs the `optimization-applier` agent on it in a worktree of its own and lands what it applied on `main`. The applier reads this page in full before it starts. Read it before editing the ledger, a tips file's tier labels, or the launcher.

## Flow
<a id="flow"></a>

1. **The retro** measures the run as [runs.md](runs.md#after-each-phase) says, and also:
   - labels each sketch with a **Tier:** ([tiers](#tiers))
   - reads the open ledger entries (`npm run -s optimization-ledger -- --open`, or in a queue the triage in its [retro pack](queues.md#the-loop)) and the *Hook fires* section of the token report, and writes one line per open entry under a `## Ledger watch` section of the tips file: `OPT-NNN: <verdict>, <evidence>` ([watch verdicts](#watch-verdicts))

   It writes only the tips file. It writes one when it has a finding, or a watch line other than `not exercised`.
2. **The launcher**, `npm run optimize -- <name | tips path>`, makes a worktree from `main`, runs the applier there, lands the result on `main`, and prints its lines ([launcher](#launcher)). The run queue passes `--in-place` and starts it in the run's own worktree: the applier commits on the run's branch, and the run's merge lands them.
3. **The applier** applies each `unattended` sketch that passes its re-check, then acts on the watch lines and the opportunities ([applier](#applier)). Everything it does not apply stays in the tips file for the user.

Where the launcher starts:

- **In a run**, the runner starts it in the background, in the main checkout, once the retro reports, and relays its lines ([runs.md](runs.md#after-each-phase)).
- **In a queue**, the queue runs it with `--in-place` in the run worktree after a retro that exits 0, and waits for it before the merge ([queues.md](queues.md#the-loop), step 7). Its fixes go in on the run's branch and reach `main` with the story's merge. When the [retro gate](queues.md#the-loop) skips the retro, no optimize runs.

Fixes never land in the middle of a run. A run worktree keeps the tooling it was cut with, so the next run is each fix's first trial.

## Tiers
<a id="tiers"></a>

Each sketch in a tips file carries one **Tier:** line:

| Label | Means |
|-------|-------|
| `unattended` | The applier applies it |
| `needs-user: <reason>` | It stays in the tips file for the user |
| `deferred: <trigger>` | It goes in the ledger with that trigger, and a `promote` watch line applies it |
| `opportunity: <cause key>, <cost per run>` | It goes in the ledger's opportunities under its key ([opportunities](#opportunities)) |

A cause key is stable and kebab-case: two retros that find the same cause use the same key.

### Unattended
<a id="unattended"></a>

A sketch is `unattended` only when all of these hold:

- **Its kind** is one of:
  - an advisory nudge (`additionalContext`) that fires at most once per agent and never denies
  - a wider pattern on an existing deny hook, whose test uses the exact command from the transcript
  - a sentence or two added to the `worker`, `conductor` or `checkpoint-writer` agent file that names a failure
  - an advisory warning in `scripts/brief.ts`
  - a new flag or summary mode on an existing script, with no change to output that other code reads
  - a threshold moved by no more than 50% of its current value
  - procedure wording about how an agent reads, searches or waits
  - registering a new nudge-only hook in `.claude/settings.json`
- **Its carrier** is the first that can hold the fix, in the order of [where a new sentence goes](../meta-docs.md#where-a-new-sentence-goes): a sentence goes in an agent file or a procedure only when no hook, brief warning or flag on this list can carry it, and it replaces or tightens a line already there when it can.
- **Its size:** about 3 files and 80 changed lines at most, not counting tests.
- **Its confidence:** the retro gave its recommendation **medium** confidence or higher.
- **No conflicts:** it contradicts no rule the user set: in [design-decisions.md](../design-decisions.md), in an agent file, or in a *Not proposed* note of a tips file.
- **Not reverted before:** it is not a ledger entry that was reverted once.

### Needs-user
<a id="needs-user"></a>

Everything else is `needs-user`, including:

- a new deny hook
- anything that weakens or skips a check
- the runner's machinery: `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/fold-run-state.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-launch.ts`
- `.claude/agents/retro.md` and `.claude/agents/optimization-applier.md`
- spending: models, efforts, how many workers a phase runs at once, the ceiling and the budget checks
- decision classes, `AGENTS.md`, permissions
- removing a rule or a step
- anything under `src/`, `data/` or `docs/grammar/`

### Deferred
<a id="deferred"></a>

A sketch whose retro said *only if a later retro finds it again* is `deferred`. Its trigger is that condition.

## Watch verdicts
<a id="watch-verdicts"></a>

Each open entry gets one verdict per run. Judge it per unit or per worker, not per run, since runs differ in size.

| Verdict | When |
|---------|------|
| `helped` | The cost it targets is lower, or the hook fired and the calls after it show the wanted behavior |
| `no effect` | What it targets came up, or the hook fired, but the cost did not drop |
| `harm` | The change caused a cost: a nudge that made a worker halt early and need a continuation, a deny that blocked a command it should have let through, or a check that let a failure through |
| `not exercised` | What it targets did not come up in this run |
| `promote` | A deferred entry's trigger was met |

A run is **exercised** for an entry when its verdict is `helped`, `no effect` or `harm`.

### Lifecycle
<a id="lifecycle"></a>

- Three exercised runs with no `harm`, at least one of them `helped`, make an entry `kept`.
- One `harm` reverts an `unattended` entry. A `user-applied` entry becomes `regressed`, for the user.
- Three exercised runs in a row with `no effect` revert an `unattended` entry as ineffective.
- A refinement is a new entry whose **Cause:** names the entry it replaces; the old entry becomes `superseded by OPT-NNN`.
- A reverted entry is never applied unattended again.
- A `trial` or `deferred` entry with a probe whose last 10 **Runs:** sub-items are all `not exercised` becomes `dormant (was <its status>)`. A dormant entry whose last **Runs:** sub-item has another verdict goes back to its earlier status. An entry with no probe never becomes dormant. `npm run -s optimization-ledger -- --dormant` makes these changes; nobody edits them by hand.

## The ledger
<a id="ledger"></a>

[`optimization-ledger.md`](../optimization-ledger.md) has an intro, then `## Opportunities` and `## Entries`. Only the applier and the user edit it, except an opportunity's **Status:**, which the backlog also sets (below). The HTML comments under each section show one item in full; keep every item in that shape. Each item is an H3, with one `- **Field:** value` line per field in the order below.

### Opportunities
<a id="ledger-opportunities"></a>

`## Opportunities` comes first. Each opportunity is `### <cause key>`:

| Field | Holds |
|-------|-------|
| **Cause:** | What costs the tokens or the time |
| **Estimate:** | `<cost per run> per run, <N> retros, <total> in total` |
| **Fix size:** | Small, medium or large, and what the fix touches |
| **Source:** | The tips files that found it, as backtick filenames |
| **Notified:** | `none`, or `<YYYY-MM-DD>, <total at that notice>` |
| **Status:** | `open`, `queued`, `queued: <story id>`, `dismissed` or `done` |

Only the user, or the backlog for a story it wrote, sets `queued` or `dismissed`: a refill that writes a story for an opportunity sets it `queued: <story id>`, and a turned-down story sets it `dismissed`. When the story is done, the runner sets the opportunity `done` in the commit that marks the story done. Code sets the line with `npm run -s optimization-ledger -- --set <key> <status>`, or `setOpportunityStatus` in `scripts/optimization-ledger.ts`, which rewrites only that line. The same `--set` takes an entry id too, and sets that entry's **Status:** to an [entry status](#ledger-entries), never `dormant`, which only `--dormant` sets.

### Entries
<a id="ledger-entries"></a>

Each entry is `### OPT-NNN <short title>`. Ids are three digits or more, never reused; a new entry takes the next number after the highest on the page.

| Field | Holds |
|-------|-------|
| **Tier:** | `unattended` or `user-applied` |
| **Applied:** | `<YYYY-MM-DD>, <commit>, <source>`; the source is the tips file and the finding's number (`` `tips-from_x.md` #2 ``) |
| **Cause:** | What the change addresses |
| **Change:** | The files it changed, in backticks |
| **Expected:** | The saving, in weighted tokens or critical-path minutes per run |
| **Watch:** | The check a retro runs |
| **Harm:** | What would show harm |
| **Probe:** | Optional: what in a run could exercise the entry, in the [probe grammar](#probe) |
| **Status:** | One of the statuses below |
| **Runs:** | Empty before the first run, then one sub-item per observed run: `<plan> <YYYY-MM-DD>: <verdict>, <evidence>` |

<a id="probe"></a>
A **Probe:** is one or more clauses, each in backticks, joined by ` or `: `` **Probe:** `worker: bash /engine-diff/` or `hook deny-prettier` ``. It matches a run when any clause does. A clause is `[<agent type>: ]<kind> <argument>`:

| Clause | Matches |
|--------|---------|
| `agent <type>` | A transcript of that agent type ran |
| `hook <name>` | That hook fired |
| `bash /<regex>/` or `bash /<regex>/i` | A Bash call's command |
| `read <glob>` | A Read, `cat` or `sed -n` of a repo-relative path |
| `edit <glob>` | An Edit or Write of a repo-relative path |
| `report /<regex>/` or `report /<regex>/i` | A line of a phase report |

An agent type before the kind limits the clause to that agent's calls; an `agent` clause takes none. Globs match with `path.matchesGlob`. A probe is malformed when a clause has an unknown kind, a regex that does not compile, an empty glob, or an agent limit on `agent`, or when text other than ` or ` stands outside the backticks; `--check` names it. Make a probe as narrow as the **Watch:** allows. An entry with no probe goes to every retro to judge, and never becomes dormant.

| Status | Means |
|--------|-------|
| `trial` | Applied and watched |
| `kept` | Passed the [lifecycle](#lifecycle); no longer watched |
| `deferred: <trigger>` | Not applied; waits for a `promote` |
| `reverted <commit> <YYYY-MM-DD>: <reason>` | Reverted by that commit |
| `regressed` | Showed harm and was not reverted; for the user |
| `superseded by OPT-NNN` | Replaced by that entry |
| `dormant (was <earlier status>)` | A `trial` or `deferred` entry whose probe has matched no recent run ([lifecycle](#lifecycle)); `<earlier status>` is its status as it was written |

A `deferred` entry's **Applied:** names the commit that added its tips file to `main`, until a `promote` applies it; then the fix's commit replaces it.

The user may add `user-applied` entries for fixes they make by hand, so retros watch those too.

### The ledger script
<a id="ledger-script"></a>

`npm run -s optimization-ledger -- <flag>` reads the page:

- `--open` prints one clipped line per entry in `trial`, `deferred` or `regressed`, and per `open` opportunity. Retros watch these. It leaves `dormant` entries out.
- `--opportunities` prints one line per `open` opportunity.
- `--check` checks the format: unique ids and keys, every field present, a known tier and status (`queued: <story id>` included), a well-formed **Probe:**, and that each commit exists. It prints one line per problem and exits 1 when there is any. In a shallow clone it looks up no commit, and prints one note line, `<page>: commits not checked: shallow clone`, which is not a problem. Run it after every edit to the ledger.
- `--set <key> <status>` sets the **Status:** of the opportunity or entry that `<key>` names and touches no other line; the words after the key are the status. An opportunity takes an opportunity status. An entry (`OPT-NNN`) takes an entry status, never `dormant`, which only `--dormant` sets; `reverted` and `superseded` need their details, as in the table above. It refuses an unknown key, a key the page has twice, or a status of the other kind, and leaves the page alone.
- `--triage <story id>` runs the probe of each `trial`, `deferred`, `regressed` and `dormant` entry over the story's runs: the agent types of its sessions and subagents, its hook fires, its Bash commands, the paths it read and edited, and the lines of its phase reports, which count as the conductor's, so an agent-limited `report` clause matches only as `conductor: report /…/`. It prints `## Ledger triage`: first each entry to judge, one whose probe matched or that has no probe, with its title, status, **Watch:** and **Harm:**, and up to 5 matched lines or `no probe` (`no probe (malformed: …)` for a probe `--check` would refuse); then one line per entry its probe ruled out, `OPT-NNN: not exercised, probe matched nothing`. It gives no other verdict; the retro judges the listed entries. The runner puts its output in the [retro pack](queues.md#the-loop).
- `--dormant` applies the dormant rule of the [lifecycle](#lifecycle) to the page, rewriting only those entries' **Status:** lines, and prints one line per change.

## Opportunities
<a id="opportunities"></a>

An opportunity passes the bar when either holds:

- **Per run:** the cause costs 500k weighted tokens or 10 critical-path minutes per run, and it recurs: it comes back in every run of that shape, or two retros have seen it.
- **Summed:** its totals across retros reach 2M weighted tokens or 30 minutes.

The applier marks an opportunity to notify when it first passes the bar. It marks it again only when the total has doubled since the total on its **Notified:** line, and never when it is `dismissed`, `queued` or `done`. A notice never blocks anything. It reaches the user through:

- the launcher's `optimize: opportunity` lines, which the runner relays in its message
- `npm run run-queue -- --status`, and the summary the runner prints when it exits
- the ledger's `## Opportunities` section

## The launcher
<a id="launcher"></a>

`npm run optimize -- <name | tips path>` (`scripts/optimize.ts`):

1. **Lock.** Takes `tmp/state/optimize.lock` in the main checkout. A second launcher waits for it, and prints `optimize: waiting for the lock, held by pid <pid>` once. A lock whose process is gone is taken.
2. **Tips file.** The argument is a path when it has a `/`, and a tips file's own name when it has that shape (`tips-from_<name>.md`, `tips-from_<name>-2.md`); the launcher takes that file. Otherwise it is a name, bare or as the plan's filename (`<name>` or `<name>.md`), and the launcher finds `tips-from_<name>.md` in `docs/backlog/ideas/optimization/` with the highest `-N` suffix (no suffix counts as 1). A name with no tips file is a run whose retro found nothing: it prints `optimize: nothing to apply (no <the file it looked for>)` and exits 0. A file the argument names that does not exist is a mistake: it prints `optimize: FAIL no file at <path>` and exits 2.
3. **Worktree.** Makes `.claude/worktrees/opt-<name>` on branch `opt/<name>` from `main`. The tips file must be committed on `main`.
4. **Applier.** Runs the `optimization-applier` agent there (`opus`, effort `high`, `AGENTS.md` off). Its prompt names the tips file, the worktree and its branch, the ledger, and the result file.
5. **Landing.** The main checkout must be on `main`. Up to five tries of:
   - rebase onto `main`
   - when `main` moved, `npm run verify -- --since <the old base>`
   - `git merge --ff-only opt/<name>` in the main checkout
6. **Cleanup.** Runs `npm run fold-run-state` on the worktree, then removes the worktree and the branch.
7. **Output.** One line, `optimize: <tips file> applied N, reverted N, needs-user N, session <uuid>`, then one `optimize: opportunity <key> <estimate> <idea file>` line per opportunity marked to notify.

With `--in-place`, steps 1, 3, 5 and 6 are skipped: the launcher runs in the checkout it was started in, on its branch, and the tips file need only be there (the retro committed it on that branch).

It prints `optimize: FAIL <reason>`, naming the branch and the worktree, and exits 1 on a rebase conflict, a failed check, a refused merge or cleanup, a main checkout off `main`, a tips file not on `main`, or no result from the applier. It leaves the branch and the worktree for the user. A usage error, or a named tips file that does not exist (step 2), exits 2.

## The applier
<a id="applier"></a>

The `optimization-applier` agent (`.claude/agents/optimization-applier.md`) works and commits only in the worktree its prompt names; the launcher lands its commits. It reads this page in full, then the tips file and `npm run -s optimization-ledger -- --open`. Then:

1. **Unlabeled sketches.** It labels each sketch that has no **Tier:** by the [tiers](#tiers).
2. **Unattended sketches.** For each one, it re-checks the [envelope](#unattended) against the code as it stands, and checks that the fix is not already in place. Then it:
   - makes the edit and the test the sketch names
   - runs `npm test -- <file>` and `npm run verify -- --changed`
   - commits the fix alone: `optimization OPT-NNN: <title>`
   - adds the ledger entry, with status `trial` and that commit's hash, in a commit of its own

   A sketch that fails its check and cannot be fixed within the envelope is reset with `git reset --hard` to the commit before it, and relabeled `needs-user: <the failure>`. A `deferred` sketch gets its ledger entry and is not applied. Each entry it adds gets a **Probe:**: the retro's suggested probe, or one written from the **Watch:** wording ([probe](#probe)), checked with `npm run -s optimization-ledger -- --check`.
3. **Watch lines.** For each line under `## Ledger watch`, it adds the run to the entry's **Runs:**, then:
   - applies the [lifecycle](#lifecycle)
   - for a revert, runs `git revert --no-edit <commit>` and `npm run verify -- --changed`, and sets the status to `reverted <revert commit> <YYYY-MM-DD>: <reason>`. When the revert conflicts or fails its check, it aborts the revert and marks the entry `regressed`, for the user.
   - for `promote`, applies the deferred entry as in step 2, and sets it to `trial`

   After the last watch line, it runs `npm run -s optimization-ledger -- --dormant`, which marks and wakes [dormant](#lifecycle) entries. It never marks an entry dormant by hand.
4. **Opportunities.** For each `opportunity` sketch, it adds or updates the opportunity by its key: it adds the retro to **Estimate:** and **Source:**, updates the total, and marks whether to [notify](#opportunities). When it notifies, it sets **Notified:** to the date and the total.
5. **Tips file.** It removes from the tips file each sketch it applied, and the `## Ledger watch` section. It deletes the file once nothing is left in it, and commits.
6. **Result.** It writes the result file its prompt names: `{ "applied": [OPT ids], "reverted": [OPT ids], "needsUser": <count>, "opportunities": [{ "key": "<cause key>", "line": "<estimate> <idea file>", "notify": <bool> }] }`. The idea file is the tips file that holds the opportunity's sketch.

It never applies a `needs-user` sketch. It never edits `src/`, `data/`, `docs/grammar/`, `AGENTS.md`, the permissions in `.claude/settings.json`, `.claude/agents/retro.md` or its own agent file.

## Keeping in step
<a id="keeping-in-step"></a>

`.claude/agents/optimization-applier.md` restates [the applier](#applier)'s steps, and `.claude/agents/retro.md` restates the retro's part of the [flow](#flow), the [tier](#tiers) labels and the [watch verdicts](#watch-verdicts). `scripts/optimize.ts` does [the launcher](#launcher)'s steps and prints its lines, and `scripts/optimization-ledger.ts` reads and checks [the ledger](#ledger)'s format. When one of those changes here, change the agent file or the script in the same commit.
