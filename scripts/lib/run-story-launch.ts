// The launch of a story's cloud run, `npm run run-story -- <id> --cloud [--again] [--ceiling N]`, its cancel,
// `<id> --cancel`, and the parsing of every `run-story` mode. The launch is quick and runs in the main checkout: it
// checks the story is ready (else it refuses, exit 2) and may run beside every story under way, local or in the cloud.
// A story is in the cloud while its record in the backlog's store has a `cloud` part, which only the cloud commands
// write; this module reads it through run-story-cloud.ts and sends those commands. When only the slot checks keep the
// story back, the launch holds: it marks the story as held (`cloud-launched` with `held`, no session yet), starts the
// story's watcher, which fires it once the stories it waits for land, and exits 0, pushing and firing nothing. Else
// `fireStory` marks the story (`cloud-launched`) before anything leaves the machine, pushes `main` when it is ahead of
// `origin/main` (it never pulls or rebases `main`), pushes `run/<id>` with one commit that holds the story's record as
// the branch's record file (the store the session opens), fires the routine once, never retried, and records the
// session (`cloud-fired`); then the launch starts the story's watcher detached, in a process group of its own. Which
// process watches a story is its pid file's to say (tmp/state/queues/cloud/<id>.watcher, never in git). `--again` fires
// a new session on a story whose session was lost or whose held launch stopped: the record as the store holds it now
// goes onto the branch first, and a watcher is started only when none is alive. The cancel takes a story that never
// fired out of the cloud (`cloud-ended`) and ends its watcher's process group. A claimed story (`run-story <id> --here`)
// counts as under way for the slot checks and is never launched; a released claim's story, past `todo` with its
// handoff on the local `run/<id>`, launches from that branch, which the launch pushes.
import { spawn } from "node:child_process";
import { appendFileSync, closeSync, mkdirSync, openSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { type Backlog, cloudReadiness, loadBacklog, type Story } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { allUnderWay, underWayNow } from "./backlog-queue.ts";
import type { Who } from "./backlog-record.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { branchFileText } from "./backlog-store-branch.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import { runBranch, runRecordFile, storyFile, storyId } from "./plan-paths.ts";
import type { GitResult, GitRun } from "./git-run.ts";
import { exceptCloudHolders, slotBlockers } from "./run-queue-slots.ts";
import { pushBranchFiles, readBranchFile } from "./run-story-branch.ts";
import { claimIds, claimOf } from "./run-story-claim.ts";
import type { HereAction, HereArgs } from "./run-story-here.ts";
import { cloudHeldBy, cloudIds, cloudOf, isHeld } from "./run-story-cloud.ts";
import { git as gitRun } from "./git-run.ts";
import type { FireResult, Routine } from "./run-story-fire.ts";
import { cloudLogPath, landingLive, liveWatchers, removeWatcherPid, writeWatcherPid } from "./run-story-record.ts";
import { isRunning, readLock } from "./runner-lock.ts";
import { pushMain } from "./push-main.ts";
import type { Checkout } from "./checkouts.ts";

export const STORY_USAGE =
  "Usage: npm run run-story -- <id> --cloud [--again] [--ceiling N] | --in-cloud <id> [--ceiling N] | --watch <id> | <id> --land | <id> --cancel" +
  ' | <id> --here [--force "<reason>" | --again [--force "<reason>"] | --footprint <path…> | --stop | --release] | --status [<id>] | --help' +
  " (N an integer from 1 to 99)";

/** One `run-story` command line, by mode. */
export type StoryArgs =
  | { mode: "launch"; id: string; again: boolean; ceiling: number | null }
  | { mode: "in-cloud"; id: string; ceiling: number | null }
  | { mode: "watch"; id: string }
  | { mode: "land"; id: string }
  | { mode: "cancel"; id: string }
  | { mode: "status"; id: string | null }
  | HereArgs;

const MODE_FLAGS = { "--cloud": "launch", "--in-cloud": "in-cloud", "--watch": "watch", "--land": "land", "--cancel": "cancel", "--status": "status", "--here": "here" } as const;

/** The flags that pick what `--here` does, besides a plain claim. */
const HERE_ACTIONS = { "--footprint": "footprint", "--stop": "stop", "--release": "release" } as const;

/** A story id, as the routine's payload accepts one. */
const STORY_ID = /^[a-z0-9-]+$/;

/** Reads `run-story`'s arguments into one mode; anything else throws with the usage. */
export function parseStoryArgs(argv: readonly string[]): StoryArgs {
  const fail = (why: string): never => {
    throw new Error(`run-story: ${why}\n${STORY_USAGE}`);
  };
  let mode: StoryArgs["mode"] | null = null;
  let again = false;
  let ceiling: number | null = null;
  let force: string | null = null;
  let action: HereAction | null = null;
  const paths: string[] = [];
  const ids: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg in MODE_FLAGS) {
      if (mode !== null) fail(`one mode at a time, not ${arg} as well`);
      mode = MODE_FLAGS[arg as keyof typeof MODE_FLAGS];
    } else if (arg === "--again") {
      if (again) fail("--again given twice");
      again = true;
    } else if (arg === "--ceiling") {
      if (ceiling !== null) fail("--ceiling given twice");
      const value = argv[++i] ?? "";
      const n = Number(value);
      if (!/^[0-9]+$/.test(value) || n < 1 || n > 99) fail(`--ceiling takes an integer from 1 to 99, not ${value || "nothing"}`);
      ceiling = n;
    } else if (arg === "--force") {
      if (force !== null) fail("--force given twice");
      const reason = argv[++i]?.trim() ?? "";
      if (!reason || reason.startsWith("--")) fail('--force takes the user\'s reason: --force "<reason>"');
      force = reason;
    } else if (arg in HERE_ACTIONS) {
      if (action !== null) fail(`one of --footprint, --stop and --release, not ${arg} as well`);
      action = HERE_ACTIONS[arg as keyof typeof HERE_ACTIONS];
      // The footprint's paths are every word after it.
      if (action === "footprint") {
        paths.push(...argv.slice(i + 1));
        if (!paths.length) fail("--footprint takes the paths the work map plans to change");
        break;
      }
    } else if (arg.startsWith("-")) fail(`unknown flag ${arg}`);
    else if (!STORY_ID.test(arg)) fail(`not a story id: ${arg}`);
    else ids.push(arg);
  }
  if (mode === null) return fail("no mode given");
  if (ids.length > 1) fail(`one story id, not ${ids.join(" ")}`);
  const id = ids[0] ?? null;
  if (again && mode !== "launch" && mode !== "here") fail("--again goes with --cloud or --here only");
  if (action !== null && mode !== "here") fail(`${action === "footprint" ? "--footprint" : `--${action}`} goes with --here only`);
  if (force !== null && (mode !== "here" || action !== null)) fail("--force goes with a --here claim or --again only");
  if (again && action !== null) fail(`--again and --${action} go apart`);
  if (ceiling !== null && mode !== "launch" && mode !== "in-cloud") fail("--ceiling goes with --cloud or --in-cloud only");
  if (mode === "status") return { mode, id };
  if (id === null) return fail(`a story id is needed`);
  if (mode === "launch") return { mode, id, again, ceiling };
  if (mode === "in-cloud") return { mode, id, ceiling };
  if (mode === "here") return { mode, id, action: action ?? (again ? "again" : "claim"), force, paths };
  return { mode, id };
}

/** Who the launch's and the cancel's writes are by, as the `backlog` command line names its writer: an agent inside a Claude Code session, else the user. */
const writer = (): Who => (process.env["CLAUDECODE"] ? "agent" : "user");

/** Sends `command` to the backlog's store of the checkout at `root` as the command line's writer. A refusal changes nothing and throws its line. */
function send(root: Checkout, command: Command): void {
  const result = storeFor(root).apply(command, writer());
  if (!result.ok) throw new Error(result.refusal);
}

/** The pid of story `id`'s watcher when its pid file names a process that is alive, else null. */
function liveWatcher(root: Checkout, id: string): number | null {
  return liveWatchers(root).find((w) => w.id === id)?.pid ?? null;
}

/** The stories in the running runner's lock at `root`; none while no runner runs. */
const lockOf = (root: Checkout): string[] => (isRunning(root).running ? (readLock(root)?.stories ?? []) : []);

/**
 * The stories under way beside `candidate`, in backlog order, as the runner counts them (`underWayNow` in
 * backlog-queue.ts): the running runner's (its lock's), each other story it would carry on when it starts again, each
 * held story that waits off a slot (at `todo` or past it), every story not done that is in the cloud, held
 * launches included, and every one claimed by an interactive session; less each story whose held launch waits for
 * `candidate` (`exceptCloudHolders`), and less `candidate` itself. So a launch's hold lifts exactly when the runner
 * would let the story start (docs/meta/procedures/cloud-runs.md#a-held-launch). An interactive claim's slot checks
 * (`run-story --here`) read the same list.
 */
export function underWayBeside(root: Checkout, backlog: Backlog, candidate: Story): Story[] {
  // A done story still marked as in the cloud or claimed (a landing that never ended it) holds nothing back:
  // `underWayNow` counts open stories only, as `pick` does.
  const u = underWayNow(backlog, lockOf(root), (s) => stateOf(root, s.id), new Set(cloudIds(backlog)), new Set(claimIds(backlog)));
  const ids = new Set(allUnderWay(u).map((s) => s.id));
  ids.delete(candidate.id);
  const stories = backlog.stories.filter((s) => ids.has(s.id));
  return exceptCloudHolders(stories, cloudHeldBy(backlog), candidate);
}

/**
 * What a launch of a story meets: `refuse` with the reason it may not run in the cloud (exit 2), `hold` with the slot
 * checks' reason and the stories it waits for (a held launch the watcher fires later), or null when it may fire now.
 */
export type LaunchBlock = { refuse: string } | { hold: { why: string; by: string[] } } | null;

/** The tip of the local `run/<id>` at `root`, or null when there is no such branch. */
function localTip(root: Checkout, id: string, git: GitRun = gitRun): string | null {
  const r = git(root, "for-each-ref", "--format=%(objectname)", `refs/heads/${runBranch(id)}`);
  return r.ok && /^[0-9a-f]{7,}$/.test(r.out.trim()) ? r.out.trim() : null;
}

/**
 * Whether `story` carries on from its local `run/<id>`: past `todo`, with that branch, and not in the running runner's
 * lock. A released claim leaves its story so (`run-story --here --release`), its handoff on the branch, as does a
 * story the runner left at rest while it is not running.
 */
function carriesOn(root: Checkout, story: Story): boolean {
  return story.status !== "todo" && !lockOf(root).includes(story.id) && localTip(root, story.id) !== null;
}

/**
 * What `launchBlock` checks for: a cloud launch (`again` for `--again`, `ownHeld` for the watcher's check of its own
 * held launch), or an interactive claim (`here`, `run-story --here`).
 */
export type LaunchOptions = { again?: boolean; ownHeld?: boolean; here?: boolean };

/**
 * Why story `id` may not be launched in the cloud now, or, with `here`, claimed by an interactive session. It refuses
 * no such story, one done, one claimed already, and for a launch a refill (its `kind` is `REFILL_KIND`, even when
 * marked cloud-safe) or one not marked cloud-safe (`"cloud": true`); a claim checks neither. It refuses one already in
 * the cloud (for a launch with `again`, one not there yet, or still held: a held launch with no stop), and one not
 * ready (the `cloudReadiness` blocks: a missing priority does not hold it back, and neither does its status when it
 * carries on from its local `run/<id>` (`carriesOn`) or, with `again`, the status the watcher's copy gave it). It holds
 * one that `slotBlockers` keeps back beside a story under way; a claim reads the hold's stories as its refusal. With
 * `ownHeld` (the watcher's check), the story's own held launch does not count as already in the cloud. `backlog` is
 * the backlog of `root`, whose store says which stories are in the cloud and which are claimed.
 */
export function launchBlock(root: Checkout, backlog: Backlog, id: string, opts: LaunchOptions = {}): LaunchBlock {
  const again = opts.again ?? false;
  const here = opts.here ?? false;
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return { refuse: `no story ${id}` };
  if (story.status === "done") return { refuse: `${id} is done` };
  if (claimOf(root, id) !== null) return { refuse: `${id} is claimed by an interactive session already` };
  if (!here && story.kind === REFILL_KIND) return { refuse: `${id}: a refill never runs in the cloud` };
  if (!here && story.cloud !== true) return { refuse: `${id} is not marked cloud-safe ("cloud": true in its frontmatter)` };
  const cloud = cloudOf(root, id);
  if (here && cloud) return { refuse: `${id} is in the cloud` };
  const own = cloud !== null && opts.ownHeld === true && cloud.held !== undefined;
  if (cloud && !again && !own) return { refuse: `${id} is already in the cloud` };
  if (!cloud && again) return { refuse: `${id} has no cloud entry in the store: launch without --again` };
  if (cloud && again && isHeld(cloud)) return { refuse: `${id} is still held` };
  const ready = cloudReadiness(backlog, story);
  // The watcher's copy puts the branch's status in the store, so `--again` on a story in the cloud passes over it; a
  // story that carries on from its local branch has its status from the run it carries on.
  const passStatus = (cloud !== null && again) || (!ready.ready && carriesOn(root, story));
  const blocks = ready.ready ? [] : ready.blocks.filter((b) => !(passStatus && b.startsWith("status ")));
  if (blocks.length) return { refuse: blocks.join("; ") };
  if (lockOf(root).includes(id)) return { refuse: `${id} is under way in the runner` };
  const blockers = slotBlockers(backlog, story, underWayBeside(root, backlog, story));
  return blockers === null ? null : { hold: blockers };
}

/**
 * Starts story `id`'s watcher (`run-story --watch <id>`) detached, in a process group of its own, as the runner UI
 * starts the runner, with its output appended to the watcher's log; writes its pid into the story's pid file and
 * returns it. A spawn that fails (its `error` event, after the spawn returns, with no pid: null) is logged to the
 * watcher's log, so it never throws as an unhandled `error` in the runner UI, and the pid file, which would name a
 * process that watches nothing, is removed. While the story's landing lock is live (`landingLive`) it starts none,
 * leaves the pid file as it is and returns null, since a watcher started now would land it a second time.
 */
export function startWatcher(root: Checkout, id: string, spawnFn: typeof spawn = spawn): number | null {
  if (landingLive(root, id)) return null;
  const log = cloudLogPath(root, id);
  mkdirSync(dirname(log), { recursive: true });
  const fd = openSync(log, "a");
  let pid: number | null;
  try {
    const child = spawnFn(join(root, "node_modules", ".bin", "tsx"), ["scripts/run-story.ts", "--watch", id], { cwd: root, detached: true, stdio: ["ignore", fd, fd] });
    // `?.`: a stand-in spawn in a test may hand back a child with no events.
    child.on?.("error", (error) => appendFileSync(log, `run-story: watcher of ${id} not started: ${error.message}\n`));
    child.unref();
    pid = child.pid ?? null;
  } finally {
    closeSync(fd);
  }
  if (pid === null) removeWatcherPid(root, id);
  else writeWatcherPid(root, id, pid);
  return pid;
}

export type LaunchDeps = {
  fire(payload: string, routine: Routine): Promise<FireResult>;
  git(cwd: string, ...args: string[]): GitResult;
  spawn: typeof spawn;
  now(): Date;
  log(line: string): void;
  /** The routine's id and token, or a message naming the missing key. */
  routine(): Routine | string;
  /**
   * Git for the launch's one read, `git status` of the story file (`uncommittedStory`), apart from `git`, the push's;
   * its output trimmed (`git`).
   */
  status(cwd: string, ...args: string[]): GitResult;
};

/**
 * Why story `id`'s file keeps the launch back: it has uncommitted changes (a hand edit, or a new story never
 * committed), which the cloud, seeing only pushed commits, would not see; or `git status` failed. Null when it is clean.
 */
export function uncommittedStory(root: Checkout, id: string, git: GitRun): string | null {
  const file = relative(root, storyFile(root, id));
  const status = git(root, "status", "--porcelain", "--", file);
  if (!status.ok) return `git status -- ${file} failed: ${status.out}`;
  if (status.out === "") return null;
  return `${file} has uncommitted changes, which the cloud would not see: commit it, then launch again`;
}

/** What `fireStory` needs: the fire, git, the clock and the routine's keys. */
export type FireDeps = Pick<LaunchDeps, "fire" | "git" | "now" | "routine">;

/** `fireStory`'s answer: the session's URL, or why it failed with its exit code (2 refused before the fire, 1 the fire). */
export type FireOutcome = { ok: true; url: string } | { ok: false; why: string; code: number };

/**
 * Pushes story `id`'s record, as the store of `root` holds it now, to `run/<id>` on `origin` as the branch's record
 * file (`branchFileText`): one commit on `main` when neither `origin` nor the checkout has such a branch, else on the
 * branch's tip, read first since a push onto a stale tip is refused; on the local `run/<id>` when `origin` has none or
 * its tip is behind the local one (a released claim's branch, with its handoff). So the session that is fired next opens the store's own record, with any
 * answer given since the branch was last copied. Null, or why nothing was pushed.
 */
function seedBranch(root: Checkout, id: string, git: FireDeps["git"]): string | null {
  const record = storeFor(root).story(storyId(id));
  if (record === null) return `story ${id} has no record to push to ${runBranch(id)}`;
  const file = runRecordFile(root, id);
  const branch = readBranchFile(git, root, id, file);
  let base: string;
  if (branch.ok) base = branch.tip;
  else if (branch.missing === "branch") base = "main";
  // A branch whose tip holds no record file (a session's last consolidation removed it) is built on all the same.
  else if (branch.missing === "file" && branch.tip !== null) base = branch.tip;
  else return branch.why;
  // A local `run/<id>` that `origin` lacks, or that is ahead of it (a released claim's, with its handoff), goes out
  // with the record on top, so the session carries on from it.
  const local = localTip(root, id, git);
  if (local !== null && (base === "main" || (local !== base && git(root, "merge-base", "--is-ancestor", base, local).ok))) base = local;
  const pushed = pushBranchFiles(git, root, { id, base, files: [{ path: file, text: branchFileText(id, record) }], message: `${id}: the record at the launch` });
  return pushed.ok ? null : pushed.why;
}

/**
 * What `fireStory` sends out once the story is marked: `main`, the branch with its record file, and the fire. A refused
 * push is code 2, a failed fire code 1.
 */
async function pushAndFire(root: Checkout, id: string, payload: string, routine: Routine, deps: FireDeps): Promise<{ ok: true; fired: Extract<FireResult, { ok: true }> } | Extract<FireOutcome, { ok: false }>> {
  const pushed = pushMain(root, deps.git);
  if (pushed !== null) return { ok: false, why: pushed, code: 2 };
  const seeded = seedBranch(root, id, deps.git);
  if (seeded !== null) return { ok: false, why: seeded, code: 2 };
  const fired = await deps.fire(payload, routine);
  return fired.ok ? { ok: true, fired } : { ok: false, why: fired.message, code: 1 };
}

/**
 * The one way to fire story `id`, shared by the launch and the watcher of a held launch, in this order: it marks the
 * story as in the cloud (`cloud-launched`, which changes nothing on a story already there), before anything leaves the
 * machine; pushes `main` when it is ahead of `origin/main`; pushes `run/<id>` with the story's record as its record
 * file (`seedBranch`); fires the routine once with `ceiling` (never retried); and records the session, its URL and
 * when it fired (`cloud-fired`, which drops `held`, `stop` and `landing`). When `watcher` is given (the launch's own
 * pid), it is written to the story's pid file before the story is marked, so nothing that sees the story in the cloud
 * starts a second watcher. A failure leaves the story as it was: one this call put in the cloud is taken out again
 * (`cloud-ended`), one already there keeps its hold, its stop and its old session, and a `watcher` written here is
 * removed. A missing `.env` key (before anything is marked) or a refused push is code 2, a failed fire code 1.
 */
export async function fireStory(root: Checkout, id: string, ceiling: number | null, deps: FireDeps, watcher?: number): Promise<FireOutcome> {
  const routine = deps.routine();
  if (typeof routine === "string") return { ok: false, why: routine, code: 2 };
  const had = cloudOf(root, id) !== null;
  if (watcher !== undefined) writeWatcherPid(root, id, watcher);
  let done = false;
  try {
    send(root, { kind: "cloud-launched", id });
    const sent = await pushAndFire(root, id, ceiling === null ? id : `${id} --ceiling ${ceiling}`, routine, deps);
    if (!sent.ok) return sent;
    // A cancel while the fire was out took the story out of the cloud, but its session runs now: it is marked again.
    if (cloudOf(root, id) === null) send(root, { kind: "cloud-launched", id });
    send(root, { kind: "cloud-fired", id, session: sent.fired.session, url: sent.fired.url, fired: deps.now().toISOString() });
    done = true;
    return { ok: true, url: sent.fired.url };
  } finally {
    if (!done) {
      if (!had) send(root, { kind: "cloud-ended", id });
      if (watcher !== undefined) removeWatcherPid(root, id, watcher);
    }
  }
}

/** Starts story `id`'s watcher unless `live`, the watcher its pid file names, is alive, and logs which, with the watcher's log. */
function ensureWatcher(root: Checkout, id: string, live: number | null, deps: LaunchDeps): void {
  if (live !== null) deps.log(`run-story: watcher ${live} still watches ${id}`);
  else {
    const pid = startWatcher(root, id, deps.spawn);
    deps.log(`run-story: watcher ${pid ?? "not started"}`);
  }
  deps.log(`run-story: watcher log ${relative(root, cloudLogPath(root, id))}`);
}

/**
 * Launches story `args.id` in the cloud: the checks (exit 2), a story file with uncommitted changes (`uncommittedStory`,
 * exit 2, since the cloud sees only pushed commits), the routine's `.env` keys (exit 2, a held launch's
 * included, since its later fire needs them), then either the hold (`cloud-launched` with `held`, a watcher, exit 0,
 * nothing pushed or fired) or `fireStory` (a refused push exit 2, a failed fire exit 1, never retried) and a watcher
 * unless the story's watcher is alive. Before the story is first marked, its pid file names the old watcher when it is
 * alive, else the launch's own pid until `startWatcher` writes its watcher's, so a status poll of the runner UI in
 * between starts no second watcher. Returns the exit code.
 */
export async function launch(root: Checkout, args: Extract<StoryArgs, { mode: "launch" }>, deps: LaunchDeps): Promise<number> {
  const { id, again, ceiling } = args;
  const block = launchBlock(root, loadBacklog(root, new Date()), id, { again });
  if (block !== null && "refuse" in block) {
    deps.log(`run-story: ${id} not launched: ${block.refuse}`);
    return 2;
  }
  const uncommitted = uncommittedStory(root, id, deps.status);
  if (uncommitted !== null) {
    deps.log(`run-story: ${id} not launched: ${uncommitted}`);
    return 2;
  }
  const routine = deps.routine();
  if (typeof routine === "string") {
    deps.log(`run-story: ${id} not launched: ${routine}`);
    return 2;
  }
  const live = liveWatcher(root, id);
  if (block !== null) {
    const { why, by } = block.hold;
    if (live === null) writeWatcherPid(root, id, process.pid);
    send(root, { kind: "cloud-launched", id, held: { by, why, since: deps.now().toISOString(), ceiling } });
    const names = by.join(", ");
    deps.log(`run-story: ${id} held for ${names} (${why}); the watcher fires it once ${names} lands`);
    ensureWatcher(root, id, live, deps);
    return 0;
  }
  const fired = await fireStory(root, id, ceiling, deps, live === null ? process.pid : undefined);
  if (!fired.ok) {
    deps.log(`run-story: ${id} not launched: ${fired.why}`);
    return fired.code;
  }
  deps.log(`run-story: ${id} fired, session ${fired.url}`);
  ensureWatcher(root, id, live, deps);
  return 0;
}

export type CancelDeps = {
  /** `process.kill`: a negative pid signals the process group. */
  kill(pid: number, signal: NodeJS.Signals): void;
  log(line: string): void;
};

/**
 * `<id> --cancel`: takes story `id` out of the cloud (`cloud-ended`) when its launch never fired (a held one, or one
 * whose held fire failed), ending its watcher's process group first when the watcher is alive, and removes its pid
 * file. It refuses (exit 2) a story that is not in the cloud, and one that fired, since a session is running. Returns
 * the exit code.
 */
export function cancel(root: Checkout, id: string, deps: CancelDeps): number {
  const cloud = cloudOf(root, id);
  if (!cloud) {
    deps.log(`run-story: ${id} not cancelled: ${id} has no cloud entry in the store`);
    return 2;
  }
  if (cloud.fired !== null) {
    deps.log(`run-story: ${id} not cancelled: it fired at ${cloud.fired}, a session is running`);
    return 2;
  }
  const watcher = liveWatcher(root, id);
  if (watcher !== null) {
    try {
      deps.kill(-watcher, "SIGTERM");
      deps.log(`run-story: watcher ${watcher} of ${id} ended`);
    } catch (error) {
      deps.log(`run-story: watcher ${watcher} of ${id} not ended: ${(error as Error).message}`);
    }
  }
  send(root, { kind: "cloud-ended", id });
  removeWatcherPid(root, id);
  deps.log(`run-story: ${id} cancelled: its cloud entry in the store is removed`);
  return 0;
}
