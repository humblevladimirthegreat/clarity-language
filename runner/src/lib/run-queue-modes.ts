/**
 * How a run of the queue runner goes, by mode: the local runner and a cloud session's single-story run (`RunMode`), the
 * cloud run's push and log limits, and how a slot ends early (`SlotEnd`) or the child asks for a reload (`RELOAD_EXIT`).
 */
import type { QueueRun } from "../run-queue.ts";
import { assertNever } from "./assert.ts";
import { type Backlog, type Story, type Readiness, readiness, cloudReadiness } from "./backlog.ts";
import { rebaseBeforePhase, rebaseOntoMain, merge, cloudFinish, mainMoved, optimizeMerged } from "./run-queue-phases.ts";
import type { SpentStep } from "./story-stage.ts";
import { asideDoneAfter, commitRunFiles } from "./run-queue-store.ts";
import { narrow } from "./run-queue-life.ts";
import { type PhaseName, runBranch } from "./plan-paths.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/**
 * How a slot ends other than by merging, thrown as a `SlotEnd`:
 * - `stop`: a runner stop is recorded and the run ends once no slot is busy;
 * - `story-stop`: a story stop is recorded on this story only; the runner goes on with the other slots and the next
 *   story, as after a park (`StopScope`);
 * - `parked`: the story waits on a user decision, and the runner goes on with the next one;
 * - `reload`: at a phase boundary the settings ask for a reload; nothing is half done and no stop is recorded;
 * - `no-stories-left`: at a step boundary the runner's own count of merges has brought `stories` to 0; the run ends
 *   there, no stop recorded;
 * - `requested`: at a step boundary `stories` reads 0 for another reason (a `--stop`, the runner UI, a hand edit, or a
 *   signal); the run ends there as for `no-stories-left`, no stop recorded;
 * - `halted`: at a boundary in one slot once a stop in another ends the run; the state is saved, no stop recorded;
 * - `held`: at a boundary the story is held for another under way; it gives up its slot and waits off it, no stop recorded;
 * - `skipped`: the story turned out not ready to plan; no stop or park is recorded, and `next` checks its readiness
 *   again at the next pick.
 */
type SlotEndKind = "stop" | "story-stop" | "parked" | "reload" | "no-stories-left" | "requested" | "halted" | "yielded" | "skipped";

/**
 * How far a recorded stop reaches (runner/docs/stops.md#stops): `story` ends only its own slot, and the
 * runner goes on; `runner` ends every slot at its next boundary and the run. Each `QueueRun.stop` call names one.
 */
export type StopScope = "story" | "runner";

/** The control-flow error that ends a slot's `advance` early, with how it ended (`SlotEndKind`). */
export class SlotEnd extends Error {
  readonly kind: SlotEndKind;
  constructor(kind: SlotEndKind, message: string = kind) {
    super(message);
    this.kind = kind;
  }
}

/** The child's exit code that asks the launcher to start the runner again, on the code as it now stands. */
export const RELOAD_EXIT = 75;

/** In a cloud run (`CloudMode`), how often the push at the end and a stop's push are retried, and how far apart. */
export const PUSH_RETRIES = 3;
export const PUSH_PAUSE_MS = 5000;

/** The most runner log lines a cloud run keeps in its story's log file on the branch (`runLogFile`). */
export const CLOUD_LOG_LINES = 200;

/**
 * Each step the local runner and a cloud session's single-story run take differently, decided in one place for each
 * mode (`LocalMode`, `CloudMode`), so a new step that differs between them has to be decided in both.
 */
export interface RunMode {
  /** The story to take up next, or null when none is. */
  pick(tr: QueueRun, backlog: Backlog): string | null;
  /** Whether a `fill` now would start a story in a free slot, read without logging: the wake of `QueueRun.raised`. */
  mayStart(tr: QueueRun, backlog: Backlog): boolean;
  /**
   * The run's exit when `pick` gives no story and no slot is busy, or null when the run idles (`QueueRun.noneReady`):
   * `block` is why no room is left under `parallel` (`roomBlock`), null when a pick ran.
   */
  none(tr: QueueRun, backlog: Backlog, block: string | null): number | null;
  /**
   * Whether the run idles when nothing may start, and counts room under `parallel` (`roomOf`): the local runner's
   * queue does; a cloud run is its one story and ends after it.
   */
  readonly idles: boolean;
  /** The run's exit once a slot ended, as `ok` or by `error`; null when the loop handles the end and goes on. */
  exit(ok: boolean, error: unknown): number | null;
  /** Whether story `spec` is ready to plan. */
  readiness(backlog: Backlog, spec: Story): Readiness;
  /** Whether the run may write story `id`'s record from its checkout. */
  mayWriteState(id: string): boolean;
  /** The story whose log file on the branch takes each log line (`QueueRun.copyLine`); null while none does. */
  logStory(): string | null;
  /**
   * Whether a story taken up again before its run started rebases its run branch onto a main that moved (`startRun`):
   * the local runner's does; a cloud session's leaves it to the rebase before its first phase (`rebaseBeforePhase`).
   */
  readonly rebasesAtStart: boolean;
  /** Whether a story stop ends only its own slot (`StopScope`); false where the run is its one story, so every stop is the runner's. */
  readonly storyStops: boolean;
  /** The rebase onto main before phase `phase` starts, when it is a fresh phase and not a rest. */
  rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: PhaseName): Promise<void>;
  /** The rebase onto main on taking up a parked story, measured as `step`, before its phase's rest reads the answers `decide` committed on main (`carryDecision`). */
  rebaseOnResume(tr: QueueRun, id: string, cwd: string, step: SpentStep): Promise<void>;
  /**
   * Commits, on the run branch, what the runner itself wrote in the run tree: right before `git rebase`, which refuses a
   * tree with a tracked file changed (`rebaseOntoMain`). The local runner writes none of its files there.
   */
  commitOwnFiles(tr: QueueRun, id: string): void;
  /** At the end of each pass of a phase, once the state names the phase to run next. */
  phaseEnded(tr: QueueRun, id: string): Promise<void>;
  /** Commits the run's record and log on `run/<id>` and pushes it; a `final` push is the push at the end or a stop's. True when both went through. */
  push(tr: QueueRun, id: string, final?: boolean): boolean;
  /** The step at `finishing`. */
  finishEnd(tr: QueueRun, id: string): Promise<void>;
}

/** The local runner: the backlog's stories, each rebased onto main as it goes and merged at `finishing`; nothing is pushed. */
export class LocalMode implements RunMode {
  readonly rebasesAtStart = true;
  readonly storyStops = true;
  readonly idles = true;
  pick(tr: QueueRun, backlog: Backlog): string | null {
    return tr.pickNext(backlog);
  }
  mayStart(tr: QueueRun, backlog: Backlog): boolean {
    return tr.mayStart(backlog);
  }
  none(tr: QueueRun, backlog: Backlog, block: string | null): null {
    return tr.noneReady(backlog, block);
  }
  exit(): null {
    return null;
  }
  readiness(backlog: Backlog, spec: Story): Readiness {
    return readiness(backlog, spec);
  }
  mayWriteState(): boolean {
    return true;
  }
  logStory(): null {
    return null;
  }
  rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: PhaseName): Promise<void> {
    return rebaseBeforePhase(tr, id, cwd, phase);
  }
  async rebaseOnResume(tr: QueueRun, id: string, cwd: string, step: SpentStep): Promise<void> {
    await rebaseOntoMain(tr, id, cwd, step);
  }
  commitOwnFiles(): void {}
  async phaseEnded(): Promise<void> {}
  push(): boolean {
    return true;
  }
  /** The merge, then the optimize on `main` (`optimizeMerged`); a cloud session's watcher runs its own after the landing. */
  async finishEnd(tr: QueueRun, id: string): Promise<void> {
    await merge(tr, id, { optimize: true });
    await optimizeMerged(tr, id);
  }
}

/** Why git refused a push, on one line: its first line past `To <url>`, which heads a rejected ref and says where, not why. */
function pushRefusal(out: string): string {
  const lines = out.trim().split("\n");
  return (lines.find((line) => !line.startsWith("To ")) ?? lines[0]!).trim();
}

/**
 * The single-story mode of a cloud session (`cloud-runs.md#in-the-session`):
 * the one story `id`, which `pick` takes up once whatever its status; the run ends after it, each step is pushed, and
 * `finishing` ends in `cloudFinish` instead of a merge. Before each fresh phase and a parked story's rest it brings
 * `origin/main` in by a rebase (`rebaseOntoOriginMain`), and the push after one that rewrote the branch is `--force-with-lease`, never `--force`.
 */
export class CloudMode implements RunMode {
  readonly rebasesAtStart = false;
  readonly storyStops = false;
  readonly idles = false;
  /** The story's id once `pick` took it up: each log line is copied into its log file on the branch. */
  private taken: string | null = null;
  /** True once the push at the end or a stop's push failed after its retries: the run then exits 1. */
  private pushFailed = false;
  /**
   * Set from the start of a rebase that may rewrite the branch, and kept once one has, until a push goes through: the
   * tip `origin` held before it (empty when it held none), which each push takes as its lease
   * (`--force-with-lease=run/<id>:<tip>`).
   */
  private lease: string | null = null;
  /** The run worktree while the rebase before a phase runs: a push then, a stop's, first aborts a rebase left in progress there. */
  private rebasing: string | null = null;
  constructor(readonly id: string) {}

  /** The story while it is not `done`, whatever its status and whatever `next` says, and nothing once it was taken up. */
  pick(_tr: QueueRun, backlog: Backlog): string | null {
    const spec = this.taken !== null ? undefined : backlog.stories.find((s) => s.id === this.id && s.status !== "done");
    if (!spec) return null;
    this.taken = spec.id;
    return spec.id;
  }

  /** Never: the run is its one story, taken up at the first `fill`. */
  mayStart(): boolean {
    return false;
  }

  /** Nothing to run: 0 when the story is done, 1 when the backlog has no such story. */
  none(tr: QueueRun, backlog: Backlog): number {
    if (backlog.stories.some((s) => s.id === this.id)) {
      tr.deps.log(`run-queue: ${this.id} is done; nothing to run`);
      return 0;
    }
    tr.deps.log(`run-queue: no story ${this.id} in the backlog`);
    return 1;
  }

  /**
   * The run's exit once its story's slot ends: 0 when it reached `finishing` and `cloudFinish` ran, or the stories
   * limit's count ended it; 3 when it stopped, parked, or was stopped on request (a signal, the session ending, or a
   * `stories` 0 the runner did not write), so a stop on request never reads as a finished story; 1 when the push at the
   * end or a stop's push failed. No story is counted off the settings.
   */
  exit(ok: boolean, error: unknown): number {
    let exit: number;
    if (ok) exit = 0;
    else if (!(error instanceof SlotEnd)) throw error;
    else {
      switch (error.kind) {
        case "stop":
        case "story-stop":
        case "parked":
        case "requested":
        case "halted":
        case "yielded":
        case "skipped":
          exit = 3;
          break;
        case "reload":
          exit = RELOAD_EXIT;
          break;
        case "no-stories-left":
          exit = 0;
          break;
        default:
          return assertNever(error.kind, "slot end");
      }
    }
    return this.pushFailed ? 1 : exit;
  }

  /** The story needs no priority, as its launch does not, and waits on no story whose file is among the done ones (`asideDoneAfter`). */
  readiness(backlog: Backlog, spec: Story): Readiness {
    return asideDoneAfter(backlog.root, spec, cloudReadiness(backlog, spec));
  }

  /** Only its own story's: its checkout is the run's, where another story's record file left changed would block the run as dirty. */
  mayWriteState(id: string): boolean {
    return id === this.id;
  }

  logStory(): string | null {
    return this.taken;
  }

  /**
   * The rebase between phases in a cloud session (`cloud-runs.md#in-the-session`), before a fresh phase and never a
   * rest, whose leaves' worktrees may still branch from the old commits (`rebaseOntoOriginMain`).
   */
  async rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: PhaseName): Promise<void> {
    if (narrow(tr.get(id), "running").life.rest) return;
    await this.rebaseOntoOriginMain(tr, id, cwd, `before phase ${phase}`, () => rebaseBeforePhase(tr, id, cwd, phase));
  }

  /** The rebase before a parked story's rest (`carryDecision`), as before a fresh phase (`rebaseOntoOriginMain`): `decide` committed the answers the rest reads on `origin/main`. */
  async rebaseOnResume(tr: QueueRun, id: string, cwd: string, step: SpentStep): Promise<void> {
    await this.rebaseOntoOriginMain(tr, id, cwd, `for the ${step}`, () => rebaseOntoMain(tr, id, cwd, step));
  }

  /**
   * Brings `origin/main` into the run branch by `rebase`, the local runner's (`cloud-runs.md#in-the-session`).
   * `git fetch origin main:main` first brings the clone's main to `origin/main` (the clone's HEAD is `run/<id>`, never
   * main, and the fetch refuses a main that would not fast-forward), so the rebase, its run merger and every later
   * `--since main` read the main the story lands on; a failed fetch is logged, with `before` saying when, and the
   * rebase waits for a later phase, as for a dirty tree. When main moved, the record and the log are committed first,
   * since the store writes them in the tree and only the phase's own changes may hold the rebase off; what the store
   * writes of the rebase's start is committed right before git's own rebase (`commitOwnFiles`). From then on each
   * push takes a lease on the tip `origin` held before (`lease`), a stop's pushed from inside the rebase included; it is
   * kept once the rebase has moved the branch's tip, the first such rebase's until a push goes through, and dropped
   * again when the tip did not move (the rebase waited for a dirty tree).
   */
  private async rebaseOntoOriginMain(tr: QueueRun, id: string, cwd: string, before: string, rebase: () => Promise<unknown>): Promise<void> {
    const branch = runBranch(id);
    const git = (...args: string[]) => tr.deps.git(tr.deps.root, ...args);
    const fetched = git("fetch", "origin", `${MAIN_BRANCH}:${MAIN_BRANCH}`);
    if (!fetched.ok) {
      tr.deps.log(`run-queue: ${id} git fetch origin ${MAIN_BRANCH}:${MAIN_BRANCH} failed ${before}; the rebase waits for a later phase: ${fetched.out.trim().split("\n")[0] ?? ""}`);
      return;
    }
    if (!mainMoved(tr, id)) return;
    this.commitOwnFiles(tr, id);
    const tip = (): string => git("rev-parse", "--verify", "--quiet", branch).out;
    const was = tip();
    const held = git("rev-parse", "--verify", "--quiet", `refs/remotes/origin/${branch}`);
    const leased = this.lease === null;
    this.lease ??= held.ok ? held.out : "";
    this.rebasing = cwd;
    try {
      await rebase();
    } finally {
      this.rebasing = null;
    }
    if (tip() !== was) tr.deps.log(`run-queue: ${id} the rebase rewrote ${branch}; its next push is --force-with-lease on ${this.lease === "" ? "no branch on origin" : this.lease.slice(0, 12)}`);
    else if (leased) this.lease = null;
  }

  /** Commits the story's record and log, the two tracked files a cloud run writes in its tree. A failure is logged, and the rebase then says what holds it off. */
  commitOwnFiles(tr: QueueRun, id: string): void {
    const uncommitted = commitRunFiles((at, ...args) => tr.deps.git(at, ...args), tr.deps.worktree(id), id);
    if (uncommitted !== null) tr.deps.log(`run-queue: committing ${id}'s record on ${runBranch(id)} before the rebase failed: ${uncommitted.split("\n")[0] ?? ""}`);
  }

  /** Pushes, so a lost session loses at most one phase. */
  async phaseEnded(tr: QueueRun, id: string): Promise<void> {
    this.push(tr, id);
  }

  /**
   * Writes the waiting log lines, commits the story's record and log in the run tree when either changed, then pushes:
   * `git push origin run/<id>`, or while a rebase may have rewritten the branch `git push --force-with-lease=run/<id>:<tip>`
   * on the tip `origin` held before it (`lease`), never `--force`, so a tip someone else pushed since is refused, not
   * overwritten. A push from inside the rebase before a phase (a stop's) first aborts a rebase its run merger left in
   * progress, which never moved the branch, so the record commits on the branch's tip. A failed commit or push is
   * logged and the run goes on. A `final` push is retried `PUSH_RETRIES` times, `PUSH_PAUSE_MS` apart, and when the
   * last try fails too, or the commit failed, the run exits 1.
   */
  push(tr: QueueRun, id: string, final = false): boolean {
    tr.flush(id);
    const branch = runBranch(id);
    if (this.rebasing !== null) {
      // With no rebase in progress the abort changes nothing, and its failure says nothing more.
      void tr.deps.git(this.rebasing, "rebase", "--abort");
    }
    const uncommitted = commitRunFiles((at, ...args) => tr.deps.git(at, ...args), tr.deps.worktree(id), id);
    if (uncommitted !== null) tr.deps.log(`run-queue: committing ${id}'s record on ${branch} failed: ${uncommitted.split("\n")[0] ?? ""}`);
    const args = this.lease === null ? ["push", "origin", branch] : ["push", `--force-with-lease=${branch}:${this.lease}`, "origin", branch];
    const retries = final ? PUSH_RETRIES : 0;
    let pushed = false;
    for (let attempt = 0; !pushed; attempt++) {
      const r = tr.deps.git(tr.deps.root, ...args);
      pushed = r.ok;
      if (pushed) continue;
      tr.deps.log(`run-queue: push failed: ${pushRefusal(r.out)}`);
      if (attempt >= retries) break;
      tr.deps.pause(PUSH_PAUSE_MS);
    }
    if (pushed) this.lease = null;
    const ok = pushed && uncommitted === null;
    if (final && !ok) this.pushFailed = true;
    return ok;
  }

  finishEnd(tr: QueueRun, id: string): Promise<void> {
    return cloudFinish(tr, id);
  }
}
