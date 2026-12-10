// The watcher and the landing of a story run in the cloud (run-story-in-cloud.md, sections 4 and 6):
// `npm run run-story -- --watch <id>` polls `run/<id>` on `origin` and lands the story once the branch says `finishing`
// with the retro recorded; `npm run run-story -- <id> --land` lands once with the same code. The landing adds the run
// worktree from `origin/run/<id>`, rewrites the branch there so that none of its commits touches the story's file or
// its state file (the cloud commits them on the branch, a local run never does), and calls the runner's own `merge`
// on the story as the branch holds it: its retro and optimize are recorded, so `merge` skips them, rebases, verifies,
// merges under the merge lock and sets the story `done` on `main`. Then it pushes `main` and deletes the branch on
// `origin`. A stop on the branch or a failed landing is written into the story's cloud record and exits 3. Neither
// ever pulls or rebases `main`. The watcher of a held record (cloud-launch-hold.md#spec, point 2) first checks once a
// minute, locally, whether the launch may fire now, and fires it with the launch's own `fireStory`. Everything outside
// this file comes in through `WatchDeps`, so tests need no network. A watcher whose store call finds the store at
// another version than its code has nothing in flight, so it starts itself again as a fresh process, once
// (`restartDecision`), which the runner UI's server does too.
import { spawn } from "node:child_process";
import type { RunCheckout } from "./checkouts.ts";
import { loadBacklog, parseStoryText, type Story, type StoryState, storyFront, type StoryStatus } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { storeFor } from "./backlog-store-for.ts";
import { STORIES_DIR } from "./plan-paths.ts";
import { type GitResult, remoteTip } from "./run-queue-procs.ts";
import { type Life, parseRun, saveParts, type StoryRun } from "./run-queue-life.ts";
import type { FireResult, Routine } from "./run-story-fire.ts";
import { fireStory, launchBlock, startWatcher } from "./run-story-launch.ts";
import { type CloudRecord, isHeld, type LandingStep, readCloudRecord, removeCloudRecord, takeLandingLock, writeCloudRecord } from "./run-story-record.ts";
import { alive } from "./runner-lock.ts";
import { nextEndStep } from "./story-stage.ts";

/** How often the watcher looks at `run/<id>` on `origin`: every 5 minutes. */
export const WATCH_POLL_MS = 5 * 60 * 1000;

/** How often the watcher of a held record checks, locally, whether the launch may fire: every minute. */
export const HELD_POLL_MS = 60 * 1000;

/** How long after the fire the watcher waits for the session's first push of `run/<id>`: 30 minutes. */
const FIRST_PUSH_MS = 30 * 60 * 1000;

/**
 * The environment variable a process that starts itself again sets for the fresh one: the versions of the error it
 * met ({@link restartDecision}'s `mark`), so the fresh process does not start a third for the same error.
 */
export const STORE_RESTART_ENV = "BACKLOG_STORE_RESTARTED_FOR";

/**
 * The store's version error in `e` or in its causes, as its two versions, or null when there is none. It is told by
 * its name, since only the store's own modules may import its class.
 */
export function storeVersions(e: unknown): { stored: number; expected: number } | null {
  for (let at = e, depth = 0; at instanceof Error && depth < 8; at = at.cause, depth++) {
    const { stored, expected } = at as Error & { stored?: unknown; expected?: unknown };
    if (at.name === "StoreVersionError" && typeof stored === "number" && typeof expected === "number") return { stored, expected };
  }
  return null;
}

/** What a long-lived process does about an error: start itself again with `mark`, or not, and the line to log. */
export type RestartDecision = { restart: true; mark: string; line: string } | { restart: false; line: string };

/**
 * What a long-lived process with nothing in flight (`who`: the runner UI's server, a watcher) does about `e`, thrown
 * by a store call. Null when `e` is not the store at another version than the code. Else it starts itself again, the
 * same command as a fresh process on the code the checkout holds now, unless `restartedFor` (what
 * `STORE_RESTART_ENV` held at its own start) says it is itself the fresh process of an error with these versions:
 * a second start would meet the same error, so it starts none. Either way it has written nothing.
 */
export function restartDecision(e: unknown, restartedFor: string | null, who: string): RestartDecision | null {
  const versions = storeVersions(e);
  if (versions === null) return null;
  const mark = `${versions.stored}:${versions.expected}`;
  const what = `${who}: ${(e as Error).message}`;
  if (restartedFor === mark) return { restart: false, line: `${what}; started again for it once already, so not again` };
  return { restart: true, mark, line: `${what}; starting again as a fresh process` };
}

/** The restart mark this process was started with, taken out of `env` so that no process it starts inherits it. */
export function takeRestartMark(env: NodeJS.ProcessEnv = process.env): string | null {
  const mark = env[STORE_RESTART_ENV] ?? null;
  delete env[STORE_RESTART_ENV];
  return mark;
}

/** Starts story `id`'s watcher again as `startWatcher` does, the fresh process told of `mark`; its pid, or null. */
function restartWatcher(root: string, id: string, mark: string): number | null {
  return startWatcher(root, id, ((command: string, args: readonly string[], options: object) =>
    spawn(command, args, { ...options, env: { ...process.env, [STORE_RESTART_ENV]: mark } })) as typeof spawn);
}

/** What the watcher and the landing do outside their own logic. */
export type WatchDeps = {
  /** One git command in `cwd`. */
  git(cwd: string, ...args: string[]): GitResult;
  /** One git command in `cwd`, its stdout untrimmed (`gitRaw`): what the readers of git output parse. */
  gitRaw(cwd: string, ...args: string[]): GitResult;
  /** Adds and seeds the run worktree of story `id` with branch `run/<id>` from `start` (`makeWorktree`). */
  makeWorktree(id: string, start: string): GitResult;
  /** The run worktree's path of story `id`. */
  worktree(id: string): RunCheckout;
  /**
   * The runner's `merge` of `run`, run worktree to `main`, starting from `run` as the branch holds it: null once merged,
   * the reason of the stop it recorded when it stopped; throws on any other failure.
   */
  merge(run: StoryRun): Promise<string | null>;
  pause(ms: number): Promise<void>;
  now(): Date;
  log(line: string): void;
  /** The watcher's pid, written into the cloud record at start. */
  pid: number;
  pollMs: number;
  /** The routine's fire, once, for a held record that may fire now (`fireStory`). */
  fire(payload: string, routine: Routine): Promise<FireResult>;
  /** The routine's id and token, or a message naming the missing key. */
  routine(): Routine | string;
  /** How often a held record is checked (`HELD_POLL_MS`). */
  heldPollMs: number;
  /** Starts story `id`'s watcher again as a fresh process told of `mark`; left out, the real start (`startWatcher`). */
  restart?(root: string, id: string, mark: string): number | null;
  /** The restart mark this watcher was started with; left out, taken from the environment (`takeRestartMark`). */
  restartedFor?: string | null;
};

/** The repo-relative story file and state file of story `id` on its run branch. */
export function storyPaths(id: string): [string, string] {
  return [`${STORIES_DIR}/${id}.md`, `${STORIES_DIR}/${id}.state.json`];
}

/** What `run/<id>` on `origin` holds: its tip, and the story file and state file there. */
export type Branch = { tip: string; spec: Story; state: StoryState };

/**
 * Fetches `run/<id>` from `origin` and reads its story file and state file; a string names what failed, which a later
 * fetch may mend. A state file that is not JSON, or that with the story file's status is no lifecycle a story can be
 * in (`parseRun`), is a `stop`, naming the file and zod's issue paths: the session wrote a state no runner can read.
 * A branch with no state file reads as an empty state, unchecked.
 */
function readBranch(root: string, id: string, deps: WatchDeps): Branch | string | { stop: string } {
  const ref = `origin/run/${id}`;
  const fetched = deps.git(root, "fetch", "origin", `run/${id}`);
  if (!fetched.ok) return `git fetch origin run/${id} failed: ${fetched.out}`;
  const tip = deps.gitRaw(root, "rev-parse", ref);
  if (!tip.ok) return `${ref} unread: ${tip.out}`;
  const [storyPath, statePath] = storyPaths(id);
  const story = deps.gitRaw(root, "show", `${ref}:${storyPath}`);
  if (!story.ok) return `${ref} has no ${storyPath}: ${story.out}`;
  let spec: Story;
  let state: StoryState = {};
  try {
    const { front, body } = parseStoryText(story.out.endsWith("\n") ? story.out : `${story.out}\n`);
    spec = { ...storyFront(front), id, body };
  } catch (e) {
    return `${ref}:${storyPath} does not parse: ${(e as Error).message}`;
  }
  const stateText = deps.gitRaw(root, "show", `${ref}:${statePath}`);
  if (stateText.ok) {
    let data: unknown;
    try {
      data = JSON.parse(stateText.out);
    } catch (e) {
      return { stop: `${ref}:${statePath} is not JSON: ${(e as Error).message}` };
    }
    const { status, ...rest } = spec;
    const life = typeof data === "object" && data !== null && !Array.isArray(data) ? { ...data, status } : data;
    const parsed = parseRun(root, id, { id, spec: rest, life });
    if (!parsed.ok) {
      const at = parsed.problem.file.endsWith(".state.json") ? statePath : storyPath;
      return { stop: `${ref}:${at} does not fit the lifecycle's schema: ${parsed.problem.issues.join("; ")}` };
    }
    state = saveParts(parsed.run).state;
  }
  return { tip: tip.out.trim(), spec, state };
}

/** Whether the branch is ready to land: `finishing`, with the retro recorded in `spent`. */
function landable(b: Branch): boolean {
  return b.spec.status === "finishing" && (b.state.spent ?? []).some((e) => e.step === "retro");
}

/** `spent` without the entries it starts with that `have` starts with too. */
function past<T>(spent: readonly T[], have: readonly T[]): T[] {
  let same = 0;
  while (same < spent.length && same < have.length && JSON.stringify(spent[same]) === JSON.stringify(have[same])) same++;
  return spent.slice(same);
}

/**
 * The commands that bring story `run.id`'s record, at `main` (null for a story with no record), to `run`, the
 * `finishing` run its branch holds, so the runner's `merge` reads it from the store: the steps the cloud run took,
 * sent again in their order. A record that is `todo` or `planned` is planned, started, given the branch's phases
 * finished, its usage past what the record has, its sessions, its refill and its log, and set `finishing`; a stop or a
 * hold on it is cleared first. A record already `finishing` (a landing whose merge stopped) only has its stop cleared,
 * so the merge goes on from the step it recorded. Throws for a branch that is not `finishing` or names no phase, and
 * for a record that is `running` or `done`.
 *
 * Not carried, since no command sets them: the count of stops, a phase cost whose phase has no usage entry of its
 * name, and the dates of the refill and of a hold, which become the landing's.
 */
export function landingCommands(main: Life | null, run: StoryRun): Command[] {
  const { id, life } = run;
  if (life.status !== "finishing") throw new Error(`${id} is ${life.status} on its branch, not finishing`);
  const at: Life = main ?? { status: "todo" };
  if (at.status === "finishing") return at.stop ? [{ kind: "stop-cleared", id }] : [];
  if (at.status !== "todo" && at.status !== "planned") throw new Error(`${id} is ${at.status} in the store, not todo, planned or finishing`);
  const phases = life.phases ?? [];
  if (!phases.length) throw new Error(`${id}: the run on its branch names no phase`);
  const commands: Command[] = [];
  if (at.stop) commands.push({ kind: "stop-cleared", id });
  if (at.held) commands.push({ kind: "hold-lifted", id });
  commands.push({ kind: "planned", id, phases, small: life.small === true, ...(life.carryover !== undefined ? { carryover: life.carryover } : {}) });
  if (life.trimmed && !(at.status === "planned" && at.trimmed)) commands.push({ kind: "plan-trimmed", id });
  if (life.takenUp !== undefined && at.takenUp === undefined) commands.push({ kind: "taken-up", id, at: life.takenUp });
  commands.push({ kind: "run-started", id });
  // A phase's cost goes with the first usage entry of the phase's name, as the phase's end recorded the two.
  const costs = [...(life.costs ?? [])];
  for (const spent of past(life.spent ?? [], at.spent ?? [])) {
    const cost = costs.findIndex((c) => c.phase === spent.step);
    if (cost < 0) commands.push({ kind: "spend-recorded", id, spent });
    else commands.push({ kind: "phase-ended", id, spent, cost: costs.splice(cost, 1)[0]!, next: null });
  }
  const finished = life.finished ?? [];
  finished.forEach((name, i) => commands.push({ kind: "phase-skipped", id, finished: name, next: i === finished.length - 1 ? (life.phase ?? null) : null }));
  if (life.rest) commands.push({ kind: "phase-started", id });
  for (const session of life.sessions ?? []) if (!at.sessions?.includes(session)) commands.push({ kind: "session-added", id, session });
  if (life.refill) commands.push({ kind: "refill-recorded", id, written: life.refill.written, auto: life.refill.auto });
  if (life.cloudLog?.length) commands.push({ kind: "cloud-log-added", id, lines: life.cloudLog, max: life.cloudLog.length });
  commands.push({ kind: "finishing", id });
  if (life.held) commands.push({ kind: "held", id, for: life.held.by, paths: life.held.paths, why: life.held.why });
  if (life.merge) commands.push({ kind: "merge-step", id, step: life.merge });
  return commands;
}

/** Writes `stop` into story `id`'s cloud record, when it still has one. */
function recordStop(root: string, id: string, stop: string): void {
  const record = readCloudRecord(root, id);
  if (record) writeCloudRecord(root, id, { ...record, stop });
}

/** A failed landing: the stop logged and written into the cloud record; exit 3. */
function failed(root: string, id: string, deps: WatchDeps, reason: string): number {
  recordStop(root, id, reason);
  const url = readCloudRecord(root, id)?.url;
  deps.log(`watch: ${id} landing STOPPED: ${reason}${url ? `; session ${url}` : ""}`);
  return 3;
}

/**
 * Rewrites `run/<id>`, checked out in the run worktree `cwd`, so that none of its commits past `main` touches the
 * story's file or its state file: each commit gets the fork point's copies (a file absent there is removed), and a
 * commit left empty is dropped (`git filter-branch --index-filter … --prune-empty`). The branch then looks like a
 * local run's, so `merge` rebases it over `main`'s copies with no conflict. A branch with no such commit is left alone.
 */
export function rewriteStoryFiles(cwd: string, id: string, git: WatchDeps["git"]): GitResult {
  const branch = `run/${id}`;
  const paths = storyPaths(id);
  const fork = git(cwd, "merge-base", "main", branch);
  if (!fork.ok) return { ok: false, out: `no fork point of ${branch} and main: ${fork.out}`, reason: fork.reason };
  const touching = git(cwd, "log", "--format=%H", `main..${branch}`, "--", ...paths);
  if (!touching.ok) return touching;
  if (!touching.out.trim()) return { ok: true, out: `no commit of ${branch} touches the story's files` };
  const tree = git(cwd, "ls-tree", fork.out.trim(), "--", ...paths);
  if (!tree.ok) return tree;
  const restore = tree.out
    .split("\n")
    .map((line) => line.match(/^(\d+) blob ([0-9a-f]+)\t(.+)$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map(([, mode, sha, path]) => ` && git update-index --add --cacheinfo ${mode},${sha},${path}`);
  const filter = `git rm -q --cached --ignore-unmatch -- ${paths.join(" ")}${restore.join("")}`;
  // filter-branch waits 10 seconds after its warning unless this is set; the child git inherits it.
  process.env.FILTER_BRANCH_SQUELCH_WARNING = "1";
  const rewritten = git(cwd, "filter-branch", "-f", "--prune-empty", "--index-filter", filter, "--", `main..${branch}`);
  if (!rewritten.ok) return { ok: false, out: `git filter-branch of ${branch} failed: ${rewritten.out}`, reason: rewritten.reason };
  // filter-branch keeps the old tip under refs/original; the landing needs no copy of it, and a copy left behind (a
  // failed delete) harms nothing: the next filter-branch runs with -f, which overwrites it.
  void git(cwd, "update-ref", "-d", `refs/original/refs/heads/${branch}`);
  return { ok: true, out: `rewrote ${branch}: no commit touches the story's files` };
}

/**
 * Lands story `id` from `run/<id>` on `origin` (`run-story-in-cloud.md#4-land-automatically-the-watcher`): refuses
 * (exit 2) unless the branch says `finishing` with no stop; else the run worktree from the branch, the rewrite
 * (`rewriteStoryFiles`), the runner's `merge` on the story as the branch holds it, `git push origin main`, the
 * branch deleted on `origin` and the cloud record removed: exit 0. A merge that stops has recorded its stop on `main`
 * as the runner's does; it, or a refused push of `main` (the merge stays on the local `main`), is written into the
 * cloud record: exit 3.
 *
 * It holds story `id`'s landing lock throughout (`takeLandingLock`, released at the end), so two landings of one
 * story, a hand `--land` and a watcher, never run at once: while another landing's pid is alive it refuses (exit 2);
 * a lock whose pid is dead it takes over. Each step after the branch's merge is written into the record's `landing`
 * (`merged`, `pushed`, `branch-deleted`), and a landing goes on after the step recorded. With no step recorded but
 * the backlog's store saying the story is `done` (a landing that died before writing it), it goes on after the merge
 * too, so a second landing never merges again.
 */
export async function landStory(root: string, id: string, deps: WatchDeps, read?: Branch): Promise<number> {
  const lock = takeLandingLock(root, id, deps.pid, deps.now().toISOString());
  if (!lock.ok) {
    deps.log(`watch: ${id} not landed: a landing of it is under way, pid ${lock.pid || "none yet"} since ${lock.since || "now"}`);
    return 2;
  }
  if (lock.tookOver !== null) deps.log(`watch: ${id} took over the landing lock of pid ${lock.tookOver || "none"}, which is not alive`);
  try {
    const done = readCloudRecord(root, id)?.landing ?? (mainSaysDone(root, id) ? "merged" : null);
    if (done !== null) deps.log(`watch: ${id} main holds the merge already (landing step ${done}); going on after it`);
    else {
      const code = await mergeBranch(root, id, deps, read);
      if (code !== null) return code;
      recordLanding(root, id, "merged");
    }
    return finishLanding(root, id, deps, done ?? "merged");
  } finally {
    lock.release();
  }
}

/** Whether the backlog's store says story `id` is `done`: a landing merged it before. */
function mainSaysDone(root: string, id: string): boolean {
  return storeFor(root).story(id)?.life.status === "done";
}

/** Writes the landing's last step done into story `id`'s cloud record, when it still has one. */
function recordLanding(root: string, id: string, landing: LandingStep): void {
  const record = readCloudRecord(root, id);
  if (record) writeCloudRecord(root, id, { ...record, landing });
}

/**
 * The landing's steps after the merge, from the one after `done`: `git push origin main` (refused: exit 3, the record
 * kept with the step), the branch deleted on `origin` (a failure only logged), and the cloud record removed: exit 0.
 */
function finishLanding(root: string, id: string, deps: WatchDeps, done: LandingStep): number {
  if (done === "merged") {
    const pushed = deps.git(root, "push", "origin", "main");
    if (!pushed.ok) return failed(root, id, deps, `git push origin main refused; the merge stays on the local main: ${pushed.out}`);
    recordLanding(root, id, "pushed");
  }
  if (done !== "branch-deleted") {
    const deleted = deps.git(root, "push", "origin", "--delete", `run/${id}`);
    if (!deleted.ok) deps.log(`watch: ${id} run/${id} not deleted on origin: ${deleted.out}`);
    recordLanding(root, id, "branch-deleted");
  }
  removeCloudRecord(root, id);
  deps.log(`watch: ${id} landed: merged into main, main pushed, cloud record removed`);
  return 0;
}

/**
 * The landing's merge: logs the branch's `cloudLog` lines once it has read the branch, as `watch: <id> cloud: <line>`;
 * refuses (exit 2) unless the branch says `finishing` with no stop; else the run worktree from the
 * branch, the rewrite and the runner's `merge`, a stop of which is written into the record (exit 3). Null once merged.
 */
async function mergeBranch(root: string, id: string, deps: WatchDeps, read?: Branch): Promise<number | null> {
  const branch = read ?? readBranch(root, id, deps);
  if (typeof branch === "string") {
    deps.log(`watch: ${id} not landed: ${branch}`);
    return 2;
  }
  if ("stop" in branch) return failed(root, id, deps, branch.stop);
  // The session's own runner log lines, which the state file carries back from the cloud.
  for (const line of branch.state.cloudLog ?? []) deps.log(`watch: ${id} cloud: ${line}`);
  if (branch.spec.status !== "finishing") {
    deps.log(`watch: ${id} not landed: run/${id} says ${branch.spec.status}, not finishing`);
    return 2;
  }
  if (branch.state.stop) {
    deps.log(`watch: ${id} not landed: run/${id} records a stop: ${branch.state.stop.reason}`);
    return 2;
  }
  deps.log(`watch: ${id} landing run/${id} at ${branch.tip.slice(0, 12)}`);
  const made = deps.makeWorktree(id, `origin/run/${id}`);
  if (!made.ok) return failed(root, id, deps, `the run worktree from origin/run/${id} was not added: ${made.out}`);
  const rewrite = rewriteStoryFiles(deps.worktree(id), id, deps.gitRaw);
  if (!rewrite.ok) return failed(root, id, deps, rewrite.out);
  deps.log(`watch: ${id} ${rewrite.out}`);
  const { status, ...spec } = branch.spec;
  const parsed = parseRun(root, id, { id, spec, life: { ...branch.state, status } });
  if (!parsed.ok) return failed(root, id, deps, `run/${id} holds a run no runner can merge: ${parsed.problem.file}: ${parsed.problem.issues.join("; ")}`);
  let stopped: string | null;
  try {
    stopped = await deps.merge(parsed.run);
  } catch (e) {
    // A store at another version is no failed merge: nothing was written, and the watcher starts again on it.
    if (storeVersions(e) !== null) throw e;
    return failed(root, id, deps, `the merge failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return stopped === null ? null : failed(root, id, deps, stopped);
}

/**
 * `--land`: `landStory`, refused (exit 2) while the cloud record names a live watcher other than this process, which
 * lands the story itself, so two landings never race on the run worktree and the record; and refused (exit 2, not fired
 * yet) for a record that never fired, a held one. It goes through `landStory`'s landing lock like the watcher.
 */
export async function landByHand(root: string, id: string, deps: WatchDeps): Promise<number> {
  const record = readCloudRecord(root, id);
  if (record !== null && record.fired === null) {
    deps.log(`watch: ${id} not landed: not fired yet${record.held ? `, held for ${record.held.by.join(", ")}` : ""}`);
    return 2;
  }
  const watcher = record?.watcher ?? null;
  if (watcher !== null && watcher !== deps.pid && alive(watcher)) {
    deps.log(`watch: ${id} not landed: its watcher, pid ${watcher}, is alive and lands it; stop the watcher first to land by hand`);
    return 2;
  }
  return landStory(root, id, deps);
}

/** The branch's status, phase and counted stop (null for none, or one older than the fire), for the log. */
function seenLine(id: string, b: Branch, counted: StoryState["stop"] | null): string {
  const stop = counted ? `, ${counted.parked ? "parked" : "stop"}: ${counted.reason}` : "";
  return `watch: ${id} run/${id} at ${b.tip.slice(0, 12)}: status ${b.spec.status}, phase ${b.state.phase ?? "-"}${stop}`;
}

/** Whether the held record's `by` or `why` differ from the slot checks' answer now. */
function heldChanged(held: NonNullable<CloudRecord["held"]>, now: { why: string; by: string[] }): boolean {
  return held.why !== now.why || held.by.join("\n") !== now.by.join("\n");
}

/**
 * The held part of the watcher (`cloud-launch-hold.md#spec`, point 2): every `heldPollMs`, while story `id`'s cloud
 * record is held (the cloud record's `held`, not the state file's), checks locally, with no fetch, whether the launch
 * may fire now (`launchBlock`, the story's own held record not counted as already in the cloud). Still held back by
 * the slot checks, it rewrites `by` and `why` when they changed and logs the change. Refused for another reason, it
 * writes the reason into the record's `stop`: exit 3. Clear, it fires once with the stored ceiling (`fireStory`, which
 * fills the record and drops `held`); a failed fire is written into `stop`, never retried: exit 3. A record gone (a
 * `--cancel`) ends it with 0. Returns the exit code, or null once the story fired and the branch watch goes on.
 */
async function fireWhenClear(root: string, id: string, deps: WatchDeps): Promise<number | null> {
  deps.log(`watch: ${id} held; checking every ${Math.round(deps.heldPollMs / 1000)}s whether it may fire`);
  for (;; await deps.pause(deps.heldPollMs)) {
    const record = readCloudRecord(root, id);
    if (!record) {
      deps.log(`watch: ${id} has no cloud record any more (cancelled); the watcher ends`);
      return 0;
    }
    const held = record.held;
    if (held === undefined) return null;
    if (!isHeld(record)) {
      deps.log(`watch: ${id} held record STOPPED: ${record.stop}; npm run run-story -- ${id} --cloud --again launches it afresh`);
      return 3;
    }
    const block = launchBlock(root, loadBacklog(root), id, { ownHeld: true });
    if (block !== null && "hold" in block) {
      if (heldChanged(held, block.hold)) {
        writeCloudRecord(root, id, { ...record, held: { ...held, by: block.hold.by, why: block.hold.why } });
        deps.log(`watch: ${id} still held, now for ${block.hold.by.join(", ")} (${block.hold.why})`);
      }
      continue;
    }
    if (block !== null) {
      recordStop(root, id, block.refuse);
      deps.log(`watch: ${id} held record STOPPED, not fired: ${block.refuse}`);
      return 3;
    }
    const fired = await fireStory(root, id, held.ceiling, deps);
    if (!fired.ok) {
      const reason = `the fire failed: ${fired.why}`;
      recordStop(root, id, reason);
      deps.log(`watch: ${id} held record STOPPED: ${reason}; never retried`);
      return 3;
    }
    deps.log(`watch: ${id} no longer held: fired, session ${fired.url}`);
    return null;
  }
}

/**
 * The watcher of story `id` (`run-story-in-cloud.md#4-land-automatically-the-watcher`): sets the cloud record's
 * `watcher` to its pid. A held record it fires first (`fireWhenClear`, which may end the watcher). Then every `pollMs`
 * it runs `git ls-remote origin refs/heads/run/<id>`. With no branch yet it waits, up to `FIRST_PUSH_MS` after the fire:
 * past that with no branch ever seen, the session refused the story without pushing, which it writes into the record's
 * `stop`: exit 3. On a new tip it fetches the branch,
 * writes what it read into the record's `seen` and logs it. A stop or a park recorded after the session was fired (an
 * older one is the lost session's, which `--again` resumes) is written into the record and logged with the session
 * URL: exit 3. `finishing` with the retro recorded lands the story (`landStory`). With no cloud record it exits 2, and
 * once its record is gone (a landing by hand), 0.
 *
 * A store call that finds the store at another version than this code ends it too (`restartDecision`): it starts
 * itself again as a fresh process and exits 0, or, when it is itself the fresh process of that error, logs both
 * versions and exits 1. Any other error is thrown on.
 */
export async function watchStory(root: string, id: string, deps: WatchDeps): Promise<number> {
  const restartedFor = deps.restartedFor === undefined ? takeRestartMark() : deps.restartedFor;
  try {
    return await watch(root, id, deps);
  } catch (e) {
    const decision = restartDecision(e, restartedFor, `watch: ${id}`);
    if (decision === null) throw e;
    deps.log(decision.line);
    if (!decision.restart) return 1;
    const pid = (deps.restart ?? restartWatcher)(root, id, decision.mark);
    deps.log(pid === null ? `watch: ${id} no fresh watcher started; this one ends` : `watch: ${id} fresh watcher started, pid ${pid}; this one ends`);
    return pid === null ? 1 : 0;
  }
}

/** The watcher's own work, which {@link watchStory} describes; throws what a store call throws. */
async function watch(root: string, id: string, deps: WatchDeps): Promise<number> {
  const start = readCloudRecord(root, id);
  if (!start) {
    deps.log(`watch: ${id} has no cloud record`);
    return 2;
  }
  writeCloudRecord(root, id, { ...start, watcher: deps.pid });
  if (start.held !== undefined) {
    const code = await fireWhenClear(root, id, deps);
    if (code !== null) return code;
  }
  const url = readCloudRecord(root, id)?.url ?? start.url;
  deps.log(`watch: ${id} watching run/${id} on origin every ${Math.round(deps.pollMs / 1000)}s, session ${url}`);
  let last: string | null = null;
  let waiting = false;
  for (;; await deps.pause(deps.pollMs)) {
    const record = readCloudRecord(root, id);
    if (!record) {
      deps.log(`watch: ${id} has no cloud record any more; the watcher ends`);
      return 0;
    }
    let tip: string | null;
    try {
      tip = remoteTip(root, `refs/heads/run/${id}`, deps.gitRaw);
    } catch (e) {
      deps.log(`watch: ${id} ${(e as Error).message}`);
      continue;
    }
    if (tip === null) {
      if (last === null && record.fired !== null && deps.now().getTime() - Date.parse(record.fired) > FIRST_PUSH_MS) {
        const reason = `no run/${id} on origin ${FIRST_PUSH_MS / 60_000} minutes after the fire at ${record.fired}: the session pushed nothing`;
        recordStop(root, id, reason);
        deps.log(`watch: ${id} STOPPED: ${reason}; session ${record.url}`);
        return 3;
      }
      if (!waiting) deps.log(`watch: ${id} no run/${id} on origin yet; waiting`);
      waiting = true;
      continue;
    }
    if (tip === last) continue;
    const branch = readBranch(root, id, deps);
    if (typeof branch === "string") {
      deps.log(`watch: ${id} ${branch}`);
      continue;
    }
    if ("stop" in branch) {
      recordStop(root, id, branch.stop);
      deps.log(`watch: ${id} STOPPED: ${branch.stop}; session ${record.url}`);
      return 3;
    }
    last = tip;
    const status: StoryStatus = branch.spec.status;
    // A stop older than the fire is the lost session's, which `--again` resumes: it does not count, nor show in `seen`.
    const recorded = branch.state.stop ?? null;
    const stop = recorded && !(record.fired !== null && recorded.at < record.fired) ? recorded : null;
    // The end step a `finishing` branch is at; the local `skipRetro` says nothing about a cloud run, which lands only
    // with its retro recorded.
    const step = status === "finishing" ? nextEndStep(branch.spec.kind === REFILL_KIND, branch.state.spent ?? [], false) : null;
    const seen = { tip: branch.tip, status, step, phase: branch.state.phase ?? null, stop: stop?.reason ?? null, at: deps.now().toISOString() };
    writeCloudRecord(root, id, { ...record, seen });
    deps.log(seenLine(id, branch, stop));
    if (stop) {
      const reason = `${stop.parked ? "parked" : "stopped"} on run/${id}: ${stop.reason}`;
      recordStop(root, id, reason);
      deps.log(`watch: ${id} ${stop.parked ? "PARKED" : "STOPPED"}: ${stop.reason}; session ${record.url}; answer it, then npm run run-story -- ${id} --cloud --again`);
      return 3;
    }
    if (!recorded && landable(branch)) return landStory(root, id, deps, branch);
  }
}
