// `node --import tsx scripts/runner-ui.ts [flags]`, one process (`npm run runner-ui` runs that same command under an npm
// process): one local page (docs/meta/procedures/runner-ui.md#the-runner-ui) that shows the runner's
// status and the product backlog (it still answers the log routes below, which the page no longer reads), and sets the run keys (`stories` 0 is a stop), reloads,
// starts and resumes the runner with the runner's own checks and messages, and sets the backlog's priorities. A
// `node:http` server on 127.0.0.1 only
// (the port: `cli` below); the page (scripts/runner-ui/) is bundled with esbuild at start and served from memory, its build
// (a hash of the three files) in its `runner-ui-build` meta tag and in every reply's `X-Runner-UI-Build` header, so a page older than the server shows it.
//
// The routes, which the page codes against (scripts/lib/runner-api.ts defines each GET body the page reads and each write's
// body, with the schema that checks it): GETs of the page, `/api/status`, `/api/backlog`, `/api/live`, `/api/logs`, `/api/log` and
// `/api/story?id=ID` (a story's path, its frontmatter with the `status`, `priority` and `skipRetro` of its record in the
// backlog's store, its Markdown body, and its retro report as the retro committed it, scripts/lib/story-retro.ts), and `/api/done` (the **Done** panel's rows, scripts/lib/runner-done.ts, which
// reads the store, the run lines and the story files and runs no git or other process);`/api/log?name=NAME&from=BYTE` answers
// `{ text, from, size }`, the log `name` (a name `/api/logs` gives; 404 for any other) from byte `from` (default 0; one
// that is not finite, negative or past the end reads as 0) to its end, at most its last 256 KiB; `/api/live` answers, for each
// story in a slot of the running runner, its open session (a `claude -p` one, or an agent of the driver session) and that
// session's last turns (scripts/lib/live-log.ts); `/api/status`'s `live` gives each slot story's live readouts, read from
// files alone (scripts/lib/live-stats.ts, scripts/lib/live-locks.ts);
// writes as `POST /api/control/{settings,stop,reload,reload-command,reload-command-remove,advice-mark,start,resume,resume-story,pause,pause-all-now,cut,abort,priority,skip-retro,stop-after,force-next,focus-epic,refill,decide,cloud,cancel,release,move-story,story-flag,story-agent}`, each answering
// `{ ok, message }` (200, 409 for a refusal, or 400 with the first issue for a body its schema refuses); `settings` writes only the keys its body gives: the run keys `ceiling`,
// `stories`, `skipRetro`, `transport` (`process` or `session`) and `stopAt` (an ISO timestamp) and the standing keys `parallel`, `prioritize`, `modelOverrides`
// (`FROM=TO` pairs separated by spaces, each parsed as `--model-override` parses one), `haltOnPark`, `autoReload`, `phaseCap` and `contextThreshold`, where an absent key keeps the stored value and `null` clears it, in one settings command; `stop` with `{ when }`, one of `now`, `after-story` or `clear`, sets
// `stories` as `run-queue --stop` does; `pause-all-now` (`{}`) sets `parallel` to 0 as `run-queue --parallel 0 --now` does, with `now` while the runner runs
// (scripts/lib/runner-settings-store.ts's `askParallel`); `pause` (`{ id, on, now? }`), `cut` (`{ id, reason, now?, rest?, clear? }`) and `abort` (`{ id, reason, then?, force?, retro? }`) run
// `npm run backlog -- pause | unpause | cut | abort` as the writer `ui` (scripts/lib/runner-ui-stops.ts), 404 for a missing story and 409 with the command's refusal, and `/api/status` gives each
// story its cut and its handoff's **Landable cut:** line for them; `reload` with `{ on: false }` takes a reload back; `reload-command` (`{ command }`, a
// string, or `null` or blank to clear it) sets the shell command the launcher runs at the runner's next reload, which it does
// not ask for (scripts/lib/reload-command.ts), with 400 for a command that is not a string and 409 for one with a line
// break or too long, and 403 unless the connection comes from this machine; `reload-command-remove` (`{ n }`) takes back
// the waiting command `n` of `run-queue --at-reload` (scripts/lib/reload-commands.ts), whoever set it, with 409 when it no longer waits; `advice-mark` (`{ on }`) sets the mark the advice on
// `parallel` measures from to now, or clears it (scripts/lib/advice-mark.ts); `priority`
// (`{ kind, name, priority }`, `kind` `story` or `epic`) sets that story's or epic's priority, a missing or `null` one clearing it,
// with 400 for a bad kind or name or a priority that is not a number, 409 for a number the priority rule refuses and 404 for a missing file; `skip-retro` (`{ name, on }`) sets or clears a story's `skipRetro`, and `last` (`{ name, on }`) its mark `last`;
// all three are commands to the backlog's store as the writer `ui`, which change no file and commit nothing, and a refused one answers 409 with the refusal; `stop-after` (`{ name, on }`) sets the settings' `stopAfter` to an open story, or clears it
// when it names that story, `force-next` (`{ name, on }`) sets or clears `forceNext` the same way, and `focus-epic` (`{ epic, on }`) sets or clears the standing key `focusEpic` for an epic with a file; `refill` (`{ epic, urgent? }`) writes standing epic `epic`'s refill story, its urgent refill with
// `urgent: true`, and commits it alone (`standing-epics.md#refill`), with 400 for a bad name and 409 with the writer's reason when it writes none; `decide`
// (`{ target, n, answer }`, `{ target, n, accept: true }` or `{ target, all: true }`) answers a parked story's or
// epic's decisions as the writer `ui` (scripts/lib/backlog-decide.ts), committing the file alone, with 409 for its refusal; `cloud` (`{ id, again? }`) runs
// `run-story <id> --cloud [--again]`, waits for it, and answers with its output (a session's URL, or the stories a held
// launch waits for); `cancel` (`{ id }`) runs `run-story <id> --cancel`, which takes a story whose launch never fired out of the cloud,
// and answers with its output; `release` (`{ id }`) runs `run-story <id> --session --release`, which records the build's
// spent and drops a session build's claim, leaving the story at its phase for the runner (back at `todo` when its
// branch holds no commits), and answers with its output; `move-story` (`{ id, epic }`, `epic` an epic's file name or null for a lone
// story), `story-flag` (`{ id, flag, on }`, `flag` one of `global`, `reload` and `cloud`) and `story-agent` (`{ id, key, value }`,
// `key` `effort` or `model`, `value` null to clear a model) rewrite a story's frontmatter and commit
// its file alone (scripts/lib/backlog-story-edit.ts), with 404 for a missing story or epic and 409 for a refusal. In the plain mode each `/api/status` starts a watcher for a story the store says is in the cloud, with no stop, whose watcher is not
// alive (its pid file is missing or names a dead process), held launches included, and none for one whose landing is under way; its `doctor` is the backlog doctor's lines
// (scripts/lib/backlog-doctor.ts) but the backup's line when the backup only trails the store, which is routine while a story runs (the runner backs up after each push of main),
// run at most once a minute in a child process (`node --import tsx scripts/lib/backlog-doctor.ts <root>`), so its git calls never hold the server up: the first
// `/api/status` waits for it, and a later one answers with the last lines at once while a stale cache is refreshed behind it. Every request needs a `Host` of this server's own address, and every `POST` an `Origin` equal to its
// own and `Content-Type: application/json`, so another site in the same browser cannot write through it.
//
// Every child the server starts and waits on (the doctor, the `run-story` of `cloud`, `cancel` and `release`) is one
// `node` with the tsx loader (scripts/lib/tsx-child.ts), never detached, and kept until it exits; `SIGTERM`, `SIGINT`
// and `SIGHUP` close the server, end each child still running, and exit 0 with a line naming the signal, and an exit
// by any path ends those children (scripts/lib/runner-ui-lifetime.ts). The runner and a cloud watcher, which outlive
// the page, are started detached and are not among them.
//
// The read-only mode (`--read-only`), the one mode a session may start: every method but GET and HEAD, on any path,
// is answered 405 with `Allow: GET, HEAD` right after the Host guard, before the body is read; its `/api/status` starts
// no watcher and says `readOnly: true`, and no route starts the runner, writes the store, the settings or a file, or
// commits; a store at another version than this code exits 1, with no restart. It listens on a port the system picks
// unless `--port` sets one, and writes its pid, port and start time to `tmp/state/runner-ui-read-only.json` of the
// checkout it serves (`--root`, this one by default); a start that finds a live one there prints that one's URL as its
// first line and exits 0, and a dead one's file is replaced. It ends, removing the file and logging its reason, on a
// signal, once the process that started it is gone or is no longer its parent (checked each second), after
// `--idle-exit` minutes with no request (15 by default), and after two hours whatever else holds; each exits 0.
//
// The terminal log (the command line's server only; tests pass no `log`): the first request served, a request after a quiet
// spell (the page polls every few seconds, so a gap means it lost the server), every refusal with its Host and Origin, a
// thrown handler with its stack, a slow answer, a connection closed before its answer, a malformed request, and every
// write as it starts and as it is answered, with its body and its answer.
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { loadBacklog } from "./lib/backlog.ts";
import { resumeStory } from "./backlog.ts";
import { decide, type DecideAnswer, type DecideResult } from "./lib/backlog-decide.ts";
import type { DoctorLine } from "./lib/backlog-doctor.ts";
import { parseStoryFile } from "./lib/backlog-files.ts";
import { priorityProblem } from "./lib/backlog-schemas.ts";
import { stateOf, storeFor } from "./lib/backlog-store-for.ts";
import { writeRefill } from "./lib/backlog-refill.ts";
import { moveStory, setStoryAgent, setStoryFlag, type StoryEditResult } from "./lib/backlog-story-edit.ts";
import type { Subject } from "./lib/backlog-store-for.ts";
import { DONE_STORIES_DIR, findEpic, epicFile, epicPath, storyFile, type StoryId, storyId } from "./lib/plan-paths.ts";
import { LEDGER_PATH } from "./optimization-ledger.ts";
import { backlogView } from "./lib/run-queue-status.ts";
import { git, type GitRun } from "./lib/git-run.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { storyRetro } from "./lib/story-retro.ts";
import { contextTokens, DEFAULT_PARALLEL, limitsLine, type ModelOverrides, modelOverridesText, parseModelOverride, standingLine, standingOf, storyStanding } from "./lib/run-queue-settings.ts";
import { askParallel, sendSettings, settingsWriter, storedSettings } from "./lib/runner-settings-store.ts";
import { askReload, askStop, isRunning, processStartTicks, readLock, readLockChecked } from "./lib/runner-lock.ts";
import {
  type ActionBody,
  type ActionRequest,
  type BacklogView,
  type DoneBody,
  isAction,
  type LiveSession,
  type LogBody,
  type LogEntry,
  parseAction,
  type ReplyBody,
  type SlotLiveView,
  type StatusBody,
  STORY_ID,
  type StoryBody,
} from "./lib/runner-api.ts";
import { assertNever } from "../src/assert.ts";
import { launchRunner } from "./lib/runner-launch.ts";
import { setReloadCommand } from "./lib/reload-command.ts";
import { removeWaitingCommand } from "./lib/reload-commands.ts";
import { doneRows } from "./lib/runner-done.ts";
import { mainCheckoutRoot } from "./lib/token-report-story.ts";
import { setAdviceMark } from "./lib/advice-mark.ts";
import { listLogs, readLog, runnerStatus } from "./lib/runner-status.ts";
import { liveSessions } from "./lib/live-log.ts";
import { slotLive } from "./lib/live-stats.ts";
import { cloudViews } from "./lib/run-story-cloud.ts";
import { startWatcher } from "./lib/run-story-launch.ts";
import { restartDecision, STORE_RESTART_ENV, takeRestartMark } from "./lib/run-story-restart.ts";
import { landingLive } from "./lib/run-story-record.ts";
import { stopAnswer, stopMarked } from "./lib/runner-ui-stops.ts";
import { type Checkout, checkoutAt } from "./lib/checkouts.ts";
import { tsxChild } from "./lib/tsx-child.ts";
import { claimInstance, DEFAULT_IDLE_MINUTES, type Instance, keepChild, type Lifetime, liveInstance, LONGEST_RUN_MS, startLifetime, STARTER_CHECK_MS } from "./lib/runner-ui-lifetime.ts";

const DEFAULT_PORT = 4780;
const HOST = "127.0.0.1";
/** The page's folder, beside this file. */
const PAGE_DIR = fileURLToPath(new URL("./runner-ui/", import.meta.url));
/** A write's body is a few keys; a longer one is refused as not JSON. */
const MAX_BODY = 64 * 1024;
/** The peer addresses of a connection from this machine: the `reload-command` write takes no other. */
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
/** An answer slower than this is logged. */
const SLOW_MS = 3000;
/** A request after this long without one is logged, with the gap: the page polls every 2 to 3 seconds. */
const QUIET_MS = 30_000;
/** The doctor runs at most once in this long; `/api/status` answers its cached lines between. */
const DOCTOR_MS = 60_000;

type Asset = { type: string; body: string };
type Answer = { status: number; body: unknown };
/** Runs story `id`'s cloud launch and waits for it: its exit code and its output. */
export type CloudLaunch = (root: string, id: string, again: boolean) => Promise<{ code: number; out: string }>;
/** Runs story `id`'s cancel and waits for it: its exit code and its output. */
export type CloudCancel = (root: string, id: string) => Promise<{ code: number; out: string }>;
/** Runs the release of story `id`'s claim and waits for it: its exit code and its output. */
export type SessionRelease = (root: string, id: string) => Promise<{ code: number; out: string }>;
/** Starts story `id`'s watcher, as `startWatcher` does. */
export type StartWatcher = (root: string, id: string) => number | null;
/**
 * What the server runs: the runner's launch, the cloud launch and its cancel, a claim's release, a watcher's start, the git
 * the status and the backlog's `next` read and the `refill` and `decide` writes commit with (each callee's own real git when absent), the clock a
 * `decide` write dates its answers with, a `refill` write names its story by and the backlog's today counts its urgent items' age from, and the doctor's
 * lines (cached); tests pass stubs. `readOnly` is the mode: a read-only server starts no watcher.
 */
type Deps = { launch: typeof launchRunner; cloudLaunch: CloudLaunch; cloudCancel: CloudCancel; release: SessionRelease; startWatcher: StartWatcher; git: GitRun | undefined; now: () => Date; doctor: () => Promise<DoctorLine[]>; runsRoot: string; readOnly: boolean };

// ── The children it starts and waits on ──

/** The most of a child's stdout and stderr the server takes. */
const CHILD_BUFFER = 16 * 1024 * 1024;

/**
 * Runs the root's `scripts/run-story.ts <args>` in the root (`tsxChild`: one `node` with the tsx loader), kept until it
 * exits (`keepChild`), and waits for it: its exit code, and its stdout and stderr.
 */
const runStory = (root: string, args: string[]): Promise<{ code: number; out: string }> =>
  new Promise((resolve) => {
    const child = tsxChild("scripts/run-story.ts", args);
    keepChild(execFile(child.command, child.args, { cwd: root, maxBuffer: CHILD_BUFFER }, (e, stdout, stderr) => {
      const out = `${stdout}${stderr}`.trim();
      if (!e) return resolve({ code: 0, out });
      const code = typeof e.code === "number" ? e.code : 1;
      resolve({ code, out: out || e.message });
    }));
  });

/**
 * The doctor's lines for the checkout at `root`, from this checkout's `scripts/lib/backlog-doctor.ts <root>` in a child
 * process (`tsxChild`), kept until it exits (`keepChild`). It runs in this checkout, whose script and loader it runs:
 * `--import tsx` resolves from the child's folder, and a root outside the repo (a test's) has no `node_modules`.
 */
const runDoctor = (root: Checkout): Promise<DoctorLine[]> =>
  new Promise((resolve, reject) => {
    const child = tsxChild(join(REPO_ROOT, "scripts", "lib", "backlog-doctor.ts"), [root]);
    keepChild(execFile(child.command, child.args, { cwd: REPO_ROOT, maxBuffer: CHILD_BUFFER }, (e, stdout, stderr) => {
      if (e) return reject(new Error(`the doctor failed: ${`${stderr}`.trim() || e.message}`));
      try {
        resolve(JSON.parse(stdout) as DoctorLine[]);
      } catch (e) {
        if (!(e instanceof SyntaxError)) throw e;
        reject(new Error(`the doctor printed no JSON: ${stdout.slice(0, 200)}`));
      }
    }));
  });

/** The default cloud launch: `scripts/run-story.ts <id> --cloud [--again]` in the root, its stdout and stderr. */
const runCloudLaunch: CloudLaunch = (root, id, again) => runStory(root, [id, "--cloud", ...(again ? ["--again"] : [])]);

/** The default cancel: `scripts/run-story.ts <id> --cancel` in the root, its stdout and stderr. */
const runCloudCancel: CloudCancel = (root, id) => runStory(root, [id, "--cancel"]);

/** The default release: `scripts/run-story.ts <id> --session --release` in the root, its stdout and stderr. */
const runSessionRelease: SessionRelease = (root, id) => runStory(root, [id, "--session", "--release"]);

// ── The page ──

/** The header naming the build of the page this server serves (`loadAssets`); the page compares it with its own. */
export const BUILD_HEADER = "X-Runner-UI-Build";

/** The meta tag in the page's head naming the build it was served from. */
const BUILD_META = "runner-ui-build";

/**
 * The page, its script bundled by esbuild in memory, and its style sheet, by path, and their build: the first 12 hex
 * digits of a hash of the three, written into the page's head as the `runner-ui-build` meta tag.
 */
async function loadAssets(): Promise<{ assets: Map<string, Asset>; build: string }> {
  const bundled = await build({ entryPoints: [join(PAGE_DIR, "page.ts")], bundle: true, platform: "browser", format: "esm", write: false, logLevel: "silent" });
  const script = bundled.outputFiles[0]?.text ?? "";
  const html = readFileSync(join(PAGE_DIR, "index.html"), "utf8");
  const css = readFileSync(join(PAGE_DIR, "style.css"), "utf8");
  const hash = createHash("sha256");
  for (const text of [html, script, css]) hash.update(text).update("\0");
  const id = hash.digest("hex").slice(0, 12);
  const charset = '<meta charset="utf-8" />';
  if (!html.includes(charset)) throw new Error(`runner-ui: index.html has no ${charset} to put the build after`);
  const page = html.replace(charset, `${charset}\n    <meta name="${BUILD_META}" content="${id}" />`);
  const assets = new Map<string, Asset>([
    ["/", { type: "text/html; charset=utf-8", body: page }],
    ["/page.js", { type: "text/javascript; charset=utf-8", body: script }],
    ["/style.css", { type: "text/css; charset=utf-8", body: css }],
  ]);
  return { assets, build: id };
}

// ── The writes ──

/** A write's answer: 200 when the runner did it, 409 with its message when it refused. */
function replied(r: ReplyBody): Answer {
  const body: ReplyBody = { ok: r.ok, message: r.message };
  return { status: r.ok ? 200 : 409, body };
}

function refused(status: number, message: string): Answer {
  const body: ReplyBody = { ok: false, message };
  return { status, body };
}

/** The answer to a `POST /api/control/<action>` whose guards passed and whose body parsed (`parseAction`). */
async function control(root: Checkout, request: ActionRequest, deps: Deps): Promise<Answer> {
  switch (request.action) {
    case "settings":
      return settings(root, request.body);
    case "stop": {
      // Not running is the runner's own message, a refusal here: there was nothing to stop.
      const running = isRunning(root).running;
      const asked = askStop(root, request.body.when, "ui");
      return replied(running ? asked : { ok: false, message: asked.message });
    }
    case "reload-command":
      return replied(setReloadCommand(root, request.body.command));
    case "reload-command-remove":
      return replied(removeWaitingCommand(root, request.body.n, null));
    case "advice-mark":
      return replied(setAdviceMark(root, request.body.on));
    case "pause-all-now":
      // As `run-queue --parallel 0 --now`: with no runner no step is under way to end, so `now` goes only to a live one.
      return replied(askParallel(root, 0, isRunning(root).running, "ui"));
    case "reload": {
      // As for a stop: with no runner there is nothing to reload, so its own message is a refusal.
      const running = isRunning(root).running;
      const asked = askReload(root, request.body.on !== false, "ui");
      return replied(running ? asked : { ok: false, message: asked.message });
    }
    case "priority":
      return priority(root, request.body);
    case "skip-retro":
      return skipRetro(root, request.body);
    case "last":
      return lastMark(root, request.body);
    case "stop-after":
      return storyMark(root, "stopAfter", request.body);
    case "force-next":
      return storyMark(root, "forceNext", request.body);
    case "focus-epic":
      return focusMark(root, request.body);
    case "refill": {
      const { epic, urgent } = request.body;
      const scope = urgent ? "urgent" : "full";
      const wrote = writeRefill(root, epic, { via: "runner UI", today: deps.now().toISOString().slice(0, 10), scope, ...(deps.git ? { git: deps.git } : {}) });
      return wrote.ok ? replied({ ok: true, message: `wrote ${wrote.id} for ${epic}` }) : refused(409, wrote.reason);
    }
    case "decide":
      return answerDecisions(root, request.body, deps);
    case "start":
      return replied(deps.launch(root, { resume: false }));
    case "resume":
      return replied(deps.launch(root, { resume: true }));
    case "resume-story":
      return resumeStopped(root, request.body.id);
    case "pause":
    case "cut":
    case "abort":
      return stopAnswer(root, request, deps.git ?? git, deps.now);
    case "cloud":
      return cloud(root, request.body, deps.cloudLaunch);
    case "cancel":
      return cancelCloud(root, request.body, deps.cloudCancel);
    case "release":
      return releaseSessionBuild(root, request.body, deps.release);
    case "move-story":
      return edited(moveStory(root, request.body.id, request.body.epic, { git: deps.git ?? git, now: deps.now() }));
    case "story-flag":
      return edited(setStoryFlag(root, request.body.id, request.body.flag, request.body.on, { git: deps.git ?? git, now: deps.now() }));
    case "story-agent":
      return edited(setStoryAgent(root, request.body.id, request.body.key, request.body.value, { git: deps.git ?? git, now: deps.now() }));
    default:
      return assertNever(request, "write");
  }
}

/** A story edit's answer: 200 with its message, 404 for a missing story or epic, 409 for any other refusal. */
function edited(r: StoryEditResult): Answer {
  if (r.ok) return replied({ ok: true, message: r.message });
  return refused(r.missing ? 404 : 409, `runner-ui: ${r.reason}`);
}

/**
 * Sets only the keys the body gives, with one settings command as the writer `ui` (`settings-set`): the run keys
 * `ceiling`, `stories`, `skipRetro` and `transport` (`process` or `session`), the standing keys `parallel`, `prioritize`, `modelOverrides` (the
 * page's field of `FROM=TO` pairs separated by spaces, blank or null for none, which replaces the stored map), `haltOnPark`, `autoReload`,
 * `phaseCap` and `contextThreshold`, each blank for the default, `cloudCap` (blank for 0), and `stopAt`, an ISO timestamp the page resolved from its time picker. An absent key keeps the stored value and a
 * `null` one clears it, so the page can send the one field the user changed, and a `stories` a merge counted down
 * since the page last read it is never written back. A pair `parseModelOverride` refuses changes nothing and answers
 * its refusal; so does a value the settings' schema refuses (a bad `parallel` or `prioritize`, a non-boolean `haltOnPark`, `autoReload` or `skipRetro`, a `transport` other than `process` or
 * `session`, a `cloudCap` that is no whole number from 0 to `MAX_CLOUD_CAP`) changes nothing and answers its message.
 */
function settings(root: Checkout, body: ActionBody<"settings">): Answer {
  const runKeys = (["ceiling", "stories", "skipRetro", "transport", "stopAt"] as const).filter((k) => k in body);
  const standingKeys = (["parallel", "prioritize", "modelOverrides", "haltOnPark", "autoReload", "phaseCap", "contextThreshold", "cloudCap"] as const).filter((k) => k in body);
  // A value of the wrong type goes to the store as given, whose schema names it; an absent key is left out, so it keeps the stored value.
  const given = (k: string): unknown => (body as Record<string, unknown>)[k] ?? null;
  const keys: Record<string, unknown> = Object.fromEntries([...runKeys, ...standingKeys].map((k) => [k, given(k)]));
  if ("modelOverrides" in body) {
    const overrides = fieldOverrides(body.modelOverrides ?? null);
    if (typeof overrides === "string") return replied({ ok: false, message: `runner-ui: ${overrides}` });
    keys["modelOverrides"] = overrides;
  }
  const sent = sendSettings(root, { kind: "settings-set", keys }, "ui");
  if (!sent.ok) return replied({ ok: false, message: sent.refusal });
  const set = sent.settings;
  const limits = standingKeys.length === 0 || runKeys.length ? limitsLine(set) : "";
  if (standingKeys.length === 0) return replied({ ok: true, message: `runner-ui: set the run keys: ${limits}` });
  const shown = standingKeys.map((k) => {
    if (k === "parallel") return `parallel ${set.parallel ?? `${DEFAULT_PARALLEL} (default)`}`;
    if (k === "prioritize") return `prioritize ${set.prioritize ?? "priority (default)"}`;
    if (k === "cloudCap") return `cloudCap ${set.cloudCap ?? 0}`;
    if (k === "modelOverrides") return `modelOverrides ${set.modelOverrides && Object.keys(set.modelOverrides).length ? modelOverridesText(set.modelOverrides) : "none"}`;
    if (k === "phaseCap" || k === "contextThreshold") return `${k} ${set[k] ?? standingOf(set)[k]}${set[k] === null ? " (default)" : ""}`;
    return `${k} ${set[k] ? "on" : "off"}`;
  });
  const names = standingKeys.join(" and ");
  return replied({ ok: true, message: `runner-ui: set ${limits ? `the run keys and ${names}` : names}: ${[...(limits ? [limits] : []), ...shown].join(", ")}` });
}

/**
 * The page's model overrides field as the map it stores: each `FROM=TO` pair, separated by spaces, as `--model-override`
 * parses one (`parseModelOverride`), a later pair for the same alias replacing an earlier one as later flags do; null
 * for a blank or null field, which clears the map; or the first bad pair's refusal.
 */
function fieldOverrides(text: string | null): ModelOverrides | null | string {
  const map: Record<string, string> = {};
  for (const pair of (text ?? "").split(/\s+/).filter((p) => p !== "")) {
    const parsed = parseModelOverride(pair);
    if (typeof parsed === "string") return parsed;
    map[parsed.from] = parsed.to;
  }
  return Object.keys(map).length ? map : null;
}

/**
 * Sets the priority of the story or epic the body names (`{ kind: "story" | "epic", name, priority }`, a null
 * priority for none) in the backlog's store, as the writer `ui`; no file changes and nothing is committed. A value the
 * record already holds sends no command, and a command the store refuses answers with its refusal.
 */
function priority(root: Checkout, body: ActionBody<"priority">): Answer {
  const { kind, name } = body;
  const value = body.priority ?? null;
  const problem = priorityProblem(value);
  if (problem) return replied({ ok: false, message: problem });
  const file = kind === "story" ? storyFile(root, name) : findEpic(root, epicFile(name));
  if (file === null || !existsSync(file)) return refused(404, `no ${kind} named ${JSON.stringify(name)}`);
  const p = (n: number | null): string => (n === null ? "none" : String(n));
  const to = value;
  try {
    const store = storeFor(root);
    // An epic's record is under its file name, with `.md`.
    const subject: Subject = kind === "story" ? { kind, id: storyId(name) } : { kind, id: epicFile(basename(file)) };
    const was = (subject.kind === "story" ? store.story(subject.id) : store.epic(subject.id))?.priority?.value ?? null;
    if (was === to) return replied({ ok: true, message: `runner-ui: the priority of ${kind} ${name} is already ${p(to)}; nothing to change` });
    sendCommand(root, { kind: "priority-set", subject, value: to }, "ui");
    return replied({ ok: true, message: `runner-ui: set the priority of ${kind} ${name} to ${p(to)} (was ${p(was)})` });
  } catch (e) { // fallback: a page showing a user what it lacks: a command the store refuses answers with its refusal
    return replied({ ok: false, message: (e as Error).message });
  }
}

/**
 * Clears stopped story `id`'s stop as `ui`, with the code `npm run backlog -- resume <id>` runs (`resumeStory`): 404 for
 * no story of that name, 409 for one with no stop.
 */
function resumeStopped(root: Checkout, id: string): Answer {
  if (!existsSync(storyFile(root, id))) return refused(404, `no story named ${JSON.stringify(id)}`);
  try {
    return replied({ ok: true, message: `runner-ui: ${resumeStory(root, id, "ui").join(" ")}` });
  } catch (e) { // fallback: a page showing a user what it lacks: a story with no stop answers 409 with the reason
    return refused(409, `runner-ui: ${(e as Error).message}`);
  }
}

/**
 * Marks story `name` last (`on` true) or takes the mark off (`{ name, on }`) in the backlog's store, as the writer `ui`
 * (`slots.md#last-stories`); no file changes and nothing is committed. 404 for no story of that name; a value the
 * record already holds sends no command, and a command the store refuses answers with its refusal.
 */
function lastMark(root: Checkout, body: ActionBody<"last">): Answer {
  const { name, on } = body;
  if (!existsSync(storyFile(root, name))) return refused(404, `no story named ${JSON.stringify(name)}`);
  try {
    const was = storeFor(root).story(storyId(name))?.last === true;
    if (was === on) return replied({ ok: true, message: `runner-ui: ${name} is already ${on ? "marked last" : "not marked last"}; nothing to change` });
    sendCommand(root, { kind: "last-set", id: name, on }, "ui");
    return replied({ ok: true, message: `runner-ui: ${on ? `marked ${name} last: it starts only when no other story can` : `took ${name}'s last mark off`}` });
  } catch (e) { // fallback: a page showing a user what it lacks: a command the store refuses answers with its refusal
    return replied({ ok: false, message: (e as Error).message });
  }
}

/**
 * Sets (`on` true) or clears story `name`'s `skipRetro` (`{ name, on }`) in the backlog's store, as the writer `ui`;
 * no file changes and nothing is committed. Refused once the story's `spent` has a `retro` entry, recorded or skipped,
 * since the field no longer changes anything; a value the record already holds sends no command, and a command the
 * store refuses answers with its refusal.
 */
function skipRetro(root: Checkout, body: ActionBody<"skip-retro">): Answer {
  const { name, on } = body;
  if (!existsSync(storyFile(root, name))) return refused(404, `no story named ${JSON.stringify(name)}`);
  const word = (b: boolean): string => (b ? "on" : "off");
  try {
    if ((stateOf(root, storyId(name)).spent ?? []).some((entry) => entry.step === "retro")) {
      return replied({ ok: false, message: `runner-ui: ${name}'s retro is already recorded, so skipRetro no longer changes it` });
    }
    const was = storeFor(root).story(storyId(name))?.skipRetro ?? false;
    if (was === on) return replied({ ok: true, message: `runner-ui: ${name}'s skipRetro is already ${word(on)}; nothing to change` });
    sendCommand(root, { kind: "skip-retro-set", id: name, on }, "ui");
    return replied({ ok: true, message: `runner-ui: set ${name}'s skipRetro ${word(on)} (was ${word(was)})` });
  } catch (e) { // fallback: a page showing a user what it lacks: a command the store refuses answers with its refusal
    return replied({ ok: false, message: (e as Error).message });
  }
}

/** The words each story mark of the settings goes by in the page's messages. */
const MARK_WORDS = { stopAfter: "stop after", forceNext: "force next" } as const;

/**
 * Sets (`on` true) or clears the settings' `stopAfter` or `forceNext` (`key`) for story `name` (`{ name, on }`), with
 * one settings command as the writer `ui` (`settings-mark`), as `docs/meta/procedures/queues.md#run-keys` says: a set
 * writes `name`, moving the mark off any other story; a clear writes `null` only while the mark names `name`, which the
 * store checks as it applies it, so a press on a story another press already unmarked changes nothing. A set is
 * refused for a name with no open story in the backlog, as `--stop after-story <id>` refuses it; a clear never is, so
 * a mark left on a story since done or deleted can still be taken off.
 */
function storyMark(root: Checkout, key: keyof typeof MARK_WORDS, body: ActionBody<"stop-after" | "force-next">): Answer {
  const { name, on } = body;
  const words = MARK_WORDS[key];
  if (on && storyStanding(loadBacklog(root, new Date()), name) !== "open") return replied({ ok: false, message: `run-queue: no open story ${name}` });
  if (!on && storedSettings(root)?.[key] !== name) return replied({ ok: true, message: `runner-ui: ${words} is not set on ${name}; nothing to clear` });
  const sent = sendSettings(root, { kind: "settings-mark", key, id: name, on }, "ui");
  if (!sent.ok) return replied({ ok: false, message: sent.refusal });
  return replied({ ok: true, message: `runner-ui: ${on ? "set" : "cleared"} ${words} ${name}: ${limitsLine(sent.settings)}` });
}

/**
 * Sets (`on` true) the standing key `focusEpic` to epic `epic` (`{ epic, on }`), moving it off any other, or clears it
 * while it names `epic`, with one settings command as the writer `ui` (`settings-mark`), as
 * `docs/meta/procedures/queues.md#standing-keys` says. A set is refused for a name with no epic file, as `run-queue
 * --focus-epic` refuses it; a clear never is, so a focus left on an epic since closed can still be taken off.
 */
function focusMark(root: Checkout, body: ActionBody<"focus-epic">): Answer {
  const { epic, on } = body;
  if (on && !existsSync(epicPath(root, epicFile(epic)))) return replied({ ok: false, message: `run-queue: no epic file ${epic}` });
  if (!on && storedSettings(root)?.focusEpic !== epic) return replied({ ok: true, message: `runner-ui: the focus is not on ${epic}; nothing to clear` });
  const sent = sendSettings(root, { kind: "settings-mark", key: "focusEpic", id: epic, on }, "ui");
  if (!sent.ok) return replied({ ok: false, message: sent.refusal });
  return replied({ ok: true, message: `runner-ui: ${on ? "set" : "cleared"} the focus on ${epic}: ${standingLine(sent.settings)}` });
}

/**
 * Answers a story's or an epic's decisions, parked or not, as the writer `ui`, through `decide`: the body is `{ target, n, answer }`
 * (the user's text for decision `n`), `{ target, n, accept: true }` (its recommendation) or `{ target, all: true }`
 * (every recommendation), `target` a story's id or an epic's file name. 400 for a body of none of those shapes; a
 * refusal of `decide`'s (no park and no **Open decisions**, a number out of range, a missing recommendation, a refused
 * commit) answers 409.
 */
function answerDecisions(root: Checkout, body: ActionBody<"decide">, deps: Deps): Answer {
  const { target } = body;
  const answer: DecideAnswer = body.answer;
  const r = decide(root, { target, n: body.n, answer }, "ui", { git: deps.git ?? git, now: deps.now });
  return replied(r.ok ? { ok: true, message: decidedMessage(target, r) } : { ok: false, message: r.reason });
}

/** A `decide` write's message: what it recorded, what was answered already, its commit, whether the park is lifted, and whether the epic turned READY. */
function decidedMessage(target: string, r: Extract<DecideResult, { ok: true }>): string {
  const list = (ns: number[]): string => `decision${ns.length === 1 ? "" : "s"} ${ns.join(", ")}`;
  const parts = [
    ...(r.answered.length ? [`answered ${list(r.answered)}`] : []),
    ...(r.already.length ? [`${list(r.already)} answered already`] : []),
    r.commit ? `committed ${r.commit.slice(0, 12)}` : "no commit: the file holds the answers",
    ...(r.lifted ? ["the park is lifted"] : []),
    ...(r.ready ? ["the epic is READY"] : []),
  ];
  return `runner-ui: ${target}: ${parts.join("; ")}`;
}

/**
 * Runs the cloud launch for the body's `{ id, again? }` and waits for it: 200 with its output on exit 0 (the page reads
 * the session URL from it), 409 with its output otherwise.
 */
async function cloud(root: Checkout, body: ActionBody<"cloud">, cloudLaunch: CloudLaunch): Promise<Answer> {
  const { id, again } = body;
  const run = await cloudLaunch(root, id, again === true);
  return replied({ ok: run.code === 0, message: run.out });
}

/**
 * Runs the cancel for the body's `{ id }` and waits for it: 200 with its output on exit 0 (the record that never fired
 * is gone), 409 with its output otherwise (no record, or one that fired).
 */
async function cancelCloud(root: Checkout, body: ActionBody<"cancel">, cloudCancel: CloudCancel): Promise<Answer> {
  const { id } = body;
  const run = await cloudCancel(root, id);
  return replied({ ok: run.code === 0, message: run.out });
}

/**
 * Runs the release for the body's `{ id }` and waits for it: 200 with its output on exit 0 (the claim is dropped and the
 * story waits at its phase for the runner), 409 with its output otherwise (no claim).
 */
async function releaseSessionBuild(root: Checkout, body: ActionBody<"release">, release: SessionRelease): Promise<Answer> {
  const run = await release(root, body.id);
  return replied({ ok: run.code === 0, message: run.out });
}

// ── The reads ──

/**
 * The doctor's lines from `run`, run at most once each `DOCTOR_MS` of `now`. The first call waits for a run; a later
 * one answers with the last run's lines at once, and starts a run behind it when they are stale, one at a time. A
 * failed run is thrown to the first call and logged after it, keeping the last lines. The backup's line for a backup
 * that only trails the store (`behind`) is left out: the runner backs up after each push of `main`, so it trails
 * through every run.
 */
function cachedDoctor(run: () => Promise<DoctorLine[]>, now: () => Date, log: (line: string) => void): () => Promise<DoctorLine[]> {
  let last: { at: number; lines: DoctorLine[] } | null = null;
  let running: Promise<void> | null = null;
  const refresh = (): Promise<void> => {
    const at = now().getTime();
    running ??= run()
      .then((lines) => {
        last = { at, lines: lines.filter((l) => l.behind === undefined) };
      })
      .finally(() => {
        running = null;
      });
    return running;
  };
  return async () => {
    if (last === null) {
      await refresh();
      return last!.lines;
    }
    const at = now().getTime();
    if (at - last.at >= DOCTOR_MS || at < last.at) refresh().catch((e: unknown) => log(`the doctor's refresh failed: ${(e as Error).message ?? String(e)}`));
    return last.lines;
  };
}

/**
 * The runner's status, after starting a watcher for each story in the cloud (a record of the store with a `cloud`
 * part) that has no stop and no live watcher: its pid file is missing or names a process that is gone. Held launches
 * (the `cloud` part's `held`) are among them: their watcher is what fires them once the slot checks clear. A story
 * whose landing lock is live (a hand `--land`, or a watcher between its exit and the end of its landing) is passed
 * over, since a watcher started now would land the story a second time. Its `doctor` is the doctor's lines, each a
 * mismatch between the backlog's store and the files and git with the command that settles it; empty with none. A
 * read-only server (`deps.readOnly`) starts no watcher, and says its mode in `readOnly`.
 */
async function status(root: Checkout, deps: Deps): Promise<StatusBody> {
  if (!deps.readOnly) {
    const dead = cloudViews(root).filter((v) => !v.watching && !v.stop && !landingLive(root, v.id));
    for (const v of dead) deps.startWatcher(root, v.id);
  }
  const runner = runnerStatus(root, process.env, process.ppid, deps.git ? { git: deps.git } : {});
  return { ...stopMarked(root, runner), doctor: await deps.doctor(), live: liveReadouts(root, runner.settings, deps.now()), readOnly: deps.readOnly };
}

/**
 * Each slot story's live readouts (`slotLive`) at `now`, from files alone: the threshold of a `claude -p` owner is the
 * settings' `contextThreshold`, in tokens.
 */
function liveReadouts(root: Checkout, settings: Record<string, unknown> | null, now: Date): Record<string, SlotLiveView> {
  const ids = slotIds(root);
  if (ids.length === 0) return {};
  const lock = readLock(root);
  const threshold = typeof settings?.["contextThreshold"] === "number" ? contextTokens(settings["contextThreshold"]) : null;
  return Object.fromEntries(ids.map((id) => [id, slotLive(id, lock, now.getTime(), { mainRoot: root, threshold })]));
}

/** The stories in the running runner's slots, from its lock; none while it is not running. */
function slotIds(root: Checkout): string[] {
  if (!isRunning(root).running) return [];
  const checked = readLockChecked(root);
  return checked.ok && checked.lock ? [...checked.lock.stories] : [];
}

/**
 * The answer to a GET of an API path, or null for a path the API does not have. Each body is typed as the API's
 * (scripts/lib/runner-api.ts), so a producer whose field no longer matches what the page reads fails the compile.
 */
async function read(root: Checkout, url: URL, deps: Deps): Promise<Answer | null> {
  switch (url.pathname) {
    case "/api/status": {
      const body: StatusBody = await status(root, deps);
      return { status: 200, body };
    }
    case "/api/backlog": {
      const body: BacklogView = backlogView(loadBacklog(root, deps.now()), join(root, relative(REPO_ROOT, LEDGER_PATH)), deps.git);
      return { status: 200, body };
    }
    case "/api/live": {
      const body: LiveSession[] = liveSessions(root, slotIds(root));
      return { status: 200, body };
    }
    case "/api/logs": {
      const body: LogEntry[] = listLogs(root).map(({ path: _path, ...entry }) => entry);
      return { status: 200, body };
    }
    case "/api/log": {
      const name = url.searchParams.get("name") ?? "";
      const body: LogBody | null = readLog(root, name, Number(url.searchParams.get("from") ?? 0));
      return body ? { status: 200, body } : refused(404, `no log named ${JSON.stringify(name)}`);
    }
    case "/api/done": {
      const body: DoneBody = doneRows(root, deps.runsRoot);
      return { status: 200, body };
    }
    case "/api/story": {
      const id = url.searchParams.get("id") ?? "";
      const file = STORY_ID.test(id) ? storyFile(root, id) : null;
      if (file === null || !existsSync(file)) return refused(404, `no story named ${JSON.stringify(id)}`);
      const body: StoryBody = { path: relative(root, file), ...storyParts(root, storyId(id), file), retro: storyRetro(root, id, deps.git ?? git) };
      return { status: 200, body };
    }
    default:
      return null;
  }
}

/**
 * Story `id`'s frontmatter and body for `/api/story`, from its file at `file`: the file's own keys, with `status`,
 * `priority` and `skipRetro` from its record in the backlog's store (`todo`, none and unset for a story with no
 * record).
 */
function storyParts(root: Checkout, id: StoryId, file: string): { front: Record<string, unknown>; body: string } {
  let parsed: ReturnType<typeof parseStoryFile>["file"];
  try {
    parsed = parseStoryFile(id, readFileSync(file, "utf8"), relative(root, dirname(file)) === DONE_STORIES_DIR).file;
  } catch (e) {
    throw new Error(`story \`${id}\`: ${(e as Error).message}`);
  }
  const { body, done: _done, ...keys } = parsed;
  const record = storeFor(root).story(id);
  const front: Record<string, unknown> = { ...keys, status: record?.life.status ?? "todo", priority: record?.priority?.value ?? null };
  if (record?.skipRetro) front["skipRetro"] = true;
  return { front, body };
}

// ── Requests ──

/** The request's body as text, or null when it is longer than a write needs. */
function bodyText(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size <= MAX_BODY) chunks.push(chunk);
    });
    req.on("end", () => resolve(size > MAX_BODY ? null : Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/** The parsed body when it is a JSON object, else null. */
function jsonObject(text: string | null): Record<string, unknown> | null {
  if (text === null) return null;
  try {
    const raw: unknown = JSON.parse(text);
    return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return null;
  }
}

/** An answer's message (a write's, or a refusal's), by response, for the log line its `finish` writes. */
const messages = new WeakMap<ServerResponse, string>();
/** A write's body as sent, by request, for its log lines. */
const writeBodies = new WeakMap<IncomingMessage, string>();
/** The most of a write's body or answer one log line shows. */
const LOG_CLIP = 300;

function clipped(text: string): string {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > LOG_CLIP ? `${one.slice(0, LOG_CLIP)}…` : one;
}

function sendJson(res: ServerResponse, answer: Answer): void {
  const message = (answer.body as { message?: unknown } | null)?.message;
  if (typeof message === "string") messages.set(res, message);
  res.writeHead(answer.status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(answer.body));
}

/** The methods a read-only server answers; any other is refused 405 with these in its `Allow`. */
const READ_METHODS = ["GET", "HEAD"];

/** Whether `method` only reads: a `HEAD` is served as a `GET`, and Node's `http` sends no body for it. */
const reads = (method: string | undefined): boolean => READ_METHODS.includes(method ?? "");

/**
 * Every request is answered here: the Host guard, then, on a read-only server, the 405 of any method but a read, before
 * the body is read or any other guard or route runs; then the page, the reads, or a guarded write.
 */
async function handle(req: IncomingMessage, res: ServerResponse, root: Checkout, port: number, assets: Map<string, Asset>, deps: Deps): Promise<void> {
  const own = [`${HOST}:${port}`, `localhost:${port}`];
  if (!own.includes(req.headers.host ?? "")) return sendJson(res, refused(403, "the Host is not this server's"));
  if (deps.readOnly && !reads(req.method)) {
    res.setHeader("Allow", READ_METHODS.join(", "));
    return sendJson(res, refused(405, `this runner UI is read-only (--read-only): it answers ${READ_METHODS.join(" and ")} only`));
  }
  const url = new URL(req.url ?? "/", `http://${HOST}:${port}`);
  if (reads(req.method)) {
    const asset = assets.get(url.pathname);
    if (asset) {
      res.writeHead(200, { "Content-Type": asset.type, "Cache-Control": "no-store" });
      res.end(asset.body);
      return;
    }
    return sendJson(res, (await read(root, url, deps)) ?? refused(404, "not found"));
  }
  if (req.method !== "POST") return sendJson(res, refused(404, "not found"));
  if (!own.map((h) => `http://${h}`).includes(req.headers.origin ?? "")) return sendJson(res, refused(403, "the Origin is not this page's"));
  const type = (req.headers["content-type"] ?? "").split(";")[0]!.trim().toLowerCase();
  if (type !== "application/json") return sendJson(res, refused(415, "a write needs Content-Type: application/json"));
  const action = url.pathname.startsWith("/api/control/") ? url.pathname.slice("/api/control/".length) : null;
  if (action === null || !isAction(action)) return sendJson(res, refused(404, "not found"));
  // A shell command runs only when typed on this machine, even if the server is ever reached through a proxy or a tunnel.
  if (action === "reload-command" && !LOOPBACK.has(req.socket.remoteAddress ?? "")) return sendJson(res, refused(403, "a command at reload is set from this machine only"));
  const text = await bodyText(req);
  writeBodies.set(req, text ?? `(over ${MAX_BODY} bytes)`);
  const body = jsonObject(text);
  if (body === null) return sendJson(res, refused(400, "the body is not a JSON object"));
  const request = parseAction(action, body);
  if (typeof request === "string") return sendJson(res, refused(400, request));
  sendJson(res, await control(root, request, deps));
}

// ── The server ──

/**
 * Starts the server for the checkout at `o.root` on `127.0.0.1:<o.port>` (0 picks a free port, as a test does);
 * `o.launch`, `o.cloudLaunch`, `o.cloudCancel`, `o.release`, `o.startWatcher`, `o.git` and `o.now` stand in for the
 * runner's launch, the cloud launch, its cancel, a claim's release, B2's `startWatcher`, and the git and the clock of a `decide` or `refill` write in tests; `o.doctor`
 * stands in for the doctor's child process (a test's seeded store is not one a child can open), and its lines are
 * cached by that clock. `o.log` takes the terminal log's lines (none without it), every request's
 * with `o.verbose`. Resolves once it listens, with the port it took.
 *
 * A request whose store call finds the store at another version than this code is answered 500 with the store's
 * message, like any other throw, and then decided on (`restartDecision`, with `o.restartedFor` the restart mark this
 * process was started with): the first such error calls `o.restart` with the mark for the fresh process, once the
 * answer is on its way, and no later one does; in the fresh process of that same error none does, and the line saying
 * so is logged once. Without `o.restart`, as in a test, nothing is started.
 *
 * With `o.readOnly` (`--read-only`) it answers 405 to any method but GET and HEAD, and its `/api/status` starts no
 * watcher; a version error starts nothing either: the first one calls `o.end` with its line and exit code 1, once the
 * answer is on its way. `o.seen` is called as each request arrives, for the read-only mode's idle exit.
 */
export async function createRunnerUi(o: {
  root: string;
  port: number;
  launch?: typeof launchRunner;
  cloudLaunch?: CloudLaunch;
  cloudCancel?: CloudCancel;
  release?: SessionRelease;
  startWatcher?: StartWatcher;
  git?: GitRun;
  now?: () => Date;
  doctor?: (root: Checkout) => Promise<DoctorLine[]>;
  log?: (line: string) => void;
  verbose?: boolean;
  restart?: (mark: string) => void;
  restartedFor?: string | null;
  /** The main checkout's root, where the Done panel reads the run lines; found with git at the start when not given. */
  runsRoot?: string;
  readOnly?: boolean;
  seen?: () => void;
  end?: (reason: string, code: 1) => void;
}): Promise<{ server: Server; port: number; close(): Promise<void> }> {
  const root = checkoutAt(o.root);
  const log = o.log ?? (() => {});
  const watch = requestWatch(log, o.verbose ?? false);
  const { assets, build: pageBuild } = await loadAssets();
  const now = o.now ?? (() => new Date());
  const deps: Deps = {
    launch: o.launch ?? launchRunner,
    cloudLaunch: o.cloudLaunch ?? runCloudLaunch,
    cloudCancel: o.cloudCancel ?? runCloudCancel,
    release: o.release ?? runSessionRelease,
    startWatcher: o.startWatcher ?? ((at, id) => startWatcher(checkoutAt(at), id)),
    git: o.git,
    now,
    doctor: cachedDoctor(() => (o.doctor ?? runDoctor)(root), now, log),
    // Found once here: it runs git, which a route may not.
    runsRoot: o.runsRoot ?? mainCheckoutRoot(o.root),
    readOnly: o.readOnly ?? false,
  };
  let port = o.port;
  // Whether a version error was decided on already: one restart, or one line saying there is none, per process.
  let decided = false;
  const server = createServer((req, res) => {
    o.seen?.();
    watch(req, res);
    res.setHeader(BUILD_HEADER, pageBuild);
    handle(req, res, root, port, assets, deps).catch((e: unknown) => {
      log(`${req.method} ${req.url} threw: ${(e as Error).stack ?? String(e)}`);
      if (res.headersSent) res.end();
      else sendJson(res, refused(500, (e as Error).message ?? String(e)));
      const decision = restartDecision(e, o.restartedFor ?? null, "the backlog store");
      if (decision === null || decided) return;
      decided = true;
      if (deps.readOnly) {
        // A read-only server never starts again: its session starts a fresh one, on the code the checkout holds then.
        const end = o.end;
        const line = `the backlog store: ${(e as Error).message}; a read-only server does not start again`;
        if (end) setImmediate(() => end(line, 1));
        else log(line);
        return;
      }
      log(decision.line);
      const restart = o.restart;
      if (decision.restart && restart) setImmediate(() => restart(decision.mark));
    });
  });
  server.on("clientError", (e: Error, socket) => {
    log(`malformed request: ${e.message}`);
    if (socket.writable) socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
    else socket.destroy();
  });
  server.on("error", (e: Error) => log(`server error: ${e.stack ?? e.message}`));
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(o.port, HOST, () => resolve());
  });
  port = (server.address() as AddressInfo).port;
  const close = (): Promise<void> => new Promise((resolve, reject) => {
    server.closeAllConnections();
    server.close((e) => (e ? reject(e) : resolve()));
  });
  return { server, port, close };
}

/**
 * The terminal log's watch on one request: when its answer is sent, or its connection closes first, it logs what the
 * header of this file lists, as `METHOD PATH STATUS MSms`, with the refusal's message, Host and Origin for a refusal.
 * Every write (any method but GET and HEAD) is logged, verbose or not: a `started` line as it arrives, then its answer with the
 * body it sent and the message it got, so a write that holds the server up shows between the two.
 */
function requestWatch(log: (line: string) => void, verbose: boolean): (req: IncomingMessage, res: ServerResponse) => void {
  let served = 0;
  let lastAt = 0;
  return (req, res) => {
    const started = Date.now();
    const gap = lastAt ? started - lastAt : 0;
    lastAt = started;
    const what = `${req.method} ${req.url}`;
    const write = !reads(req.method);
    if (write) log(`${what} started (Host ${req.headers.host ?? "none"}, Origin ${req.headers.origin ?? "none"}, Content-Type ${req.headers["content-type"] ?? "none"})`);
    res.on("finish", () => {
      served += 1;
      const ms = Date.now() - started;
      const line = `${what} ${res.statusCode} ${ms}ms`;
      const message = messages.get(res);
      const body = writeBodies.get(req);
      const notes: string[] = [];
      if (served === 1) notes.push("first request served");
      if (gap >= QUIET_MS) notes.push(`first request in ${Math.round(gap / 1000)}s`);
      if (ms >= SLOW_MS) notes.push("slow");
      if (write && body !== undefined) notes.push(`body ${clipped(body)}`);
      if (res.statusCode >= 400) notes.push(`refused: ${message ?? "no message"}; Host ${req.headers.host ?? "none"}, Origin ${req.headers.origin ?? "none"}`);
      else if (write) notes.push(`answer: ${clipped(message ?? "no message")}`);
      if (notes.length || verbose) log(notes.length ? `${line} (${notes.join("; ")})` : line);
    });
    res.on("close", () => {
      if (!res.writableFinished) log(`${what}: the connection closed before the answer was sent (after ${Date.now() - started}ms)`);
    });
  };
}

// ── The command line ──

/** A port number this server can listen on: a whole number from 1 to 65535. */
const portNumber = (text: string): true | string => {
  const port = Number(text);
  return (Number.isInteger(port) && port > 0 && port < 65536) || "a port number, 1 to 65535";
};

/** A span of minutes the idle exit can wait: a positive number, fractions allowed. */
const minutes = (text: string): true | string => {
  const n = Number(text);
  return (Number.isFinite(n) && n > 0) || "a positive number of minutes";
};

export const cli = defineCli({
  summary:
    "Serves one local page that shows the runner's status and the product backlog, sets the run keys, starts and\n" +
    "resumes the runner, and sets the backlog's priorities (docs/meta/procedures/runner-ui.md#the-runner-ui). Its start\n" +
    "command is `node --import tsx scripts/runner-ui.ts`, one process; `npm run runner-ui` runs that same command\n" +
    "under an npm process. It serves until SIGTERM, SIGINT or SIGHUP, which also end each child it waits on (the\n" +
    "doctor, run-story); a store at another version than this code starts it again as a fresh process, whose exit code\n" +
    "it ends with.\n" +
    "\n" +
    "With --read-only it serves the GETs alone: any other method, on any path, is refused 405 (Allow: GET, HEAD), its\n" +
    "/api/status starts no watcher, and it never starts the runner. It listens on a port the system picks unless --port\n" +
    "sets one, and writes its pid, port and start time to tmp/state/runner-ui-read-only.json in the checkout it serves;\n" +
    "a start that finds a live read-only server there prints that one's URL and exits 0, and a dead one's file is\n" +
    "replaced. It ends, removing the file, on a signal, once the process that started it is gone or is no longer its\n" +
    "parent, after --idle-exit minutes with no request, and after two hours whatever else holds. A Claude Code session\n" +
    "(CLAUDECODE set) may start this mode and no other: any other start from one is refused.",
  flags: {
    port: {
      type: "string",
      value: "N",
      check: portNumber,
      help: `serve the page on ${HOST}:N (default ${DEFAULT_PORT}; with --read-only, a port the system picks); from a container, forward the port`,
    },
    "read-only": { type: "boolean", help: "serve the GETs alone, for a session: see above" },
    "idle-exit": {
      type: "string",
      value: "MINUTES",
      default: String(DEFAULT_IDLE_MINUTES),
      check: minutes,
      help: "with --read-only, exit after this many minutes with no request",
    },
    root: { type: "string", value: "DIR", path: true, help: "serve the checkout at DIR (default this one)" },
    verbose: { type: "boolean", help: "log every request to the terminal, not only failures, slow answers and quiet spells" },
  },
  exits: {
    0: [
      "a signal ended it, or with --read-only its starter's end, its idle exit or its longest run did",
      "with --read-only, a live read-only server serves the checkout already: its URL is printed",
      "the fresh process it was started again as exited 0",
    ],
    1: ["the server cannot listen on its port", "the fresh process could not be started, or exited 1", "with --read-only, the store is at another version than this code"],
    2: ["a bad argument", "a Claude Code session started it without --read-only"],
  },
});

/** What a command line asks for: the port (its default by the mode), the mode, the idle exit in ms, the checkout, the verbosity. */
export type UiArgs = { port: number; readOnly: boolean; idleMs: number; root: string; verbose: boolean };

/** The arguments `flags` (read through `cli`) ask for. */
function argsOf(flags: ReturnType<typeof cli.read>["flags"]): UiArgs {
  const readOnly = flags["read-only"];
  const port = flags.port === undefined ? (readOnly ? 0 : DEFAULT_PORT) : Number(flags.port);
  return { port, readOnly, idleMs: Number(flags["idle-exit"]) * 60_000, root: flags.root ?? REPO_ROOT, verbose: flags.verbose };
}

/** What a command line asks for, read through `cli`; a bad argument throws a `CliRefusal`. */
export function parseArgs(argv: readonly string[]): UiArgs {
  return argsOf(cli.read(argv).flags);
}

/** A terminal log line, stamped with the local time. */
function logLine(line: string): void {
  console.log(`${new Date().toLocaleTimeString("en-GB", { hour12: false })} runner-ui: ${line}`);
}

/**
 * The restart `main` gives `createRunnerUi`: the same command as a fresh process, on the code the checkout holds now,
 * told of `mark` (`STORE_RESTART_ENV`). This process first frees the port (`close`), then only waits for the fresh one
 * and ends with its exit code, so the terminal and its Ctrl-C stay with the server. `spawnFn` and `exit` stand in for
 * the real ones in tests.
 */
export function freshProcessRestart(close: () => Promise<void>, spawnFn: typeof spawn = spawn, exit: (code: number) => void = (code) => process.exit(code)): (mark: string) => void {
  return (mark) => {
    void close().catch(() => {}).then(() => {
      // Kept, so a signal that ends this process ends the fresh one too.
      const child = keepChild(spawnFn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, [STORE_RESTART_ENV]: mark } }));
      child.on("error", (e) => {
        console.error(`runner-ui: not started again: ${e.message}`);
        exit(1);
      });
      child.on("exit", (code) => exit(code ?? 1));
    });
  };
}

/** Says a live read-only server serves the checkout, as this start's first line and one more, and serves nothing. */
function announceLive(live: Instance): void {
  console.log(`runner-ui: http://${HOST}:${live.port}/`);
  logLine(`a read-only server serves this checkout already (pid ${live.pid}, since ${live.startedAt}); this start serves nothing`);
}

async function main(): Promise<void> {
  // Noted at launch: a read-only server ends once this process is gone or is no longer its parent.
  const starter = process.ppid;
  const { flags } = cli.parse(process.argv.slice(2));
  const { port, readOnly, idleMs, root, verbose } = argsOf(flags);
  // The page's controls write as `ui`, which the store accepts, so a session's writing start would get round what the store refuses it.
  if (!readOnly && settingsWriter() === "agent") {
    console.error("runner-ui: a Claude Code session does not start the runner UI but with --read-only; the user starts it");
    process.exit(2);
  }
  const restartedFor = takeRestartMark();
  if (readOnly) {
    const live = liveInstance(root);
    if (live) {
      announceLive(live);
      process.exit(0);
    }
  }
  let life: Lifetime | null = null;
  const restart = freshProcessRestart(() => ui.close());
  const modal = readOnly ? { readOnly, seen: () => life?.seen(), end: (reason: string, code: 1) => void life?.end(reason, code) } : { restart, restartedFor };
  const ui = await createRunnerUi({ root, port, log: logLine, verbose, ...modal }).catch((e: unknown) => {
    console.error(`runner-ui: cannot listen on ${HOST}:${port}: ${(e as Error).message}`);
    process.exit(1);
  });
  const watch = readOnly ? { root, pid: process.pid, starter, checkMs: STARTER_CHECK_MS, idleMs, longestMs: LONGEST_RUN_MS } : null;
  // After a restart this process only waits for the fresh one: its server is closed already, and its ending ends that one.
  const close = (): Promise<void> => (ui.server.listening ? ui.close() : Promise.resolve());
  life = startLifetime({ close, log: logLine, exit: (code) => process.exit(code), readOnly: watch });
  if (readOnly) {
    const pidStart = processStartTicks(process.pid);
    const holder = claimInstance(root, { pid: process.pid, port: ui.port, startedAt: new Date().toISOString(), ...(pidStart === null ? {} : { pidStart }) });
    if (holder.pid !== process.pid) {
      announceLive(holder);
      return life.end(`the read-only server of pid ${holder.pid} took the checkout first`, 0);
    }
  }
  console.log(`runner-ui: http://${HOST}:${ui.port}/`);
  logLine(verbose ? "logging every request" : "logging failures, slow answers and quiet spells (--verbose logs every request)");
  if (readOnly) logLine(`read-only: the GETs alone; exits after ${idleMs / 60_000} minute(s) with no request, after two hours, or once pid ${starter}, which started it, is gone`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
