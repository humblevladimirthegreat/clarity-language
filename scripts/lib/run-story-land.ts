// The landing of a story run in the cloud, which the watcher and `npm run run-story -- <id> --land` share: it takes
// the story's run from its record in the backlog's store, as the last copy of `run/<id>` left it, adds the run
// worktree from the branch on `origin`, removes the branch's run-state folder there, calls the runner's own `merge`,
// pushes `main` and deletes the branch on `origin`. Each step it ends, a stop it meets and its end are cloud commands,
// sent to the store as `watcher`. Everything outside this file comes in through `WatchDeps`, so tests need no network.

import { relative, sep } from "node:path";

import { blockers } from "./backlog-blockers.ts";
import type { Command } from "./backlog-commands.ts";
import type { LandingStep, StoryRecord } from "./backlog-record.ts";
import { recordOfBranchFile } from "./backlog-store-branch.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { Checkout, RunCheckout } from "./checkouts.ts";
import { runBranch, runLogFile, runRecordFile, runStateDir, storyId } from "./plan-paths.ts";
import type { StoryRun } from "./run-queue-life.ts";
import type { GitResult } from "./git-run.ts";
import { runOf } from "./run-queue-store.ts";
import { readBranchFile } from "./run-story-branch.ts";
import { cloudOf } from "./run-story-cloud.ts";
import type { Routine, FireResult } from "./run-story-fire.ts";
import { takeLandingLock, watcherPid } from "./run-story-record.ts";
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
   * The runner's `merge` of `run`, run worktree to `main`, starting from `run` as the story's record in the store holds
   * it: null once merged, the reason of the stop it recorded when it stopped; throws on any other failure.
   */
  merge(run: StoryRun): Promise<string | null>;
  pause(ms: number): Promise<void>;
  now(): Date;
  log(line: string): void;
  /** The watcher's pid, written into the story's pid file at start; a landing's pid in its landing lock. */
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

/** A cloud command the landing sends about its story. */
type LandingCommand = Extract<Command, { kind: "cloud-stopped" | "cloud-landing" | "cloud-landing-begun" | "cloud-ended" }>;

/**
 * Sends `command` to the backlog's store of `root` as `watcher`, while its story is in the cloud; a story taken out
 * meanwhile (a launch cancelled, a landing that ended) is left alone, with no event. Throws on a refusal.
 */
function sendCloud(root: Checkout, command: LandingCommand): void {
  if (cloudOf(root, command.id) === null) return;
  const sent = storeFor(root).apply(command, "watcher");
  if (!sent.ok) throw new Error(sent.refusal);
}

/** Records `stop` as the stop story `id`'s watcher met (`cloud-stopped`), while the story is in the cloud. */
export function recordStop(root: Checkout, id: string, stop: string): void {
  sendCloud(root, { kind: "cloud-stopped", id, reason: stop });
}

/** A failed landing: the stop recorded in the story's record (`recordStop`) and logged; exit 3. */
function failed(root: Checkout, id: string, deps: WatchDeps, reason: string): number {
  recordStop(root, id, reason);
  const url = cloudOf(root, id)?.url;
  deps.log(`watch: ${id} landing STOPPED: ${reason}${url ? `; session ${url}` : ""}`);
  return 3;
}

/**
 * Removes story `id`'s run-state folder (`runStateDir`: the record file and the log its session committed on the
 * branch) from `run/<id>`, checked out in the run worktree `cwd`, in one commit of that folder alone, so the merge
 * brings none of it to `main`. A branch that tracks nothing there is left alone, so a landing run again commits nothing.
 */
export function removeRunState(cwd: RunCheckout, id: string, git: WatchDeps["git"]): GitResult {
  const branch = runBranch(id);
  const dir = relative(cwd, runStateDir(cwd, id));
  const tracked = git(cwd, "ls-files", "--", dir);
  if (!tracked.ok) return { ok: false, out: `git ls-files of ${dir} on ${branch} failed: ${tracked.out}`, reason: tracked.reason };
  if (!tracked.out.trim()) return { ok: true, out: `${branch} holds no run-state folder` };
  const removed = git(cwd, "rm", "-r", "-q", "--", dir);
  if (!removed.ok) return { ok: false, out: `git rm of ${dir} on ${branch} refused: ${removed.out}`, reason: removed.reason };
  const commit = git(cwd, "commit", "-q", "-m", `${id}: the run's record and log removed before the merge`, "--", dir);
  if (!commit.ok) return { ok: false, out: `committing the removal of ${dir} on ${branch} failed: ${commit.out}`, reason: commit.reason };
  return { ok: true, out: `removed ${dir} from ${branch}` };
}

/**
 * Lands story `id` from its record in the backlog's store, which its watcher's copies of `run/<id>` keep current
 * (docs/meta/procedures/cloud-runs.md#the-watcher-and-the-landing): refuses (exit 2) unless the record says `finishing` with no stop; else
 * the run worktree from the tip of `run/<id>` the record copied, the branch's run-state folder removed there (`removeRunState`), the
 * runner's `merge`, `git push origin main`, the branch deleted on `origin` and the story taken out of the cloud
 * (`cloud-ended`): exit 0. A merge that stops has recorded its stop in the story's lifecycle as the runner's does;
 * it, or a refused push of `main` (the merge stays on the local `main`), is recorded as the watcher's stop
 * (`cloud-stopped`): exit 3.
 *
 * It holds story `id`'s landing lock throughout (`takeLandingLock`, released at the end), so two landings of one
 * story, a hand `--land` and a watcher, never run at once: while another landing's pid is alive it refuses (exit 2);
 * a lock whose pid is dead it takes over. Each step after the branch's merge is recorded in the record's
 * `cloud.landing` (`cloud-landing`: `merged`, `pushed`, `branch-deleted`), and a landing goes on after the step
 * recorded. Before each of those steps it records the step about to run with the commit ids of `main` and the
 * branch's tip (`cloud-landing-begun`), and a landing that finds a step begun but not recorded done confirms it from
 * git before running it again (`stepDone`): one that died after the merge but before recording it goes on after the
 * merge, so a second landing never merges again. With no step recorded but the record saying the story is `done`, it
 * goes on after the merge too.
 */
export async function landStory(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
  return land(root, id, deps, false);
}

/** `landStory`; with `copy`, the branch's tip is copied into the record first (`copyForLanding`), inside the landing lock. */
async function land(root: Checkout, id: string, deps: WatchDeps, copy: boolean): Promise<number> {
  const lock = takeLandingLock(root, id, deps.pid, deps.now().toISOString());
  if (!lock.ok) {
    deps.log(`watch: ${id} not landed: a landing of it is under way, pid ${lock.pid || "none yet"} since ${lock.since || "now"}`);
    return 2;
  }
  if (lock.tookOver !== null) deps.log(`watch: ${id} took over the landing lock of pid ${lock.tookOver || "none"}, which is not alive`);
  try {
    let done = cloudOf(root, id)?.landing ?? (mainSaysDone(root, id) ? "merged" : null);
    if (done === null && stepDone(root, id, deps, "merged")) {
      recordLanding(root, id, "merged");
      done = "merged";
    }
    if (done !== null) deps.log(`watch: ${id} main holds the merge already (landing step ${done}); going on after it`);
    else {
      // Only a landing that still merges copies: once main holds the merge, the branch's run is over, and its
      // `finishing` must not replace the record's `done`.
      const code = (copy ? copyForLanding(root, id, deps) : null) ?? (await mergeBranch(root, id, deps));
      if (code !== null) return code;
      recordLanding(root, id, "merged");
    }
    return finishLanding(root, id, deps, done ?? "merged");
  } finally {
    lock.release();
  }
}

/** Whether the backlog's store says story `id` is `done`: a landing merged it before. */
function mainSaysDone(root: Checkout, id: string): boolean {
  return storeFor(root).story(storyId(id))?.life.status === "done";
}

/** Records the landing's last step done in story `id`'s record (`cloud-landing`), while the story is in the cloud. */
function recordLanding(root: Checkout, id: string, landing: LandingStep): void {
  sendCloud(root, { kind: "cloud-landing", id, step: landing });
}

/** The commit `ref` names, read with `git rev-parse --verify` in `root`, or null when it names none. */
function commitOf(root: Checkout, deps: WatchDeps, ref: string): string | null {
  const read = deps.git(root, "rev-parse", "--verify", "-q", `${ref}^{commit}`);
  return read.ok && read.out.trim() !== "" ? read.out.trim() : null;
}

/**
 * Records `step` as about to run in story `id`'s record (`cloud-landing-begun`), with the commit ids of `main` and of
 * the branch's tip: the tip the record copied last, else `origin/run/<id>`, else the tip of the step begun before.
 * Null once recorded; else the reason neither id reads, which the caller records as a stop.
 */
function beginStep(root: Checkout, id: string, deps: WatchDeps, step: LandingStep): string | null {
  const cloud = cloudOf(root, id);
  if (cloud === null) return null;
  const main = commitOf(root, deps, "main");
  if (main === null) return `the landing's ${step} step was not begun: main names no commit`;
  const tip = cloud.tip ?? commitOf(root, deps, `origin/${runBranch(id)}`) ?? cloud.landingBegun?.tip ?? null;
  if (tip === null) return `the landing's ${step} step was not begun: ${runBranch(id)} has no tip in the record or on origin/${runBranch(id)}`;
  sendCloud(root, { kind: "cloud-landing-begun", id, step, main, tip, at: deps.now().toISOString() });
  return null;
}

/**
 * Whether `step`, begun in story `id`'s record (`landingBegun`) but not recorded done, is done in git: `merged` when
 * the tip it began with is in `main`; `pushed` when `origin`'s `main` is `main`; `branch-deleted` when `origin` has no
 * `run/<id>`. False when another step, or none, was begun, or when git does not say.
 */
function stepDone(root: Checkout, id: string, deps: WatchDeps, step: LandingStep): boolean {
  const begun = cloudOf(root, id)?.landingBegun;
  if (begun?.step !== step) return false;
  if (step === "merged") return deps.git(root, "merge-base", "--is-ancestor", begun.tip, "main").ok;
  const remote = deps.git(root, "ls-remote", "origin", step === "pushed" ? "refs/heads/main" : `refs/heads/${runBranch(id)}`);
  if (!remote.ok) return false;
  const head = remote.out.split("\n").find((l) => l.trim())?.split(/\s+/)[0] ?? null;
  if (step === "branch-deleted") return head === null;
  const main = commitOf(root, deps, "main");
  if (head === null || main === null) return false;
  return head === main || deps.git(root, "merge-base", "--is-ancestor", main, head).ok;
}

/**
 * The landing's steps after the merge, from the one after `done`: `git push origin main` (refused: exit 3, the story
 * kept in the cloud with the step), the branch deleted on `origin` (a failure only logged), and the story taken out
 * of the cloud (`cloud-ended`): exit 0. Each step is recorded as begun first (`beginStep`), and a step begun before
 * that git says is done (`stepDone`) is recorded done without running it again.
 */
function finishLanding(root: Checkout, id: string, deps: WatchDeps, done: LandingStep): number {
  if (done === "merged") {
    if (stepDone(root, id, deps, "pushed")) deps.log(`watch: ${id} origin holds main already; not pushed again`);
    else {
      const begun = beginStep(root, id, deps, "pushed");
      if (begun !== null) return failed(root, id, deps, begun);
      const pushed = deps.git(root, "push", "origin", "main");
      if (!pushed.ok) return failed(root, id, deps, `git push origin main refused; the merge stays on the local main: ${pushed.out}`);
    }
    recordLanding(root, id, "pushed");
  }
  if (done !== "branch-deleted") {
    if (stepDone(root, id, deps, "branch-deleted")) deps.log(`watch: ${id} origin has no ${runBranch(id)} already; not deleted again`);
    else {
      const begun = beginStep(root, id, deps, "branch-deleted");
      if (begun !== null) return failed(root, id, deps, begun);
      const deleted = deps.git(root, "push", "origin", "--delete", runBranch(id));
      if (!deleted.ok) deps.log(`watch: ${id} ${runBranch(id)} not deleted on origin: ${deleted.out}`);
    }
    recordLanding(root, id, "branch-deleted");
  }
  sendCloud(root, { kind: "cloud-ended", id });
  deps.log(`watch: ${id} landed: merged into main, main pushed, the story taken out of the cloud`);
  return 0;
}

/**
 * What copying a branch's tip came to: the tip and the story's record after it, with `fresh` false when the store held
 * that tip already, and `lines` the session's log lines new since the tip copied before (`newLogLines`; none when not
 * fresh); `retry`, when git failed in a way a later poll may mend; or `stop`, when the tip is one no watcher can copy,
 * with the problem.
 */
export type TipCopy = { tip: string; record: StoryRecord; fresh: boolean; lines: string[] } | { retry: string } | { stop: string };

/**
 * Copies the tip of `run/<id>` on `origin` into the store of `root`: fetches the branch, reads the story's record
 * file there and sends its lifecycle as `cloud-copied`, which also remembers the tip. A tip that holds no record
 * file, a file that is no record of the story, and a copy the store refuses are each a `stop`: every tip a session
 * pushes holds a readable file, so such a tip is not one to wait on. A tip the store holds already changes nothing.
 * The watcher copies each new tip with it, and a landing by hand (`copyForLanding`) before its merge; both log the
 * session's new log lines it returns.
 */
export function copyTip(root: Checkout, id: string, deps: WatchDeps): TipCopy {
  const file = runRecordFile(root, id);
  const before = cloudOf(root, id)?.tip;
  const read = readBranchFile(deps.git, root, id, file);
  if (!read.ok) return read.missing === "file" ? { stop: read.why } : { retry: read.why };
  if (read.tip === before) {
    const held = storeFor(root).story(storyId(id));
    if (held?.cloud) return { tip: read.tip, record: held, fresh: false, lines: [] };
  }
  const at = `origin/${runBranch(id)} at ${read.tip.slice(0, 12)}`;
  const parsed = recordOfBranchFile(read.text, id);
  if (!parsed.ok) return { stop: `${at}: ${relative(root, file).split(sep).join("/")} is not the story's record: ${parsed.problem}` };
  const sent = storeFor(root).apply({ kind: "cloud-copied", id, tip: read.tip, life: parsed.record.life }, "watcher");
  const refusal = sent.ok ? null : sent.refusal;
  const record = storeFor(root).story(storyId(id));
  if (!record?.cloud) return { retry: `${id} is no longer in the cloud` };
  if (refusal === null) return { tip: read.tip, record, fresh: true, lines: newLogLines(root, id, deps, read.tip, before) };
  // Another process (the watcher, or a landing by hand) copied this tip between the read and the command.
  if (record.cloud.tip === read.tip) return { tip: read.tip, record, fresh: false, lines: [] };
  return { stop: `${at}: the store refused its record: ${refusal}` };
}

/**
 * The lines of the session's log on `run/<id>` at `tip` that came after the log at `before`, the tip copied before
 * it. The session appends to that file and keeps its last lines, so the log at `tip` starts with the end of the one
 * before: the new lines are those after that shared part, and all of them when nothing of the earlier log is left,
 * when there was no tip before, or when that tip's log cannot be read. No lines when `tip` holds no log. Nothing is
 * fetched: `tip` was, by the copy.
 */
function newLogLines(root: Checkout, id: string, deps: WatchDeps, tip: string, before: string | undefined): string[] {
  const path = relative(root, runLogFile(root, id)).split(sep).join("/");
  const linesAt = (commit: string): string[] => {
    const shown = deps.gitRaw(root, "show", `${commit}:${path}`);
    return shown.ok ? shown.out.split("\n").filter((line) => line !== "") : [];
  };
  const now = linesAt(tip);
  const had = before === undefined ? [] : linesAt(before);
  for (let dropped = 0; dropped < had.length; dropped++) {
    const kept = had.length - dropped;
    if (kept <= now.length && had.slice(dropped).every((line, i) => now[i] === line)) return now.slice(kept);
  }
  return now;
}

/**
 * Copies the tip of `run/<id>` on `origin` into story `id`'s record before a landing by hand merges it, as its watcher
 * does at each new tip (`copyTip`), and logs the session's new log lines and the copy as the watcher does. Null once
 * the record is at the branch's tip; else the landing's exit code: 2 for a story that is not in the cloud or a branch
 * that does not read, which a later fetch may mend, and 3, with the stop recorded, for a tip that holds no record
 * file, one no runner can read, or one the store refuses.
 */
function copyForLanding(root: Checkout, id: string, deps: WatchDeps): number | null {
  if (cloudOf(root, id) === null) {
    deps.log(`watch: ${id} not landed: the story is not in the cloud`);
    return 2;
  }
  const copy = copyTip(root, id, deps);
  if ("retry" in copy) {
    deps.log(`watch: ${id} not landed: ${copy.retry}`);
    return 2;
  }
  if ("stop" in copy) return failed(root, id, deps, copy.stop);
  for (const line of copy.lines) deps.log(`watch: ${id} cloud: ${line}`);
  if (copy.fresh) deps.log(`watch: ${id} copied origin/${runBranch(id)} at ${copy.tip.slice(0, 12)}: ${copy.record.life.status}`);
  return null;
}

/**
 * The landing's merge, of story `id`'s run as its record holds it: refuses (exit 2) unless the story is in the cloud
 * and its record says `finishing` with no stop and no park among its blockers (`blockers`); else the step recorded as
 * begun (`beginStep`), the run worktree from the tip the record copied (`cloud.tip`; none refuses, exit 2), its
 * run-state folder removed there and the runner's `merge`,
 * a stop of which is recorded (exit 3). Null once merged.
 */
async function mergeBranch(root: Checkout, id: string, deps: WatchDeps): Promise<number | null> {
  const record = storeFor(root).story(storyId(id));
  if (!record?.cloud) {
    deps.log(`watch: ${id} not landed: the story is not in the cloud`);
    return 2;
  }
  const { life, cloud } = record;
  if (life.status !== "finishing") {
    deps.log(`watch: ${id} not landed: its record says ${life.status}, not finishing`);
    return 2;
  }
  for (const b of blockers(record, null)) {
    if (b.kind === "stopped") deps.log(`watch: ${id} not landed: its record has a stop: ${b.stop.reason}`);
    else if (b.kind === "parked") deps.log(`watch: ${id} not landed: its record is parked by ${b.park.by}`);
    else continue;
    return 2;
  }
  // The landing merges the tip the record copied, the run it checked; a push after that copy is the next landing's.
  if (cloud.tip === undefined) {
    deps.log(`watch: ${id} not landed: its record holds no copied tip of ${runBranch(id)}; a copy of the branch comes first`);
    return 2;
  }
  deps.log(`watch: ${id} landing ${runBranch(id)} at ${cloud.tip.slice(0, 12)}`);
  const begun = beginStep(root, id, deps, "merged");
  if (begun !== null) return failed(root, id, deps, begun);
  const made = deps.makeWorktree(id, cloud.tip);
  if (!made.ok) return failed(root, id, deps, `the run worktree from ${runBranch(id)} at ${cloud.tip.slice(0, 12)} was not added: ${made.out}`);
  const cleared = removeRunState(deps.worktree(id), id, deps.gitRaw);
  if (!cleared.ok) return failed(root, id, deps, cleared.out);
  deps.log(`watch: ${id} ${cleared.out}`);
  let stopped: string | null;
  try {
    stopped = await deps.merge(runOf(root, id));
  } catch (e) {
    // A store at another version is no failed merge: nothing was written, and the watcher starts again on it.
    if (storeVersions(e) !== null) throw e;
    return failed(root, id, deps, `the merge failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return stopped === null ? null : failed(root, id, deps, stopped);
}

/**
 * `--land`: `landStory` after a copy of the branch's tip into the record, as the watcher makes one (`copyTip`). It is
 * refused (exit 2) while the story's pid file names a live watcher other than this process, which lands the story
 * itself, so two landings never race on the run worktree and the record; and refused (exit 2, not fired yet) for a
 * launch that never fired, a held one. It goes through the landing lock like the watcher.
 */
export async function landByHand(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
  const cloud = cloudOf(root, id);
  if (cloud !== null && cloud.fired === null) {
    deps.log(`watch: ${id} not landed: not fired yet${cloud.held ? `, held for ${cloud.held.by.join(", ")}` : ""}`);
    return 2;
  }
  const watcher = watcherPid(root, id);
  if (watcher !== null && watcher !== deps.pid && alive(watcher)) {
    deps.log(`watch: ${id} not landed: its watcher, pid ${watcher}, is alive and lands it; stop the watcher first to land by hand`);
    return 2;
  }
  return land(root, id, deps, true);
}
