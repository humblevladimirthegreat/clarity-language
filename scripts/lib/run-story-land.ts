// The landing of a story run in the cloud, which the watcher and `npm run run-story -- <id> --land` share: it takes
// the story's run from its record in the backlog's store, as the last copy of `run/<id>` left it, adds the run
// worktree from the branch on `origin`, removes the branch's run-state folder there, calls the runner's own `merge`,
// pushes `main` and deletes the branch on `origin`. Each step it ends, a stop it meets and its end are cloud commands,
// sent to the store as `watcher`. `--land` on a story a session build claimed (`run-story --session`) lands it with
// the same steps from its run worktree and `run/<id>` in this clone, as `session` commands sent as `session`
// (docs/meta/procedures/session-builds.md#landing). Everything outside this file comes in through
// `WatchDeps`, so tests need no network.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";

import { blockers } from "./backlog-blockers.ts";
import type { Command } from "./backlog-commands.ts";
import type { LandingStep, StoryRecord } from "./backlog-record.ts";
import { type GateReport, retroGate } from "./retro-gate.ts";
import { retroSizes } from "./retro-sizes.ts";
import { recordOfBranchFile } from "./backlog-store-branch.ts";
import { storeFor, versionFor } from "./backlog-store-for.ts";
import type { Checkout, RunCheckout } from "./checkouts.ts";
import { runBranch, runLogFile, runRecordFile, runStateDir, storyId } from "./plan-paths.ts";
import type { StoryRun } from "./run-queue-life.ts";
import { readTracked } from "./git-files.ts";
import type { GitResult } from "./git-run.ts";
import { reportIncidents, reportOutcome } from "./run-queue-state.ts";
import { runOf } from "./run-queue-store.ts";
import { readBranchFile } from "./run-story-branch.ts";
import type { LandedOptimizeDeps } from "./run-story-optimize.ts";
import { claimOf } from "./run-story-claim.ts";
import { cloudOf } from "./run-story-cloud.ts";
import type { Routine, FireResult } from "./run-story-fire.ts";
import { replacedBy, takeLandingLock } from "./run-story-record.ts";
import { storeVersions } from "./run-story-restart.ts";
import { MAIN_BRANCH } from "./this-project.ts";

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
   * it, its commands sent as `writer` (`watcher` for a cloud story, `session` for a claimed one): null once merged, the
   * reason of the stop it recorded when it stopped; throws on any other failure.
   */
  merge(run: StoryRun, writer: "watcher" | "session"): Promise<string | null>;
  /**
   * False when the landing pushes nothing (`--no-push`): its merge leaves `main` unpushed, and it neither deletes
   * `origin/run/<id>` nor backs the store up; left out, true.
   */
  push?: boolean;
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
  /** What only the landing of a claimed story does (`SessionLandingDeps`); a claimed story's landing throws without it. */
  session?: SessionLandingDeps;
  /** The launcher the watcher runs once a cloud story's landing has pushed `main` (`optimizeLanded`). */
  optimize: LandedOptimizeDeps;
};

/** What the landing of a story a session build claimed does outside its own logic. */
export type SessionLandingDeps = {
  /** Records the build's cost so far in story `id`'s record and `full-runs.jsonl` (`recordSessionBuildCost`). */
  cost(root: Checkout, id: string): void;
  /** The runner's `skipRetro` setting, which the retro gate reads. */
  skipRetro(): boolean;
  /**
   * Writes story `id`'s retro pack in its run worktree `cwd` (`retroPack`), its memory guard stops from `since` (the
   * claim) on: its path relative to `cwd`, or null when it failed.
   */
  retroPack(id: string, cwd: RunCheckout, since: string | null): Promise<string | null>;
  /** Backs the backlog's store of `root` up (`backlog backup`): the line to log about a backup that went wrong, else null. */
  backup(root: Checkout): string | null;
};

/**
 * The part of a story's record a landing follows: `cloud`, a cloud run's, whose commands go as `watcher`, or `session`,
 * a session's claim's, whose commands go as `session`.
 */
type Part = "cloud" | "session";

/** The landing's log prefix for `part`: the watcher's for a cloud story, the landing's own for a claimed one. */
const tag = (part: Part): string => (part === "cloud" ? "watch" : "land");

/** The part `part` of story `id`'s record, with the landing's journal; null when the story has none. */
function partOf(root: Checkout, id: string, part: Part): { landing?: LandingStep | undefined; landingBegun?: { step: LandingStep; tip: string } | undefined } | null {
  return part === "cloud" ? cloudOf(root, id) : claimOf(root, id);
}

/** A landing command, whichever part it goes to: a stop, a step done, a step begun, the end. */
type PartCommand =
  | { kind: "stopped"; reason: string }
  | { kind: "landing"; step: LandingStep }
  | { kind: "landing-begun"; step: LandingStep; main: string; tip: string; at: string }
  | { kind: "ended" };

/**
 * Sends `command` about story `id` to the backlog's store of `root`: for `cloud` as the cloud command of its kind,
 * written as `watcher`; for `session` as the claim's (`session-landing-failed` for a stop), written as `session`. A story with
 * no such part (a launch cancelled, a landing that ended) is left alone, with no event. Throws on a refusal.
 */
function sendPart(root: Checkout, id: string, part: Part, command: PartCommand): void {
  if (partOf(root, id, part) === null) return;
  const kind = part === "cloud" ? `cloud-${command.kind}` : command.kind === "stopped" ? "session-landing-failed" : `session-${command.kind}`;
  const sent = storeFor(root).apply({ ...command, kind, id } as Command, part === "cloud" ? "watcher" : "session");
  if (!sent.ok) throw new Error(sent.refusal);
}

/** Records `stop` as the stop story `id`'s watcher met (`cloud-stopped`), while the story is in the cloud. */
export function recordStop(root: Checkout, id: string, stop: string): void {
  sendPart(root, id, "cloud", { kind: "stopped", reason: stop });
}

/**
 * A failed landing: the stop recorded in the story's record, in its cloud part (`recordStop`) or its claim's `stop`
 * (`session-landing-failed`), and logged; exit 3.
 */
function failed(root: Checkout, id: string, deps: WatchDeps, reason: string, part: Part = "cloud"): number {
  sendPart(root, id, part, { kind: "stopped", reason });
  const url = part === "cloud" ? cloudOf(root, id)?.url : undefined;
  const after = part === "session" ? "; the claim stays, and the landing run again goes on from its last step done" : "";
  deps.log(`${tag(part)}: ${id} landing STOPPED: ${reason}${url ? `; session ${url}` : ""}${after}`);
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
  const tracked = readTracked(cwd, git, dir);
  if (!tracked.ok) return { ok: false, out: `git ls-files of ${dir} on ${branch} failed: ${tracked.out}`, reason: tracked.reason };
  if (!tracked.paths.length) return { ok: true, out: `${branch} holds no run-state folder` };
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
  return land(root, id, deps, false, "cloud");
}

/**
 * `landStory` of the story's `part`; with `copy`, the branch's tip is copied into the record first (`copyForLanding`),
 * inside the landing lock. A claimed story (`session`) merges through `mergeClaim` instead of `mergeBranch`.
 */
async function land(root: Checkout, id: string, deps: WatchDeps, copy: boolean, part: Part): Promise<number> {
  const lock = takeLandingLock(root, id, deps.pid, deps.now().toISOString());
  if (!lock.ok) {
    deps.log(`${tag(part)}: ${id} not landed: a landing of it is under way, pid ${lock.pid || "none yet"} since ${lock.since || "now"}`);
    return 2;
  }
  if (lock.tookOver !== null) deps.log(`${tag(part)}: ${id} took over the landing lock of pid ${lock.tookOver || "none"}, which is not alive`);
  try {
    let done = partOf(root, id, part)?.landing ?? (mainSaysDone(root, id) ? "merged" : null);
    if (done === null && stepDone(root, id, deps, "merged", part)) {
      recordLanding(root, id, "merged", part);
      done = "merged";
    }
    if (done !== null) deps.log(`${tag(part)}: ${id} ${MAIN_BRANCH} holds the merge already (landing step ${done}); going on after it`);
    else {
      // Only a landing that still merges copies: once main holds the merge, the branch's run is over, and its
      // `finishing` must not replace the record's `done`.
      const code = part === "session" ? await mergeClaim(root, id, deps) : ((copy ? copyForLanding(root, id, deps) : null) ?? (await mergeBranch(root, id, deps)));
      if (code !== null) return code;
      recordLanding(root, id, "merged", part);
    }
    return finishLanding(root, id, deps, done ?? "merged", part);
  } finally {
    lock.release();
  }
}

/** Whether the backlog's store says story `id` is `done`: a landing merged it before. */
function mainSaysDone(root: Checkout, id: string): boolean {
  return storeFor(root).story(storyId(id))?.life.status === "done";
}

/** Records the landing's last step done in story `id`'s record (`cloud-landing`, `session-landing`), while it has that part. */
function recordLanding(root: Checkout, id: string, landing: LandingStep, part: Part): void {
  sendPart(root, id, part, { kind: "landing", step: landing });
}

/** The commit `ref` names, read with `git rev-parse --verify` in `root`, or null when it names none. */
function commitOf(root: Checkout, deps: WatchDeps, ref: string): string | null {
  const read = deps.git(root, "rev-parse", "--verify", "-q", `${ref}^{commit}`);
  return read.ok && read.out.trim() !== "" ? read.out.trim() : null;
}

/**
 * Records `step` as about to run in story `id`'s record (`cloud-landing-begun`, `session-landing-begun`), with the commit
 * ids of `main` and of the branch's tip: for a cloud story the tip the record copied last, else `origin/run/<id>`; for
 * a claimed one the local `run/<id>`; else the tip of the step begun before. Null once recorded; else the reason
 * neither id reads, which the caller records as a stop.
 */
function beginStep(root: Checkout, id: string, deps: WatchDeps, step: LandingStep, part: Part): string | null {
  const held = partOf(root, id, part);
  if (held === null) return null;
  const main = commitOf(root, deps, MAIN_BRANCH);
  if (main === null) return `the landing's ${step} step was not begun: ${MAIN_BRANCH} names no commit`;
  const ref = part === "cloud" ? `origin/${runBranch(id)}` : runBranch(id);
  const tip = (part === "cloud" ? cloudOf(root, id)?.tip : undefined) ?? commitOf(root, deps, ref) ?? held.landingBegun?.tip ?? null;
  if (tip === null) return `the landing's ${step} step was not begun: ${runBranch(id)} has no tip in the record or on ${ref}`;
  sendPart(root, id, part, { kind: "landing-begun", step, main, tip, at: deps.now().toISOString() });
  return null;
}

/**
 * Whether `step`, begun in story `id`'s record (`landingBegun`) but not recorded done, is done in git: `merged` when
 * the tip it began with is in `main`; `pushed` when `origin`'s `main` is `main`; `branch-deleted` when `origin` has no
 * `run/<id>`. False when another step, or none, was begun, or when git does not say.
 */
function stepDone(root: Checkout, id: string, deps: WatchDeps, step: LandingStep, part: Part): boolean {
  const begun = partOf(root, id, part)?.landingBegun;
  if (begun?.step !== step) return false;
  if (step === "merged") return deps.git(root, "merge-base", "--is-ancestor", begun.tip, MAIN_BRANCH).ok;
  const remote = deps.git(root, "ls-remote", "origin", step === "pushed" ? `refs/heads/${MAIN_BRANCH}` : `refs/heads/${runBranch(id)}`);
  if (!remote.ok) return false;
  const head = remote.out.split("\n").find((l) => l.trim())?.split(/\s+/)[0] ?? null;
  if (step === "branch-deleted") return head === null;
  const main = commitOf(root, deps, MAIN_BRANCH);
  if (head === null || main === null) return false;
  return head === main || deps.git(root, "merge-base", "--is-ancestor", main, head).ok;
}

/**
 * The landing's steps after the merge, from the one after `done`: `git push origin main` (refused: exit 3, the story
 * kept in the cloud or claimed, with the step), the branch deleted on `origin` (a failure only logged; for a claimed
 * story only when `origin` has it), and the part dropped (`cloud-ended`, `session-ended`): exit 0. With `deps.push`
 * false, neither git step runs nor is recorded, and no backup is made: the part is dropped at once. Each step is recorded
 * as begun first (`beginStep`), and a step begun before that git says is done (`stepDone`) is recorded done without
 * running it again. A claimed story's landing then names its retro pack, when the fold brought one to `main`, and
 * backs the backlog's store up.
 */
function finishLanding(root: Checkout, id: string, deps: WatchDeps, done: LandingStep, part: Part): number {
  const say = (line: string) => deps.log(`${tag(part)}: ${id} ${line}`);
  const push = deps.push ?? true;
  if (!push) say(`pushes nothing (--no-push): ${MAIN_BRANCH} not pushed, ${runBranch(id)} not deleted on origin, the store not backed up`);
  else if (done === "merged") {
    if (stepDone(root, id, deps, "pushed", part)) say(`origin holds ${MAIN_BRANCH} already; not pushed again`);
    else {
      const begun = beginStep(root, id, deps, "pushed", part);
      if (begun !== null) return failed(root, id, deps, begun, part);
      const pushed = deps.git(root, "push", "origin", MAIN_BRANCH);
      if (!pushed.ok) return failed(root, id, deps, `git push origin ${MAIN_BRANCH} refused; the merge stays on the local ${MAIN_BRANCH}: ${pushed.out}`, part);
    }
    recordLanding(root, id, "pushed", part);
  }
  if (push && done !== "branch-deleted") {
    if (stepDone(root, id, deps, "branch-deleted", part)) say(`origin has no ${runBranch(id)} already; not deleted again`);
    else if (part === "session" && originLacks(root, id, deps)) say(`origin has no ${runBranch(id)}; nothing to delete there`);
    else {
      const begun = beginStep(root, id, deps, "branch-deleted", part);
      if (begun !== null) return failed(root, id, deps, begun, part);
      const deleted = deps.git(root, "push", "origin", "--delete", runBranch(id));
      if (!deleted.ok) say(`${runBranch(id)} not deleted on origin: ${deleted.out}`);
    }
    recordLanding(root, id, "branch-deleted", part);
  }
  const pushed = push ? `${MAIN_BRANCH} pushed` : `${MAIN_BRANCH} not pushed`;
  if (part === "cloud") {
    sendPart(root, id, part, { kind: "ended" });
    say(`landed: merged into ${MAIN_BRANCH}, ${pushed}, the story taken out of the cloud`);
    return 0;
  }
  sendPart(root, id, part, { kind: "ended" });
  const backup = push ? sessionDeps(deps).backup(root) : null;
  if (backup !== null) say(backup);
  say(`landed: merged into ${MAIN_BRANCH}, ${pushed}, the claim dropped`);
  const pack = join(root, retroPackRel(id));
  if (existsSync(pack)) say(`retro pack: ${pack}`);
  return 0;
}

/** Whether `origin` has no `run/<id>`, as `ls-remote` says; false when it cannot say. */
function originLacks(root: Checkout, id: string, deps: WatchDeps): boolean {
  const remote = deps.git(root, "ls-remote", "origin", `refs/heads/${runBranch(id)}`);
  return remote.ok && remote.out.trim() === "";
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
  const parsed = recordOfBranchFile(read.text, id, versionFor(root));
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
  const begun = beginStep(root, id, deps, "merged", "cloud");
  if (begun !== null) return failed(root, id, deps, begun);
  const made = deps.makeWorktree(id, cloud.tip);
  if (!made.ok) return failed(root, id, deps, `the run worktree from ${runBranch(id)} at ${cloud.tip.slice(0, 12)} was not added: ${made.out}`);
  const cleared = removeRunState(deps.worktree(id), id, deps.gitRaw);
  if (!cleared.ok) return failed(root, id, deps, cleared.out);
  deps.log(`watch: ${id} ${cleared.out}`);
  let stopped: string | null;
  try {
    stopped = await deps.merge(runOf(root, id), "watcher");
  } catch (e) {
    // A store at another version is no failed merge: nothing was written, and the watcher starts again on it.
    if (storeVersions(e) !== null) throw e;
    return failed(root, id, deps, `the merge failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return stopped === null ? null : failed(root, id, deps, stopped);
}

/** The landing deps only a claimed story's landing uses; throws when the caller gave none. */
function sessionDeps(deps: WatchDeps): SessionLandingDeps {
  if (deps.session === undefined) throw new Error("the landing of a claimed story needs its session deps");
  return deps.session;
}

/** The retro pack's path, relative to a checkout, as `retroPack` writes it and the fold copies it to `main`. */
const retroPackRel = (id: string): string => tmpRel("state", "full-runs", `${id}-retro-pack.md`);

/**
 * The merge of story `id`, which a session build claimed, from its run worktree and the local `run/<id>`
 * (docs/meta/procedures/session-builds.md#landing): refuses (exit 2) a story not claimed, parked, or
 * neither running nor finishing. A stop the runner's merge recorded in an earlier landing is cleared (`stop-cleared`),
 * as a resume clears one. A story still running has its build's cost recorded (`cost`), its retro gate and pack run
 * (`claimRetro`), and goes to `finishing` with its journal at the rebase, so the runner's merge runs no audit, retro or
 * optimize: the session runs the retro itself. Then the step recorded as begun (`beginStep`) and the runner's `merge`
 * as `session`, which rebases, verifies, closes the story on its branch, merges, folds the run state and removes the
 * worktree and `run/<id>`; a stop of it, or any failure, is recorded in the claim's `stop` (exit 3). Null once merged.
 */
async function mergeClaim(root: Checkout, id: string, deps: WatchDeps): Promise<number | null> {
  const build = sessionDeps(deps);
  const say = (line: string) => deps.log(`land: ${id} ${line}`);
  const record = storeFor(root).story(storyId(id));
  if (!record?.sessionBuild) {
    say("not landed: the story is not claimed");
    return 2;
  }
  for (const b of blockers(record, null)) {
    if (b.kind === "parked") {
      say(`not landed: its record is parked by ${b.park.by}`);
      return 2;
    }
    if (b.kind !== "stopped") continue;
    say(`clearing the stop an earlier landing met: ${b.stop.reason}`);
    const cleared = storeFor(root).apply({ kind: "stop-cleared", id }, "session");
    if (!cleared.ok) return failed(root, id, deps, cleared.refusal, "session");
  }
  const cwd = deps.worktree(id);
  const { life } = record;
  if (life.status === "running") {
    try {
      build.cost(root, id);
    } catch (e) { // fallback: the failure stops the landing through `failed`, with its message
      return failed(root, id, deps, `the build's cost was not recorded: ${e instanceof Error ? e.message : String(e)}`, "session");
    }
    await claimRetro(root, id, deps, cwd);
    const finishing = storeFor(root).apply({ kind: "finishing", id }, "session");
    if (!finishing.ok) return failed(root, id, deps, finishing.refusal, "session");
  } else if (life.status !== "finishing") {
    say(`not landed: its record says ${life.status}, not running or finishing`);
    return 2;
  }
  const now = storeFor(root).story(storyId(id))!.life;
  if (now.status === "finishing" && now.end === undefined) {
    // The journal at the rebase: the audit, the retro and the optimize are the session's, never the runner merge's.
    const main = commitOf(root, deps, MAIN_BRANCH);
    const tip = commitOf(root, deps, runBranch(id));
    if (main === null || tip === null) return failed(root, id, deps, `the merge was not begun: ${main === null ? MAIN_BRANCH : runBranch(id)} names no commit`, "session");
    const begun = storeFor(root).apply({ kind: "step-begun", id, step: "rebase", main, tip, at: deps.now().toISOString() }, "session");
    if (!begun.ok) return failed(root, id, deps, begun.refusal, "session");
  }
  say(`landing ${runBranch(id)} from ${relative(root, cwd).split(sep).join("/")}`);
  const begun = beginStep(root, id, deps, "merged", "session");
  if (begun !== null) return failed(root, id, deps, begun, "session");
  let stopped: string | null;
  try {
    stopped = await deps.merge(runOf(root, id), "session");
  } catch (e) {
    if (storeVersions(e) !== null) throw e;
    return failed(root, id, deps, `the merge failed: ${e instanceof Error ? e.message : String(e)}`, "session");
  }
  return stopped === null ? null : failed(root, id, deps, stopped, "session");
}

/**
 * The retro gate of claimed story `id` (`retroGate`, docs/meta/procedures/queues.md#the-retro-gate), with its build
 * counted as one phase, on its record's `spent` and stops, the phase reports in its run worktree `cwd`, whether it ran
 * far from its size (`retroSizes`), and the runner's `skipRetro` setting; the story's own `skipRetro` skips it. A story
 * that ran far from its size has the log name `resize-candidates` for the retro's resize step. When the gate runs the retro, the retro pack is
 * written in `cwd` (`retroPack`), where the merge's fold carries it to `main`; a pack that fails is logged, and the
 * retro gathers what it needs itself. Neither a skip nor a run is recorded: the session runs the retro.
 */
async function claimRetro(root: Checkout, id: string, deps: WatchDeps, cwd: RunCheckout): Promise<void> {
  const build = sessionDeps(deps);
  const say = (line: string) => deps.log(`land: ${id} ${line}`);
  const record = storeFor(root).story(storyId(id))!;
  if (record.skipRetro) return say("retro skipped (skipRetro on the story)");
  const { life } = record;
  const open = life.status === "done" ? null : life;
  const sizes = retroSizes(root, id, deps.now());
  const input = { phases: 1, spent: life.spent ?? [], stops: open?.stops ?? 0, carryover: open?.carryover !== undefined, reports: phaseReports(cwd, id), ranFar: sizes.ranFar };
  const verdict = retroGate(input, { skipRetro: build.skipRetro() });
  if (verdict.kind === "skip") return say(`retro skipped by the retro gate (${verdict.log})`);
  say(`the retro gate runs the retro (${verdict.why})`);
  if (sizes.ranFar) say(`ran far from its size: the retro resizes the stories like it from \`npm run backlog -- resize-candidates ${id}\``);
  const pack = await build.retroPack(id, cwd, record.sessionBuild?.claimed ?? null);
  if (pack === null) return say("no retro pack was written; the retro measures on its own");
  say(`retro pack written to ${pack} in the run worktree; the merge's fold brings it to ${join(root, pack)}`);
}

/** The phase reports of story `id` in the run worktree `cwd` (`tmp/state/full-runs/<id>-phase-<phase>.md`), as the retro gate reads them. */
function phaseReports(cwd: RunCheckout, id: string): GateReport[] {
  const dir = join(cwd, "tmp", "state", "full-runs");
  const prefix = `${id}-phase-`;
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.startsWith(prefix) && f.endsWith(".md"))
    .map((f) => {
      const text = readFileSync(join(dir, f), "utf8");
      return { phase: f.slice(prefix.length, -".md".length), outcome: reportOutcome(text), incidents: reportIncidents(text) };
    });
}

/**
 * `--land`: `landStory` after a copy of the branch's tip into the record, as the watcher makes one (`copyTip`). It is
 * refused (exit 2) while the story's pid file names a live watcher other than this process, which lands the story
 * itself, so two landings never race on the run worktree and the record; and refused (exit 2, not fired yet) for a
 * launch that never fired, a held one. It goes through the landing lock like the watcher. A story a session build
 * claimed lands from its claim instead (`mergeClaim`), with no copy: its branch is this clone's.
 */
export async function landByHand(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
  if (claimOf(root, id) !== null) return land(root, id, deps, false, "session");
  const cloud = cloudOf(root, id);
  if (cloud !== null && cloud.fired === null) {
    deps.log(`watch: ${id} not landed: not fired yet${cloud.held ? `, held for ${cloud.held.by.join(", ")}` : ""}`);
    return 2;
  }
  const watcher = replacedBy(root, id, deps.pid);
  if (watcher !== null) {
    deps.log(`watch: ${id} not landed: its watcher, pid ${watcher}, is alive and lands it; stop the watcher first to land by hand`);
    return 2;
  }
  return land(root, id, deps, true, "cloud");
}
