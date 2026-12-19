---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
**Design authority:** this story. It changes the runner UI, its start command and the session hook only; no grammar row.

It runs at `xhigh` for two items: the hook carve-out (D8), where a gap would let a session start the UI's write mode or reach its write routes, and the cleanup guarantee (D5 to D7), where a server or child that outlives its session would pass every check unseen and hold its 580 MB for good. Both are runner machinery on the always-review list (`standing-epics.md#kinds`).

## Problem

`npm run runner-ui` runs as three processes: `npm`, the `tsx` launcher, and the `node` that serves. Measured on a server up for two hours, the server itself held about 580 MB (711 MB at peak) and the two wrappers about 93 MB more (`npm` 53 MB, `tsx` 40 MB). The server also starts each child through `node_modules/.bin/tsx` (the backlog doctor once a minute, `run-story` for the cloud, cancel and release routes), so each child pays for a launcher too.

A session cannot start the UI at all: `scripts/hooks/deny-run-queue.mjs` denies it (`UI_REASON`), because the server drives the runner and serves until it is stopped, and a session's Bash call is killed after two hours. A session can read the user's server's GET routes when one is up, but nothing when none is. And a server a session starts would have nothing to end it: it has no signal handlers, no idle exit, no watch on the process that started it, and the doctor child it runs is not killed when it exits.

## Goals

- The server runs as one `node` process, with no `npm` or `tsx` launcher above it, and its children start the same way.
- A **read-only mode**, `--read-only`, serves every GET the page and agents read and refuses every other method, and has no side effect a GET has today.
- A session may start the read-only mode, and only it.
- A read-only server is sure to end, and to leave no child behind: when its session goes, when it sits unused, when it has run its longest, and when it is signalled.

## The design

### One process

The start command for both modes is `node --import tsx scripts/runner-ui.ts [flags]`: the `tsx` loader runs inside the one `node`, which maps the `.js` imports to `.ts` as the launcher does. `npm run runner-ui` stays, as the same command, for the user who prefers it, and costs the `npm` process; `queues.md#the-runner-ui` names the plain command first and says what the npm one adds. Every child the server starts (`runDoctor`, `runRunStory` and their kin in `scripts/runner-ui.ts`) runs `process.execPath` with `--import tsx` and the script, never `node_modules/.bin/tsx`. `freshProcessRestart` already respawns with `process.execPath` and `process.execArgv`, so it keeps the loader.

### Read-only mode

- **Methods.** Any method but `GET` and `HEAD`, on any path, is answered `405` with `Allow: GET, HEAD` and a one-line message naming the mode, before the body is read and before any guard or route runs. The `Host` check still applies to every request.
- **No side effects on GET.** `/api/status` starts no cloud watcher (`status` in `scripts/runner-ui.ts` calls `deps.startWatcher` today), and no route starts a runner, writes the store, the settings or a file, or commits. The doctor still runs, since it writes nothing (`backlog.md#the-doctor`).
- **No restart.** A store at another version than this code (`restartDecision`) does not start the server again: the read-only server logs the reason and exits 1, so its session starts a fresh one on the new code.
- **The page.** `/api/status` says the mode (a `readOnly` field in `scripts/lib/runner-api.ts`), and the page shows a read-only banner and disables every control that writes.
- **Port.** The read-only mode defaults to port `0` (one the system picks), so it never takes the user's port; `--port` still sets one. It prints its URL on its first stdout line, as today, and writes it to its instance file (below), so a session in the background can find it.
- **One per checkout.** It writes an instance file under `tmp/state/` (`tmpPath`): its pid, port and start time. A start that finds a live read-only server for the checkout prints that one's URL and exits 0 without serving; one that finds a dead pid replaces the file. The server removes the file when it exits.

### Cleanup

These hold in read-only mode; the signal and child rules hold in both modes.

- **Signals.** `SIGTERM`, `SIGINT` and `SIGHUP` close the server (`close`), end every child it started, remove the instance file, and exit.
- **Children.** The server keeps the handle of each child it starts, and its exit, by any path, ends each one still running. A child is never detached.
- **Its starter.** It notes the pid of the process that started it at launch and checks every few seconds that the process is alive and still its parent; once not (the session's shell gone, the process reparented), it exits as on `SIGTERM`.
- **Idle.** With no request for a while (`--idle-exit`, default 15 minutes), it exits.
- **Longest run.** It exits once it has run as long as a session's Bash call may (two hours), whatever else holds.
- **Exit code and line.** Each of these exits logs one line naming its reason and exits 0; only a failure to listen or a version mismatch exits 1.

### Not in this story

Loading less in the read-only mode (esbuild at start, the token reports): the server keeps its imports.

## Definition of Done

- `node --import tsx scripts/runner-ui.ts` serves the page as `npm run runner-ui` does, as one process, and `npm run runner-ui` runs that same command.
- Every child `scripts/runner-ui.ts` starts runs `process.execPath` with `--import tsx`, and no file under `scripts/runner-ui*` or `scripts/lib/` that the server imports names `node_modules/.bin/tsx`.
- With `--read-only`, every method but `GET` and `HEAD`, on any path including each `/api/control/` route, answers `405` with `Allow: GET, HEAD`, and its handler is never reached; a test sends each control route and checks that no dependency (`launch`, `cloudLaunch`, `cloudCancel`, `release`, `startWatcher`) was called and no store event or commit was written.
- With `--read-only`, `/api/status` starts no watcher for a cloud story with no live watcher (a test with a stub `startWatcher`), carries `readOnly: true`, and a version mismatch exits 1 with no restart.
- `SIGTERM`, `SIGINT` and `SIGHUP` each end the server and every child it started, in both modes; a test starts the real process, waits for its doctor child, signals the server, and finds neither alive.
- A read-only server whose starter exits ends itself, its children with it; a test starts it from a short-lived parent, ends the parent, and finds the server gone within the check's interval and a margin.
- A read-only server exits after `--idle-exit` with no request and after its longest run, each logging its reason; tests drive both with short values and a stub clock where one serves.
- `scripts/hooks/deny-run-queue.mjs` lets a session start the read-only mode, by the plain command or the npm one, only when `--read-only` is a flag of the start and the command is the start alone (no pipe, `;`, `&&` or other command beside it), and still denies every other start and every write-route URL; its tests cover each allowed form and the denied forms beside each (no flag, the flag as an argument of another command, a second command, the flag inside quotes). `UI_REASON` names the read-only start as the session's way.
- A second read-only start in the same checkout while one is live prints the live one's URL and exits 0, and a stale instance file is replaced; the instance file is gone after each exit of D5 to D7.
- The page shows a read-only banner and disables its write controls when `/api/status` says `readOnly`.
- `queues.md#the-runner-ui` gives the plain start command, the read-only mode (what it refuses, its port, its instance file, each way it ends), and the rule that a session may start only it; the header comment and `cli` help of `scripts/runner-ui.ts` say the same.
- One measurement in the handoff and then in `queues.md#the-runner-ui`: the RSS of the processes a start leaves, plain and npm, after the first `/api/status`.
