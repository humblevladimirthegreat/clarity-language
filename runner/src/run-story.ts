// Runs one story of the product backlog in a cloud session instead of the local runner (docs/meta/procedures/cloud-runs.md),
// or claims one for the session that builds it (docs/meta/procedures/session-builds.md): the
// cloud launch, the cloud run itself, the story's watcher and its landing, a held launch's cancel, the claim with its
// stop, release and landing, and the status of both. The command line's spec, which the help prints, is `cli` below.
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "./lib/repo-paths.js";
import { CliRefusal, type CliIo, defineCli } from "./lib/define-cli.mjs";
import { checkoutAt, mainCheckout, runCheckout, type MainCheckout } from "./lib/checkouts.ts";
import { logStamp } from "./lib/run-queue-args.ts";
import { readProjectSettings, settingsRefusal } from "./lib/project-settings.ts";
import { ownSettings, queueDeps } from "./lib/run-queue-deps.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { merge } from "./lib/run-queue-phases.ts";
import { makeWorktree, readUsage, worktreePath } from "./lib/run-queue-procs.ts";
import { git, gitRaw, type GitRun } from "./lib/git-run.ts";
import { NO_RUN_KEYS, NO_STANDING, type RunnerSettings } from "./lib/run-queue-settings.ts";
import { storedSettings } from "./lib/runner-settings-store.ts";
import { realSetup } from "./lib/setup-sync.ts";
import { catchSigterm, runInCloud } from "./lib/run-story-deps.ts";
import { fireRoutine, routineEnv } from "./lib/run-story-fire.ts";
import { cancel, launch, type LaunchDeps, type StoryArgs } from "./lib/run-story-launch.ts";
import { cloudLines, cloudViews } from "./lib/run-story-cloud.ts";
import { claimLines, claimViews } from "./lib/run-story-claim.ts";
import { type SessionBuildAction, sessionBuild, sessionBuildDeps } from "./lib/run-story-session.ts";
import { mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { HELD_POLL_MS, WATCH_POLL_MS, watchStory } from "./lib/run-story-watch.ts";
import { landByHand, type WatchDeps } from "./lib/run-story-land.ts";
import { recordSessionBuildCost } from "./lib/run-story-cost.ts";
import { retroPack } from "./lib/retro-pack.ts";
import { backupLine, backupMain } from "./lib/push-main.ts";
import { runnerLogPath } from "./lib/runner-lock.ts";
import { unitCap } from "./lib/unit-cap.ts";
import { QueueRun } from "./run-queue.ts";
import { DONE_STORIES_DIR, runBranch, RUN_STATE_DIR, STORIES_DIR, storyId } from "./lib/plan-paths.ts";
import { spend } from "./lib/run-queue-taken-up.ts";
import { MAIN_BRANCH } from "./lib/this-project.ts";

/** The flag that picks each mode. */
const MODES = { cloud: "launch", "in-cloud": "in-cloud", watch: "watch", land: "land", cancel: "cancel", status: "status", session: "session" } as const;

/** The flags that pick what `--session` does, besides a plain claim. */
const SESSION_ACTIONS = { footprint: "footprint", stop: "stop", release: "release" } as const;

/** A story id, as the routine's payload accepts one. */
const STORY_ID = /^[a-z0-9-]+$/;

export const cli = defineCli({
  summary:
    "Runs one story of the product backlog in a cloud session instead of the local runner\n" +
    "(docs/meta/procedures/cloud-runs.md), or claims one for the session that builds it\n" +
    "(docs/meta/procedures/session-builds.md). Give one mode: --cloud, --in-cloud, --watch, --land,\n" +
    "--cancel, --session or --status; each but --status needs the story id. A story in the cloud or claimed counts as under\n" +
    "way: `next` and the runner's pick pass it over, and the launch's slot checks count it as the runner's do.",
  flags: {
    cloud: {
      type: "boolean",
      help:
        "the launch, quick, in the main checkout (`launch`, runner/src/lib/run-story-launch.ts): refuse with exit 2 a story\n" +
        "that is not ready for the cloud (not marked cloud-safe, done, already in the cloud, or not ready but for its\n" +
        "priority), whose file has uncommitted changes, or with a routine key missing from .env. When the slot checks\n" +
        "keep it back beside a story under way, hold it: mark it held in the backlog's store and start its watcher,\n" +
        `which fires it once those stories land; exit 0, pushing and firing nothing. Else push \`${MAIN_BRANCH}\` when it is ahead\n` +
        `of \`origin/${MAIN_BRANCH}\` (never pull or rebase it), push \`run/<id>\` with the story's record, fire the routine once with\n` +
        "`<id>` (and `--ceiling N`), never retried (a refused push exits 2, a failed fire 1), record the session in the\n" +
        "store, start the story's watcher detached, and print the session URL and the watcher's log",
    },
    "in-cloud": {
      type: "boolean",
      help:
        "the run, in the cloud session: refuse with `payload rejected` and exit 2, before anything else, unless the line\n" +
        `matches the payload's pattern and names a story in ${STORIES_DIR}/; run the project's setup when the clone is\n` +
        "missing; then the runner's steps on the one story, with --resume semantics (a recorded stop is cleared and\n" +
        "logged), in the clone, which is the main checkout and the run worktree at once, on `run/<id>` (from\n" +
        `\`origin/run/<id>\` when the branch is there, a re-fire after a lost session, else \`origin/${MAIN_BRANCH}\`); push the branch\n` +
        "after the plan, each phase and at the end; at `finishing` run the audit and the retro, or the retro gate's skip,\n" +
        "and no optimize (the watcher runs it after the landing), push and exit 0; a stop or a park is recorded, pushed,\n" +
        "and exits 3. Its output goes to the runner's log\n" +
        "(tmp/logs/queue/runner.log) as the runner's launcher writes it, and each story-level line to\n" +
        `${RUN_STATE_DIR}/<id>/cloud.log on the branch`,
    },
    watch: {
      type: "boolean",
      help:
        "the story's watcher, local, which the launch starts: poll `run/<id>` on `origin` every 5 minutes and log its\n" +
        "status, phase and any stop; land the story when it says `finishing` with the retro recorded (the existing\n" +
        `\`merge\` under the merge lock, then push \`${MAIN_BRANCH}\`, delete \`origin/run/<id>\`, take the story out of the cloud,\n` +
        "then, after a retro that exited 0, run `npm run optimize -- <id>` (tmp/logs/queue/optimize-<id>.log), recorded\n" +
        "in the story's `spent`, whose failure is only logged; exit 0); a stop on the branch or a failed landing is\n" +
        "recorded, keeps the story in the cloud and exits 3",
    },
    land: {
      type: "boolean",
      help:
        "land once with the watcher's code, without polling: copy the branch's tip into the story's record, then land\n" +
        "from the record; refuses unless it says `finishing` with no stop. On a story a session build claimed,\n" +
        "land the claim from its run worktree: record the build's cost, run the retro gate with the build as one phase\n" +
        "and write the retro pack when it runs the retro, then, under the landing and merge locks, rebase, verify and\n" +
        `merge as the runner does, close the story (its file to ${DONE_STORIES_DIR}/, \`done\`, the run state folded,\n` +
        `worktree and \`run/<id>\` removed), push \`${MAIN_BRANCH}\`, delete \`origin/run/<id>\` if it is there, drop the claim, back the\n` +
        "store up and print the retro pack's path; each step is journaled, so a landing run again goes on after its last\n" +
        "step done, and a failure is recorded as the claim's stop (exit 3), the story staying claimed",
    },
    "no-push": {
      type: "boolean",
      help:
        `with --land: land with no push: \`${MAIN_BRANCH}\` stays ahead of \`origin/${MAIN_BRANCH}\`, \`origin/run/<id>\` is not deleted, and the\n` +
        `store is not backed up (its backup pushes); \`git push origin ${MAIN_BRANCH}\` and \`npm run backlog -- backup\` do them later`,
    },
    cancel: {
      type: "boolean",
      help:
        "remove a cloud record that never fired (a held launch) and end its watcher's process group; refuses a record\n" +
        "that fired, since a session is running",
    },
    session: {
      type: "boolean",
      help:
        "a session build's claim, in any checkout of the clone (it works on the main checkout's): refuse with\n" +
        "exit 2 a story the launch checks refuse (no such story, done, in the cloud, claimed already, not ready but for\n" +
        "its priority; neither cloud-safe nor refill is checked), one the doctor has a stop about, and one the slot\n" +
        "checks block beside a story under way, printing each blocking story grouped by kind (a live run, a stopped or\n" +
        "idle story, a held cloud launch, a global story under way) with its state and the step that clears\n" +
        "it. Then make or keep the run worktree on `run/<id>`, sync its packages, do a refill's take-up commit, take a\n" +
        "window reading, write the record's `sessionBuild` part with the session's id (`RUN_STORY_SESSION`, which the\n" +
        "session hook sets; refused when it is unset or names no transcript of this repo), move the story to its phase,\n" +
        "and print the worktree's path",
    },
    status: {
      type: "boolean",
      help:
        "print each story in the cloud, from the backlog's store (one story's with an id): its session URL, when it was\n" +
        "fired, whether its watcher is alive, and the branch's status, phase and any stop as its watcher last copied\n" +
        "them; then the **Session** block, each claim's story, sessions, when claimed, last activity (stale past 6 h),\n" +
        "branch tip, `forced` and stop",
    },
    again: {
      type: "boolean",
      help:
        "with --cloud: fire a new session on a story whose session was lost or whose held launch stopped, and start a\n" +
        "watcher only when none is alive. With --session: take a stopped claim on from a new session (its id added, a fresh\n" +
        "reading); with no claim, a new claim as --session makes",
    },
    ceiling: {
      type: "string",
      value: "N",
      check: (value) => (/^[0-9]+$/.test(value) && Number(value) >= 1 && Number(value) <= 99) || "an integer from 1 to 99",
      help:
        "with --cloud or --in-cloud: the share of the 7-day window the cloud run may fill, an integer from 1 to 99;\n" +
        "without it, the runner's default ceiling from a usage reading at the cloud run's start",
    },
    force: {
      type: "string",
      value: "REASON",
      check: (value) => value.trim() !== "" || "the user's reason",
      help: "with --session or --session --again: claim past every block, a global story's included, recording `forced` with the user's reason (required)",
    },
    footprint: {
      type: "string",
      value: "PATH",
      gathers: true,
      help: "with --session: print each story under way whose handoff's footprint overlaps the paths (repo-relative), with the paths; exit 0 with or without overlaps",
    },
    stop: {
      type: "boolean",
      help:
        "with --session: record the build's cost so far (a `spent` entry and the sessions' full-runs.jsonl lines) and mark\n" +
        "the claim stopped; the claim stays and the runner passes the story over",
    },
    release: {
      type: "boolean",
      help:
        "with --session: record the cost as --stop does and drop the claim, leaving the story at its phase with its handoff\n" +
        "on `run/<id>`, so the runner's next pick carries it on; with no commits on `run/<id>`, the story goes back to todo\n" +
        "and its worktree and branch are removed. Refused: commits with no handoff, or uncommitted work with no commits",
    },
  },
  args: [{ name: "id", optional: true, check: (value) => STORY_ID.test(value) || "a story id (lowercase letters, digits and hyphens)", help: "the story; needed by every mode but --status" }],
  exits: {
    0: [
      "the launch fired, or held the story, or the story's watcher landed it",
      "the cloud run reached `finishing` and pushed",
      "a claim made, taken on, stopped or released, or a footprint printed",
      "a landing done, a held launch cancelled, or the status printed",
    ],
    1: [
      "the routine's fire failed",
      "in the cloud: the project's setup failed, or `run/<id>` could not be checked out",
      "the cloud run's child could not start",
      "a watcher on code at another store version could not start a fresh one",
    ],
    2: [
      "a bad argument",
      "the launch refused the story, or a push it makes was refused",
      "the claim refused, or a stop or release of a story no session claimed",
      "a release of commits with no handoff, or of uncommitted work with no commits",
      "a landing or a cancel refused",
      "in the cloud: the payload rejected, a refill or a story not cloud-safe, or a branch with no usable record file",
    ],
    3: [
      "a cloud run's stop or park, recorded and pushed",
      "the watcher saw a stop on the branch, or its landing failed",
      "a claim's landing failed, recorded as the claim's stop",
    ],
  },
});

/**
 * The command line read through `cli` into one mode; a bad one throws a `CliRefusal` naming the problem, and `--help`
 * prints the help and ends the process.
 */
export function storyArgs(argv: readonly string[], io?: CliIo): StoryArgs {
  const { flags, args, given } = cli.read(argv, io);
  const fail = (why: string): never => {
    throw new CliRefusal(why);
  };
  const twice = given.find((g, i) => given.findIndex((h) => h.name === g.name) !== i);
  if (twice) fail(`--${twice.name} given twice`);
  const modes = given.filter((g) => Object.hasOwn(MODES, g.name));
  if (modes.length > 1) fail(`one mode at a time, not --${modes[1]!.name} as well`);
  const actions = given.filter((g) => Object.hasOwn(SESSION_ACTIONS, g.name));
  if (actions.length > 1) fail(`one of --footprint, --stop and --release, not --${actions[1]!.name} as well`);
  const paths = flags.footprint ?? [];
  if (flags.footprint !== undefined && !paths.length) fail("--footprint takes the paths the work map plans to change");
  const mode = modes.length ? MODES[modes[0]!.name as keyof typeof MODES] : fail("no mode given");
  const action: SessionBuildAction | null = actions.length ? SESSION_ACTIONS[actions[0]!.name as keyof typeof SESSION_ACTIONS] : null;
  const { again } = flags;
  const ceiling = flags.ceiling === undefined ? null : Number(flags.ceiling);
  const force = flags.force === undefined ? null : flags.force.trim();
  const id = args.id ?? null;
  if (again && mode !== "launch" && mode !== "session") fail("--again goes with --cloud or --session only");
  if (action !== null && mode !== "session") fail(`--${action} goes with --session only`);
  if (force !== null && (mode !== "session" || action !== null)) fail("--force goes with a --session claim or --again only");
  if (again && action !== null) fail(`--again and --${action} go apart`);
  if (ceiling !== null && mode !== "launch" && mode !== "in-cloud") fail("--ceiling goes with --cloud or --in-cloud only");
  const push = !flags["no-push"];
  if (!push && mode !== "land") fail("--no-push goes with --land only");
  if (mode === "status") return { mode, id };
  if (id === null) return fail("a story id is needed");
  if (mode === "launch") return { mode, id, again, ceiling };
  if (mode === "in-cloud") return { mode, id, ceiling };
  if (mode === "session") return { mode, id, action: action ?? (again ? "again" : "claim"), force, paths };
  if (mode === "land") return { mode, id, push };
  return { mode, id };
}

/**
 * The settings of the landing's own runner: one story, as a cloud run's (`cloudLimits`), since a run needs a limit;
 * every other key its default but `transport`, `process`, since no driver session serves a landing.
 */
export const LANDING_SETTINGS: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS, stories: 1, transport: "process" };

/**
 * The launch's real deps for the main checkout `root`: the routine's fire with its keys from `root`'s `.env`, the
 * checkout's git for the pushes and for the story file's `git status`, a detached spawn for the watcher, the clock,
 * and the terminal for its lines. `run` is that git (the real one by default).
 */
export function launchDeps(root: string, run: GitRun = git): LaunchDeps {
  return {
    fire: (payload, routine) => fireRoutine(payload, routine),
    git: run,
    status: run,
    spawn,
    now: () => new Date(),
    log: (line) => console.log(line),
    routine: () => routineEnv(root),
  };
}

/**
 * The watcher's and the landing's real deps for the main checkout `root`. Its `merge` is the runner's, on a
 * `QueueRun` over the runner's deps (`queueDeps`) with no lock of the runner's told of it, and settings of its own
 * (`LANDING_SETTINGS`, `ownSettings`) that neither stop nor reload: the runner's settings in the store are the
 * runner's, but for the reload a flagged story's merge asks for there (`reloadCheck`). The merge reads the
 * story's run from the backlog's store, where the watcher's copy of the branch put it, and writes its own steps there
 * as `watcher`, the one writer a cloud story's run takes outside its session; a claimed story's as `session`. The
 * landing of a claimed story also records its cost (`recordSessionBuildCost`), reads the runner's settings in the store for
 * the retro gate's `skipRetro` (false while the store holds none), writes the retro pack with the runner's `retroPack`, and backs the
 * store up (`backupMain`). The optimize a watcher runs after a landing goes through the runner's `runLogged`, and its
 * measure through a `QueueRun`'s `begin` and `spend`, as the runner's own optimize.
 */
function watchDeps(root: MainCheckout, push = true): WatchDeps {
  const settings = LANDING_SETTINGS;
  const base = queueDeps(root, { merged: () => {}, stories: () => {}, step: () => {}, staleCode: () => {}, phaseStart: () => {}, mergeWait: () => {}, stopAfter: () => {}, stopRequested: () => false, unitCap: unitCap() });
  const queueRun = (writer: "watcher" | "session") => new QueueRun({ ...base, ...ownSettings(settings), runnerCode: () => [] }, { resume: false, writer });
  return {
    git,
    gitRaw,
    makeWorktree: (id, start) => makeWorktree(id, root, runBranch(id), start),
    worktree: (id) => runCheckout(worktreePath(id, root)),
    merge: async (run, writer) => {
      const tr = queueRun(writer);
      try {
        await merge(tr, run.id, { push });
        return null;
      } catch (e) {
        const stop = stopOf(tr.get(run.id).life);
        if (stop) return stop.reason;
        throw e;
      }
    },
    pause: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => new Date(),
    log: (line) => console.log(`${logStamp()} ${line}`),
    pid: process.pid,
    push,
    pollMs: WATCH_POLL_MS,
    fire: (payload, routine) => fireRoutine(payload, routine),
    routine: () => routineEnv(root),
    heldPollMs: HELD_POLL_MS,
    session: {
      cost: (at, id) => void recordSessionBuildCost(at, storyId(id)),
      skipRetro: () => storedSettings(root)?.skipRetro ?? false,
      retroPack: (id, cwd, since) => retroPack(queueRun("session"), id, cwd, since),
      backup: (at) => backupLine(backupMain(at)),
    },
    // The optimize after a landing, measured as the runner measures its own: `begin`, then `spend` unwritten.
    optimize: {
      runLogged: base.runLogged,
      measure: (id, cwd) => {
        const tr = queueRun("watcher");
        tr.begin(id, cwd, "optimize");
        return () => spend(tr, id, false).entry;
      },
    },
  };
}

/** Set in the environment of `--in-cloud`'s child, the run itself; its parent writes the runner log. */
const IN_CLOUD_CHILD_ENV = "RUN_STORY_CHILD";

/**
 * `--in-cloud`: as the runner's launcher does (`npm run run-queue`), this process runs the run in a child and copies
 * the child's output, its children's included, to the terminal and to the runner's log; the child runs `runInCloud`
 * in the clone, with the SIGTERM of the session ending caught as the stop that `cloudDeps` reads.
 */
async function inCloud(args: Extract<StoryArgs, { mode: "in-cloud" }>): Promise<number> {
  const unusable = settingsRefusal(REPO_ROOT);
  if (unusable !== null) {
    console.error(`run-story: ${unusable}`);
    return 2;
  }
  if (process.env[IN_CLOUD_CHILD_ENV] === "1") {
    catchSigterm();
    return runInCloud(mainCheckout(REPO_ROOT), args, {
      git,
      project: () => readProjectSettings(REPO_ROOT),
      setup: realSetup,
      usage: readUsage,
      log: (line) => console.log(`${logStamp()} ${line}`),
    });
  }
  const log = runnerLogPath(REPO_ROOT);
  mkdirSync(dirname(log), { recursive: true });
  const out = createWriteStream(log, { flags: "a" });
  const emit = (text: string | Buffer) => {
    process.stdout.write(text);
    out.write(text);
  };
  out.write(`\n${logStamp()} run-story: launch: npm run run-story -- ${process.argv.slice(2).join(" ")}\n`);
  const logLine = `run-story: log ${relative(REPO_ROOT, log)}\n`;
  // The session's SIGINT reaches the child through the process group, so this process only waits; a SIGTERM sent here is passed on.
  let child: ReturnType<typeof spawn> | null = null;
  process.on("SIGINT", () => {});
  process.on("SIGTERM", () => child?.kill("SIGTERM"));
  const env = { ...process.env, [IN_CLOUD_CHILD_ENV]: "1" };
  const c = spawn(process.execPath, [...process.execArgv, process.argv[1]!, ...process.argv.slice(2)], { cwd: process.cwd(), env, stdio: ["ignore", "pipe", "pipe"] });
  child = c;
  emit(`run-story: the cloud run of ${args.id} running, pid ${c.pid}\n${logLine}`);
  c.stdout!.on("data", (chunk: Buffer) => emit(chunk));
  c.stderr!.on("data", (chunk: Buffer) => {
    process.stderr.write(chunk);
    out.write(chunk);
  });
  const code = await new Promise<number>((done) => {
    c.on("error", (e) => {
      console.error(`run-story: could not start the cloud run: ${e.message}`);
      done(1);
    });
    c.on("close", (exit, signal) => done(exit ?? (signal ? 128 + (osConstants.signals[signal] ?? 0) : 1)));
  });
  out.write(`${logStamp()} run-story: the cloud run of ${args.id} exited ${code}\n`);
  await new Promise<void>((done) => out.end(done));
  process.stdout.write(`run-story: the cloud run of ${args.id} exited ${code}\n${logLine}`);
  return code;
}

async function main(): Promise<number> {
  let args: StoryArgs;
  // First: `--help` prints and exits here, and a bad argument is refused, before anything is read or written.
  try {
    args = storyArgs(process.argv.slice(2));
  } catch (error) {
    if (error instanceof CliRefusal) return cli.refuse(error.message);
    throw error;
  }
  switch (args.mode) {
    case "launch":
      return launch(mainCheckout(REPO_ROOT), args, launchDeps(REPO_ROOT));
    case "status": {
      const views = cloudViews(checkoutAt(REPO_ROOT));
      const claims = claimViews(checkoutAt(REPO_ROOT));
      if (args.id === null) for (const line of [...cloudLines(views), ...claimLines(claims)]) console.log(line);
      else {
        const own = views.filter((v) => v.id === args.id);
        const ownClaim = claims.filter((v) => v.id === args.id);
        if (ownClaim.length) console.log(claimLines(ownClaim)[0]);
        else console.log(own.length ? cloudLines(own)[0] : `cloud: ${args.id} is not in the cloud`);
      }
      return 0;
    }
    case "session": {
      // Any checkout of the clone: the claim, its worktree and the store are the main checkout's.
      const root = mainCheckout(mainCheckoutRoot(REPO_ROOT) ?? REPO_ROOT);
      return sessionBuild(root, args, sessionBuildDeps(root));
    }
    case "watch":
      return watchStory(mainCheckout(REPO_ROOT), args.id, watchDeps(mainCheckout(REPO_ROOT)));
    case "land":
      return landByHand(mainCheckout(REPO_ROOT), args.id, watchDeps(mainCheckout(REPO_ROOT), args.push));
    case "cancel":
      return cancel(mainCheckout(REPO_ROOT), args.id, { kill: (pid, signal) => process.kill(pid, signal), log: (line) => console.log(line) });
    case "in-cloud":
      return inCloud(args);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main().then((code) => process.exit(code));
