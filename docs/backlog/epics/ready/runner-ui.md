# Runner UI: watch and drive the run queue from a browser

**Status:** READY, 2026-12-05. Split out of plan `backlog-tracker.md` at the user's request. User decisions, 2026-12-05: the hook keeps sessions out; writes need JSON and a matching `Origin`; no window usage on the page; only the three logs of [Logs](#logs).

**Priority:** 0.5

**Related:** [queues.md](../../../meta/procedures/queues.md) (*Starting, stopping, resuming*, *The settings file*), [code-layout.md](../../../meta/code-layout.md#browser-entries), `scripts/run-queue.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/hooks/deny-run-queue.mjs`, `scripts/conduct.ts`.

**Depends on:** `backlog-tracker.md` (the story layout, the product backlog, and the runner's `runner.*` lock, settings file and log).

**Design authority:** *none* (tooling).

## Problem
<a id="problem"></a>

The user watches and steers the runner from a terminal: `--status` for the state, `tail` on several logs (the runner's own, each merge's optimize log, each phase's conductor log), and `--ceiling`, `--plans`, `--stop`, `--reload`, `--resume` for control. Seeing what a run is doing means knowing which log to open and which flag to pass, and the launcher must stay in a terminal (closing it ends the run).

## Goals
<a id="goals"></a>

- One local page that shows the runner's state, the product backlog and the run's logs, live.
- Set the limits, stop, reload, start and resume from that page, with the runner's own checks and messages.
- A run started from the page outlives the page and its terminal.

## Non-goals
<a id="non-goals"></a>

- **Editing files.** The page edits no file but the settings file, which it writes as the flags do. No control creates or edits a story, an epic or a plan, or sets a standing key: those change through agents in the backend.
- **Window usage.** The page does not show the 7-day window; `--status` keeps it.
- **Remote access.** It listens on `127.0.0.1` only; forward the port from a container.

## Design
<a id="design"></a>

`npm run runner-ui` serves one local page on `127.0.0.1` and prints its URL.

### The page
<a id="the-page"></a>

- **Status**: running or not, pid and start time, the current story, its epic, status and phase (a rest marked), the settings in force, the plans merged this run, a stop and its reason. Polled every few seconds; a banner when the server does not answer.
- **Backlog**: the top level by priority, epics and lone stories; each epic's stories in order with status, spend, and the block lines of a story that is not ready (the same text as `npm run backlog -- next --explain`); the ledger's open opportunities.
- <a id="logs"></a>**Logs**: a picker over exactly three kinds of log, the runner's own, each merge's optimize log and each phase's conductor log, and a live tail of the chosen one, following the end unless the reader scrolls up. No retro or plan-checker logs, no phase reports.
- **Controls**: a form for the settings file's run keys (`ceiling`, `plans`); stop *now* / *after phase* / *after plan* / clear; *Reload*; *Start* and *Resume*, shown only when the runner is not running (Resume only when a story has a stop), each confirmed first. A refusal shows the runner's own message.

### Launching
<a id="launching"></a>

Start and Resume make the runner's own launch checks, then launch it detached in its own process group with its output discarded, so a run outlives the UI and its terminal; the launcher already writes its log itself.

### Guards
<a id="guards"></a>

- **Sessions.** A session must not start a run (its Bash call dies after two hours). The hook (`scripts/hooks/deny-run-queue.mjs`) denies a session's call that starts the UI or sends a request to its write routes, as it already guards the runner and the settings file. No token.
- **Other sites in the same browser.** Every write needs `Content-Type: application/json` and an `Origin` equal to the UI's own, so a page on another site cannot post to it.
- **Files.** A log is read only by a name the log list gives, so no request reaches another file. The settings file is written through the runner's own parser, atomically.

### Shape
<a id="shape"></a>

One status library (the status, log listing and reading, settings writing, launch) that `--status` also prints from; a `node:http` server with a small JSON API; a framework-free page bundled at start with `esbuild`, already a dependency. No new library.

## Open decisions
<a id="open-decisions"></a>

None.
