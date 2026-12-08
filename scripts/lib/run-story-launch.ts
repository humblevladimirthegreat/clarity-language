// The launch of a story's cloud run, `npm run run-story -- <id> --cloud [--again] [--ceiling N]`
// (run-story-in-cloud.md, sections 2 and 6), its cancel, `<id> --cancel` (cloud-launch-hold.md), and the parsing of
// every `run-story` mode. The launch is quick and runs in the main checkout: it checks the story is ready (else it
// refuses, exit 2) and may run beside every story under way, local or in the cloud. When only the slot checks keep it
// back, it holds: it writes a held cloud record (no session yet), starts the story's watcher, which fires it once the
// stories it waits for land, and exits 0, pushing and firing nothing. Else `fireStory` pushes `main` when it is ahead of
// `origin/main` (it never pulls or rebases `main`), fires the routine once, never retried, and writes the story's cloud
// record (tmp/state/queues/cloud/<id>.json, never in git); then the launch starts the story's watcher detached, in a
// process group of its own. `--again` fires a new session on a story whose session was lost or whose held record
// stopped: it replaces the record's session and starts a watcher only when none is alive. The cancel removes a record
// that never fired and ends its watcher's process group.
import { spawn } from "node:child_process";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { type Backlog, cloudReadiness, loadBacklog, readStoryState, type Story } from "./backlog.ts";
import { allUnderWay, underWayNow } from "./backlog-queue.ts";
import { storyFile } from "./plan-paths.ts";
import { type Git, git as realGit } from "./run-queue-procs.ts";
import { exceptCloudHolders, slotBlockers } from "./run-queue-slots.ts";
import type { FireResult, Routine } from "./run-story-fire.ts";
import { type CloudRecord, cloudHeldBy, cloudLogPath, cloudRecords, isHeld, landingLive, readCloudRecord, removeCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { alive, isRunning, readLock } from "./runner-lock.ts";

export const STORY_USAGE =
  "Usage: npm run run-story -- <id> --cloud [--again] [--ceiling N] | --in-cloud <id> [--ceiling N] | --watch <id> | <id> --land | <id> --cancel | --status [<id>]" +
  " (N an integer from 1 to 99)";

/** One `run-story` command line, by mode. */
export type StoryArgs =
  | { mode: "launch"; id: string; again: boolean; ceiling: number | null }
  | { mode: "in-cloud"; id: string; ceiling: number | null }
  | { mode: "watch"; id: string }
  | { mode: "land"; id: string }
  | { mode: "cancel"; id: string }
  | { mode: "status"; id: string | null };

const MODE_FLAGS = { "--cloud": "launch", "--in-cloud": "in-cloud", "--watch": "watch", "--land": "land", "--cancel": "cancel", "--status": "status" } as const;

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
    } else if (arg.startsWith("-")) fail(`unknown flag ${arg}`);
    else if (!STORY_ID.test(arg)) fail(`not a story id: ${arg}`);
    else ids.push(arg);
  }
  if (mode === null) return fail("no mode given");
  if (ids.length > 1) fail(`one story id, not ${ids.join(" ")}`);
  const id = ids[0] ?? null;
  if (again && mode !== "launch") fail("--again goes with --cloud only");
  if (ceiling !== null && mode !== "launch" && mode !== "in-cloud") fail("--ceiling goes with --cloud or --in-cloud only");
  if (mode === "status") return { mode, id };
  if (id === null) return fail(`a story id is needed`);
  if (mode === "launch") return { mode, id, again, ceiling };
  if (mode === "in-cloud") return { mode, id, ceiling };
  return { mode, id };
}

/**
 * The stories under way beside `candidate`, in backlog order, as the runner counts them (`underWayNow` in
 * backlog-queue.ts): the running runner's (its lock's), each other story it would carry on when it starts again, each
 * held story that waits off a slot (at `todo` or past it), and every story not done with a cloud record, held ones
 * included; less each story whose held cloud record waits for `candidate` (`exceptCloudHolders`), and less `candidate`
 * itself. So a launch's hold lifts exactly when the runner would let the story start (`cloud-launch-hold.md#spec`,
 * point 4).
 */
function underWay(root: string, backlog: Backlog, candidate: Story): Story[] {
  const lock = isRunning(root).running ? (readLock(root)?.stories ?? []) : [];
  // A done story's record left behind (a landing that never removed it) holds nothing back: `underWayNow` counts open
  // stories only, as `pick` does.
  const cloud = new Set(cloudRecords(root).map((r) => r.id));
  const ids = new Set(allUnderWay(underWayNow(backlog, lock, (s) => readStoryState(root, s.id), cloud)).map((s) => s.id));
  ids.delete(candidate.id);
  const stories = backlog.stories.filter((s) => ids.has(s.id));
  return exceptCloudHolders(stories, cloudHeldBy(root), candidate);
}

/**
 * What a launch of a story meets: `refuse` with the reason it may not run in the cloud (exit 2), `hold` with the slot
 * checks' reason and the stories it waits for (a held record the watcher fires later), or null when it may fire now.
 */
export type LaunchBlock = { refuse: string } | { hold: { why: string; by: string[] } } | null;

/**
 * Why story `id` may not be launched in the cloud now. It refuses no such story, one done, not marked cloud-safe
 * (`"cloud": true`), already in the cloud (or with `again`, not yet, or still held: a held record with no stop), or not
 * ready (the `cloudReadiness` blocks: a missing priority does not hold it back); it holds one that `slotBlockers` keeps
 * back beside a story under way. With `ownHeld` (the watcher's check), the story's own held record does not count as
 * already in the cloud.
 */
export function launchBlock(root: string, backlog: Backlog, id: string, opts: { again?: boolean; ownHeld?: boolean } = {}): LaunchBlock {
  const again = opts.again ?? false;
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return { refuse: `no story ${id}` };
  if (story.status === "done") return { refuse: `${id} is done` };
  if (story.cloud !== true) return { refuse: `${id} is not marked cloud-safe ("cloud": true in its frontmatter)` };
  const record = readCloudRecord(root, id);
  const own = record !== null && opts.ownHeld === true && record.held !== undefined;
  if (record && !again && !own) return { refuse: `${id} is already in the cloud` };
  if (!record && again) return { refuse: `no cloud record for ${id}: launch without --again` };
  if (record && again && isHeld(record)) return { refuse: `${id} is still held` };
  const ready = cloudReadiness(backlog, story);
  if (!ready.ready) return { refuse: ready.blocks.join("; ") };
  const blockers = slotBlockers(backlog, story, underWay(root, backlog, story));
  return blockers === null ? null : { hold: blockers };
}

/**
 * Pushes `main` to `origin` when it is ahead of `origin/main`, since the cloud clones `origin`; git's message when the
 * fetch, the count or the push fails, else null. It never pulls and never rebases `main`.
 */
export function pushMain(root: string, git: (cwd: string, ...args: string[]) => Git): string | null {
  const fetched = git(root, "fetch", "origin", "main");
  if (!fetched.ok) return `git fetch origin main failed: ${fetched.out}`;
  const count = git(root, "rev-list", "--count", "origin/main..main");
  if (!count.ok) return `git rev-list --count origin/main..main failed: ${count.out}`;
  if (Number(count.out.trim()) > 0) {
    const pushed = git(root, "push", "origin", "main");
    if (!pushed.ok) return `git push origin main refused: ${pushed.out}`;
  }
  return null;
}

/**
 * Starts story `id`'s watcher (`run-story --watch <id>`) detached, in a process group of its own, as the runner UI
 * starts the runner, with its output appended to the watcher's log; writes its pid into the cloud record and returns it.
 * A spawn that fails (its `error` event, after the spawn returns, with no pid: null) is logged to the watcher's log,
 * so it never throws as an unhandled `error` in the runner UI. While the story's landing lock is live (`landingLive`)
 * it starts none, leaves the record as it is and returns null, since a watcher started now would land it a second time.
 */
export function startWatcher(root: string, id: string, spawnFn: typeof spawn = spawn): number | null {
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
  const record = readCloudRecord(root, id);
  if (record) writeCloudRecord(root, id, { ...record, watcher: pid });
  return pid;
}

export type LaunchDeps = {
  fire(payload: string, routine: Routine): Promise<FireResult>;
  git(cwd: string, ...args: string[]): Git;
  spawn: typeof spawn;
  now(): Date;
  log(line: string): void;
  /** The routine's id and token, or a message naming the missing key. */
  routine(): Routine | string;
  /**
   * Git for the launch's one read, `git status` of the story file (`uncommittedStory`), apart from `git`, the push's.
   * When absent, the real git in a root with a `.git`, and no read in a root without one, which has no commits.
   */
  status?(cwd: string, ...args: string[]): Git;
};

/**
 * Why story `id`'s file keeps the launch back: it has uncommitted changes (a hand edit, or a new story never
 * committed), which the cloud, seeing only pushed commits, would not see; or `git status` failed. Null when it is clean.
 */
export function uncommittedStory(root: string, id: string, git: (cwd: string, ...args: string[]) => Git): string | null {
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
 * Steps 2 to 4 of a launch, shared by the launch and the watcher of a held record: pushes `main` when it is ahead of
 * `origin/main`, fires the routine once with `ceiling` (never retried), and writes story `id`'s cloud record with the
 * session, its URL and when it fired. It keeps the old record's watcher, or writes `watcher` when one is given (the
 * launch's own pid), and drops the rest (`held`, `stop`, `seen`); on a failure it writes nothing. A missing `.env` key
 * or a refused push is code 2, a failed fire code 1.
 */
export async function fireStory(root: string, id: string, ceiling: number | null, deps: FireDeps, watcher?: number): Promise<FireOutcome> {
  const routine = deps.routine();
  if (typeof routine === "string") return { ok: false, why: routine, code: 2 };
  const pushed = pushMain(root, deps.git);
  if (pushed !== null) return { ok: false, why: pushed, code: 2 };
  const fired = await deps.fire(ceiling === null ? id : `${id} --ceiling ${ceiling}`, routine);
  if (!fired.ok) return { ok: false, why: fired.message, code: 1 };
  const old = readCloudRecord(root, id);
  const record: CloudRecord = { session: fired.session, url: fired.url, fired: deps.now().toISOString(), watcher: watcher ?? old?.watcher ?? null };
  writeCloudRecord(root, id, record);
  return { ok: true, url: fired.url };
}

/** Starts story `id`'s watcher unless `live`, the old record's watcher, is alive, and logs which, with the watcher's log. */
function ensureWatcher(root: string, id: string, live: number | null, deps: LaunchDeps): void {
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
 * included, since its later fire needs them), then either the hold (a held record, a watcher, exit 0, nothing pushed or
 * fired) or `fireStory` (a refused push exit 2, a failed fire exit 1, never retried) and a watcher unless the record's
 * watcher is alive. From its first write, the record names the old watcher when it is alive, else the launch's own pid
 * until `startWatcher` writes its watcher's, so a status poll of the runner UI in between starts no second watcher.
 * Returns the exit code.
 */
export async function launch(root: string, args: Extract<StoryArgs, { mode: "launch" }>, deps: LaunchDeps): Promise<number> {
  const { id, again, ceiling } = args;
  const block = launchBlock(root, loadBacklog(root), id, { again });
  if (block !== null && "refuse" in block) {
    deps.log(`run-story: ${id} not launched: ${block.refuse}`);
    return 2;
  }
  const status = deps.status ?? (existsSync(join(root, ".git")) ? realGit : null);
  const uncommitted = status === null ? null : uncommittedStory(root, id, status);
  if (uncommitted !== null) {
    deps.log(`run-story: ${id} not launched: ${uncommitted}`);
    return 2;
  }
  const routine = deps.routine();
  if (typeof routine === "string") {
    deps.log(`run-story: ${id} not launched: ${routine}`);
    return 2;
  }
  const old = readCloudRecord(root, id)?.watcher ?? null;
  const live = old !== null && alive(old) ? old : null;
  if (block !== null) {
    const { why, by } = block.hold;
    const held = { by, why, since: deps.now().toISOString(), ceiling };
    writeCloudRecord(root, id, { session: null, url: null, fired: null, watcher: live ?? process.pid, held });
    const names = by.join(", ");
    deps.log(`run-story: ${id} held for ${names} (${why}); the watcher fires it once ${names} lands`);
    ensureWatcher(root, id, live, deps);
    return 0;
  }
  const fired = await fireStory(root, id, ceiling, deps, live ?? process.pid);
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
 * `<id> --cancel`: removes story `id`'s cloud record when it never fired (a held one, or one whose held fire failed),
 * ending its watcher's process group first when the watcher is alive. It refuses (exit 2) when there is no record, and
 * when the record fired, since a session is running. Returns the exit code.
 */
export function cancel(root: string, id: string, deps: CancelDeps): number {
  const record = readCloudRecord(root, id);
  if (!record) {
    deps.log(`run-story: ${id} not cancelled: no cloud record for ${id}`);
    return 2;
  }
  if (record.fired !== null) {
    deps.log(`run-story: ${id} not cancelled: it fired at ${record.fired}, a session is running`);
    return 2;
  }
  if (record.watcher !== null && alive(record.watcher)) {
    try {
      deps.kill(-record.watcher, "SIGTERM");
      deps.log(`run-story: watcher ${record.watcher} of ${id} ended`);
    } catch (error) {
      deps.log(`run-story: watcher ${record.watcher} of ${id} not ended: ${(error as Error).message}`);
    }
  }
  removeCloudRecord(root, id);
  deps.log(`run-story: ${id} cancelled: its cloud record is removed`);
  return 0;
}
