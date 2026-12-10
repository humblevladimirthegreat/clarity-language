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

Use a cloud run for one story that should start now while the local machine stays free for other work: the planner, the phases, the audit and the retro (or its skip by [the retro gate](queues.md#the-loop), step 7) run in a cloud session, and only the landing runs locally. For many stories in a row, use the runner. A story in the cloud counts as under way, so the runner works on other stories beside it, under the same checks as another [slot](queues.md#slots).

**Cloud runs are off until the story `backlog-store-cloud` lands:** `npm run run-story -- <id> --cloud` is refused (exit 2), launching and holding nothing, and a story marked cloud runs locally meanwhile. The rest of this page is the code as it waits for that story: a cloud session has no [store](backlog.md#story-state-files), so it keeps the story's state in a state file on its branch, `docs/backlog/stories/<id>.state.json`.

## The routine
<!-- when: task=launch-story, change-run-story; edits=scripts/lib/run-story-routine.md -->

The user sets this up once. On claude.ai, make a routine named `ageben run-story` with the repo, an environment, and as its saved prompt everything below the line in `scripts/lib/run-story-routine.md`; whenever that file changes, paste it in again. In the routine's settings, add an API trigger and make its token with **Generate token**. Put the routine's id and the token into the main checkout's `.env` as `AGEBEN_ROUTINE_ID` and `AGEBEN_ROUTINE_TOKEN` (`.env.example` names both). The token can fire that routine and nothing else: it grants no read access and no access to the account. No script prints it, and a failure message shows it as `<token>`.

## The launch
<!-- when: task=launch-story -->

The user runs `npm run run-story -- <id> --cloud [--ceiling N]` in the main checkout, or presses **Run in cloud** in [the runner UI](queues.md#the-runner-ui); a session never launches, watches, lands or cancels a story, and a hook (`scripts/hooks/deny-run-queue.mjs`) denies its call as it denies starting the runner ([queues.md](queues.md#starting-stopping-resuming)) (`--status` passes). The launch:

1. checks that the story is marked cloud-safe (`"cloud": true`, [stories](backlog.md#stories)), ready ([ready and next](backlog.md#ready-and-next)) apart from a priority (a story with none, or in an epic with none, may launch: a priority orders the runner's picks, and a launch picks its own story; the cloud run's planning asks the same), not done and not in the cloud already, and that the routine's `.env` keys are set; then that the story's file has no uncommitted changes (a hand edit, or a new story never committed), since the cloud session sees only pushed commits; then whether it may run beside every story under way, locally or in the cloud, by the slot checks. When only the slot checks keep it back, the launch does not refuse: it holds the story ([a held launch](#a-held-launch)) and stops here, pushing and firing nothing;
2. pushes `main` when it is ahead of `origin/main`, without asking, since the cloud session clones `origin` and sees only what is pushed. It never pulls or rebases `main`;
3. fires the routine once, with `<id>` (and `--ceiling N`) as its payload;
4. writes the story's **cloud record**, `tmp/state/queues/cloud/<id>.json`: the session's id and URL, when it was fired, and the watcher's pid. The record is never in git and never in the store, nor in the state file the cloud run keeps on its branch;
5. starts the story's watcher detached and prints the session's URL and the watcher's log, `tmp/logs/queue/<id>-cloud.log`.

A refused check, a story file with uncommitted changes, a missing `.env` key or a refused push exits 2 and fires nothing; an uncommitted story file or a missing key refuses a launch the slot checks would hold too, since its later fire needs both. A failed fire exits 1. `npm run run-story -- --help` gives `--ceiling`.

## A held launch
<a id="a-held-launch"></a>
<!-- when: task=handle-held-launch -->

When only the slot checks keep the story back (the same epic as a story under way, an `after` path either way, a refill or a global story under way, or the story itself global with others under way), [the launch](#the-launch) writes a **held** cloud record, `tmp/state/queues/cloud/<id>.json`: its session, URL and `fired` are null, and its `held` names the stories it waits for (`by`), the slot check's reason (`why`), when it was held (`since`) and the `--ceiling` the later fire takes. It starts the story's watcher, prints the hold line and exits 0. This `held` is the cloud record's, not the store's `held` of a story waiting on [footprints](queues.md#footprints). While the record is held, the watcher checks once a minute, locally and with no fetch, whether the launch may fire now, by the launch's own checks, with the story's own held record not counted as *already in the cloud*:

- **Still kept back by the slot checks:** the story stays held. When the stories it waits for or the reason change, the watcher rewrites them in the record and logs them.
- **Refused for another reason** (done, not ready, no longer cloud-safe): the watcher writes the reason into the record's `stop`, logs it and exits 3, firing nothing.
- **Clear:** the watcher runs [the launch](#the-launch)'s steps 2 to 4 with the launch's own code: it pushes `main` when it is ahead and fires once with the stored ceiling, and the record gains its session, URL and `fired` and drops `held`. The watcher then goes on as [the watcher and the landing](#the-watcher-and-the-landing) says. A failed fire is written into `stop`, never retried, and exits 3.

A held record keeps its epic's place: it counts as under way for the runner's slot checks (when the runner picks a story, and when it reports at the end of its queue which stories wait on the cloud) and for every other launch, so once X merges, the runner starts no other story of that epic before the watcher's next check. The one exception: a held record never holds back a story named in its own `by`, so a parked story it waits for can still be resumed. `npm run run-story -- <id> --cancel` removes a record that never fired (a held one, or one whose fire failed) and ends its watcher's process group; a watcher that finds its record gone exits 0. The cancel refuses (exit 2) a record that fired, since a session is running, and the hook (`scripts/hooks/deny-run-queue.mjs`) denies a session's `--cancel` as it denies `--cloud`.

What a launch counts as under way: the running runner's stories, each local story the runner would carry on when it starts again (open, past `todo` or stopped, and not parked, as `next --slots` counts them), and every story with a cloud record, held ones included. So a hold lifts exactly when the runner itself would let the story start, and a parked story lifts it, as the runner starts a sibling beside a parked story. A plain launch counts the same stories: with the runner stopped and a sibling half done, it holds rather than firing at once.

## In the session
<!-- when: task=run-in-cloud -->

The routine's prompt checks the payload and runs `npm run run-story -- --in-cloud <id>`, which the hook (`scripts/hooks/deny-run-queue.mjs`) allows only in a cloud session. It refuses a story not marked cloud-safe, with exit 2, as [the launch](#the-launch) does. It runs the runner's steps on the one story, on `run/<id>` in the clone (from `origin/run/<id>` when the branch is there, else from `origin/main`), with one plan and no settings file. It pushes the branch after the plan, after each phase and at the end, and copies the end of its log into the `cloudLog` of its state file on the branch. No rebase runs between phases, since a branch already pushed would need a force push; the landing's rebase takes in what `main` gained. At `finishing` it runs the audit, then the retro and the optimize or the gate's skip of both, pushes, and exits 0 without merging. A stop or a park is recorded in the state file on the branch, pushed, and exits 3. A signal ends the session at its next step boundary, as a stop now does: it records and pushes nothing, and exits 3.

## The watcher and the landing
<!-- when: task=watch-and-land -->

`npm run run-story -- --watch <id>` runs locally: [the launch](#the-launch) starts it, and so does each status poll of the runner UI for a cloud record (`tmp/state/queues/cloud/<id>.json`) with no stop whose watcher is not alive, held ones included. On a held record it first checks once a minute until it fires ([a held launch](#a-held-launch)); a held record that already has a stop it logs and exits 3. Once the story has fired, it polls `run/<id>` on `origin`. Until the branch first appears it waits; when there is still no `run/<id>` 30 minutes after the record's `fired`, the session pushed nothing (it refused the story before its first push), so the watcher writes that into the record's `stop`, logs it with the session's URL and exits 3. On a new tip it writes the branch's status, phase and stop into the record's `seen`, with the end step a `finishing` branch is at (the first its state file's `spent` does not record, by the runner's own rule), and logs them. When the branch says `finishing` with the retro recorded and no stop, it lands the story:

1. adds the run worktree from `origin/run/<id>`;
2. rewrites the branch there with `git filter-branch`, so that none of its commits touches `docs/backlog/stories/<id>.md` or its state file. The cloud commits both on the branch, where a local run keeps the story's state in the store and commits no state file, so the merge would otherwise bring one to `main`;
3. runs the runner's own merge ([the loop](queues.md#the-loop), step 8) on the story as the branch holds it: its retro and optimize are recorded, or its retro is recorded as skipped by the gate, so the merge runs neither, then rebases onto `main`, verifies, merges, and sets the story `done` in the store;
4. pushes `main`, deletes `run/<id>` on `origin` (a refused delete is only logged), removes the cloud record, and exits 0.

Each landing, the watcher's or one by hand with `--land`, holds the story's **landing lock**, `tmp/state/queues/cloud/<id>.landing`, which names its pid and when it started. While that pid is alive a second landing of the story refuses (exit 2), and a lock whose pid is dead is taken over. While the lock is live, neither the launch nor a status poll of the runner UI starts a watcher for the story, since that watcher would land it again. The landing writes its last step done into the cloud record's `landing` (`merged`, `pushed`, `branch-deleted`), and a landing run again goes on after that step: one whose push of `main` was refused pushes again and never merges a second time. A landing that finds no step recorded, but the story's record saying `done` (a landing that ended before it wrote its merge down), goes straight to the push.

A stop on the branch, or a landing that fails, is written into the record's `stop` and logged with the session's URL; the watcher exits 3 and keeps the record. Settle the stop, then run the story again with `--again`. The watcher ignores a stop on the branch older than the record's `fired`, so a new session's branch is read afresh. A held record that stopped (refused by the watcher's check, or its fire failed) is a stopped record like any other: `--again` launches it afresh, and that launch may hold again.

## The merge lock
<!-- when: task=watch-and-land -->

Every merge, the runner's and a landing's, holds `tmp/state/queues/merge.lock` for its whole length, so a landing and the runner's merge go one at a time. A merge that finds the lock held logs it and waits; a lock that names a dead process is taken over.

## Status, landing by hand, and again
<!-- when: task=watch-and-land, handle-held-launch -->

- `npm run run-story -- --status [<id>]` prints each story with a cloud record, `tmp/state/queues/cloud/<id>.json` (or the one story): its session's URL, when it was fired, whether its watcher is alive, and the branch's [stage](queues.md#the-stage) as the watcher last read it. A held record prints what it waits for, why and since when, with its watcher and any stop and no session URL. The runner's `--status` and the runner UI's **Cloud** list show the same.
- `npm run run-story -- <id> --land` lands once with the watcher's code, without polling, for example after the watcher died. It refuses (exit 2) a record that has not fired yet (a held one), a branch that does not say `finishing` or records a stop, and a cloud record that names a watcher that is alive, since that watcher lands the story itself.
- `npm run run-story -- <id> --cloud --again` fires a new session for a story whose session was lost or stopped. It needs the story's cloud record, refuses one still held (a held record with no stop), writes a new one in its place, and starts a watcher only when none is alive. The new session goes on from `origin/run/<id>` where the last push left it, so a lost session costs at most the phase that was running.

## What the design rests on
<!-- when: task=change-run-story; edits=scripts/run-story.ts, scripts/lib/run-story-*.ts -->

The repo's hooks run in a cloud session, and `npm run -s unit-cap` gives its unit cap there ([the unit cap](planning.md#the-unit-cap)). `claude -p` children work under the session's own login, so `npm run conduct` works unchanged, and `npm run usage-window` reads the same 7-day window as the local machine, so both budget checks run there. A long background process runs to its end and wakes the session. The session clones from `origin` and may push `run/<id>`, but may not delete a remote branch, so the landing deletes it. Its transcripts stay in the cloud, so the retro reads them there and none come back to the local machine. `claude --cloud` is interactive only, so the launch fires the routine's API trigger instead; each fire starts its own session with its own payload.

## Limits
<!-- when: task=change-run-story, launch-story; edits=scripts/run-story.ts, scripts/lib/run-story-*.ts -->

A routine takes at most 30 fires an hour (100 an hour per account), and a paused routine refuses with `routine_paused`. A fire has no idempotency key, so a fire that is retried would start a second session: the launch never retries one. How long one cloud session may live has not been measured yet. Each step's push and `--again` bound a lost session to one phase.
