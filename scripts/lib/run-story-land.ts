// The landing of a story run in the cloud, which the watcher and `npm run run-story -- <id> --land` share: it reads
// `run/<id>` from `origin`, adds the run worktree from it, rewrites the branch so that none of its commits touches the
// story's file or its state file, calls the runner's own `merge`, pushes `main` and deletes the branch on `origin`.
// A stop on the branch or a failed landing is written into the story's cloud record. Everything outside this file
// comes in through `WatchDeps`, so tests need no network.

import type { Command } from "./backlog-commands.ts";
import { storeFor } from "./backlog-store-for.ts";
import { type Story, type StoryState, parseStoryText, storyFront } from "./backlog.ts";
import type { RunCheckout } from "./checkouts.ts";
import { STORIES_DIR } from "./plan-paths.ts";
import { type StoryRun, parseRun, saveParts, type Life } from "./run-queue-life.ts";
import type { GitResult } from "./run-queue-procs.ts";
import type { Routine, FireResult } from "./run-story-fire.ts";
import { readCloudRecord, writeCloudRecord, takeLandingLock, type LandingStep, removeCloudRecord } from "./run-story-record.ts";
import { storeVersions } from "./run-story-restart.ts";
import { alive } from "./runner-lock.ts";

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
export function readBranch(root: string, id: string, deps: WatchDeps): Branch | string | { stop: string } {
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
export function recordStop(root: string, id: string, stop: string): void {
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
export async function landStory(root: string, id: string, deps: WatchDeps): Promise<number> {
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
      const code = await mergeBranch(root, id, deps);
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
async function mergeBranch(root: string, id: string, deps: WatchDeps): Promise<number | null> {
  const branch = readBranch(root, id, deps);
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
