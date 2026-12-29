# Applying retro optimizations (editors)

How the fixes a retro proposes get applied without the user, and how the optimization ledger (`docs/meta/optimization-ledger.md`, or the file `notes.ledger` of the [settings](project-settings.md) names) records and watches them. A retro writes a tips file in `docs/backlog/ideas/optimization/` ([ideas.md](ideas.md)); `npm run optimize` runs the `optimization-applier` agent on it in a worktree of its own and lands what it applied on `main`. The applier loads `apply-fixes` first, and `apply-verdicts` and `record-opportunities` by id at the step that needs each.

| Task | Load it with `npm run -s procedure -- optimizations <task>` when you |
|------|------|
| `write-fixes` | write a tips file as the retro: its tier labels and its ledger watch lines |
| `apply-fixes` | apply a tips file as the applier; every run starts here, with steps 1 to 3, 6 and 7 |
| `apply-verdicts` | reach step 4 as the applier: the tips file has ledger watch lines to record, revert or promote |
| `record-opportunities` | reach step 5 as the applier: the tips file has `opportunity` sketches |
| `run-optimize` | start the launcher, or relay its lines |
| `edit-ledger` | read or edit the ledger by hand, or add a `user-applied` entry |

## Flow
<a id="flow"></a>
<!-- when: task=write-fixes, apply-fixes, run-optimize -->

1. **The retro** measures the run as [runs.md](runs.md#ending-the-run) says, and also:
   - labels each sketch with a **Tier:** ([tiers](#tiers))
   - reads the open ledger entries (`npm run -s optimization-ledger -- --open`, or in a queue the triage in its [retro pack](queues.md#the-loop)) and the *Hook fires* section of the token report, and writes one line per open entry under a `## Ledger watch` section of the tips file: `OPT-NNN: <verdict>, <evidence>` ([watch verdicts](#watch-verdicts))

   It writes only the tips file. It writes one when it has a finding, or a watch line other than `not exercised`.
2. **The launcher**, `npm run optimize -- <name | tips path>`, makes a worktree from `main`, runs the applier there, lands the result on `main`, and prints its lines ([launcher](#launcher); its flags are in `--help`). Every caller that starts it unasked runs it this way, once the story's merge or landing has put the retro's tips file on `main`.
3. **The applier** applies each `unattended` sketch that passes its re-check, then acts on the watch lines and the opportunities ([applier](#applier)). Everything it does not apply stays in the tips file for the user.

Where the launcher starts:

- **In a run**, the runner starts it in the background, in the main checkout, once the retro reports, and relays its lines ([runs.md](runs.md#ending-the-run)).
- **In a queue**, the queue runs it in the main checkout once the story has merged, after a retro that exits 0, in every slot whether other slots are busy or not, and waits for it ([queues.md](queues.md#the-loop), step 8). Its fixes reach `main` with its own landing. When the [retro gate](queues.md#the-loop) skips the retro, no optimize runs.
- **In the cloud**, the session runs none; the story's watcher runs the plain launcher once the landing has pushed `main` ([the watcher and the landing](cloud-runs.md#the-watcher-and-the-landing)).

A fix lands on `main` between phases of the stories under way, never inside one: a run worktree keeps the tooling it has until its next rebase onto `main`, so a fix's first trial is the first phase that starts after it lands.

## Tiers
<a id="tiers"></a>
<!-- when: task=write-fixes, apply-fixes -->

Each sketch in a tips file carries one **Tier:** line:

| Label | Means |
|-------|-------|
| `unattended` | The applier applies it |
| `needs-user: <reason>` | It stays in the tips file for the user, until the tips scout of a refill of the optimization epic writes it as a story, or moves it to `docs/backlog/follow-ups.md` when it is outside that epic's charter |
| `deferred: <trigger>` | It goes in the ledger with that trigger, and a `promote` [watch line](#watch-verdicts) applies it |
| `opportunity: <cause key>, <cost per run>` | It goes in the ledger's opportunities under its key ([opportunities](#opportunities)) |

A cause key is stable and kebab-case: two retros that find the same cause use the same key.

No sketch has a hook rewrite an agent's Bash command (`updatedInput`, such as prefixing `exec </dev/null`). A hook denies with a reason that names the alternative, or does the diagnosis itself (reads `/proc` rather than telling the agent to run `ps`).

### Unattended
<a id="unattended"></a>

A sketch is `unattended` only when all of these hold:

- **Its kind** is one of:
  - an advisory nudge (`additionalContext`) that fires at most once per agent and never denies
  - a wider pattern on an existing deny hook, whose test uses the exact command from the transcript
  - a sentence or two added to the `phase-owner` or `worker` agent file, or to that of an agent of the project's own that its rules allow here, that names a failure
  - an advisory path warning of the edit-time hook, in a file of the project's `hooks.advice`, or, about the runner itself, in `runner/src/hooks/procedure-at-edit.mjs`
  - a new flag or summary mode on an existing script, with no change to output that other code reads
  - a threshold moved by no more than 50% of its current value
  - procedure wording about how an agent reads, searches or waits
  - registering a new nudge-only hook. For a Bash call it is a rule, never a second hook on `Bash`, which a test fails on: the runner's goes in `RULES` of `runner/src/hooks/bash.mjs`, and one of the project's own in `hooks.bash` of `.runner/project.json`. For any other call or event, the runner's goes in `runner/hooks.json`, then `npm run setup`, and one of the project's own in `.claude/settings.json`
- **Its carrier** is the first that can hold the fix, in the project's order of carriers: a sentence goes in an agent file or a procedure only when no hook, path warning or flag on this list can carry it, and it replaces or tightens a line already there when it can. The runner's agent files are written by `npm run setup`, which the applier runs after an edit to one's source: `runner/agents/<name>.md` for a rule that holds in any project, and `.runner/agents/<name>.md` for one of this project.
- **Its size:** about 3 files and 80 changed lines at most, not counting tests.
- **Its confidence:** the retro gave its recommendation **medium** confidence or higher.
- **No conflicts:** it contradicts no rule the user set: in the project's record of its design decisions, in an agent file, or in a *Not proposed* note of a tips file.
- **Not reverted before:** it is not a ledger entry that was reverted once.

### Needs-user
<a id="needs-user"></a>

Everything else is `needs-user`, including:

- a new deny hook
- anything that weakens or skips a check
- the runner's machinery: `runner/src/run-queue.ts`, `runner/src/lib/run-queue-*.ts`, `runner/src/conduct.ts`, `runner/src/fold-run-state.ts`, `runner/src/lib/plan-paths.ts`, `runner/src/optimize.ts`, `runner/src/runner-ui.ts`, `runner/src/runner-ui/`, `runner/src/lib/runner-lock.ts`, `runner/src/lib/runner-status.ts`, `runner/src/lib/runner-launch.ts`
- the agent files of `retro` and `optimization-applier`, their sources in `runner/agents/` and `.runner/agents/` included
- spending: models, efforts, how many workers a phase runs at once, the ceiling and its check
- decision classes, `AGENTS.md`, permissions
- removing a rule or a step
- anything in the folders of the product itself, which the project's rules name

### Deferred
<a id="deferred"></a>

A sketch whose retro said *only if a later retro finds it again* is `deferred`. Its trigger is that condition.

## Watch verdicts
<a id="watch-verdicts"></a>
<!-- when: task=write-fixes, apply-verdicts -->

Each open entry gets one verdict per run. Judge it per phase or per leaf, not per run, since runs differ in size.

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
<!-- when: task=edit-ledger, apply-fixes, apply-verdicts, record-opportunities; edits=docs/meta/optimization-ledger.md -->

`optimization-ledger.md` has an intro, then `## Opportunities` and `## Entries`. Only the applier and the user edit it, except an opportunity's **Status:**, which the backlog and the story that names it also set ([opportunities](#ledger-opportunities)). The HTML comments under each section show one item in full; keep every item in that shape. Each item is an H3, with one `- **Field:** value` line per field in the order of the table in [opportunities](#ledger-opportunities) or [entries](#ledger-entries).

### Ledger opportunities
<a id="ledger-opportunities"></a>
<!-- when: task=edit-ledger, record-opportunities; edits=docs/meta/optimization-ledger.md -->

`## Opportunities` comes first. Each opportunity is `### <cause key>`:

| Field | Holds |
|-------|-------|
| **Cause:** | What costs the tokens or the time |
| **Estimate:** | `<cost per run> per run, <N> retros, <total> in total` |
| **Fix size:** | Small, medium or large, and what the fix touches |
| **Source:** | The tips files that found it, as backtick filenames |
| **Notified:** | `none`, or `<YYYY-MM-DD>, <total at that notice>` |
| **Status:** | `open`, `queued`, `queued: <story id>`, `dismissed` or `done` |

Only the user, or the backlog for a story it wrote, sets `queued` or `dismissed`; a story that built nothing for its opportunity sets `open`. Code sets the line with `--set` of [the ledger script](#ledger-script), or `setOpportunityStatus` in `runner/src/optimization-ledger.ts`, which rewrites only that line.

**Queued** means a fix is under way, so nothing should start a second one. Only an `open` opportunity is listed by `--opportunities` and `--open`, and by the runner's `--status` and its exit summary, so a queued one drops out of all of them. The optimization epic's ledger scout passes it over, so no refill writes a second story for it. The applier never notifies it ([opportunities](#opportunities)), so the launcher never prints it either. The applier still adds a retro's sightings to its **Estimate:** and **Source:**, since the cost goes on until the fix lands.

- **`queued: <story id>`** names the story that fixes it. The optimization refill sets it when it writes a story with `--opportunity KEY`, and the story's `opportunity` field names the key back. The user sets it the same way for a story written by hand.
- **Bare `queued`** is the user's: they have taken the fix on outside the backlog (by hand, or as a story not yet written). No code sets it or clears it, so the user sets `done` once the fix is on `main`, or `open` to give it back to the refills.

A `queued: <story id>` opportunity leaves `queued` with its story:

| The story | The opportunity | Set by |
|-----------|-----------------|--------|
| ended with nothing built for it | `open` | the story's owner, in its last commit, with `--set KEY open` ([a story that lands](conducting.md#a-plan-that-lands)) |
| merged by the runner | `done` | the runner, on the run branch in the commit of the story's done step (`closeOpportunity`, `runner/src/lib/run-queue-standing.ts`), so it reaches `main` with the merge |
| marked done with `backlog done` | `done` | `backlog done`, in its commit ([marking a story done](backlog.md#marking-a-story-done)) |
| turned down, or turned down `--reverted` | `dismissed` | `backlog turn-down` ([turning down](backlog.md#turning-down)) |
| deleted any other way | stays `queued` | the user, by hand with `--set KEY open` |

The merge and `backlog done` set `done` only while the status is `queued` for that story. Any other stays, with a line that says so.

`--check` checks only the story id's shape, never that the story exists, so an opportunity whose story is gone stays `queued` until someone sets it.

### Entries
<a id="ledger-entries"></a>
<!-- when: task=edit-ledger, apply-fixes, apply-verdicts; edits=docs/meta/optimization-ledger.md -->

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
| **Probe:** | Optional: what in a run could exercise the entry, in the [probe syntax](#probe) |
| **Status:** | One of the statuses below |
| **Runs:** | Empty before the first run, then one sub-item per observed run: `<plan> <YYYY-MM-DD>: <verdict>, <evidence>` |

| Status | Means |
|--------|-------|
| `trial` | Applied and watched |
| `kept` | Passed the [lifecycle](#lifecycle); no longer watched |
| `deferred: <trigger>` | Not applied; waits for a `promote` [watch line](#watch-verdicts) |
| `reverted <commit> <YYYY-MM-DD>: <reason>` | Reverted by that commit |
| `regressed` | Showed harm and was not reverted; for the user |
| `superseded by OPT-NNN` | Replaced by that entry |
| `dormant (was <earlier status>)` | A `trial` or `deferred` entry whose probe has matched no recent run ([lifecycle](#lifecycle)); `<earlier status>` is its status as it was written |

A `deferred` entry's **Applied:** names the commit that added its tips file on the applier's branch, until a `promote` applies it; then the fix's commit replaces it.

The user may add `user-applied` entries for fixes they make by hand, so retros watch those too.

When a change removes a role, agent or tool that open entries watch, it re-points each such entry's **Watch:** and **Probe:** at what took its place, or, when the entry's fix went with it, sets it `superseded by` an entry that records the change.

#### Probe
<a id="probe"></a>
<!-- when: task=edit-ledger, write-fixes, apply-fixes; edits=docs/meta/optimization-ledger.md, runner/src/lib/ledger-probe.ts -->

A **Probe:** is one or more clauses, each in backticks, joined by ` or `: `` **Probe:** `worker: bash /token-report/` or `hook guard-long-read` ``. It matches a run when any clause does. A clause is `[<agent type>: ]<kind> <argument>`:

| Clause | Matches |
|--------|---------|
| `agent <type>` | A transcript of that agent type ran |
| `hook <name>` | That hook fired |
| `bash /<regex>/` or `bash /<regex>/i` | A Bash call's command |
| `read <glob>` | A Read, `cat` or `sed -n` of a repo-relative path |
| `edit <glob>` | An Edit or Write of a repo-relative path |
| `report /<regex>/` or `report /<regex>/i` | A line of a phase report |

An agent type before the kind limits the clause to that agent's calls; an `agent` clause takes none. Globs match with `path.matchesGlob`. A probe is malformed when a clause has an unknown kind, a regex that does not compile, an empty glob, or an agent limit on `agent`, or when text other than ` or ` stands outside the backticks; `npm run -s optimization-ledger -- --check` names it. Make a probe as narrow as the **Watch:** allows. An entry with no probe goes to every retro to judge, and never becomes dormant.

### The ledger script
<a id="ledger-script"></a>
<!-- when: task=edit-ledger; edits=runner/src/optimization-ledger.ts; runs=optimization-ledger -->

`npm run -s optimization-ledger` (`runner/src/optimization-ledger.ts`) reads the ledger, checks its format, sets a **Status:** line, and triages a story's runs for the retro; its flags are in `--help`. Beyond `--help`:

- Run `--check` after every edit to the ledger. It also checks that each opportunity key is unique and each tier known.
- `--set` takes an opportunity status for an opportunity and an entry status for an `OPT-NNN`; `reverted` and `superseded` need their details, as in the status table of [entries](#ledger-entries). It refuses an unknown key, a key the page has twice, or a status of the other kind, and leaves the page alone.
- `--triage` matches probes against the story's sessions and subagents: their agent types, hook fires, Bash commands, the paths they read and edited, and the lines of its phase reports. A phase session's agent type is `phase-owner`, and the phase reports count as its, so an agent-limited `report` clause matches only as `phase-owner: report /…/`. It reads the run worktree's state (its run lines, phase reports and hook fires) beside the main checkout's, so it sees a queue run before the fold, and counts a runner session, found by its `npm run conduct -- <id>` call, as agent type `runner`. When the story resolves to no session on this machine, a line under the heading says that every *not exercised* is unverified. It lists each entry whose probe matched or that has no probe, and gives no verdict of its own; the retro judges the listed entries. The runner puts its output in the [retro pack](queues.md#the-loop).

## Opportunities
<a id="opportunities"></a>
<!-- when: task=record-opportunities -->

An opportunity passes the bar when either holds:

- **Per run:** the cause costs 500k weighted tokens or 10 critical-path minutes per run, and it recurs: it comes back in every run of that shape, or two retros have seen it.
- **Summed:** its totals across retros reach 2M weighted tokens or 30 minutes.

The applier marks an opportunity to notify when it first passes the bar. It marks it again only when the total has doubled since the total on its **Notified:** line, and never when it is `dismissed`, `queued` or `done`. A notice never blocks anything. It reaches the user through:

- the launcher's opportunity lines ([launcher](#launcher), step 7), which the runner relays in its message
- `npm run run-queue -- --status`, and the summary the runner prints when it exits
- the ledger's `## Opportunities` section

## The launcher
<a id="launcher"></a>
<!-- when: task=run-optimize; edits=runner/src/optimize.ts; runs=optimize -->

`npm run optimize -- <name | tips path>` (`runner/src/optimize.ts`; its arguments, lines and exit codes are in `--help`):

1. **Lock.** Takes `tmp/state/optimize.lock` in the main checkout; a second launcher waits for it, in place or not, so no two appliers work at once. A lock whose pid is gone is taken.
2. **Tips file.** Finds the tips file the argument names; for a name, a tips file with no `-N` suffix counts as 1. A name with no tips file is a run whose retro found nothing, and exits 0; a named file that does not exist is a mistake, and exits 2.
3. **Worktree.** Makes `.claude/worktrees/opt-<name>` on branch `opt/<name>` from `main`. The tips file must be committed on `main`. When the worktree's lockfile asks for other packages than the main checkout has, the worktree gets its own ([dependency sync](queues.md#dependency-sync)).
4. **Applier.** Runs the `optimization-applier` agent there (on `--model`, at effort `medium`, with `AGENTS.md` off), as a `claude -p` process, or with `--transport session` as a subagent of [the driver session](driver-session.md#the-driver-session), where its agent file's `omitClaudeMd` turns `AGENTS.md` off. Its prompt names the tips file, the worktree and its branch, the ledger, and the result file.
5. **Landing.** The main checkout must be on `main`. Holding the merge lock that the runner's merges and the cloud landings hold (`landBranch`, `runner/src/lib/land-branch.ts`, which `npm run land` shares), and waiting for it while a live pid holds it, so that nothing of theirs lands between its rebase and its merge and it lands during none of their rebases or verifies, up to five tries of:
   - rebase onto `main`
   - the [settings](project-settings.md)' `generators.afterRebase`, what each wrote committed alone
   - when `main` moved, their check of what changed since the old base (`checks.full.since`)
   - `git merge --ff-only opt/<name>` in the main checkout, retried while git reports another process writing there (`gitPatient`, `runner/src/lib/git-run.ts`)
6. **Cleanup.** Runs `npm run fold-run-state` on the worktree, then removes the worktree and the branch.
7. **Output.** Its summary line, then one line per opportunity marked to notify.

With `--in-place`, steps 3, 5 and 6 are skipped: the launcher runs in the checkout it was started in, on its branch, and the tips file need only be there. It still takes the main checkout's lock (step 1), so it never works beside another applier. No caller starts it this way unasked: an applier on a run branch would edit the ledger beside the other runs' and conflict at their merges.

Two callers start it unasked, both as the plain launcher in the main checkout. The runner runs it after a local story's merge ([retro and optimize](queues.md#retro-and-optimize)). A story run in the cloud gets no optimize in its session: its watcher runs it once the landing has pushed `main` and put the retro's tips file there ([the watcher and the landing](cloud-runs.md#the-watcher-and-the-landing)).

A failure leaves the branch and the worktree for the user; `npm run optimize -- --help` lists each exit code with its cases.

## The applier
<a id="applier"></a>
<!-- when: task=apply-fixes -->

The `optimization-applier` agent (`.claude/agents/optimization-applier.md`) works and commits only in the worktree its prompt names; the launcher lands its commits. It loads `npm run -s procedure -- optimizations apply-fixes`, then reads the tips file and `npm run -s optimization-ledger -- --open`; at steps 4 and 5 it pulls the sections of `apply-verdicts` and `record-opportunities` by id, with the calls its agent file names. Then:

1. **Unlabeled sketches.** It labels each sketch that has no **Tier:** by the [tiers](#tiers), and notes the label for step 6.
2. **Unattended sketches.** One at a time. It notes the commit it starts from (`git rev-parse HEAD`) and re-checks the [envelope](#unattended) against the code as it stands now, not as the retro saw it. A sketch that fails any part of it is `needs-user`, with the reason. A fix already in place counts as applied for step 6, with no commit and no entry. Otherwise it:
   - makes the edit and the test the sketch names, nothing more
   - runs each test file the edit adds or changes, then the `quick` check
   - commits the fix alone: `optimization OPT-NNN: <title>`, with the next free id ([entries](#ledger-entries))
   - adds its ledger entry: the fix commit's short hash in **Applied:**, **Tier:** `unattended`, **Status:** `trial`, and a **Probe:** after **Harm:**, the retro's suggested probe or one written from the **Watch:** wording ([probe](#probe)). It runs `npm run -s optimization-ledger -- --check` and commits the ledger alone, `optimization-ledger: OPT-NNN <title>`, so a revert of the fix keeps the record.

   When the fix fails its check and cannot be fixed within the envelope, it runs `git reset --hard <the commit it started from>`, deletes any new file the edit made, and labels the sketch `needs-user: <the failure>`.
3. **Deferred sketches.** Each becomes a ledger entry with **Status:** `deferred: <trigger>` and a **Probe:** as in step 2. Its **Applied:** names the sketch as its source and the commit that added the tips file on the branch the applier works on (`git log --diff-filter=A -1 --format=%h HEAD -- <tips file>`). A launcher run's branch is made from `main` and holds the same commit; under `--in-place` it is the run branch, which holds the retro's commit while `main` does not yet. The sketch stays in the tips file.

### Watch lines
<a id="applier-watch-lines"></a>
<!-- when: task=apply-verdicts -->

4. **Watch lines.** For each line under `## Ledger watch`, `OPT-NNN: <verdict>, <evidence>`, it adds a sub-item to that entry's **Runs:**, `<plan> <YYYY-MM-DD>: <verdict>, <evidence>`: the plan is the tips file's name after `tips-from_`, the date today's. It sets the [lifecycle](#lifecycle) statuses that need no change to the code, `kept` and, for a `user-applied` entry, `regressed`. Then it runs `npm run -s optimization-ledger -- --dormant`, which marks and wakes [dormant](#lifecycle) entries; it never sets or clears `dormant` by hand. It runs `--check` and commits the ledger edits of [step 3](#applier) and step 4: `optimization-ledger: deferred and watch from <tips file>`. Then, one entry at a time, from a clean tree:
   - **Revert**, as the lifecycle says: it runs `git revert --no-edit <the entry's commit>` and the `quick` check, and sets **Status:** `reverted <the revert's short hash> <YYYY-MM-DD>: <reason>`. When the revert conflicts (`git revert --abort`) or fails its check (`git reset --hard HEAD~1`), the fix stays and the entry becomes `regressed`, for the user, with the failure added to its run line. It commits the ledger alone: `optimization-ledger: OPT-NNN <new status>`.
   - **`promote`**: it applies the deferred entry as in [step 2](#applier), from its sketch in the source tips file, or from its **Cause:** and **Change:** when that file is gone. When it lands, **Applied:** takes the fix commit and **Status:** becomes `trial`; when it fails the envelope or its check, it stays `deferred`, with the reason added to its run line. It commits the ledger alone, as in step 2.

### Opportunity sketches
<a id="applier-opportunities"></a>
<!-- when: task=record-opportunities -->

5. **Opportunities.** For each `opportunity` sketch, it adds or updates the opportunity under its key: the tips file goes in **Source:**, the retro and its cost in **Estimate:**. It marks whether to [notify](#opportunities), and when it notifies, sets **Notified:** to today's date and the total. It runs `npm run -s optimization-ledger -- --check` and commits the ledger alone: `optimization-ledger: opportunities from <tips file>`.

### Tips file and result
<a id="applier-result"></a>
<!-- when: task=apply-fixes, apply-verdicts, record-opportunities -->

6. **Tips file.** It removes from the tips file each sketch it applied, with its finding under *Problem* and its open question, each `opportunity` sketch it recorded, and the `## Ledger watch` section, and removes a promoted sketch from the tips file that holds it. It writes the labels of [steps 1 and 2](#applier) onto the sketches that stay. When only the header is left, it deletes the file (`git rm`). It commits: `optimization: trim <tips file>`.
7. **Result.** It writes the result file its prompt names, even when it applied nothing or stopped on a failure: `{ "applied": [OPT ids], "reverted": [OPT ids], "needsUser": <count>, "opportunities": [{ "key": "<cause key>", "line": "<estimate> <idea file>", "notify": <bool> }] }`. `applied` holds the ids that landed in step 2 or a promote, `reverted` those step 4 reverted, `needsUser` the count of `needs-user` sketches left in the tips file, and `opportunities` one item per opportunity step 5 touched; the idea file is the tips file that holds its sketch.

It never applies a `needs-user` sketch, or one whose tier it is unsure of: it labels that one `needs-user`, with the doubt as the reason. It edits the ledger only as these steps say. It never edits the folders of the product itself, which the project's rules name, `AGENTS.md`, the permissions in `.claude/settings.json`, or the agent files of `retro` and `optimization-applier`, their sources in `runner/agents/` and `.runner/agents/` included.

## Keeping in step
<a id="keeping-in-step"></a>
<!-- when: edits=runner/docs/optimizations.md, runner/agents/optimization-applier.md, runner/agents/retro.md, .runner/agents/optimization-applier.md, .runner/agents/retro.md, runner/src/optimize.ts, runner/src/optimization-ledger.ts -->

`runner/agents/optimization-applier.md` points to [the applier](#applier)'s steps, and `runner/agents/retro.md` restates the retro's part of the [flow](#flow) and points to the [tiers](#tiers) and the [watch verdicts](#watch-verdicts). `runner/src/optimize.ts` does [the launcher](#launcher)'s steps and prints its lines, and `runner/src/optimization-ledger.ts` reads and checks [the ledger](#ledger)'s format. When one of those changes here, change the agent file or the script in the same commit.
