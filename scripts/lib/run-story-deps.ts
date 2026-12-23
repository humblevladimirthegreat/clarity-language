// The cloud's `Deps` for `npm run run-story -- --in-cloud` (`cloud-runs.md#in-the-session`): one checkout, the
// clone, is both the main checkout and the run worktree. `worktree(id)` is the clone's root and `makeWorktree` checks
// out `run/<id>` there, from the existing `origin/run/<id>` (a re-fire after a lost session) or else from
// `origin/main`, so every commit the runner makes lands on `run/<id>`. The clone's store holds no runner settings: the
// limits are the settings `cloudLimits` builds once at start, and a stop in the cloud is the session ending (SIGTERM). `runInCloud` is
// the mode itself: the payload's checks, the setup, the checkout, and the runner's single-story run.
import { existsSync } from "node:fs";
import { join, relative } from "node:path";

import { readRequired } from "../../src/fs-required.ts";
import { type Deps, QueueRun } from "../run-queue.ts";
import { type Checkout, cloneCheckouts } from "./checkouts.ts";
import { parseStoryFile, type StoryFile } from "./backlog-files.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { openBranchStore } from "./backlog-store-branch.ts";
import { type BacklogStore, forgetStore, provideStore, versionFor } from "./backlog-store-for.ts";
import { lockDrift } from "./node-modules-sync.ts";
import { runBranch, runRecordFile, STORIES_DIR, storyFile, storyId } from "./plan-paths.ts";
import { queueDeps, ownSettings } from "./run-queue-deps.ts";
import type { GitResult, GitRun } from "./git-run.ts";
import { NO_RUN_KEYS, NO_STANDING, type RunnerSettings } from "./run-queue-settings.ts";
import { DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX, defaultCeiling } from "./run-queue-state.ts";
import { PAYLOAD_PATTERN } from "./run-story-fire.ts";
import { unitCap } from "./unit-cap.ts";

/**
 * Checks out `run/<id>` in the clone `root`: after `git fetch origin`, from `origin/run/<id>` when the branch is on
 * `origin`, else from `origin/main`. When `HEAD` is already `run/<id>`, returns ok and changes nothing.
 */
export function checkoutRun(root: Checkout, id: string, git: Deps["git"]): GitResult {
  const branch = runBranch(id);
  const head = git(root, "symbolic-ref", "--quiet", "--short", "HEAD");
  if (head.ok && head.out === branch) return { ok: true, out: `on ${branch}` };
  const fetched = git(root, "fetch", "origin");
  if (!fetched.ok) return fetched;
  const remote = `origin/${branch}`;
  const from = git(root, "rev-parse", "--verify", "--quiet", remote).ok ? remote : "origin/main";
  return git(root, "checkout", "-B", branch, from);
}

let sigterm = false;

/** Sets the flag the cloud's `stopRequested` reads on the first SIGTERM, the session ending. */
export function catchSigterm(): void {
  process.once("SIGTERM", () => {
    sigterm = true;
  });
}

/**
 * The runner's `Deps` (`queueDeps`) for the clone `root` running story `id` alone: the clone is the worktree, the
 * settings are `settings` and never written (`ownSettings`), no lock is told of merges or stories, and the runner's own code is not
 * watched, since nothing in the cloud reloads. `git` is the git the run uses, the runner's own when left out, and `cap`
 * the leaf cap, this machine's (`unitCap`) when left out.
 */
export function cloudDeps(clone: string, id: string, settings: RunnerSettings, git?: GitRun, cap: number = unitCap()): Deps {
  const { main: root, run } = cloneCheckouts(clone);
  const deps = queueDeps(root, { merged: () => {}, stories: () => {}, step: () => {}, staleCode: () => {}, phaseStart: () => {}, mergeWait: () => {}, stopAfter: () => {}, stopRequested: () => sigterm, unitCap: cap });
  const runGit = git ?? deps.git;
  return {
    ...deps,
    git: runGit,
    worktree: () => run,
    makeWorktree: (story) => checkoutRun(root, story, runGit),
    ...ownSettings(settings),
    merged: () => {},
    stories: () => {},
    step: () => {},
    staleCode: () => {},
    phaseStart: () => {},
    mergeWait: () => {},
    stopAfter: () => {},
    runnerCode: () => [],
    stopRequested: () => sigterm,
  };
}

/** The settings of a cloud run: the window's `ceiling`, one story, every standing key its default, and `transport` `process`, since the cloud has no driver session. */
export function cloudLimits(ceiling: number): RunnerSettings {
  return { ...NO_STANDING, ...NO_RUN_KEYS, ceiling, stories: 1, transport: "process" };
}

/** True when the clone `root` has no `node_modules` or one out of step with its lockfile (`lockDrift`), so `npm ci` runs first. */
export function needsInstall(root: Checkout): boolean {
  return !existsSync(join(root, "node_modules")) || lockDrift(root).stale;
}

/** True when story `id` is in the backlog of `root` (`docs/backlog/stories/<id>.md`). */
export function storyExists(root: Checkout, id: string): boolean {
  return existsSync(join(root, STORIES_DIR, `${id}.md`));
}

/** Story `id`'s file in `root`, whatever state it holds or does not; throws naming the file when it cannot be read or parsed. */
function storyFileOf(root: Checkout, id: string): StoryFile {
  const file = storyFile(root, id);
  const text = readRequired(file);
  try {
    return parseStoryFile(storyId(id), text, false).file;
  } catch (e) {
    throw new Error(`${file}: the story file does not parse: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
  }
}

/** True when story `id` of `root` is marked cloud-safe (`"cloud": true`); throws when its file cannot be read or parsed. */
export function storyCloudSafe(root: Checkout, id: string): boolean {
  return storyFileOf(root, id).cloud === true;
}

/** True when story `id` of `root` is a refill (its `kind` is `REFILL_KIND`); throws when its file cannot be read or parsed. */
export function storyRefill(root: Checkout, id: string): boolean {
  return storyFileOf(root, id).kind === REFILL_KIND;
}

/** What `runInCloud` drives, so tests can stand in for git, the install, the reading and the run. */
export type CloudRunDeps = {
  git: Deps["git"];
  /** Runs `npm ci` in `root`; false when it fails. */
  install(root: string): boolean;
  usage: Deps["usage"];
  log(line: string): void;
  /** The leaf cap of the run's deps: this machine's (`unitCap`) when not given. */
  unitCap?: number;
  /** Runs the story: `new QueueRun(deps, options).run()` when not given. */
  run?(deps: Deps, options: { resume: true; single: string; defaultCeiling: number }): Promise<number>;
};

/**
 * `npm run run-story -- --in-cloud <id> [--ceiling N]` in the clone `root` (`cloud-runs.md#in-the-session`). The
 * payload is untrusted, so before anything else the line must match `PAYLOAD_PATTERN` and name a story in the
 * backlog, else it is refused with `payload rejected` and exit 2; a refill (`storyRefill`), even one marked cloud-safe,
 * and a story not marked cloud-safe (`"cloud": true`) are refused with exit 2 too. Then `npm ci` when `node_modules` is missing or out of step with the lockfile, and
 * `run/<id>` checked out (`checkoutRun`); a failure of either exits 1. The ceiling is `--ceiling`, else the runner's
 * default from a reading taken now. The run is the runner's single-story mode with `--resume` semantics, so a re-fire
 * after a lost session clears and logs a recorded stop and carries on from the branch.
 *
 * The run's backlog store is the record file on the branch (`runRecordFile`), opened after the checkout and provided
 * for `root` in this process alone; the clone's own store is never opened. A branch with no record file, or one that
 * does not open (another version than this code, no dump, a record the rules refuse), is logged in one line and exits
 * 2 before any reading or run. The store is closed and forgotten when the run ends.
 */
export async function runInCloud(root: Checkout, args: { id: string; ceiling: number | null }, deps: CloudRunDeps): Promise<number> {
  const { id } = args;
  const line = args.ceiling === null ? id : `${id} --ceiling ${args.ceiling}`;
  const refusal = !PAYLOAD_PATTERN.test(line) ? "it does not match the payload's pattern" : !storyExists(root, id) ? `no story ${STORIES_DIR}/${id}.md` : null;
  if (refusal !== null) {
    deps.log(`run-story: payload rejected: ${JSON.stringify(line)}: ${refusal}`);
    return 2;
  }
  if (storyRefill(root, id)) {
    deps.log(`run-story: ${id}: a refill never runs in the cloud; not run`);
    return 2;
  }
  if (!storyCloudSafe(root, id)) {
    deps.log(`run-story: ${id} is not marked cloud-safe ("cloud": true in its frontmatter); not run`);
    return 2;
  }
  if (needsInstall(root)) {
    deps.log("run-story: node_modules missing or out of step with package-lock.json, running npm ci");
    if (!deps.install(root)) {
      deps.log("run-story: npm ci failed");
      return 1;
    }
  }
  const branch = runBranch(id);
  const checkout = checkoutRun(root, id, deps.git);
  if (!checkout.ok) {
    deps.log(`run-story: could not check out ${branch}: ${checkout.out}`);
    return 1;
  }
  const file = runRecordFile(root, id);
  let store: BacklogStore;
  try {
    store = openBranchStore(file, { version: versionFor(root) });
  } catch (e) { // fallback: the failure is logged with its message and the run exits 2
    const at = relative(root, file);
    if (!existsSync(file)) deps.log(`run-story: ${id}: ${branch} holds no record file ${at}: the launch seeds it when it pushes the branch; not run`);
    else deps.log(`run-story: ${id}: the record file of ${branch} does not open: ${(e instanceof Error ? e.message : String(e)).replace(file, at)}; not run`);
    return 2;
  }
  provideStore(root, store);
  try {
    return await runWithStore(root, args, deps);
  } finally {
    forgetStore(root);
    store.close();
  }
}

/** The rest of `runInCloud`, once the branch's record file is the store of `root`: the ceiling, then the story's run. */
async function runWithStore(root: Checkout, args: { id: string; ceiling: number | null }, deps: CloudRunDeps): Promise<number> {
  const { id } = args;
  const branch = runBranch(id);
  let ceiling: number;
  let why: string;
  if (args.ceiling !== null) [ceiling, why] = [args.ceiling, "--ceiling"];
  else {
    const reading = deps.usage(root, "cloud launch");
    ceiling = defaultCeiling(reading?.used ?? null);
    why = reading ? `7d ${reading.used}% at start + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%` : `no usage reading at start, so ${DEFAULT_CEILING_MAX}%`;
  }
  deps.log(`run-story: ${id} in the cloud on ${branch}, ceiling ${ceiling}% (${why})`);
  const options = { resume: true as const, single: id, defaultCeiling: ceiling };
  const base = cloudDeps(root, id, cloudLimits(ceiling), undefined, deps.unitCap);
  return deps.run ? deps.run(base, options) : new QueueRun(base, options).run();
}
