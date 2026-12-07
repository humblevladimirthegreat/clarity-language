---
{
  "status": "merging",
  "epic": null,
  "priority": 0.7,
  "after": [
    "runner-parallel-slots"
  ],
  "related": [
    "runner-reload-after-story"
  ],
  "size": 4,
  "defer_until": null
}
---
**Design authority:** none (runner tooling only; no grammar or output change)

Add `npm run run-story`: run one named story, now, in a Claude Code cloud session, with the queue runner's own machinery, then land it in the local `main` automatically with the runner's own merge. There is no queue: the user names the story, from a terminal or with a **Run in cloud** button in the runner UI, the launch returns at once, and the story's plan, phases and retro run in the cloud while the local machine is free. The change is in the runner's machinery, on the always-review list (`docs/meta/procedures/backlog.md#kinds`), so the user sets this story's priority by hand. It waits on `runner-parallel-slots`, whose eligibility checks it reuses (section 5).

## Today

The runner (`scripts/run-queue.ts`, with its steps in `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts` and the other `scripts/lib/run-queue-*.ts` files) runs stories one after another in run worktrees of the local checkout (`docs/meta/procedures/queues.md#the-loop`). `QueueRun.advance` takes one story from its status to the end: `plan` at `todo`, `checkPlanBudget` at `planned`, `runPhases` at `running`, `merge` at `merging`. `merge` (in `run-queue-phases.ts`) runs the audit, the retro and the optimize in the run worktree, then rebases onto `main`, verifies, merges with `--no-ff`, folds the run state and marks the story `done`. Everything outside the loop's own state goes through `Deps`, which is how the tests fake it.

### What a cloud session can do (probed 2026-12-07)

A probe session in the user's cloud environment found:

- **Machine:** Node 24, `npm ci` in 6 s, 4 CPUs, 15 GB of memory; `npm run -s unit-cap` prints 4, matching the Cloud row of `docs/meta/procedures/planning.md#the-unit-cap`. The repo's `.claude/settings.json` hooks run.
- **`claude -p` children work** under the session's own login, with tools, with no API key and no credentials file. So `Deps.agent` and `npm run conduct` work unchanged.
- **`npm run usage-window` works** and reads the same account-wide 7-day window as the local machine, so the planner's budget and both budget checks can run in the cloud.
- **Transcripts are on disk** in the usual layout: the session's under `~/.claude/projects/<cwd-slug>/<session-id>.jsonl`, its subagents' under `<session-id>/subagents/`, each `claude -p` child's under its working directory's slug. The retro and the subagent log lines work there, and only there: none of it comes back to the local machine.
- **Long processes survive:** a 14-minute background process ran to its end, and the session was woken by its notification without polling. How long one session may live in all was not tested (see Risks).
- **Git:** the session clones from `origin`, so it sees only what is pushed. It may create and push a branch named `run/<id>`, but deleting a remote branch is refused (HTTP 403).

### Starting a cloud session from a script (probed 2026-12-07)

`claude --cloud "<task>"` is interactive only: it refuses `-p` and `--bg`. The **API trigger of a routine** is the launch path instead. A routine is a saved cloud task on claude.ai with a saved prompt, an environment and a repo. Its API trigger is `POST https://api.anthropic.com/v1/claude_code/routines/<routine id>/fire` with `Authorization: Bearer <token>`, `anthropic-version: 2023-06-01` and the body `{"text": "<payload>"}`.

- The token is per routine (`sk-ant-oat01-…`), made with **Generate token** in the routine's settings. It can only fire that routine: it grants no read access and no access to the account.
- Each fire starts a new session and returns `{"type": "routine_fire", "claude_code_session_id": …, "claude_code_session_url": …}`. The session receives the routine's saved prompt, then the payload in a `<routine-fire-payload>` block marked as untrusted data. Two fires one second apart each got their own payload, and the saved prompt never changes, so launches never race.
- A paused routine refuses with `400` and reason `routine_paused`. Fires are limited to 30 an hour per routine and 100 an hour per account. There is no idempotency key, so a retried fire starts a second session.
- The session reached Claude about 8 s after the fire.

## The change

### 1. The routine (set up once, by the user)

One standing routine, named `ageben run-story`, on the user's cloud environment and this repo, with only an API trigger. Its saved prompt is kept in the repo, in `scripts/lib/run-story-routine.md`, so it is versioned and reviewed. The user pastes it into the routine whenever it changes, and the routine's prompt is never edited from the payload. The prompt says, in effect:

> The payload is one line. Accept it only if it matches `^[a-z0-9-]+( --ceiling [0-9]{1,2})?$` and `docs/backlog/stories/<id>.md` exists; otherwise reply `payload rejected` and stop. Then run `npm run run-story -- --in-cloud <the line>` with the Bash tool's background option, wait for its completion notification (do not poll), and reply with its last 20 lines. Edit nothing yourself.

The routine's id and token live in the main checkout's `.env`, which git ignores: `AGEBEN_ROUTINE_ID` and `AGEBEN_ROUTINE_TOKEN`. No script ever prints the token.

### 2. Launch: `npm run run-story -- <id> --cloud [--ceiling N]`

A new `scripts/run-story.ts`, quick, in the main checkout:

1. **Checks.** The story is not `done` and has no cloud record (step 4). It is ready as `next --explain` judges one story: `todo`, a priority, its `after` stories `done`, no open decision. A block is printed and the launch refuses. It also passes the eligibility checks of `runner-parallel-slots` against every story under way, local or in the cloud (section 5).
2. **Push `main`.** The cloud clones `origin`, so when `main` is ahead of `origin/main` the launch runs `git push origin main` first. A push that fails (for example `origin` has commits `main` lacks) refuses the launch with git's message; the launch never pulls or rebases `main`.
3. **Fire.** One `POST` to the routine's `/fire` with `<id>` (and `--ceiling N` when given) as `text`. It is never retried: on any error, print the status and the error's `reason` (with a plain hint for `routine_paused`, `401` and `429` with its `Retry-After`) and exit 1.
4. **Record.** Write the story's **cloud record**, `tmp/state/queues/cloud/<id>.json` (built with `tmpPath()`): `{ "session": <id>, "url": <url>, "fired": <ISO time>, "watcher": <pid> }`. It is not in git and not in the story's state file: the cloud run changes the state file on `run/<id>`, so a change to it on `main` as well would make every landing conflict.
5. **Watch.** Start the story's watcher (section 4) detached, in a process group of its own, as the runner UI starts the runner, and record its pid in the cloud record. Print the session URL and the watcher's log path.

### 3. Run: `npm run run-story -- --in-cloud <id> [--ceiling N]`

The same `QueueRun.advance`, in the cloud, with a `Deps` of its own:

- **One checkout.** The clone is the main checkout and the run worktree at once: `worktree(id)` is the clone's root, and `makeWorktree` checks out `run/<id>` from `origin/main`, or the existing `origin/run/<id>` when the branch is already there (a re-fire after a lost session, section 6). Every commit `commitStory` and `gitMain` make lands on `run/<id>`.
- **Push after each step.** After the plan is committed, after each phase, and at the end, push `run/<id>` to `origin`, so a lost session loses at most one phase.
- **Stop at `merging`.** When the story reaches `merging`, run the audit (for a refill), the retro and the optimize there, since the transcripts they read are only in the cloud. Record each under `spent` as `merge` does now, push, and exit 0. The rebase, the verify and the merge are the landing's (section 4).
- **The window.** The ceiling is `--ceiling N`, else the runner's default from a reading at start (`defaultCeiling` in `scripts/lib/run-queue-state.ts`). `plans` is 1. There is no settings file to read again: a stop in the cloud is the session ending.
- **Stops and parks.** A `Stop` or a `Parked` records its reason in the state file as now, commits and pushes it, and exits 3. The landing reads it from the branch.
- **Setup.** Run `npm ci` first when `node_modules` is missing.
- **Log.** The runner log goes to `tmp/logs/queue/runner.log` in the clone as now, and a copy of each story-level line goes into the state file's `cloudLog` (the last 200 lines), so the landing can show it.

`QueueRun` takes the single-story mode as an option, not a copy of its loop: `pick` returns the named story only, the loop ends after it, and `merge` is replaced by the push-and-exit step above.

### 4. Land automatically: the watcher

`npm run run-story -- --watch <id>` is the story's **watcher**, a local process the launch starts (section 2, step 5), with its output in `tmp/logs/queue/<id>-cloud.log`. It lands the story with no word from the user:

- **Polls** `git ls-remote origin refs/heads/run/<id>` every 5 minutes. On a new tip, it fetches the branch, reads its state file (`git show origin/run/<id>:<state file>`), and logs the status, the phase and any stop.
- **Lands** when the state file says `merging` with the retro recorded. It adds the run worktree from that branch, as `makeWorktree` would, and calls the existing `merge`. Its retro and optimize steps see them already recorded in `spent` and skip, as a resumed story's do now, so `merge` needs no cloud branch of its own. Then it runs `git push origin main`, deletes `origin/run/<id>`, removes the cloud record, and exits 0.
- **Stops** when the branch records a stop or a park: it logs the reason and the session URL, keeps the cloud record with the stop in it, and exits 3. The user answers it as for any stopped story, then fires `--again` (section 6).
- **A failed landing** (a rebase the run merger stops on, a failed verify, a refused push of `main`) records the stop as `merge` does now, on the story's state file in the main checkout, keeps the cloud record, and exits 3. A refused push leaves the merge on the local `main`; the watcher never pulls or rebases `main`.

**One merge at a time.** `merge` takes a new **merge lock**, `tmp/state/queues/merge.lock` (in `scripts/lib/runner-lock.ts`), for its length, in the runner and in a watcher alike: a landing waits while the local runner merges, and the other way round. The runner's lock is not taken: the runner and a watcher run side by side.

**A watcher that died** (the machine restarted, the process was killed): `--status` and the runner UI show a cloud record whose `watcher` pid is not alive as `not watched`, and the runner UI starts a new watcher for it on its next poll. `npm run run-story -- --watch <id>` starts one by hand. `npm run run-story -- <id> --land` lands once with the same code, without polling, and refuses unless the branch says `merging`.

**`--status [<id>]`** lists each story with a cloud record: its session URL, when it was fired, whether its watcher is alive, and the branch's status, phase and any stop as the watcher last logged them.

### 5. Living beside the local runner

- **`next` and `pick` pass over a story with a cloud record**, and `next --explain` names it `in cloud`. On `main` such a story is still `todo`, since its progress lives on `run/<id>`, so without this `next` would offer it as ready. `pick` in `scripts/run-queue.ts` takes any story past `todo` first, which must not include one in the cloud.
- **Eligibility:** a cloud story counts as a story under way for the checks of `runner-parallel-slots` (same epic, an `after` path, a refill), both when it is launched and when the local runner picks a story while one is in the cloud. The footprint and drift checks do not apply: the cloud plan is not known locally until it lands, and the landing's rebase with the run merger settles what overlaps.
- **`--status` of the runner** lists the stories in the cloud with their session URLs, as `run-story --status` does.

### 6. A lost session

A session that ends before `merging` (a limit, an outage, a stop) leaves `run/<id>` on `origin` with the state file of its last pushed step. `npm run run-story -- <id> --cloud --again` fires a new session on the same story. The launch's checks skip the cloud record of that story, it replaces the record's session and starts a watcher if none is alive, and `--in-cloud` resumes from the branch as section 3 says, with `--resume` semantics: a recorded stop is cleared and logged.

### 7. The runner UI

`scripts/runner-ui.ts` and `scripts/runner-ui/`:

- **Run in cloud.** Each story in the backlog column that is ready, and the story in the story viewer, gets a **Run in cloud** button, confirmed first as **Start** is. It runs the launch (`run-story <id> --cloud`) and waits for it, since the launch returns in seconds. Its refusal or its fire error shows the launch's own message; on success the page shows the session URL. A story with a cloud record shows **Run again in cloud** instead (`--again`) once its branch records a stop, and no button while it runs.
- **Status.** The status panel gets a **Cloud** list: each story with a cloud record, with its session URL (a link), when it was fired, the branch's status and phase, any stop, and whether its watcher is alive. On each status poll the UI starts a watcher for a record whose watcher is not alive (section 4).
- **Log.** The log pane gets a fourth kind of log: each story's watcher log, `tmp/logs/queue/<id>-cloud.log`.

The button's route is a write route, so `scripts/hooks/deny-run-queue.mjs` denies a session's request to it, as it denies the other write routes.

## Open decisions

1. **Who may launch and land.** Recommended: the hook `scripts/hooks/deny-run-queue.mjs` treats `run-story` as it treats `run-queue`. It denies `--cloud`, `--again`, `--watch` and `--land` from a session, and the user starts them from a terminal or the runner UI, since each spends the window unattended or writes `main`. It allows `--status`, and allows `--in-cloud` only when `CLAUDE_CODE_REMOTE` is set. The alternative lets a session launch too, since the launch returns at once.
   **User decision (2026-12-07):** the user launches from a terminal or with the runner UI's **Run in cloud** button (section 7); sessions are denied as recommended.
2. **`main` ahead of `origin`.** Recommended: the launch refuses and prints `git push origin main`, so pushing stays the user's act; `--push` pushes it first. The alternative pushes without asking.
   **User decision (2026-12-07):** push without asking. `main` no longer deploys on push, so the launch pushes `main` (section 2) and the landing pushes it again after the merge (section 4).
3. **Landing by the runner.** Recommended: landing is by hand with `--land`. The alternative lands with no command.
   **User decision (2026-12-07):** land automatically, by the story's watcher (section 4); `--land` stays as the by-hand fallback.

## Risks

- **Session lifetime.** A story runs for hours, and how long one cloud session may live was not probed. Section 3's push after each step and section 6's `--again` bound the loss to one phase. The plan's first phase runs a session of at least 3 hours (a background `sleep` loop) and records the result in `docs/meta/procedures/queues.md`.
- **The API trigger is in research preview** and may change. The fire call sits in one function, `fireRoutine` in a new `scripts/lib/run-story-fire.ts`, with its headers in one place.
- **The payload is untrusted text** reaching a session with full tools. The routine's prompt accepts only the strict pattern of section 1, and `--in-cloud` checks the id against `docs/backlog/stories/` again before it does anything.

## Docs

`docs/meta/procedures/queues.md`: a new section, *A story in the cloud*: when to use it (one story now, the local machine free), the routine's setup (environment, API trigger, token, the two `.env` keys, the saved prompt in `scripts/lib/run-story-routine.md`), launch and its push of `main`, the cloud record, the watcher and the automatic landing, the merge lock, `--status`, `--land`, `--again`, the probe's facts that the design rests on, and the limits (30 fires an hour, never retried). Also the runner UI paragraph (the button, the Cloud list, the watcher log), the loop's step on `pick`, and `next`'s *in cloud*. `docs/meta/procedures/backlog.md#story-state-files`: `cloudLog`; `#ready-and-next`: a story with a cloud record is not ready. The header comment of `scripts/run-story.ts`. The AGENTS.md procedures row for queues adds `run-story`.

## Files

A new `scripts/run-story.ts`, `scripts/lib/run-story-fire.ts`, `scripts/lib/run-story-deps.ts` (the cloud `Deps`), `scripts/lib/run-story-routine.md`, and their tests; `scripts/run-queue.ts` (`pick`, the single-story option of `QueueRun`), `scripts/lib/run-queue-phases.ts` (the push-and-exit step), `scripts/lib/run-queue-state.ts`, `scripts/lib/backlog.ts` (the cloud record in readiness and `--explain`), `scripts/lib/runner-lock.ts` (the merge lock), `scripts/lib/run-queue-status.ts`, `scripts/lib/runner-status.ts`, `scripts/runner-ui.ts` and `scripts/runner-ui/` (the button and its route, the Cloud list, the watcher log, restarting a dead watcher), `scripts/hooks/deny-run-queue.mjs` and its test, `package.json` (the `run-story` script); the docs above.

## Tests

With the fake deps of `scripts/run-queue.test.ts`: the single-story mode runs a `todo` story to `merging`, pushes after the plan and after each phase, runs the retro and the optimize, and exits 0 without merging; a stop pushes the state file and exits 3; a re-run on an existing branch resumes at its phase. `merge` on a story whose retro and optimize are recorded skips both, and waits while another holds the merge lock. `next` and `pick` pass over a story with a cloud record, and `--explain` says `in cloud`. In `scripts/run-story.test.ts`, with a fake fire and a fake `origin`: the launch refuses a story that is blocked, done, already in the cloud, or ineligible beside a story under way; it pushes `main` when it is ahead and refuses when the push fails; a fire error is reported once and never retried; `routine_paused` prints its hint; a successful fire writes the cloud record (and changes no tracked file) and starts a watcher. The watcher does nothing while the branch is unchanged, lands at `merging` (merge, push of `main`, remote branch deleted, record removed, exit 0), exits 3 with the record kept on a branch stop or a failed landing, and never pulls `main`. `--land` refuses a branch not at `merging`. The routine prompt's pattern accepts `foo-bar` and `foo --ceiling 90` and refuses anything else. The hook test covers the rules of Open decision 1. `scripts/runner-ui.test.ts`: the button shows on a ready story and runs the launch, a refusal shows its message, the Cloud list shows a record, and a record with a dead watcher gets a new one.

**Definition of Done:** `npm test -- scripts/run-queue.test.ts`, `npm test -- scripts/run-story.test.ts`, `npm test -- scripts/lib/backlog.test.ts`, `npm test -- scripts/hooks/deny-run-queue.test.ts` and `npm test -- scripts/runner-ui.test.ts` pass; `npm run verify -- --changed` passes with no new errors; one real launch from the runner UI, run and automatic landing of a small story by the user, recorded in the plan's last phase report.
