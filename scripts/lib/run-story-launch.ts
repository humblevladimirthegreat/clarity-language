// The launch of a story's cloud run, `npm run run-story -- <id> --cloud [--again] [--ceiling N]`
// (run-story-in-cloud.md, sections 2 and 6), and the parsing of every `run-story` mode. The launch is quick and runs in
// the main checkout: it checks the story is ready and may run beside every story under way, local or in the cloud;
// pushes `main` when it is ahead of `origin/main` (it never pulls or rebases `main`); fires the routine once, never
// retried; writes the story's cloud record (tmp/state/queues/cloud/<id>.json, never in git); and starts the story's
// watcher detached, in a process group of its own. `--again` fires a new session on a story whose session was lost:
// it replaces the record's session and starts a watcher only when none is alive.
import { spawn } from "node:child_process";
import { closeSync, mkdirSync, openSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { type Backlog, cloudReadiness, loadBacklog, type Story } from "./backlog.ts";
import type { Git } from "./run-queue-procs.ts";
import { slotBlock } from "./run-queue-slots.ts";
import type { FireResult, Routine } from "./run-story-fire.ts";
import { type CloudRecord, cloudLogPath, cloudRecords, readCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { alive, isRunning, readLock } from "./runner-lock.ts";

export const STORY_USAGE =
  "Usage: npm run run-story -- <id> --cloud [--again] [--ceiling N] | --in-cloud <id> [--ceiling N] | --watch <id> | <id> --land | --status [<id>]" +
  " (N an integer from 1 to 99)";

/** One `run-story` command line, by mode. */
export type StoryArgs =
  | { mode: "launch"; id: string; again: boolean; ceiling: number | null }
  | { mode: "in-cloud"; id: string; ceiling: number | null }
  | { mode: "watch"; id: string }
  | { mode: "land"; id: string }
  | { mode: "status"; id: string | null };

const MODE_FLAGS = { "--cloud": "launch", "--in-cloud": "in-cloud", "--watch": "watch", "--land": "land", "--status": "status" } as const;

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

/** The stories under way beside `id`: the running runner's (its lock's) and every other story with a cloud record. */
function underWay(root: string, backlog: Backlog, id: string): Story[] {
  const ids = new Set<string>();
  if (isRunning(root).running) for (const s of readLock(root)?.stories ?? []) ids.add(s);
  for (const r of cloudRecords(root)) ids.add(r.id);
  ids.delete(id);
  return backlog.stories.filter((s) => ids.has(s.id));
}

/**
 * Why story `id` may not be launched in the cloud, or null when it may: no such story, done, not marked cloud-safe
 * (`"cloud": true`), already in the cloud (or with `again`, not yet), not ready (the `cloudReadiness` blocks: a missing
 * priority does not hold it back), or held back by `slotBlock` beside a story under way.
 */
export function launchBlock(root: string, backlog: Backlog, id: string, again: boolean): string | null {
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return `no story ${id}`;
  if (story.status === "done") return `${id} is done`;
  if (story.cloud !== true) return `${id} is not marked cloud-safe ("cloud": true in its frontmatter)`;
  const record = readCloudRecord(root, id);
  if (record && !again) return `${id} is already in the cloud`;
  if (!record && again) return `no cloud record for ${id}: launch without --again`;
  const ready = cloudReadiness(backlog, story);
  if (!ready.ready) return ready.blocks.join("; ");
  return slotBlock(backlog, story, underWay(root, backlog, id));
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
 */
export function startWatcher(root: string, id: string, spawnFn: typeof spawn = spawn): number | null {
  const log = cloudLogPath(root, id);
  mkdirSync(dirname(log), { recursive: true });
  const fd = openSync(log, "a");
  let pid: number | null;
  try {
    const child = spawnFn(join(root, "node_modules", ".bin", "tsx"), ["scripts/run-story.ts", "--watch", id], { cwd: root, detached: true, stdio: ["ignore", fd, fd] });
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
};

/**
 * Launches story `args.id` in the cloud: the checks (exit 2), the push of `main` (exit 2), one fire (exit 1, never
 * retried), the cloud record, and a watcher unless the record's watcher is alive. Returns the exit code.
 */
export async function launch(root: string, args: Extract<StoryArgs, { mode: "launch" }>, deps: LaunchDeps): Promise<number> {
  const { id, again, ceiling } = args;
  const block = launchBlock(root, loadBacklog(root), id, again);
  if (block !== null) {
    deps.log(`run-story: ${id} not launched: ${block}`);
    return 2;
  }
  const routine = deps.routine();
  if (typeof routine === "string") {
    deps.log(`run-story: ${id} not launched: ${routine}`);
    return 2;
  }
  const pushed = pushMain(root, deps.git);
  if (pushed !== null) {
    deps.log(`run-story: ${id} not launched: ${pushed}`);
    return 2;
  }
  const fired = await deps.fire(ceiling === null ? id : `${id} --ceiling ${ceiling}`, routine);
  if (!fired.ok) {
    deps.log(`run-story: ${id} not launched: ${fired.message}`);
    return 1;
  }
  const old = again ? readCloudRecord(root, id) : null;
  const record: CloudRecord = { session: fired.session, url: fired.url, fired: deps.now().toISOString(), watcher: old?.watcher ?? null };
  writeCloudRecord(root, id, record);
  deps.log(`run-story: ${id} fired, session ${fired.url}`);
  if (record.watcher !== null && alive(record.watcher)) deps.log(`run-story: watcher ${record.watcher} still watches ${id}`);
  else {
    const pid = startWatcher(root, id, deps.spawn);
    deps.log(`run-story: watcher ${pid ?? "not started"}`);
  }
  deps.log(`run-story: watcher log ${relative(root, cloudLogPath(root, id))}`);
  return 0;
}
