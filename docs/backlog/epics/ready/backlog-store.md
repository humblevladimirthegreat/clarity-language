# Backlog store: the backlog's state in one local database, and a runner that writes `main` only by merging

**Status:** READY, 2026-12-09. Replaces the lone story `backlog-state-ref.md`, deleted with this epic's first commit; its design (a git ref as the store) is not built. User decisions, 2026-12-09: the store is a local SQLite database under the clone's shared git folder, with a snapshot pushed to `origin` as backup, not a git ref (decision 1); a park's decisions and their answers live in the store and the runner UI, and the `parked` frontmatter flag goes (decision 2); the work is this epic's six stories, not one story, with Part 1 in two so that no budget cut falls inside the switch to the store (decision 3); a merge that raises the store's version reloads the runner by itself, the one exception to *a code change never reloads the runner* (decision 4); a cloud session keeps its story's state in a file on its run branch and never touches the store (decision 5); the text of ideas, epics, stories and plans stays in git, epics sit in one folder and plans in one folder per run, and a done story still moves to `done/` (decision 6). **Plan `backlog-store-core.md` landed 2026-12-09** (Part 1's first story, two phases): the store module on `node:sqlite` (`scripts/lib/backlog-store.ts`, at `backlog/store.db` under the shared git folder), the records and commands (`backlog-record.ts`, `backlog-commands.ts`), the snapshot (`backlog-snapshot.ts`), the reader of today's files (`backlog-legacy.ts`), the contract suite (`backlog-store-contract.ts`, on the file store and in memory), the two-process and scan tests, and `npm run backlog -- migrate` as a dry run (`backlog-migrate.ts`); nothing uses the store yet. The dry run on the live backlog, 2026-12-09, exit 0, no database and `git status` unchanged: 144 stories (todo 43, running 2, done 99), 98 state files, 136 story priorities (user 33, ui 9, agent 80, runner-carryover 1, auditor 13) and 8 stories with none, 13 epic priorities (user 2, ui 2, agent 9) and 2 epics with none, which get no record, no undated priority, 2 stories with `skipRetro`, every `created` filled, nothing it could not carry over, no cloud record and no `origin/run/*` branch. Settled by the conductor, all autonomous (*code shape*): a story `loadRun` refuses gets no record and makes the exit code 1; a file found in two folders counts as not carried over (`Legacy.twins`); the scan test allows the store module to the files beside it named `backlog-store-*`, its own test and the two migrate files; `createStore` and `memoryStore` refuse a dump of another version, so `restore` of an older snapshot needs a path through `upgradeStore`. For `backlog-store-switch`: a writer can be starved past the 5000 ms busy timeout when another process writes without pause for over 5 s (`BEGIN IMMEDIATE` then throws `database is locked`, and the command writes nothing), left as it is here, so the switch catches or retries the busy error wherever a long burst of writes is possible; and `apply` reads every record for each command, about 15 ms a command at 4,000 stories. *Decided by agent* (`backlog-store-core.md`): none. **Plan `backlog-store-switch.md` landed 2026-12-10** (Part 1's second story, four phases): the loop, the CLI and the runner UI read and write state only through `storeFor(root)` (`scripts/lib/backlog-store-for.ts`), whose default is the clone's store (`openClone`); a status change is a command and no commit, and the carryover's file and the done step's files (the story's move to `done/`, the ledger opportunity's close, a finished epic's deletion and its agent-decisions entry) are committed on the run branch and reach `main` with the merge; `migrate --write`, `prepareStore` as the runner's first act, the backup after each push of `main`, `backup`, `restore`, `state-log`, `priority --by`, `skip-retro` and `show --json`; the file readers and writers of state (`readStory`, `writeStory`, `readStoryState`, `stateFileSchema`, the store over the files, `run-queue-load.ts`, `RunStore`) are deleted; a store handle refuses a write once the stored version has moved; `backlog.md`, `queues.md`, seven other procedure pages and the auditor's definition describe it. The run branch left every story file, state file and **Priority:** line as it was, and nothing made the real store. The rehearsal, in a throwaway clone at commit `7197404d8` (the code as it lands, but for one later move of two functions between the loop's modules) against the old code at the merge base, on a copy of the live backlog: `migrate` counts 145 stories (41 todo, 1 running, 103 done), 101 state files, 137 story priorities (user 33, ui 10, agent 80, runner-carryover 1, auditor 13), 11 epic priorities, 2 `skipRetro`, nothing it could not carry over; `migrate --write` exits 0 with one commit (257 files) and a clean tree, makes 145 story and 11 epic records and no event, and passes its own before-and-after comparison; `next --explain`, `next --count 10` and the runner's `--status` print the same as the old code, and `refine` differs only under **agent-set priorities** (the same 31 stories; the old code names the commit that set each, the new the day its record was set); no story file keeps `status`, `priority` or `skipRetro` in its frontmatter, no state file is tracked and no epic has a **Priority:** line; 383 tests that read the backlog and `lint:meta-docs` pass on the migrated tree; `backlogView(loadBacklog(…))` takes 24.8 ms at the median of five; a story made with `new --skip-retro` on a `run/<parent>` branch gets its record at once, and `next`, `refine` and `--status` on `main` print the same with it and never name it. The rehearsal's first run failed the migration's comparison: `refine` reads an epic as changed after its story from git dates, and the migration's commit touches every story at once; `lastEdits` (`scripts/lib/backlog-refine.ts`) now passes over that commit. The clone ran with no git hooks, so the migration's commit was not rehearsed under the user's hooks. **For the user:** after this story merges, the reloaded runner migrates the backlog as its first act, and a runner UI server left running holds the old code, which cannot read a story file without `status`: start it again. Settled by the conductor in phase 4, each autonomous, *code shape*, with its unit's commit (those of phases 1 to 3 are on the plan's Status line, whose last version is in commit `448233d95`): a finished epic is deleted in the done step's commit only when it is finished in both the run worktree's and `main`'s backlog (high); `accept` stops the story when the carryover's commit fails (high); the done step's commit is made before the merge's rebase, so an epic or the ledger edited on `main` since the worktree's last rebase meets a conflict there, which goes to the run merger; `storyStateFile` stays in `plan-paths.ts` for the migration, the token report's fallback and `blockingDirtyPaths` (medium); `storyFront`'s hand checks and `StoryFront`'s index signature stay until Part 2, since `readBranch` (`scripts/lib/run-story-watch.ts`) reads a cloud run branch's old-format story file with them (medium); `loadBacklog` always joins and lists one problem per old-format file; the store's section in `backlog.md` keeps the id `story-state-files`. Found, for the stories that follow: with `parallel` above 1, a merge that raises the store's version ends each other running story at its next phase (`reloadCheck`, `scripts/lib/run-queue-phases.ts`), leaving it `running`, and `prepareStore` then refuses to upgrade with a story under way, where [versions and reloads](#versions-and-reloads) has the runner let the stories under way finish first; this is read from the code, reproduced by no test (`run-queue-version.test.ts` covers one-phase stories), and is in `follow-ups.md`; and an agent that runs `backlog priority` for the user in a refinement sitting writes as `agent`, since `--by user` is refused in a Claude Code session, so every priority set in a sitting is listed under **agent-set priorities**. *Decided by agent* (`backlog-store-switch.md`): none. **Plan `backlog-store-cloud.md` landed 2026-12-10** (Part 2, cloud runs, four phases): a cloud story's state is the store record's `cloud` part and, on `run/<id>`, the record file `docs/plans/run-state/<id>/record.json` with the session's log `cloud.log` beside it; the session runs on that file through the branch-file store (`scripts/lib/backlog-store-branch.ts`) and commits it with each push; the watcher copies each new tip into the store with `cloud-copied`, sent only as `watcher`, and a command that changes a cloud story's run is refused for any other writer; the landing removes the run-state folder from `run/<id>` in one commit before the merge; `npm run run-story -- <id> --cloud` launches again; the store is at version 2 (spent entries get ids `<writer>-<n>`, `cloudLog` is gone); the old cloud record file's code, `cloudLog` and `storyFront` are deleted; `docs/meta/procedures/cloud-runs.md` says what is built. Settled: *what the design rests on* is edited in `cloud-runs.md`, where the section is (autonomous, high), and the decisions recorded during the run (`--again` past the `status …` block, the landing's `removeRunState`, `--land` refusing a stop, ownership refusals, a refused copy as a stop). **Owed:** the first real cloud run since the record moved onto the branch, launch to landing (`cloud-runs.md`, *What the design rests on*; `follow-ups.md`). **For the user** (the version raise): this is the first merge that raises the store's version, so the runner reloads after it and upgrades the store first; `prepareStore` upgrades only with no story `planned`, `running` or `finishing` unless parked, so a stopped story left under way makes the reloaded runner stop with a line naming it until that story is finished or turned down; and with `parallel` above 1, each other story under way is ended at its next phase and left `running`, which holds the upgrade back the same way, so land this story with `parallel` at 1 and no other story under way. *Decided by agent* (`backlog-store-cloud.md`): 2026-12-10, a spent entry's id is `<writer>-<n>`, its writer and a count one above that writer's highest in the list, so the session (`runner`) and the landing (`watcher`) never collide and a copy is the same every time (R1, V1; medium, not flagged; commit `5cc8872cf`); 2026-12-10, the session's last 200 log lines travel on the branch in `docs/plans/run-state/<id>/cloud.log`, committed beside the record file at each push and deleted with the run-state folder before the merge, and the watcher writes them into `tmp/logs/queue/<id>-cloud.log` at each new tip, since the session's own `tmp/` never leaves the cloud (N2, W1; medium, not flagged; commit `f05abbc5b`). **Plan `backlog-store-parks.md` landed 2026-12-10** (Part 3, merge-only main, five phases): a park is its own field, `life.park` on a story's record and `park` on an epic's, beside `stop` and `held`, with the commands `parked`, `decision-answered` and `park-cleared`, and `blockers` (`scripts/lib/backlog-blockers.ts`) gives every view and the loop a record's blockers; the store is at version 3, whose step turns a stored parked stop into a park and drops `life.merge`; a phase's `BLOCKED` and a planner's block park the story or the epic in the store and write nothing on `main`; `npm run backlog -- decide` and the runner UI's buttons answer a park, committing the answer into the file through `commitFiles` (`scripts/lib/main-commit.ts`), the one helper for the user's acts on `main`; the end of a story writes each step ahead in its journal (`life.end`, `step-begun`), the landing its `cloud.landingBegun`, and a reload owed is `life.reloadOwed`; the merge waits on a dirty path first (`awaitClean`); `npm run backlog -- doctor` checks the store against the files, worktrees, branches, plans, decisions, cloud, watchers and backup, and the runner runs it at each start and resume (`runDoctor`); `stop.parked`, the `parked` frontmatter flag, `merge-step`, `life.merge`, `gitCommitStory` and `gitCommitRefill` are gone, so the runner writes `main` only by merging; `queues.md`, `backlog.md` (with *The doctor*), `planning.md`, `conducting.md`, `runs.md` and `cloud-runs.md` say what is built. Settled by the conductor (autonomous, *code shape*): the park's place and `cloud-copied` keeping a park's answers; `JOURNAL_STEPS` beside `END_STEPS`; `decide` sends one `decision-answered` per missing answer; a lifted story park stays until the take-up's rebase goes through and sends `park-cleared`, and an epic's last answer removes its park; a story not ready at planning is skipped; the doctor settles only an answer the file holds and the store lacks, as `runner`; `queues.md`'s *The parked flag* became *Lifting a park*. **For the user** (the version raise): this merge raises the store to version 3, so the runner reloads after it and upgrades the store first; `prepareStore` upgrades only with no story `planned`, `running` or `finishing` unless parked, and with `parallel` above 1 each other story under way is ended at its next phase and left `running`, so land this story with `parallel` at 1 and no other story under way. *Decided by agent* (`backlog-store-parks.md`): 2026-12-10, the version step turns a stored parked stop into an unanswered park of one decision whose text is the stop's reason (V1; medium, not flagged; commit `8638027b1`); 2026-12-10, `backlog new` still commits nothing: the helper takes the answer, the refill and the migration, and a commit inside `new` would split a refinement sitting's commit (C1, G1; medium, not flagged; landing commit).


**Related:** [backlog.md](../../../meta/procedures/backlog.md) (*Stories*, *Story state files*, *The top level*, *Who sets a priority*, *Commands and checks*, *Definition of Done*, *Refinement*), [queues.md](../../../meta/procedures/queues.md) (*Starting, stopping, resuming*, *A story in the cloud*, *The loop*, *Stops*, *A parked story*), [conducting.md](../../../meta/procedures/conducting.md#open-decisions) (*Open decisions*, settling a parked story), [planning.md](../../../meta/procedures/planning.md), [runs.md](../../../meta/procedures/runs.md), `.claude/agents/auditor.md`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/lib/backlog*.ts`, `scripts/backlog.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-*.ts`, `scripts/lib/run-story-*.ts`, `scripts/lib/plan-paths.ts`, `scripts/lib/checkouts.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/token-report-story.ts`, `scripts/unit-worktree.ts`. Done stories `runner-hardening.md`, `runner-hardening-core.md` and `runner-fixes.md` hold the lettered bug lists this epic cites.

**Design authority:** *none* (runner and backlog tooling only; no grammar, data or site output changes).

## Problem

The backlog's state (each story's status, priority and run record, each epic's priority) lives in tracked files in the main checkout: story frontmatter, a `<id>.state.json` beside each story, the folder a story sits in, and the **Priority:** line of each epic. Four things follow.

1. **Bookkeeping commits on `main`.** Over the 30 days to 2026-12-08, about 1,070 of `main`'s roughly 4,070 commits touched only `docs/backlog/` or `docs/plans/`: 223 touched only state files or run state, about 207 were lifecycle commits (`planned`, `running`, `finishing`, `parked`, `merged`), and 28 set a priority. Each is written in the checkout where the user edits.
2. **Writes that tear.** A status change writes the story file, then the state file, with nothing joining them, and commits later or not at all: 21 of the loop's 23 state updates are not committed by the function that makes them, and a failed commit is only logged. A crash between the two writes leaves a pair the loader refuses. Five separate add-then-commit sequences write `main`, with four different behaviours on failure; the runner UI's and the refill's take no lock.
3. **One fact in several places.** Status is in the frontmatter and in the folder. A park is a kind of stop in the state file and also a `parked` flag in the frontmatter. Whether a story is in the cloud is a third file under `tmp/state/`. Sixteen readers (the status views, the runner UI, the refinement report, both launch checks) read the state file through a second, loose schema that does not check it against the status.
4. **Bugs that keep coming.** About 115 runner bugs since 2026-12-04 fall into 13 root causes ([findings](#findings)). The hardening already landed (a schema per status, one run store, checked git results, exhaustive switches) closed two classes and narrowed five. Park, stop and hold has produced six more bugs since.

## Goals

- No story or epic state in a tracked file: a status, a priority or a step's spend is recorded with no commit and no change to any working tree.
- Every write is one transaction, checked against the whole backlog's rules before it lands, and recorded with who made it and when.
- The runner's loop writes to the main checkout only by merging a run branch.
- A crash at any point leaves a state the next start can read and carry on from, and a check that says what is out of step.
- A file's folder says what kind of thing it is, not what state it is in, with one exception, `done/`.
- The classes of bug still open are caught by a type, a schema or a startup check, not by convention.

## Non-goals

- Moving story text, epics, plans or phase reports out of Markdown in git. What a person writes and reviews stays a file.
- Running the backlog from two machines at once. One clone writes the store; a second writer fails loudly ([backup](#backup-and-restore)).
- A separate integration checkout for merges. The merge still lands in the user's main checkout.
- The runner's lock, settings and limits files under `tmp/state/`: they are process and configuration state, and stay.
- Type-aware ESLint for `scripts/`, which `runner-hardening.md` decided against. Part 5 extends the existing lint.
- How often a cloud session pushes or the watcher polls.

## Design

Names, table layouts and command spellings below are a starting point, and a plan may change them where the code makes a better shape plain. These may not change:

1. After Part 1, no tracked file holds a story's status, priority, `skipRetro` or run record, or an epic's priority; after Part 3, none holds a park.
2. Every write to the store is one transaction that validates the result against the whole backlog's rules and adds an event row naming who made it.
3. A missing store is never read as an empty backlog.
4. A cloud session needs no store and pushes only its run branch.
5. Code never writes a store whose version is not its own.
6. After Part 3, the runner's loop writes to the main checkout only by merging.
7. After Part 4, no folder but `docs/backlog/done/` says what state a file is in.

### Part 1: the store

#### What moves and what stays

These leave the tracked files and live only in the store:

- a story's `status`, `priority` and `skipRetro`;
- everything in its `<id>.state.json`: phases, `spent`, sessions, `held`, `stop`, `stops`, `carryover`, `takenUp`, the refill outcome;
- an epic's priority, today its **Priority:** header line.

These stay in the files, since a person writes them or they belong with the story's text: the body, **Open decisions**, `epic`, `after`, `related`, `supersedes`, `from`, `size`, `defer_until`, `kind`, `audit`, `opportunity`, `standing`, `cloud`, `global`, `reload`; an epic's **Status:**, **Depends on:**, **Standing:** and **Source:** lines; the epic folders. `parked` stays until Part 3. Plans and phase reports travel on the run branch as now.

A story file with no record in the store reads as `todo` with no priority; its record is made at its first write.

#### The store module

- **Where.** One SQLite database, `backlog/store.db` under the folder `git rev-parse --git-common-dir` names. Every worktree of the clone resolves the same folder, no working tree contains it, and `git clean`, `git stash -u` and the build's `tmp/` cleanup cannot reach it. The plan's first unit proves that a worker's sandboxed shell in a unit worktree can write there; if it cannot, the fallback is `tmp/state/backlog/` in the main checkout.
- **Engine.** Node's built-in `node:sqlite` (`DatabaseSync`), which ran on this repo's Node 24.21 with no warning (probe, 2026-12-09). No new dependency. Write-ahead logging, a busy timeout, and every write inside `BEGIN IMMEDIATE`.
- **One owner.** `scripts/lib/backlog-store.ts` holds every SQL statement. A scan test fails when `node:sqlite` is imported anywhere else under `scripts/`.
- **An interface, three implementations.** The loop, the CLI and the runner UI reach state only through one interface (read one record, read all, apply commands, read the event log). Its implementations: the database file; the same code on an in-memory database, for tests; and the [branch file](#part-2-cloud-runs) a cloud session uses. One contract test runs the same cases against each. The runner's test world (`scripts/lib/run-queue-world.ts`) takes the in-memory one, so the loop's tests run the real store and no fake of it is written.
- **Plain `node` readers.** `scripts/lib/token-report-story.ts` runs under plain `node` and cannot import the module. It reads through `npm run backlog -- show --json`, or moves to `tsx`.

#### Records, commands and events

- **One record schema.** A story's record is today's lifecycle union (`lifeSchema`, `scripts/lib/run-queue-life.ts`) plus `priority` (`value`, `by`, `at`), `skipRetro` and `created`. An epic's record is its `priority`. One zod schema parses a record on every read, and the read type is that schema's. The loose `stateFileSchema` path goes, with `readStoryState`, `writeStoryState`, `setStoryStatus`, `setStoryPriority`, `setStorySkipRetro`, `setEpicPriority` and `epicPriority`, so each bypass fails `tsc`.
- **The story file's type has no status.** `StoryFile` is the frontmatter that stays, parsed by a zod schema in place of `storyFront`'s hand checks, with known keys named and no index signature. `loadBacklog` returns files; a function that needs status takes the file joined with its record. The checks `npm test` runs take files only, so they pass in a clone with no store.
- **Commands.** Every change is a named command (planned, phase started, phase ended, stopped, held, priority set, spend recorded, and so on) applied by one pure function from the backlog's records and a command to new records or a refusal. The transitions in `run-queue-life.ts` become its cases. The store applies commands inside one transaction: read, apply, check the backlog-wide rules (`backlogProblems`: no loop of holds, no shared `takenUp`), write, add the event. A refusal changes nothing.
- **One write per step.** A step's run of updates becomes one command: a phase's five (`scripts/lib/run-queue-phases.ts`, started, model, cost, finished, next phase) become *phase started* and *phase ended*; the retro's two become one. So every state the store has held is one the lifecycle allows at a step boundary.
- **Events.** Each transaction adds a row: sequence number, time, who (`user`, `ui`, `agent`, `runner`, `runner-carryover`, `auditor`, `watcher`), the story or epic, and the command. `npm run backlog -- state-log [<id>]` prints them. This replaces reading `git log` for who set what.
- **`created`.** A record holds the date its story file first reached `main`, filled by the migration from git. `next`'s tie order reads it, so `next` and the runner UI's `/api/backlog` run no `git log` per file.

#### Who sets a priority

`npm run backlog -- priority <id|epic file> <n|none> [--by WHO]` is the one way to set one. `--by` defaults to `agent` when `CLAUDECODE` is set in the environment and to `user` otherwise; with `CLAUDECODE` set, `--by user` and `--by ui` are refused. The runner UI writes `ui`, the runner `runner-carryover`, the auditor `auditor`. `backlog new --priority` writes the store the same way. The refinement report's **agent-set priorities** reads `priority.by` and drops the commit-trailer rule (`aiCommit`, `scripts/lib/backlog-refine.ts`). `npm run backlog -- skip-retro <id> on|off` works the same way, and the runner UI's **no retro** toggle and `backlog new --skip-retro` use it; the toggle keeps refusing once the story's `spent` has a `retro` entry.

A priority set for a story whose file is not on `main` yet (a carryover, a story a refill wrote on its run branch) is staged on the record of the story whose run branch holds the file, and applied in that story's *done* transaction. So no record exists for a file `main` does not have.

#### What a status change used to commit

Today's lifecycle commits carry more than state. Each of these moves onto the run branch, committed there before the merge, so it reaches `main` with the merge and no other commit:

- the story file's move to `docs/backlog/done/`;
- the carryover story's file, written with the plan;
- at done: the ledger opportunity's close, a finished epic's deletion, and the agent-decisions log entry.

One function takes these as a typed list (write, delete or move, each with a repo path) in place of `setStatus`'s list of extra paths and the store update's `left`. `carriedEpicDeletion` then has nothing to mend and goes. `npm test` drops its folder-matches-status check and keeps the rest.

Until Part 3, a park still commits the story file (or the epic's move to `refining/`) on `main`, as now.

#### Backup and restore

- **Backup.** After each push of `main` that follows a merge, and on `npm run backlog -- backup`, the store is exported as a tree (`stories/<id>.json`, `epics/<file>.json`, the events by month) and committed, on the previous snapshot, to `refs/backlog/state`, then pushed to `origin` as a plain fast-forward push, never forced. A failed push is logged, shown in `--status` and in the runner UI as how far behind `origin`'s snapshot is, and stops nothing. Nothing reads the snapshot but a restore.
- **Restore.** `npm run backlog -- restore` rebuilds the database from `refs/backlog/state`, fetching it from `origin` when the clone has none. It is always asked for by name.
- **No store.** A command that needs the store and finds no database stops with one line: with old-format fields in the story files it names the [migration](#migration); with a snapshot, local or on `origin`, it names `restore`; with neither, it says so.
- **One writer.** A second clone that restores and then writes diverges, and nothing merges the two. Its next backup push is refused as not a fast-forward, which the runner and the UI report.

#### Versions and reloads

- The store's version is a number in a small JSON file under `scripts/lib/`, and in the database's `user_version`. A change to the record schema or the tables raises it and adds an upgrade step, a function run in one transaction.
- **Only the runner upgrades**, at startup, with no story under way, no live watcher and no landing lock held; `npm run backlog -- migrate` does the same by hand and refuses while a runner is alive.
- **A raised version reloads the runner** (decision 4). After each merge the runner reads the version file from the merged `main` with `git show`. When it is above its own, the runner starts no new story, lets the stories under way finish and merge, reloads, and upgrades as its first act. So no worktree is made whose code is newer than the store, and no process outlives the upgrade on old code. `reloadDecision` (`scripts/lib/run-queue-reload.ts`) gains this reason.
- **Code that meets a store of another version writes nothing.** A one-shot command prints both versions and exits non-zero: from an old worktree, *rebase onto `main`*; from new code on an old store with a runner alive, *the runner upgrades at its next reload*. The runner UI's server and a watcher restart themselves, since they have nothing in flight. The runner stops and logs; it cannot record the stop, so the next start's checks pick its stories up.

#### Migration

`npm run backlog -- migrate [--write]` builds the first database from every story's frontmatter, every state file and every epic's **Priority:** line, fills `priority.by` from the last commit that set each priority by the rule `backlog-refine.ts` uses today, and fills `created` from each file's first commit. Then, in one commit on `main`, it strips the moved fields and lines and deletes the state files. Without `--write` it prints counts and any value it could not carry over. With it, it checks itself: it saves the output of `next --explain`, `next --count 10`, `refine` and the runner's `--status` before it starts, compares them after the strip, and on any difference deletes the database, leaves the files as they were, and stops naming the difference. It refuses while a cloud record or an `origin/run/*` branch exists, since such a branch holds an old-format state file and would bring the fields back when it lands.

The story that makes the switch ([two stories](#two-stories)) is `global` and `reload`, so nothing else is under way when it merges. Its own run crosses over on old code: the runner in memory still writes `done` to the story's frontmatter after the merge, and `setStoryStatus` throws when the `status` key is gone. So the run branch must not strip the fields or delete the state files. The reloaded runner finds no store and old-format fields, and runs `migrate --write` as its first act.

#### Two stories

Part 1 is two stories, so that no merge leaves `main` between the old files and the store.

- **`backlog-store-core`: the store, with nothing using it.** It builds and tests:
  - the store module, with its database-file and in-memory implementations and the contract test;
  - the record schema, the commands, the one function that applies them, the backlog-wide checks and the event rows;
  - the store's version, its upgrade steps, and what code of another version does on opening a store;
  - the snapshot's export, commit, push and rebuild, as functions tested in a temporary repo with a remote;
  - `migrate` without `--write`, which builds the database in memory from the live files, prints its report and changes nothing.

  No loop, CLI or runner UI code reads or writes the store yet, and the state files and their readers are untouched. It changes no behaviour, so it has neither `global` nor `reload`, and a budget cut anywhere inside it is safe.
- **`backlog-store-switch`: everything moves at once.** The rest of this part, `global` and `reload`. Its first plan holds the switch whole:
  - the story file's type split from the record's, and the old readers and writers deleted;
  - the loop, the CLI and the runner UI on the store, with one write per step and the test world on the in-memory store;
  - the `priority`, `skip-retro` and `show` commands and the runner UI's writes;
  - what a status change used to commit, moved onto the run branch;
  - the no-store messages, the version check after a merge and the reload it forces;
  - `migrate --write`, and the runner's call to it at startup;
  - the cloud launch's refusal.

  Only these may go to a carryover: the backup after a push with the `backup` and `restore` commands, `state-log`, and the docs. When the switch itself does not fit the planner's budget, the planner cuts nothing: it reports `blocked`, naming the phases it needs, and the story waits for a window with that room. A carryover keeps its parent's `global` and `reload` (`writeCarryover`, `scripts/lib/run-queue-state.ts`).

#### Cloud runs between Part 1 and Part 2

From the switch until Part 2 lands, `npm run run-story -- <id> --cloud` refuses with one line naming Part 2's story. Stories marked `cloud` still run locally.

#### Docs

Update every procedure that names a moved field or a state file: `backlog.md` (the frontmatter example shows only the fields that stay; a new section on the store: where it is, the one module, `show`, `state-log`, backup and restore, versions), `queues.md`, `planning.md`, `conducting.md`, `runs.md`, `ideas.md`, `.claude/agents/auditor.md`.

#### Proof

Of `backlog-store-core`:

- The contract test passes on the database file and in memory: two processes writing at once both land; a refused command leaves every row as it was; a command that breaks a backlog-wide rule is refused whichever process sends it; each `priority.by` is recorded.
- A record its status does not allow (a `planned` one with no `phases`) is refused when the store reads it, naming the record.
- Opening a store of another version writes nothing and reports both versions; an upgrade step that throws leaves the store as it was.
- In a temporary repo with a remote: a snapshot, then a database rebuilt from it, holds the same records and events; a second snapshot pushes as a fast-forward; a push from a diverged copy is refused and reported.
- `migrate` with no `--write`, on a fixture backlog (stories in both folders, state files, an epic with a **Priority:** line and one without), builds a store that holds every value and changes no file. On the live backlog it prints its counts, makes no database and leaves `git status` as it was.
- A scan test passes: `node:sqlite` is imported only by the store module, and the store module only by its tests and `migrate`. The switch drops the second half.
- `npm run verify -- --changed` passes.

Of `backlog-store-switch`:

- A record its status does not allow is refused by `--status`, `/api/status`, `backlog show` and the launch check, each naming the record.
- After a full run in the test world, every state the event log passed through parses with the schema, and one phase added exactly two events.
- `migrate --write` on the fixture backlog carries every value over and strips the files; it refuses with a cloud record present.
- A missing database stops `next` with each of the three messages.
- Backup, then delete the database, then `restore`: `next --explain` and `refine` print the same as before.
- `migrate --write` on a copy of the live backlog passes its own before-and-after comparison; on a fixture where one value cannot be carried over, it restores the files and stops.
- In the test world, a pass over one small story with a carryover leaves no commit on `main` but the run's merge, and the event log shows its lifecycle and its `spent`.
- A priority set in the runner UI and one set with `backlog priority` each add an event and no commit, with `by` `ui` and `agent`, and refinement's agent-set list reads them.
- A merge that raises the version file makes the runner drain, reload and upgrade; a command from a worktree on the old code is refused with the rebase message.
- `/api/backlog` answers in under 200 ms on the live backlog (it takes several seconds today).
- `npm run verify -- --changed` passes.

### Part 2: cloud runs

A cloud session clones `origin`, and its git proxy rejects a push of anything but a branch and rejects branch deletions (Claude Code's cloud environment docs, *GitHub proxy*, read 2026-12-09; the repo's probe of 2026-12-07 agrees). So the session never reads or writes the store.

- **Launch.** In one transaction the launch marks the story as in the cloud. It pushes `main`, then pushes `run/<id>` with a first commit that holds the story's record as a file in its run-state folder, `docs/plans/run-state/<id>/`, and fires the routine. The routine's payload is unchanged.
- **In the session.** `--in-cloud` finds the branch and resumes from that file, the path `--again` takes today. Its store is the branch-file implementation: the same interface and commands, on that one file. It commits the file with the work and pushes after the plan, after each phase, at a stop or a park, and at the end. One push carries code and state together.
- **Ownership.** While a story is in the cloud, the session owns its run fields (lifecycle, phases, `spent`, stop, park) and the local store owns the rest (priority, `skipRetro`, the session's id and URL, the landing's progress). A local command that would change a cloud story's run fields is refused.
- **The watcher.** It polls the branch tip as now. On a new tip it reads the file from `origin/run/<id>` and copies it into the store in one transaction: the run fields whole, `spent` entries by id. Copying the same tip twice changes nothing, which is what bug I's overwrite lacked. `--status` and the runner UI show a cloud story from the store, as fresh as its last push.
- **The landing.** Unchanged in shape: rebase, verify, merge, push `main`, delete the remote branch. Its own steps are recorded in the store. The run-state folder, with the file, is deleted before the merge, as run state is now.
- **The cloud record.** What `tmp/state/queues/cloud/<id>.json` says about the story (session, URL, when it fired, a held launch, the landing's step) moves into the story's record, so readiness reads one place. Files that say a process is alive (the watcher's, the landing lock) stay files.
- **`--again`.** It writes the story's current record, with any answers given since, onto the branch's file and pushes before it fires.
- `cloudLog` goes to a file under `tmp/logs/`, not into the record.

#### Proof

- In the test world: the single-story mode runs a `todo` story to `finishing` on the branch file and pushes after the plan and each phase; a stop pushes the file and exits 3; a second run on the branch resumes at its phase.
- The watcher's copy of one tip, run twice, leaves the store's rows and event count as after the first; a `spent` entry the landing added locally survives the next copy.
- A local `backlog` command that changes a cloud story's run fields is refused; `priority` on it is accepted.
- In the test world's recorded git calls, the launch and `--in-cloud` push no ref but `main` and `run/<id>`.
- Not provable in the run: the first real cloud run after the merge is the live check. `queues.md`'s *what the design rests on* names it as owed until it passes.

### Part 3: merge-only main

#### Three independent blockers

A story that is not moving is **parked** (it waits on the user's decision), **stopped** (a step failed; `--resume` clears it) or **held** (it waits on another story's paths; that story's merge clears it), and may be more than one at once. Today a park is a flag inside the stop record plus the frontmatter flag, and a later stop can overwrite it (`runner-fixes.md` Part 2 item 1, the open `syncWorktree` follow-up). Each becomes its own field of the record with its own clearing command, none inside another, and `stop.parked` and the frontmatter `parked` go. One function gives a record's blockers, and every view and the loop read it. A site that records a stop cannot change a park, by type.

#### Parks in the store

- **What a park holds.** When it was set, what raised it (the planner, or a phase's `BLOCKED`), and its decisions: each one's Markdown as written, its recommendation and confidence when the write-up names them ([open decisions](../../../meta/procedures/conducting.md#open-decisions)), and its answer once given.
- **On a story or on an epic.** A phase's `BLOCKED`, and a planner's block on a lone story, park the story. A planner's block on a story in an epic parks the epic: every story of the epic is not ready while it stands, as an epic in `refining/` is now.
- **No write to `main`.** The runner parks with one command. The planner returns its decisions in its result file, under that file's schema, and no longer edits the epic. A conductor's are read from its phase report's **Open decisions**. `refiningOnMain`, `decisionOnMain` and `blockerOnMain` go; the runner moves no epic. Phase reports of a blocked phase stay on the run branch.
- **Seeing one.** `--status`, `backlog show` and the runner UI show each parked story or epic with its decisions and recommendations.

#### Answering

`npm run backlog -- decide <id|epic file> <n> "<answer>"`, `decide <id|epic file> <n> --accept` for the recommendation, and `--accept-all`; in the runner UI, an answer box and **Accept recommendation** on each decision, and **Accept all**.

An answer is the user's act, whoever types it, and does two things in order:

1. It writes the decision and a **User decision (date):** line under **Open decisions** in the story's body, or in the epic (with its clause on the epic's **Status:** line), on `main`, and commits that file alone through the [commit helper](#one-commit-helper).
2. It records the answer in the store. The last answer lifts the park in the same transaction.

The file goes first, so the answer is on `main` before the runner can take the story up and rebase its branch. Running `decide` again for the same decision adds nothing. The runner then takes a story parked mid-run up as now: rebase onto `main`, rerun the phase with `--rest`.

`conducting.md`'s *settling a parked story* and *applying recommendations* change to name `decide`.

#### A journal for steps that span stores

- **Merge steps written ahead.** Before each side effect of the end of a story (audit, retro, optimize, rebase, verify, merge, fold, push, cleanup) the store records the step about to run with the commit ids of `main` and the branch tip. A resume reads what was being attempted and checks git only to confirm it (`merge-base --is-ancestor`). This replaces both encodings in use today: the step strings read back out of `spent`, and `life.merge`.
- **The landing** records its steps the same way.
- **Evidence for `finishing`.** A story moves from `running` to `finishing` only with its worktree present and its finished phases covering the accepted plan's; a missing plan file alone never advances it.
- **A reload owed** after a merge is in the record, not only in memory.

#### The doctor

`npm run backlog -- doctor` compares the store with what is there and prints each mismatch with the command that settles it; the runner runs it at each start and resume and stops on a mismatch it cannot settle itself, and the runner UI shows its lines. It checks:

- each record's status against its story file's folder, and each record against a story file that exists;
- each story under way against its worktree, its branch and its plan;
- each journal step against git (the merge on `main` or not, the branch tip);
- a parked story or epic with a **User decision** line in its file and no answer in the store, and the reverse;
- a story marked in the cloud against its branch on `origin` and its watcher;
- the backup's distance from the store.

A crash no longer shows in `git status`; this is what shows it.

#### Before the merge

Before `git merge` in the main checkout, the runner intersects the checkout's dirty paths with the files the branch changes. On an overlap it waits and retries, then stops naming the files, in place of reading git's refusal. All three merge refusals in the logs were for files that stay tracked (`docs/backlog/follow-ups.md`, an epic file).

#### One commit helper

The user's acts that still commit a file on `main` (an answer, a refill story, a new story) go through one helper: a main checkout, paths and a message; the busy-index retry `gitMain` has; a result the caller must read; and the given paths put back as they were when the commit is refused. It replaces the runner UI's `execFileSync` pair and `scripts/lib/backlog-refill.ts`'s. Tracked files are written with `writeAtomic`.

#### Proof

- In the test world: a stop recorded on a parked story leaves the park; a park set on a held story leaves the hold; `--resume` clears only the stop.
- A planner's block on an epic's story makes every story of the epic not ready with the epic still in `ready/`; the last `decide` makes them ready and leaves the answer in the epic on `main` in one commit.
- `decide` run twice for one decision adds one line and one event.
- A throw right after the fake `git merge` resumes at the merge step and does not merge twice; a `running` story whose worktree folder is removed stops with a message and stays `running`.
- The doctor reports each mismatch in a fixture made with one of each, and prints nothing on a clean one.
- A dirty file on `main` that the branch changes makes the runner wait, then stop naming the file.
- A scan test: under `scripts/`, the git arguments `commit` and `add` on a main checkout appear only in the commit helper.
- A full run in the test world with a park, an answer and a carryover leaves `main`'s log with the run's merge and the answer's commit only.
- The runner UI's **Accept recommendation** on a parked story's only decision takes the story up at its next pick.

### Part 4: folders

After Parts 1 to 3, three folder moves still restate what the store or a file's own **Status:** line says. Over the 30 days to 2026-12-09, `main` took 161 moves of a story to `done/`, 21 of an epic between `refining/` and `ready/`, and 5 of a plan from `ready/` to `active/`, with more of the last on run branches. This part drops the second and the third. The text of ideas, epics, stories and plans stays Markdown in git (decision 6): a cloud session and every worktree read it with no store, a story written during a run reaches `main` in the merge that carries its code, and a person reviews it as a diff.

#### Epics in one folder

- Every epic is `docs/backlog/epics/<name>.md`. `ready/` and `refining/` go.
- An epic is ready when its **Status:** keyword is `READY`, it has a priority, and the store holds no park on it. `REFINING` is its author's word that a user decision is still open. Settling the last one is an edit to that line, with no `git mv`.
- One schema parses the keyword. `next --explain`, the refinement report and the runner UI name the block *epic refining*, and none reads a folder for it.
- `docs/backlog/ideas/` and `docs/backlog/rejected/` stay: each says what a file is, and a file does not come back from `rejected/`.

#### One folder per run

- A plan is `docs/plans/<id>/plan.md`, written there by the planner. Its phase reports and unit notes, and a cloud run's record file, sit beside it: what `docs/plans/run-state/<id>/` holds today. The folder is deleted whole before the merge.
- A plan never moves. `ready/`, `active/` and `run-state/` go, with the `git mv` at the first phase. The plan's **Status:** line keeps what it says about the phases and units done.

#### Stories keep done/
<a id="stories-keep-done"></a>

A done story still moves to `docs/backlog/done/` in its run's merge ([what a status change used to commit](#what-a-status-change-used-to-commit)). In one folder the open stories would sit among several times as many done ones, and every search of the folder would read those too. It is the one fact still stated twice, and [the doctor](#the-doctor) checks it.

#### Moving the files

- `scripts/lib/plan-paths.ts` names the new places. Until Part 5 it still finds an epic or a plan in the old ones, so a run branch cut before this part works through to its merge.
- The files move in one commit on `main`, made by an upgrade step that changes no table. This part raises the store's version, so the runner drains, reloads and runs the step with no story under way ([versions and reloads](#versions-and-reloads)). The step moves each epic, and each plan and run-state folder that is on `main`; run again, it moves nothing. The story's own run moves no file.
- Docs: `ideas.md`'s folder table, `planning.md`, `backlog.md`, `queues.md`, `conducting.md`, `runs.md`, `AGENTS.md`, and each file under `.claude/agents/` that names one of these folders. A plan and a finished epic are still deleted and a story still moves, so the rule against linking into `docs/backlog/` or `docs/plans/` stays.

#### Proof

- In the test world: an epic whose Status is `REFINING` makes its stories not ready, and `next --explain` says *epic refining*; changing the keyword to `READY` makes them ready, with no file moved.
- A planner's plan lands at `docs/plans/<id>/plan.md`. A full run leaves no rename of a plan in the branch's log, and no `docs/plans/<id>/` on `main` after the merge.
- A run branch whose plan is in `docs/plans/active/` runs its next phase and merges on the new code.
- The upgrade step on a fixture (epics in both folders, a plan in `active/` with a run-state folder) leaves one commit, every file in its new place, and `next --explain` printing what it printed before; a second run of the step adds no commit.
- A scan test: under `scripts/`, only `plan-paths.ts` names an epic folder or a plan folder.
- `npm run verify -- --changed` passes.

### Part 5: types

- **Parse-once ids.** Branded `StoryId`, `EpicFile`, `RunBranch` and `PhaseName`, each with one constructor in `scripts/lib/plan-paths.ts`. `epicFile` normalises `.md` and replaces the eight copies of `md()`; `runBranch(id)` replaces about 30 template strings; `PhaseName` is what `planPhases` returns and what `phase`, `phases` and `finished` hold, with one formatter, which ends `"2"` against `"P2"` and indexes taken from list position (`482281ed9`, `48cc3d19b`). The store's keys take `StoryId` or `EpicFile`.
- **A closed step name.** `spent[].step` is a union of the fixed steps and the `phase <PhaseName>` and rebase forms. `stepDone`, `nextEndStep`, `landable` and the runner UI's refusal take it. Older entries are widened on read by an upgrade step, not in the write schema.
- **Checkout roots.** The writers of tracked files that remain take `MainCheckout`; plan and report readers take `RunCheckout`; `plan-paths.ts` takes a branded root, never a string (204 parameters take a bare root or folder today, and brands sit on five sites). `mainCheckout()` checks at startup that the folder's git folder is its own, and `runCheckout()` that it is not; today each is a cast.
- **One API module for the runner UI.** `scripts/lib/runner-api.ts`, free of Node imports, with zod schemas for the GET bodies and each control action's body, and an action union the server switches on with `assertNever`. The page imports the inferred types and drops its own copy (`scripts/runner-ui/page.ts`, the types near its top). A body of the wrong type gets a 400 naming the field.
- **Schemas for what is still cast.** The settings file (as the lock and the cloud record are), and `full-runs.jsonl` lines, one schema used by `scripts/lib/run-queue-lines.ts`, `token-report-story.ts` and `scripts/conduct.ts`.
- **Dropped promises.** `lint:unused-results` also flags an expression statement whose value is a promise from a `QueueRun` method or from `plan`, `runPhases` or `merge`. `stop`, `blocked`, `halt` and `yieldSlot` are always `return tr.stop(...)`, so `tsc` narrows after them.
- **The old folders.** `plan-paths.ts` stops looking in `epics/ready/`, `epics/refining/`, `plans/ready/` and `plans/active/` ([moving the files](#moving-the-files)). The doctor reports a run branch whose plan is still in one of them, with the `git mv` that settles it.
- **Compiler flags.** `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch` and `noImplicitOverride` on.
- **The clock.** `loadBacklog` takes today's date from its caller, so readiness against `defer_until` uses the runner's injected clock.

#### Proof

- A `// @ts-expect-error` test file: a `StoryId` passed where an `EpicFile` is wanted, a run worktree passed to a writer of tracked files, a bare string passed to `plan-paths.ts`, `stepDone` with a misspelt step.
- The store refuses a `spent` entry with an unknown step.
- `tsc -p scripts/runner-ui` fails when a server field is renamed; posting `{ "priority": "2" }` gets a 400 naming `priority`.
- The lint's test file has a case for a dropped `await` on a stop.
- `tsc` passes with the three flags on; `npm run verify` passes.

## Findings
<a id="findings"></a>

From two read-only audits of 2026-12-09, at commit `41486b76e`. Line numbers drift; the function names are the handle.

**Root causes of about 115 runner bugs since 2026-12-04**, with what the landed hardening left open and the part here that takes it:

| Class | Bugs | Examples | Still open | Part |
|-------|------|----------|------------|------|
| The main checkout as a shared workspace | ~12 | `4b20e9df0`, `090880e1a`, bug D, three logged merge refusals | every write but the merge | 1, 3 |
| The cloud's single checkout | ~7 | `476eacb4d`, `5abf674b3`, `a084abbb4`, `33666ba57` | the brand is an unchecked cast | 2, 5 |
| One fact, several spellings | ~14 | `bb438cc96`, `59b36c2c8`, bugs L, M, O, P, Q | park in two places; folder against status | 1, 3, 4 |
| Unhandled lifecycle combinations | ~15 | `c293cb785`, `647319e45`, `f1a7ba0bc`, `841fcca25`, `3438ab15d` | stop, park and hold | 3 |
| Resume after a stop mid-sequence | ~12 | bugs A, B, C, F, I, `c529a97ea` | two-file writes, commit after write, no record of the step under way | 1, 3 |
| Process results dropped or hand-parsed | ~9 | bugs D, E, O, `160390e45` | the runner UI's bare git calls | 3 |
| A file parsed with no schema | ~8 | `runner-fixes.md` Part 1 item 4, Part 2 item 5 | frontmatter, run-stat lines, UI bodies, settings | 1, 5 |
| Pid and lock liveness | ~8 | `60f756258`, `08f7bba6d`, bug H | none known | none |
| Stringly-typed ids, phases, roots | ~9 | bug G, `482281ed9`, `48cc3d19b` | no id or phase type | 5 |
| Environment drift | ~6 | `runner-dependency-sync.md`, `ab0527fd7` | the store's version across a reload | 1 |
| Runner UI and server contract | ~6 | bug K, `306ca0093`, `3ce9ac606` | the contract spelled twice | 5 |
| Clocks | ~5 | `41ce930de`, bug M | `loadBacklog`'s own clock | 5 |
| Test fakes that differ from real git | ~6 | `550516bcf`, `160390e45` | a fake store would add one | 1 |

**In the code now:**

- `RunStore.update` (`scripts/lib/run-queue-store.ts`) writes the story file, then the state file, each with plain `writeFileSync`, and never commits. `QueueRun.setStatus` is the only caller that pairs an update with a commit. `commitStory` only logs a failed commit.
- The 16 non-test `readStoryState` call sites, in 10 files, use the loose `stateFileSchema`.
- `Story`'s `status` and the lifecycle's are separate declarations. `StoryFront` has an index signature, and `runSchema.spec` is an unchecked `z.custom`.
- Add-then-commit on `main`: `commitStory` (`scripts/run-queue.ts`), `commitOnMain` (`scripts/lib/run-queue-planning.ts`), `blockerOnMain` (`scripts/lib/run-queue-blocked.ts`), `gitCommitStory` (`scripts/runner-ui.ts`), and `scripts/lib/backlog-refill.ts`.
- `setStatus`'s extra paths carry the carryover story (`run-queue-planning.ts`, where the plan is accepted) and the ledger file, the epic deletion and the audit log (`run-queue-phases.ts`, at done).
- The end of a story has two progress encodings, the step strings in `spent` and `life.merge`. `runPhases` moves a story to `finishing` when the run worktree has no plan file, with no check that the worktree exists.
- The test world's git answers ok to everything and its root is not a repository (`scripts/lib/run-queue-world.ts`).
- Type escapes over the 45 non-test files, about 15,000 lines: 74 casts, 38 catch casts, 132 non-null `!`, no `any`.
- `lint:unused-results` runs in the build and in `verify`'s changed scope, not in `npm test`.

## Open decisions

None open. Settled, 2026-12-09:

1. **The store.** A local SQLite database with a pushed snapshot, or a git ref written with plumbing (the design of `backlog-state-ref.md`). **User decision (2026-12-09):** SQLite. A transaction replaces the ref's hand-built compare-and-swap, the runner's tests run the real store in memory, and a cloud session could not push the ref in any case.
2. **Parks.** Decision text and answers in the store and the runner UI, or the `parked` flag and the text in the story file on `main`. **User decision (2026-12-09):** in the store; an answer is written to the file on `main` by the answering act.
3. **Shape.** One story the planner splits by carryover, or an epic. **User decision (2026-12-09):** an epic. A story cut by the planner's budget merges in pieces at whatever point the budget ran out, so the cuts are this epic's stories. **User decision (2026-12-09):** Part 1 is [two stories](#two-stories), so that no cut falls inside the switch.
4. **Old code and a newer store.** **User decision (2026-12-09):** a merge that raises the store's version reloads the runner by itself, after the stories under way finish; code that meets another version anyway writes nothing.
5. **Cloud.** **User decision (2026-12-09):** the session keeps state in a file on its run branch; the watcher copies it into the store.
6. **Files.** Whether the text of ideas, epics, stories and plans leaves Markdown in git, and whether a folder keeps saying what state a file is in. **User decision (2026-12-09):** the text stays in git; epics sit in one folder and plans in one folder per run ([Part 4](#part-4-folders)); a done story still moves to `done/`. Turned down: deleting a done story's file and keeping only its record, since the link checks in `npm test` run with no store and done lone stories hold specs still read; and an epic's stories as a table inside the epic, since a standing epic's stories have bodies of their own.
