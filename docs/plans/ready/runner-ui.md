# Runner UI

**Status:** READY, 2026-12-06; planned by the run queue. P1 Done 2026-12-07 (L1, S1, K1, H1; full verify PASS, 0 new): the lock and its checks in `scripts/lib/runner-lock.ts`, `backlogView`, `writeAtomic` / `setRunKeys` / `--stop clear`, the hook's UI guards and heredoc and quote fix. Settled (autonomous, as recommended): `clear` is a fourth `--stop` value that sets `stop: false` and keeps `plans`; the lock records `started`, the story under way and each merged story's id; the hook's false deny is fixed in H1 and its follow-up deleted. P2 Done 2026-12-07 (R1, R2, G1; full verify PASS, 0 new): `runnerStatus`, `listLogs`, `readLog` in `scripts/lib/runner-status.ts` (`--status` prints from it, `writeLimits` atomic), `launchRunner` in `scripts/lib/runner-launch.ts`, the page under `scripts/runner-ui/` with its own DOM `tsconfig.json`, checked by `typecheck` and the build's `tsc runner-ui` job. Signatures and V1's notes in `R1.md`, `R2.md`, `G1.md`. Next: P3.
**Epic:** `runner-ui.md` (all of it): `npm run runner-ui` serves one local page that shows the runner's state, the product backlog and three kinds of log, live, and sets the run keys, stops, reloads, starts and resumes the runner with its own checks and messages.
**Related:** [queues.md](../../meta/procedures/queues.md), [code layout](../../meta/code-layout.md), `scripts/run-queue.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-status.ts`, `scripts/hooks/deny-run-queue.mjs`.
**Depends on:** none (`backlog-tracker.md` has landed: the story layout, the runner's lock, settings file and log are in the tree).

## Implementation plan

The design is the epic: `runner-ui.md#design` with `runner-ui.md#the-page`, `runner-ui.md#launching`, `runner-ui.md#guards` and `runner-ui.md#shape`, within `runner-ui.md#non-goals`. Design authority *none*: tooling and editor docs only. No grammar, data or published output changes, so there is no style tail, no recall check, no `engine-diff` and no `round-trip`.

There are three phases. The budget is 33; the story before this one, `blockers-on-main`, spent about 1 point of the 7-day window over two phases of three units each, 10 minutes a phase.

1. The pieces the runner already has, made callable: the lock and the launch, stop and reload checks out of `main()`, the backlog as data, the settings file's atomic writes and a stop clear, and the hook.
2. The status library on top of P1 (status, logs, launch), and the page against the API fixed under [The API](#the-api).
3. The server, which imports P2's library and bundles P2's page, and the docs.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each P1 and P2 code unit writes what a later unit needs to `docs/plans/run-state/runner-ui/<unit-id>.md`: what it changed, and the names and signatures it exported, one line each. Later units are briefed from their item text and these files (`npm run brief -- … --notes docs/plans/run-state/runner-ui`), never from another unit's report or diff.

### Findings

Measured on this worktree's fork of `main` (`e1664807`), 2026-12-06, by six read-only research units.

| What | Where |
|---|---|
| `--status` | Inline in `main()`, `scripts/run-queue.ts` 1264 to 1276: `statusLines(loadBacklog(REPO_ROOT))` (`scripts/lib/run-queue-status.ts` 78 to 91), then `settingsStatusLines` (`scripts/lib/run-queue-settings.ts` 169), then one lock line, `running, pid N, M plan(s) merged in this run` or `not running`. All three return text, not data. Not recorded anywhere: the runner's start time, its current story (`QueueRun.current` lives in memory), and which plans merged (only a count). |
| Launch checks | `launchRefusal` in `scripts/lib/runner-lock.ts` since P1 (signatures in `L1.md`), run by the launcher and again in the child: already running (`the runner is already running, pid N`), an unusable settings file with no `--plans` / `--ceiling`, no limit at all, `plans` 0 when not a reload; `main()` prints it and exits 2. The launcher (`main()` in `scripts/run-queue.ts`, its spawn at 1298) opens `tmp/logs/queue/runner.log` in append mode itself and respawns the child on a reload exit, so a detached launcher needs no output. Env: `RUN_QUEUE_CHILD` (`scripts/run-queue.ts` 1155), `RUN_QUEUE_RELOADED` (`QUEUE_RELOAD_ENV`, `scripts/lib/runner-lock.ts`). `npm run run-queue` is `tsx scripts/run-queue.ts` (`package.json` 72). |
| The three logs | The runner's: `runnerLogPath()`, `tmp/logs/queue/runner.log`. Optimize: `optimizeLogPath(id)`, `tmp/logs/queue/optimize-<id>.log`. Both in `scripts/lib/runner-lock.ts` since P1. Conductor: `scripts/conduct.ts` 184, `tmpPath("logs", "conduct-<id>-phase-<P>.log")`, which lands in the run worktree, `worktreePath(id)` (`scripts/lib/run-queue-procs.ts` 226), not the main checkout. Agent logs (`agentLogPath`, procs 82) are planner, checker, retro and auditor logs: not shown. |
| Conventions | No script serves HTTP yet; `esbuild` is a dependency (`package.json` 122) and `scripts/parse-snapshot.ts` 48 bundles at runtime with `buildSync`. Root `tsconfig.json` includes `scripts/**/*.ts` with `lib: ["ES2022"]` and no DOM; only `docs/grammar/.vitepress/tsconfig.json` has DOM. The build runs `tsc` at `scripts/build.mjs` 118 and `tsc -p docs/grammar/.vitepress` at 129; `npm run typecheck` is `package.json` 10. `npm test` finds `scripts/*.test.ts`, `scripts/lib/*.test.ts` and `scripts/hooks/*.test.ts` only (`scripts/lib/test-files.ts` 2 to 9). The 1500-line ceiling ([code layout](../../meta/code-layout.md)): `scripts/run-queue.ts` is at 1383 after P1 moved the lock and the checks into `scripts/lib/runner-lock.ts`. The browser-entries rule covers only the site's aliases into `src/`. No new library. |
| The docs | `queues.md` 11 (*Starting, stopping, resuming*: never from a session; the hook), 17 (the launcher, its log, the lock), 19 to 25 (one bullet per flag), 33 to 65 (*The settings file*; 65 says what writes the file and that the hook guards it), 167 (*Keeping in step*, the runner's source files). `README.md` 10 to 16 (a stale `run-queue -- <queue>` block) and 50 (the scripts table). `docs/meta/procedures/optimizations.md` 63 and `docs/meta/procedures/backlog.md` 184 list the runner's machinery. `AGENTS.md` 120 (the Procedures row for `queues.md`). |

### Phases

- **P3 The server, the docs.** Units: V1, D1. V1 adds the server and its test and the `runner-ui` script in `package.json`; D1 edits the procedures and `README.md`. No file is shared, and D1 describes the design and [The API](#the-api), not V1's diff. *After the merge* the conductor applies D1's old and new text for `AGENTS.md` (workers may not edit it), then runs the phase checks. This is the last phase: it lands the plan.

### The API
<a id="the-api"></a>

The server's routes, fixed here so that G1 (the page) and V1 (the server) are written in one plan without reading each other. All JSON. A name in `` `x` `` is a field.

- `GET /` the page's HTML; `GET /page.js` the page bundled by esbuild at the server's start (in memory, `write: false`); `GET /style.css`.
- `GET /api/status` → R1's `RunnerStatus`: `running`, `pid` (number or null), `started` (ISO string or null), `story` (null, or `{ id, epic, status, phase, rest, stop }` with `epic` null for a lone story, `phase` null before the first phase, `stop` null or `{ reason, parked }`), `settings` (the settings file's keys, or null when there is none), `settingsError` (`parseSettings`'s message, or null), `merged` (the story ids merged in this run, in order), `stops` (each open story with a stop: `{ id, reason, parked }`), `canResume` (true when `stops` is not empty).
- `GET /api/backlog` → S1's `BacklogView`: `items`, each `{ kind: "epic" | "story", name, priority, standing, refill, notReady, stories }`, each story `{ id, status, priority, phase, rest, stop, ready, blocks, spent: { points, unmeasured } }`; and `opportunities`, the ledger's open opportunities, one string each.
- `GET /api/logs` → R1's list without paths: each `{ name, kind: "runner" | "optimize" | "conductor", label, size, mtime }`, newest first after the runner's own log.
- `GET /api/log?name=<name>&from=<byte offset>` → `{ text, from, size }`: the text from `from` to the end, at most 256 KiB (when more, the last 256 KiB, with `from` moved to match). A `from` past the end (the log was rewritten) starts again at 0. A name not in the list: 404 `{ ok: false, message }`.
- Writes, all `POST` under `/api/control/`, each answering 200 `{ ok: true, message }` or 409 `{ ok: false, message }` with the runner's own message: `settings` with `{ ceiling, plans }` (each a number or null; the run keys, written through `parseSettings`), `stop` with `{ when: "now" | "after-phase" | "after-plan" | "clear" }`, `reload` with `{}`, `start` with `{}`, `resume` with `{}`.
- Guards on every `POST`: `Content-Type: application/json` or 415; an `Origin` header equal to `http://127.0.0.1:<port>` or `http://localhost:<port>` (the server's own port) or 403; a `Host` header of `127.0.0.1:<port>` or `localhost:<port>` on every request, or 403. A body that is not JSON: 400. Any other method or path: 404.
- The page polls `/api/status` every 3 s and `/api/backlog` every 15 s (it runs `git` for the first-commit order), and the chosen log every 2 s; it shows a banner while the server does not answer.

### Units

**V1 The server: `npm run runner-ui`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md). Design: `runner-ui.md#design`, `runner-ui.md#guards`, `runner-ui.md#shape`. The signatures are in the notes from `L1.md`, `S1.md`, `K1.md`, `R1.md`, `R2.md` and `G1.md`.
(1) Add `scripts/runner-ui.ts` with a header comment: a `node:http` server listening on `127.0.0.1` only, port `--port N` (default 4780), that prints its URL, `http://127.0.0.1:<port>/`. At start it bundles `scripts/runner-ui/page.ts` with esbuild (`build`, `bundle: true`, `platform: "browser"`, `format: "esm"`, `write: false`) and serves it and the two static files from memory. Export `createRunnerUi(o: { root: string; port: number; launch?: typeof launchRunner }): Promise<{ server; port; close() }>` so a test can start it on port 0; the CLI is a `main` guarded to run only as the entry. The routes and guards are [The API](#the-api), exactly: reads from S1's `backlogView(loadBacklog(root))`, R1's `runnerStatus`, `listLogs` and `readLog`; writes through K1's `setRunKeys`, L1's `askStop` (when not running, the runner's own *not running* message, 409) and `askReload`, and R2's `launchRunner`. A write answers with the runner's message. (2) Add `scripts/runner-ui.test.ts` (any `beforeEach` / `afterEach` inside a `describe`), each test on a temp root and port 0, with a stub `launch`: `GET /` and `/page.js` serve the page; `/api/status`, `/api/backlog` and `/api/logs` answer JSON; a `POST` with no `Origin`, with `Origin: http://evil.example`, or with `Content-Type: text/plain` is refused (403, 403, 415) and writes nothing; a `Host` of another name is refused; `/api/log?name=../../etc/passwd` is 404; `POST /api/control/settings` writes the settings file, and a refused value returns 409 with `parseSettings`'s message; `POST /api/control/start` calls the stub launch. Never spawn the real runner. (3) In `package.json` add `"runner-ui": "tsx scripts/runner-ui.ts"` beside `run-queue` (72). Run `npm test -- scripts/runner-ui.test.ts` and `npm run verify -- --changed`. Do not run `npm run runner-ui` yourself: the hook denies a session's start of it, by design.
**May edit:** `scripts/runner-ui.ts`, `scripts/runner-ui.test.ts`, `package.json`.

**D1 The docs.**
Agent `worker`, `model: opus`, effort `medium`. Procedure: none for the task; the wording follows [doc-style.md](../../meta/doc-style.md). Design: `runner-ui.md#design` and its subsections, `runner-ui.md#non-goals`; the routes are [The API](#the-api). List each page's headings first (`npm run -s outline -- FILE`) and read only the ranges named here.
(1) `docs/meta/procedures/queues.md`, *Starting, stopping, resuming*: after the flag bullets (19 to 25), a paragraph on `npm run runner-ui` (the user's terminal, never a session; the page on `127.0.0.1`, forwarded from a container; what it shows: the status, the backlog and three logs; what it drives: the run keys, a stop or its clear, a reload, a start and a resume, detached, so a run outlives the page and its terminal; its refusals are the runner's messages). Line 11: the hook also denies a session's start of the UI and its write routes. Add `--stop clear` to the stop bullet (23). Line 17: the lock also records the start time, the story under way and each merged story. *The settings file*, line 65: the page writes the run keys and the stop as the flags do, through the same parser, and every write of the file is atomic. *Keeping in step* (167): the UI's files (`scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-launch.ts`). (2) `docs/meta/procedures/optimizations.md` 63 and `docs/meta/procedures/backlog.md` 184: add the same files to the runner's machinery. (3) `README.md`: replace the stale block at 10 to 16 with today's commands (`npm run run-queue -- --plans N`, `--status`, `--stop`, `--resume`, the log `tmp/logs/queue/runner.log`) and `npm run runner-ui`, and add a `runner-ui` row beside the `run-queue` row of the scripts table (50). (4) `AGENTS.md` 120 (the Procedures row for `queues.md`) names `npm run runner-ui` beside `npm run run-queue`. A worker may not edit `AGENTS.md`: give the exact old and new text of that row in your report. (5) Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/optimizations.md`, `docs/meta/procedures/backlog.md`, `README.md`.

### Rule digest

> **The story.** `npm run runner-ui` serves one local page on `127.0.0.1` that shows the runner's status, the product backlog and three kinds of log, live, and sets the run keys, stops (or clears a stop), reloads, starts and resumes the runner, with the runner's own checks and messages; a run it starts outlives it (`runner-ui.md#design`). The page edits no file but the settings file, shows no window usage, and is reached only from this machine (`runner-ui.md#non-goals`). The routes are fixed in the plan's *The API*.
>
> - Code, tooling and editor docs only: no grammar page, no data, no published output. No test is loosened or deleted to pass. No new library: `node:http`, esbuild (already a dependency), plain DOM.
> - The runner's messages stay the runner's: a check moved out of `main()` returns the same text it printed, and `main()` prints it with the same exit code.
> - Each code unit runs its named test files with `npm test -- FILE…` and then `npm run verify -- --changed`, in the foreground. Look only at the new-error lines of `tmp/logs/verify-last.log`. A heavy build (a full `verify`, `npm run build`, a bare `npm test`) refuses to run in a unit worktree: never start one. Never start the runner or the UI (`npm run run-queue`, `npm run runner-ui`): the hook denies it, and a test starts the server in-process on port 0 with a stub launch.
> - The run-queue hook reads a Bash command's text: until H1's fix lands, a heredoc, a backtick or a `\|` that puts `scripts/run-queue.ts` (or after H1, `scripts/runner-ui.ts`) at the head of a segment is denied. Write notes and briefs with the Write tool, never a heredoc; in a commit message, name such a file without backticks.
> - Source files: about 800 lines soft, with a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `scripts/run-queue.ts` is at 1444: what moves out goes through `npm run move-decl`. Match the surrounding formatting by hand; prettier is denied. Make a scripted edit from a script file, never a heredoc.
> - In the docs, never link to a file under `docs/backlog/` or `docs/plans/`: name it in backticks. Present the behaviour as it now is, with no *formerly* notes.
> - P1 and P2 code units write their run-state file, `docs/plans/run-state/runner-ui/<unit-id>.md`: the names and signatures exported, one line each.
> - Report in at most 15 lines: done, files touched, the test and verify results, and anything edited beyond the brief; D1 adds the old and new text for `AGENTS.md`.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), and files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `src/`, `docs/grammar/`, every `docs/backlog/` file but `follow-ups.md` (H1's), `scripts/conduct.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/backlog.ts`, `scripts/optimization-ledger.ts`.

### Checks
<a id="checks"></a>

- **Unit:** the test files its items name, then `npm run verify -- --changed` in its worktree (G1 also `npx --no-install tsc --noEmit -p scripts/runner-ui`).
- **Phase**, after the merge: in P3, the conductor's edit of `AGENTS.md` from D1's report first; then one full `npm run verify` against the phase's baseline, which must show no new errors. It runs the build and the four test shards, so no separate `npm test` runs before it (the `blockers-on-main` retro found that run cost 2.9 minutes over two phases for nothing): fix what its footer names, rerun those test files, and run the verify again. After P1 and P2, `npm run test-times -- --write` only if the verify's footer names a shard over its time. P3's full verify is the final check.
- **None of:** a style tail (no prose under `docs/grammar/`), the recall check, `engine-diff`, `round-trip`, regenerations.

### Commits

- One commit for each unit after its scoped check: `runner-ui <unit-id>: <what> [skip-cd]`.
- In P3, the conductor's edit of `AGENTS.md` in one commit after the merge: `runner-ui: AGENTS.md names npm run runner-ui [skip-cd]`.
- At each phase's end, the consolidated plan in one commit. The landing, at P3's end, in one commit: the plan and its run-state folder deleted.

## Open decisions

1. **Which `Origin` is the UI's own.** The page may be opened as `127.0.0.1:<port>` or, through a container's forwarded port, as `localhost:<port>`. *Recommendation (high):* accept either origin on the server's own port, and refuse any request whose `Host` is not one of the two, which also keeps a rebinding site out. Keeps the design's intent: autonomous.
2. **Type-checking the page.** The root `tsconfig.json` has no DOM types, and a `lib` reference in one file would add them to every script. *Recommendation (high):* the page gets its own `tsconfig.json` with DOM, excluded from the root one and checked by `typecheck` and the build beside the vitepress check (G1). Autonomous.
