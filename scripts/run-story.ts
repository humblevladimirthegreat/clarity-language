// Runs one story of the product backlog in a cloud session instead of the local runner (docs/meta/procedures/cloud-runs.md),
// or claims one for the interactive session that builds it (docs/meta/procedures/interactive-implementation.md).
//
// Run: npm run run-story -- <id> --cloud [--again] [--ceiling N]   the launch, quick, in the main checkout (`launch`,
//        scripts/lib/run-story-launch.ts): refuse with exit 2 a story that is not ready for the cloud (not marked
//        cloud-safe, done, already in the cloud, or not ready but for its priority), whose file has uncommitted
//        changes, or with a routine key missing from .env. When the slot checks keep it back beside a story under way,
//        hold it: mark it held in the backlog's store and start its watcher, which fires it once those stories land;
//        exit 0, pushing and firing nothing. Else push `main` when it is ahead of `origin/main` (never pull or rebase
//        it), push `run/<id>` with the story's record, fire the routine once with `<id>` (and `--ceiling N`), never
//        retried (a refused push exits 2, a failed fire 1), record the session in the store, start the story's
//        watcher detached, and print the session URL and the watcher's log. `--again` fires a new session on a story
//        whose session was lost or whose held launch stopped, and starts a watcher only when none is alive
//      npm run run-story -- --in-cloud <id> [--ceiling N]   the run, in the cloud session: refuse with `payload
//        rejected` and exit 2, before anything else, unless the line matches the payload's pattern and names a story in
//        docs/backlog/stories/; run `npm ci` when node_modules is missing; then the runner's steps on the one story,
//        with `--resume` semantics (a recorded stop is cleared and logged), in the clone, which is the main checkout
//        and the run worktree at once, on `run/<id>` (from `origin/run/<id>` when the branch is there, a re-fire after
//        a lost session, else `origin/main`); push the branch after the plan, each phase and at the end; at `finishing` run the audit, the retro and
//        the optimize, push and exit 0; a stop or a park is recorded, pushed, and exits 3. Its output goes to the
//        runner's log (tmp/logs/queue/runner.log) as the runner's launcher writes it, and each story-level line to
//        docs/plans/run-state/<id>/cloud.log on the branch
//      npm run run-story -- --watch <id>   the story's watcher, local, which the launch starts: poll `run/<id>` on
//        `origin` every 5 minutes and log its status, phase and any stop; land the story when it says `finishing` with
//        the retro recorded (the existing `merge` under the merge lock, then push `main`, delete `origin/run/<id>`,
//        take the story out of the cloud, exit 0); a stop on the branch or a failed landing is recorded, keeps the
//        story in the cloud and exits 3
//      npm run run-story -- <id> --land   land once with the watcher's code, without polling: copy the branch's tip
//        into the story's record, then land from the record; refuses unless it says `finishing` with no stop. On a
//        story an interactive session claimed, land the claim from its run worktree: record the build's cost, run the
//        retro gate with the build as one phase and write the retro pack when it runs the retro, then, under the
//        landing and merge locks, rebase, verify and merge as the runner does, close the story (its file to
//        docs/backlog/done/, `done`, the run state folded, worktree and `run/<id>` removed), push `main`, delete
//        `origin/run/<id>` if it is there, drop the claim, back the store up and print the retro pack's path; each step
//        is journaled, so a landing run again goes on after its last step done, and a failure is recorded as the
//        claim's stop (exit 3), the story staying claimed
//      npm run run-story -- <id> --cancel   remove a cloud record that never fired (a held launch) and end its
//        watcher's process group; refuses a record that fired, since a session is running
//      npm run run-story -- <id> --here [--force "<reason>"]   an interactive session's claim, in any checkout of the
//        clone (it works on the main checkout's): refuse with exit 2 a story the launch checks refuse (no such story,
//        done, in the cloud, claimed already, not ready but for its priority; neither cloud-safe nor refill is checked),
//        one the doctor has a stop about, and one the slot checks block beside a story under way, printing each
//        blocking story grouped by kind (a live run, a stopped or idle story, a held cloud launch, a refill or global
//        story under way) with its state and the step that clears it; `--force` (the user's reason, required) claims
//        past every block but a refill or global one and records `forced`. Then make or keep the run worktree on
//        `run/<id>`, sync its packages, do a refill's take-up commit, take a window reading, write the record's
//        `interactive` part with the session's id (`RUN_STORY_SESSION`, which the run-queue hook sets, else the newest
//        transcript under ~/.claude/projects/<slug>/), move the story to its phase, and print the worktree's path
//      npm run run-story -- <id> --here --again [--force "<reason>"]   take a stopped claim on from a new session (its id
//        added, a fresh reading); with no claim, a new claim as above
//      npm run run-story -- <id> --here --footprint <path…>   print each story under way whose handoff's footprint
//        overlaps the paths, with the paths; exit 0 with or without overlaps
//      npm run run-story -- <id> --here --stop   record the build's cost so far (a `spent` entry and the sessions'
//        full-runs.jsonl lines) and mark the claim stopped; the claim stays and the runner passes the story over
//      npm run run-story -- <id> --here --release   record the cost as --stop does and drop the claim, leaving the
//        story at its phase with its handoff on `run/<id>`, so the runner's next pick carries it on
//      npm run run-story -- --status [<id>]   each story in the cloud, from the backlog's store (one story's with an
//        id): its session URL, when it was fired, whether its watcher is alive, and the branch's status, phase and any
//        stop as its watcher last copied them; then the **Here** block, each claim's story, sessions, when claimed,
//        last activity (stale past 6 h), branch tip, `forced` and stop
//      npm run run-story -- --help (-h)   print this and exit
// A story in the cloud or claimed counts as under way: `next` and the runner's `pick` pass it over, and the launch's slot checks
// count it as the runner's do.
//   --ceiling N  the share of the 7-day window the cloud run may fill, an integer from 1 to 99; without it, the
//              runner's default ceiling from a usage reading at the cloud run's start
import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, mkdirSync, readFileSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { checkoutAt, mainCheckout, runCheckout, type MainCheckout } from "./lib/checkouts.ts";
import { headerHelp, logStamp, wantsHelp } from "./lib/run-queue-args.ts";
import { queueDeps } from "./lib/run-queue-deps.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { merge } from "./lib/run-queue-phases.ts";
import { makeWorktree, readUsage, worktreePath } from "./lib/run-queue-procs.ts";
import { git, gitRaw } from "./lib/git-run.ts";
import { formatSettings, NO_RUN_KEYS, NO_STANDING, parseSettings, settingsPath } from "./lib/run-queue-settings.ts";
import { catchSigterm, runInCloud } from "./lib/run-story-deps.ts";
import { fireRoutine, routineEnv } from "./lib/run-story-fire.ts";
import { cancel, launch, type LaunchDeps, parseStoryArgs, type StoryArgs } from "./lib/run-story-launch.ts";
import { cloudLines, cloudViews } from "./lib/run-story-cloud.ts";
import { claimLines, claimViews } from "./lib/run-story-claim.ts";
import { here, hereDeps } from "./lib/run-story-here.ts";
import { mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { HELD_POLL_MS, WATCH_POLL_MS, watchStory } from "./lib/run-story-watch.ts";
import { landByHand, type WatchDeps } from "./lib/run-story-land.ts";
import { recordHereCost } from "./lib/run-story-cost.ts";
import { retroPack } from "./lib/retro-pack.ts";
import { backupLine, backupMain } from "./lib/push-main.ts";
import { runnerLogPath } from "./lib/runner-lock.ts";
import { unitCap } from "./lib/unit-cap.ts";
import { QueueRun } from "./run-queue.ts";
import { runBranch, storyId } from "./lib/plan-paths.ts";

/**
 * The settings of the landing's own runner: one story, as a cloud run's (`cloudLimits`), so the file is usable (a run
 * needs a limit); every other key its default.
 */
export const LANDING_SETTINGS = formatSettings({ ...NO_STANDING, ...NO_RUN_KEYS, stories: 1 });

/**
 * The launch's real deps for the main checkout `root`: the routine's fire with its keys from `root`'s `.env`, the
 * checkout's git for the pushes and for the story file's `git status`, a detached spawn for the watcher, the clock,
 * and the terminal for its lines.
 */
export function launchDeps(root: string): LaunchDeps {
  return {
    fire: (payload, routine) => fireRoutine(payload, routine),
    git,
    status: git,
    spawn,
    now: () => new Date(),
    log: (line) => console.log(line),
    routine: () => routineEnv(root),
  };
}

/**
 * The watcher's and the landing's real deps for the main checkout `root`. Its `merge` is the runner's, on a
 * `QueueRun` over the runner's deps (`queueDeps`) with no lock of the runner's told of it, and settings of its own
 * (`LANDING_SETTINGS`) that neither stop nor reload: the runner's settings file is the runner's. The merge reads the
 * story's run from the backlog's store, where the watcher's copy of the branch put it, and writes its own steps there
 * as `watcher`, the one writer a cloud story's run takes outside its session; a claimed story's as `here`. The
 * landing of a claimed story also records its cost (`recordHereCost`), reads the runner's settings file for the retro
 * gate's `skipRetro` (false when it does not read), writes the retro pack with the runner's `retroPack`, and backs the
 * store up (`backupMain`).
 */
function watchDeps(root: MainCheckout): WatchDeps {
  const settings = LANDING_SETTINGS;
  const base = queueDeps(root, { merged: () => {}, stories: () => {}, step: () => {}, staleCode: () => {}, stopAfter: () => {}, stopRequested: () => false, unitCap: unitCap() });
  const queueRun = (writer: "watcher" | "here") => new QueueRun({ ...base, limits: () => settings, writeLimits: () => {}, runnerCode: () => [] }, { resume: false, writer });
  return {
    git,
    gitRaw,
    makeWorktree: (id, start) => makeWorktree(id, root, runBranch(id), start),
    worktree: (id) => runCheckout(worktreePath(id, root)),
    merge: async (run, writer) => {
      const tr = queueRun(writer);
      try {
        await merge(tr, run.id);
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
    pollMs: WATCH_POLL_MS,
    fire: (payload, routine) => fireRoutine(payload, routine),
    routine: () => routineEnv(root),
    heldPollMs: HELD_POLL_MS,
    here: {
      cost: (at, id) => void recordHereCost(at, storyId(id)),
      skipRetro: () => {
        let read;
        try {
          read = parseSettings(readFileSync(settingsPath(root), "utf8"));
        } catch {
          return false;
        }
        return typeof read !== "string" && read.skipRetro;
      },
      retroPack: (id, cwd) => retroPack(queueRun("here"), id, cwd),
      backup: (at) => backupLine(backupMain(at)),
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
  if (process.env[IN_CLOUD_CHILD_ENV] === "1") {
    catchSigterm();
    return runInCloud(mainCheckout(REPO_ROOT), args, {
      git,
      install: (root) => spawnSync("npm", ["ci"], { cwd: root, stdio: ["ignore", "inherit", "inherit"] }).status === 0,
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
  if (wantsHelp(process.argv.slice(2))) {
    process.stdout.write(headerHelp(readFileSync(new URL(import.meta.url), "utf8")));
    return 0;
  }
  try {
    args = parseStoryArgs(process.argv.slice(2));
  } catch (error) {
    console.error((error as Error).message);
    return 2;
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
    case "here": {
      // Any checkout of the clone: the claim, its worktree and the store are the main checkout's.
      const root = mainCheckout(mainCheckoutRoot(REPO_ROOT) ?? REPO_ROOT);
      return here(root, args, hereDeps(root));
    }
    case "watch":
      return watchStory(mainCheckout(REPO_ROOT), args.id, watchDeps(mainCheckout(REPO_ROOT)));
    case "land":
      return landByHand(mainCheckout(REPO_ROOT), args.id, watchDeps(mainCheckout(REPO_ROOT)));
    case "cancel":
      return cancel(mainCheckout(REPO_ROOT), args.id, { kill: (pid, signal) => process.kill(pid, signal), log: (line) => console.log(line) });
    case "in-cloud":
      return inCloud(args);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main().then((code) => process.exit(code));
