# Cloud runs (editors)

How to run one story of the product backlog in a cloud session with `npm run run-story`, and land it locally. The runner itself, its settings, its loop and its stops are [queues.md](queues.md)'s.

| Task | Load it with `npm run -s procedure -- cloud-runs <task>` when you |
|------|------|
| `launch-story` | set up the routine, or launch a story in the cloud |
| `handle-held-launch` | meet a launch that was held, or cancel one that never fired |
| `run-in-cloud` | are the cloud session that runs the story |
| `watch-and-land` | watch a cloud run, land it, or start a lost or stopped one again |
| `change-run-story` | change the code of `run-story`, its watcher or its routine |

## A story in the cloud
<a id="a-story-in-the-cloud"></a>

Use a cloud run for one story that should start now while the local machine stays free for other work: the phases, the audit and the retro (or its skip by [the retro gate](queues.md#the-loop), step 7) run in a cloud session, and only the landing runs locally. For many stories in a row, use the runner. A story in the cloud counts as under way, so the runner works on other stories beside it, under the same checks as another [slot](queues.md#slots).

A story is in the cloud while its record in the [store](backlog.md#story-state-files) has a cloud part: the session's id and URL, when it was fired, a held launch, the watcher's stop, the branch tip last copied and the landing's step. Only the cloud commands write it, which the launch, the cancel, the watcher and its landing send. The cloud session never reads or writes the store: its state is the record file in the branch's run-state folder, `docs/plans/run-state/<id>/record.json`, which the watcher copies into the store.

## The routine
<!-- when: task=launch-story, change-run-story; edits=scripts/lib/run-story-routine.md -->

The user sets this up once. On claude.ai, make a routine named `ageben run-story` with the repo, an environment, and as its saved prompt everything below the line in `scripts/lib/run-story-routine.md`; whenever that file changes, paste it in again. In the routine's settings, add an API trigger and make its token with **Generate token**. Put the routine's id and the token into the main checkout's `.env` as `AGEBEN_ROUTINE_ID` and `AGEBEN_ROUTINE_TOKEN` (`.env.example` names both). The token can fire that routine and nothing else: it grants no read access and no access to the account. No script prints it, and a failure message shows it as `<token>`.

## The launch
<!-- when: task=launch-story -->

The user runs `npm run run-story -- <id> --cloud [--ceiling N]` in the main checkout, or launches it from [the runner UI](queues.md#the-runner-ui); a session never launches, watches, lands or cancels a story, and a hook (`scripts/hooks/deny-run-queue.mjs`) denies its call as it denies starting the runner ([queues.md](queues.md#starting-stopping-resuming)) (`--status` passes). The launch:

1. checks that the story is marked cloud-safe (`"cloud": true`, [stories](backlog.md#frontmatter-fields)), ready ([ready and next](backlog.md#ready-and-next)) apart from a priority (a story with none, or in an epic with none, may launch: a priority orders the runner's picks, and a launch picks its own story; the cloud session asks the same) and apart from its status when it carries on from a local `run/<id>` (a released claim's, or one the stopped runner left at rest, not in a running runner's lock), not done, not in the cloud already and not claimed by a session build, and that the routine's `.env` keys are set; then that the story's file has no uncommitted changes (a hand edit, or a new story never committed), since the cloud session sees only pushed commits; then whether it may run beside every story under way, locally or in the cloud, by the slot checks. When only the slot checks keep it back, the launch does not refuse: it holds the story ([a held launch](#a-held-launch)) and stops here, pushing and firing nothing;
2. marks the story as in the cloud in the store, before anything leaves the machine;
3. pushes `main` when it is ahead of `origin/main`, without asking, since the cloud session clones `origin` and sees only what is pushed. It never pulls or rebases `main`;
4. pushes `run/<id>` with one commit that holds the story's record as the branch's record file, `docs/plans/run-state/<id>/record.json`, which is the session's store: on `main` for a new branch, on the branch's tip when it is there already, and on the local `run/<id>` when `origin` has none or is behind it, so a released claim's story goes out with its handoff and the session carries on from it;
5. fires the routine once, with `<id>` (and `--ceiling N`) as its payload, and writes the session's id and URL and when it was fired into the story's cloud part;
6. starts the story's watcher detached and prints the session's URL and the watcher's log, `tmp/logs/queue/<id>-cloud.log`.

A refused check, a story file with uncommitted changes, a missing `.env` key or a refused push exits 2 and fires nothing; an uncommitted story file or a missing key refuses a launch the slot checks would hold too, since its later fire needs both. A failed fire exits 1. A failed push or fire takes a story the launch marked out of the cloud again; a held launch or an `--again` stays in it, for its watcher to stop. `npm run run-story -- --help` gives `--ceiling`.

## A held launch
<a id="a-held-launch"></a>
<!-- when: task=handle-held-launch -->

When only the slot checks keep the story back (the same epic as a story under way, where the epic is not [parallel](planning.md#what-an-epic-holds), an `after` path either way, a refill of the story's epic under way, a global story under way, or the story itself global with others under way), [the launch](#the-launch) marks the story as in the cloud with a **held** launch in its record's cloud part: no session, URL or fire yet, and a `held` that names the stories it waits for (`by`), the slot check's reason (`why`), when it was held (`since`) and the `--ceiling` the later fire takes. It starts the story's watcher, prints the hold line and exits 0. While the launch is held, the watcher checks once a minute, locally and with no fetch, whether the launch may fire now, by the launch's own checks, with the story's own held launch not counted as *already in the cloud*:

- **Still kept back by the slot checks:** the story stays held. When the stories it waits for or the reason change, the watcher rewrites them in the record and logs them.
- **Refused for another reason** (done, not ready, no longer cloud-safe): the watcher writes the reason into the cloud part's `stop`, logs it and exits 3, firing nothing.
- **Clear:** the watcher runs [the launch](#the-launch)'s steps 3 to 5 with the launch's own code: it pushes `main` when it is ahead, seeds the branch with the record and fires once with the stored ceiling, and the cloud part gains its session, URL and `fired` and drops `held`. The watcher then goes on as [the watcher and the landing](#the-watcher-and-the-landing) says. A failed fire is written into `stop`, never retried, and exits 3.

A held launch keeps its epic's place: it counts as under way for the runner's slot checks (when the runner picks a story, and when it reports at the end of its queue which stories wait on the cloud) and for every other launch, so once a story in its `by` merges, the runner starts no other story of that epic before the watcher's next check. The one exception: a held launch never holds back a story named in its own `by`, so a parked story it waits for can still be resumed. `npm run run-story -- <id> --cancel` ends a launch that never fired (a held one, or one whose fire failed): it takes the story out of the cloud and ends its watcher's process group; a watcher that finds its story out of the cloud exits 0. The cancel refuses (exit 2) a launch that fired, since a session is running, and the hook (`scripts/hooks/deny-run-queue.mjs`) denies a session's `--cancel` as it denies `--cloud`.

What a launch counts as under way: the running runner's stories, each local story the runner would carry on when it starts again (open, past `todo` or stopped, and not parked, as `next --slots` counts them), and every story in the cloud, held ones included. So a hold lifts exactly when the runner itself would let the story start, and a parked story lifts it, as the runner starts a sibling beside a parked story. A plain launch counts the same stories: with the runner stopped and a sibling half done, it holds rather than firing at once.

## In the session
<!-- when: task=run-in-cloud -->

The routine's prompt checks the payload and runs `npm run run-story -- --in-cloud <id>`, which the hook (`scripts/hooks/deny-run-queue.mjs`) allows only in a cloud session. It refuses a story not marked cloud-safe, with exit 2, as [the launch](#the-launch) does. It runs the runner's steps on the one story, on `run/<id>` in the clone (from `origin/run/<id>` when the branch is there, else from `origin/main`), with settings of its own, never the store's. Its store is the branch's record file, `docs/plans/run-state/<id>/record.json`, opened as a store of its own with the same commands; the clone's store is never opened. A branch with no record file, or one that does not open, exits 2 before anything runs.

It pushes the branch after each phase, at a stop or a park, and at the end, and each push carries a commit of the record file and of the log file, `docs/plans/run-state/<id>/cloud.log`, which keeps the session's latest runner log lines; so one push carries code and state together. No rebase runs between phases, since a branch already pushed would need a force push; the landing's rebase takes in what `main` gained. At `finishing` it runs the audit, then the retro or the gate's skip of it, and no optimize, which its watcher runs locally after the landing ([the watcher and the landing](#the-watcher-and-the-landing)), so no applier works in the cloud beside the local ones; then it pushes, and exits 0 without merging; the handoff goes once a phase reports `DONE` ([phases and rebases](queues.md#phases-and-rebases)), and the runner writes the record file again before the last push, so the tip the landing takes holds both files. A stop or a park is recorded in the record file, pushed, and exits 3: a park, with its decisions and their answers, is in the record's life, which the watcher's copy carries into the local store, and nothing goes to `main`. A signal ends the session at its next step boundary, as a stop now does: it records and pushes nothing, and exits 3.

While a story is in the cloud, the session owns its run fields (lifecycle, phases, `spent`, stop, and the park with its decisions), and the local store owns the rest: priority, `skipRetro` and the cloud part. A local command that would change a cloud story's run fields, or remove its record, is refused; only the watcher's copy and the landing write them.

## The watcher and the landing
<!-- when: task=watch-and-land -->

`npm run run-story -- --watch <id>` runs locally: [the launch](#the-launch) starts it, and so does each status poll of the runner UI for a story in the cloud with no stop whose watcher is not alive, held ones included. On a held launch it first checks once a minute until it fires ([a held launch](#a-held-launch)); a held launch that already has a stop it logs and exits 3. At each poll, a watcher whose pid file names another live watcher has been replaced, and exits 0, so one story never has two. Once the story has fired, it polls `run/<id>` on `origin`. Until the branch first appears it waits; when there is still no `run/<id>` once the first-push wait (`FIRST_PUSH_MS` in `scripts/lib/run-story-watch.ts`) has passed since the fire, the session pushed nothing (it refused the story before its first push), so the watcher writes that into the cloud part's `stop`, logs it with the session's URL and exits 3.

On a new tip it reads the record file there and copies it into the store in one step: the run's lifecycle whole, `spent` as the branch's entries followed by the store's own entries the branch lacks (by their ids), so an entry the landing added locally survives the next copy, and the tip and when it was copied in the cloud part. A tip already copied is not read again, so the same tip twice changes nothing. The session's log lines new since the last copied tip go into the watcher's log. A tip with no record file, or one that is not the story's record, is a stop. When the copy says `finishing` with the retro recorded and no stop, it lands the story:

1. adds the run worktree from `origin/run/<id>`;
2. removes the run-state folder, `docs/plans/run-state/<id>/`, from `run/<id>` in one commit before the merge, so none of it reaches `main`; a branch with no tracked file there gets no commit;
3. runs the runner's own merge ([the loop](queues.md#the-loop), step 8) on the story as its copied record holds it: its retro is recorded, or recorded as skipped by the gate, so the merge runs no retro and no optimize, then rebases onto `main`, verifies, merges, and sets the story `done` in the store;
4. pushes `main`, deletes `run/<id>` on `origin` (a refused delete is only logged), and takes the story out of the cloud;
5. runs the optimize the session left to it: when the retro recorded exit 0, the plain launcher, `npm run optimize -- <id>` ([the launcher](optimizations.md#launcher)), in the main checkout, where step 3 has just put the retro's tips file. Its output goes to `tmp/logs/queue/optimize-<id>.log`, and the step is recorded under `spent` in the story's record, as the runner records its own optimize. A retro the gate skipped, or one that failed, gets none, and the watcher logs why; a retro that found nothing leaves no tips file, and the launcher says so and exits 0. The launcher waits for its lock while another applier works, the runner's in a run worktree included. A launcher that fails is logged and changes nothing else; then the watcher exits 0.

A landing by hand (`--land`) runs no optimize: after one, `npm run optimize -- <id>` applies the retro's tips.

Each landing, the watcher's or one by hand with `--land`, holds the story's **landing lock**, `tmp/state/queues/cloud/<id>.landing`, which names its pid and when it started. While that pid is alive a second landing of the story refuses (exit 2), and a lock whose pid is dead is taken over. While the lock is live, neither the launch nor a status poll of the runner UI starts a watcher for the story, since that watcher would land it again. The landing writes its last step done into the cloud part's `landing` (`merged`, `pushed`, `branch-deleted`), and a landing run again goes on after that step: one whose push of `main` was refused pushes again and never merges a second time. A landing that finds no step recorded, but the story's record saying `done` (a landing that ended before it wrote its merge down), goes straight to the push. The landing lock and the watcher's pid file, `tmp/state/queues/cloud/<id>.watcher`, are the only files under `tmp/state/queues/cloud/`: they say a process is alive, and everything else about the story is in its record. Each, like the merge lock, also holds a `pid-start <ticks>` line, its process's start in clock ticks since boot: a pid alive with other ticks is a reused pid, and the lock or watcher counts as gone. Ticks never move with the wall clock, which on WSL2 creeps against the boot time by seconds a minute, so a process's start in wall time drifts later than it was; a file with no such line, one older code wrote, is judged by its last write as before.

A stop on the branch, or a landing that fails, is written into the cloud part's `stop` and logged with the session's URL; the watcher exits 3 and the story stays in the cloud. Settle the stop, then run the story again with `--again`. The watcher ignores a stop on the branch older than the fire, so a new session's branch is read afresh. A held launch that stopped (refused by the watcher's check, or its fire failed) is a stopped launch like any other: `--again` launches it afresh, and that launch may hold again.

## The merge lock
<!-- when: task=watch-and-land -->

Every merge, the runner's and a landing's, holds `tmp/state/queues/merge.lock` for its whole length, so a landing and the runner's merge go one at a time. A merge that finds the lock held logs it and waits; a lock that names a dead process is taken over.

## Status, landing by hand, and again
<!-- when: task=watch-and-land, handle-held-launch -->

- `npm run run-story -- --status [<id>]` prints each story in the cloud (or the one story) from the store, held launches included, with the branch's [stage](queues.md#the-stage) as the watcher last copied it. The runner's `--status` and the runner UI show the same.
- `npm run run-story -- <id> --land` lands once with the watcher's code, without polling, for example after the watcher died. It copies the branch's tip into the store first, as the watcher does, then refuses (exit 2) a launch that has not fired yet (a held one), a record that does not say `finishing`, and a story whose watcher is alive, since that watcher lands the story itself. A record with a stop it refuses too: `--again` is the way on.
- `npm run run-story -- <id> --cloud --again` fires a new session for a story whose session was lost or stopped. It needs the story in the cloud, refuses a launch still held (a held launch with no stop), and launches a story the copy left past `todo`. It writes the story's record as the store holds it now, with any answers given since, onto the branch's record file and pushes before it fires, and starts a watcher only when none is alive. The new session goes on from `origin/run/<id>` where the last push left it, so a lost session costs at most the phase that was running.

## A session build's claim
<a id="a-session-build-claim"></a>
<!-- when: task=change-run-story -->

A story built in session ([session-builds.md](session-builds.md)) is claimed the way a launch puts one in the cloud: its record gets a `sessionBuild` part beside the `cloud` one (`scripts/lib/backlog-record.ts`), and a record holds at most one of the two. While the part is there, the session owns the story's run, and every slot check counts the story as under way ([slots](queues.md#slots)); a cloud launch refuses it. The claim counts against `parallel` too: the runner's room is `parallel` less the stories in its slots and the claims, and every view of the next story counts it so. A claim ends nothing: one that leaves no room makes no story under way give up its slot, and they run on, while no story starts until there is room again. `run-story --session` then says so in one line after the claim's own: `run-story: <id>'s claim leaves no room under parallel <n>, so the runner starts no story until there is room again; the stories under way run on: <ids>`. When the claim is released, a plain launch starts from the story's local `run/<id>` ([the launch](#the-launch), step 4).

The part names the sessions that built the story. `run-story <id> --session` and `--session --again` take the calling session's id from `RUN_STORY_SESSION` alone, and refuse when it is unset or names no transcript (`<id>.jsonl`) in this repo's project folders under `~/.claude/projects/`: they never guess, since with several sessions open a guess can name another one. Two hooks handle a session's call. The run-queue hook (`scripts/hooks/deny-run-queue.mjs`) lets a session's `run-story --session` and `<id> --land` through only when the story's part names that session, or, for a first claim (`--session`, `--force`) or `--again`, when the story has no part (for `--again`, a stopped part too). The session hook (`scripts/hooks/inject-run-story-session.mjs`) sets the variable: when such a call is the whole command and the run-queue hook lets it through, it runs the call as `RUN_STORY_SESSION='<session>' <command>`. So that this is the only way the variable reaches a claim, the run-queue hook denies a first claim or `--again` that shares its command with anything else (a `cd`, a pipe, a redirect, another command), and one that sets `RUN_STORY_SESSION` itself; from a terminal, where no hook runs, the user sets it. The runner, a cloud launch, `--watch` and `--cancel` stay denied.

## What the design rests on
<!-- when: task=change-run-story; edits=scripts/run-story.ts, scripts/lib/run-story-*.ts -->

The repo's hooks run in a cloud session, and `npm run -s unit-cap` gives the cap on a phase owner's leaves there ([the leaf cap](planning.md#the-unit-cap)). `claude -p` children work under the session's own login, so `npm run conduct` works unchanged, and `npm run usage-window` reads the same 7-day window as the local machine, so the ceiling check runs there. A long background process runs to its end and wakes the session. The session clones from `origin`, and its git proxy lets it push a branch and nothing else, and not delete one: it pushes `run/<id>`, the landing deletes it, and the session never touches the store, which is why its state travels in the record file on its branch. Its transcripts stay in the cloud, so the retro reads them there and none come back to the local machine. `claude --cloud` is interactive only, so the launch fires the routine's API trigger instead; each fire starts its own session with its own payload.

The proxy takes `git push --force-with-lease`. On 2026-12-21 `cloud-push-probe`'s phase owner pushed a probe commit to the scratch branch `probe/cloud-push-probe`, rewrote the commit, and pushed it again with `--force-with-lease`, and the proxy took it as a forced update. The proxy deletes no branch, so `probe/cloud-push-probe` is still on `origin` for the user to delete.

The test world proves the launch, the session, the copy and the landing, but not the cloud itself. `cloud-push-probe` is the first real cloud run since the record moved onto the branch, launch to landing.

## Limits
<!-- when: task=change-run-story, launch-story; edits=scripts/run-story.ts, scripts/lib/run-story-*.ts -->

A routine takes at most 30 fires an hour (100 an hour per account), and a paused routine refuses with `routine_paused`. A fire has no idempotency key, so a fire that is retried would start a second session: the launch never retries one. How long one cloud session may live has not been measured yet. Each step's push and `--again` bound a lost session to one phase.
