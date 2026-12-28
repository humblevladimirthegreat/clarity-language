// A session build's claim on a story (docs/meta/procedures/session-builds.md,
// docs/meta/procedures/cloud-runs.md#a-session-build-claim): `npm run run-story -- <id> --session` with
// `--force "<reason>"`, `--again`, `--footprint <paths…>`, `--stop` or `--release`. The claim checks the story as the
// cloud launch does, runs the doctor, runs the slot checks against every story under way and refuses on a block
// (exit 2, the blocking stories grouped by kind) unless the user's `--force` passes it, makes and seeds the run
// worktree, does a refill's take-up commit, and writes the record's `sessionBuild` part (`session-claimed`, writer `session`),
// then says in one line when the claim leaves the runner no room, which ends nothing (`noRoomLine`).
// The other modes read or write that part: `--again` adds a session to a stopped claim, `--footprint` warns of overlaps
// with the stories under way, `--stop` and `--release` record the build's cost (`recordSessionBuildCost`) and then mark the
// claim stopped or drop it. A release of a claim with no commits puts the story back to `todo` and removes its worktree and
// branch; one with commits and no handoff, or with no commits and uncommitted work, is refused. The landing (`<id> --land`)
// is run-story-land.ts's.
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { type Backlog, loadBacklog, type Story } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { pickSettings, roomOf } from "./backlog-queue.ts";
import { underWayAt } from "./backlog-views.ts";
import { doctor, type DoctorLine } from "./backlog-doctor.ts";
import type { Forced, SessionBuild } from "./backlog-record.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import type { Checkout } from "./checkouts.ts";
import { runCheckout } from "./checkouts.ts";
import { type GitResult, type GitRun, git as gitRun } from "./git-run.ts";
import { statusEntries } from "./git-status.ts";
import { mainCheckoutRoot } from "./heavy-lock.mjs";
import { readProjectSettings } from "./project-settings.ts";
import { realSetup, setupLog, syncCheckout } from "./setup-sync.ts";
import { PLANS_ACTIVE_DIR, runBranch, storyId } from "./plan-paths.ts";
import { pruneRefillSource } from "./run-queue-planning.ts";
import { makeWorktree, readUsage, worktreePath } from "./run-queue-procs.ts";
import { alone, footprint, mergeSafePatterns, overlapPaths, slotBlockers } from "./run-queue-slots.ts";
import { stepReading, type StepReading } from "./run-queue-state.ts";
import { activityText, ago, claimOf, claimView, type ClaimReadOptions } from "./run-story-claim.ts";
import { cloudOf, isHeld } from "./run-story-cloud.ts";
import { recordSessionBuildCost } from "./run-story-cost.ts";
import { launchBlock, underWayBeside } from "./run-story-launch.ts";
import { isRunning, readLock } from "./runner-lock.ts";
import { MAIN_BRANCH } from "./this-project.ts";
import { repoProjectDirs } from "./token-report-story.ts";

/** What `run-story <id> --session` does: claim, `--again`, `--footprint`, `--stop` or `--release`. */
export type SessionBuildAction = "claim" | "again" | "footprint" | "stop" | "release";

/** One `run-story <id> --session …` call: `force` the user's reason (claim and `--again` only), `paths` the footprint's. */
export type SessionBuildArgs = { mode: "session"; id: string; action: SessionBuildAction; force: string | null; paths: string[] };

/** The environment variable through which the session hook (`runner/src/hooks/inject-run-story-session.mjs`) hands `run-story --session` the calling session's id. */
export const SESSION_ENV = "RUN_STORY_SESSION";

/** What the claim's commands read and run outside the store, each replaceable in a test. */
export type SessionBuildDeps = {
  git: GitRun;
  /** Makes and seeds story `id`'s run worktree on `run/<id>` (`makeWorktree`); a worktree already there is kept. */
  makeWorktree(id: string): GitResult;
  /** Brings the worktree's packages in step with its lockfile; null, or why it failed. */
  sync(id: string, worktree: string): Promise<string | null>;
  /** The doctor's lines for the whole backlog. */
  doctor(): DoctorLine[];
  /** A fresh 7-day window reading labelled `label`; null when it fails. */
  reading(label: string): StepReading | null;
  /** The calling session's id, or why it cannot be told (`sessionId`). */
  session(): string | { why: string };
  /** Records the build's cost since its last entry (`recordSessionBuildCost`). */
  cost(id: string): void;
  /** What a release finds of story `id`'s build: its run branch's work (`runWork`). */
  runWork(id: string): RunWork;
  /** Removes story `id`'s run worktree and `run/<id>`, each when there; null, or why git refused. */
  removeRun(id: string): string | null;
  now(): Date;
  log(line: string): void;
  /** The transcripts' activity reads, for the refusal's lines about a claim. */
  claimRead?: ClaimReadOptions;
};

/**
 * The calling session's id, from `RUN_STORY_SESSION`, which the session hook sets on a claim run as a lone command;
 * or why there is none: the variable is unset, or names no transcript (`<id>.jsonl`) in this repo's project folders
 * (`repoProjectDirs` of the main checkout `mainRoot`). Nothing else is read: a guess could name another session.
 */
export function sessionId(mainRoot: string, env: NodeJS.ProcessEnv = process.env, projects?: string): string | { why: string } {
  const given = env[SESSION_ENV]?.trim();
  if (!given) {
    return {
      why: `${SESSION_ENV} is unset: in a Claude Code session the session hook (runner/src/hooks/inject-run-story-session.mjs) sets it when the claim is the whole command (no cd, pipe or redirect); from a terminal, set it to the id of the session that builds the story`,
    };
  }
  const dirs = repoProjectDirs(mainRoot, projects);
  if (!dirs.some((dir) => existsSync(join(dir, `${given}.jsonl`)))) {
    return { why: `${SESSION_ENV}=${given} names no session of this repo: there is no ${given}.jsonl under ${dirs[0] ?? "~/.claude/projects/"}` };
  }
  return given;
}

/**
 * A claimed build's work, as a release reads it: the subjects of the commits on `run/<id>` that `main` lacks, less a
 * refill's take-up commit; the uncommitted paths of its worktree (`statusEntries`, ignored files left out); and
 * whether it has a handoff.
 */
export type RunWork = { commits: string[]; uncommitted: string[]; handoff: boolean };

/** `runWork` read with git in the main checkout `root`: a branch or worktree that is not there holds no work. */
export function readRunWork(root: Checkout, id: string, git: GitRun): RunWork {
  const branch = runBranch(id);
  let commits: string[] = [];
  if (git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok) {
    const log = git(root, "log", "--format=%s", `${MAIN_BRANCH}..${branch}`);
    if (!log.ok) throw new Error(`git log ${MAIN_BRANCH}..${branch} failed: ${log.out}`);
    commits = log.out.split("\n").filter((s) => s && !s.startsWith(`${id}: refill source pruned of `));
  }
  const wt = worktreePath(id, root);
  const uncommitted = existsSync(wt) ? statusEntries(wt, git).map((e) => e.path) : [];
  return { commits, uncommitted, handoff: handoffOf(root, id, git) !== null };
}

/**
 * Removes story `id`'s run worktree and its branch, as the runner's cleanup after a merge does; null, or why git refused.
 * Git, not the disk, says whether the worktree is there: one whose folder went by hand is still registered.
 */
export function removeRun(root: Checkout, id: string, git: GitRun): string | null {
  const wt = worktreePath(id, root);
  const branch = runBranch(id);
  const list = git(root, "worktree", "list", "--porcelain");
  if (!list.ok) return `git worktree list refused: ${list.out}`;
  const registered = list.out.split("\n").includes(`worktree ${wt}`);
  // `-D`: the branch holds no work (a refill's take-up commit at most), which `main` need not hold.
  const steps = [...(registered ? [["worktree", "remove", wt]] : []), ...(git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok ? [["branch", "-D", branch]] : [])];
  for (const args of steps) {
    const r = git(root, ...args);
    if (!r.ok) return `git ${args.join(" ")} refused: ${r.out}`;
  }
  return null;
}

/** The real deps for the main checkout `root`. */
export function sessionBuildDeps(root: Checkout): SessionBuildDeps {
  const log = (line: string) => console.log(line);
  return {
    git: gitRun,
    makeWorktree: (id) => makeWorktree(id, root, runBranch(id)),
    sync: async (id, worktree) => {
      const synced = await syncCheckout({ log, project: () => readProjectSettings(root), setup: realSetup }, `run-queue: ${id}`, worktree, setupLog(root, id));
      return synced.ok ? null : synced.reason;
    },
    doctor: () => doctor(root),
    reading: (label) => {
      const r = readUsage(root, label);
      return r ? stepReading(r) : null;
    },
    session: () => sessionId(mainCheckoutRoot(root) ?? root),
    cost: (id) => void recordSessionBuildCost(root, storyId(id)),
    runWork: (id) => readRunWork(root, id, gitRun),
    removeRun: (id) => removeRun(root, id, gitRun),
    now: () => new Date(),
    log,
  };
}

/** Sends `command` to the store of `root` as the claim's writer, `session`. A refusal throws its line. */
function send(root: Checkout, command: Command): void {
  const result = storeFor(root).apply(command, "session");
  if (!result.ok) throw new Error(result.refusal);
}

// ── The refusal ──

/** The four kinds of story that block a claim (§3), in the order the refusal lists them. */
export const BLOCK_KINDS = ["live", "idle", "held", "alone"] as const;
export type BlockKind = (typeof BLOCK_KINDS)[number];

/** What clears a block of each kind, as the refusal's last column says. */
const CLEARS: Record<BlockKind, string> = {
  live: "wait, or build another story",
  idle: '--force "<reason>" if it is idle',
  held: '--force "<reason>", or cancel the launch',
  alone: '--force "<reason>" if it may run beside it',
};

/** One story that blocks a claim: its id, its kind, and the refusal's text for it (the reason and the story's state). */
export type Block = { id: string; kind: BlockKind; text: string };

/** A global story's name in a refusal line. */
const aloneName = (s: Story): string => `global story ${s.id}`;

/**
 * The kind and state of story `other`, which blocks the claim: a live run (in the running runner's lock, a fired cloud
 * session, or another session's claim seen active within the stale threshold), a held cloud launch, or a stopped or
 * idle story (a stop, a stale or stopped claim, or past `todo` with nothing working on it).
 */
function blockState(root: Checkout, other: Story, deps: SessionBuildDeps): { kind: BlockKind; state: string } {
  const now = deps.now();
  const id = storyId(other.id);
  const state = stateOf(root, id);
  const phase = state.phase === undefined ? "" : `, phase ${state.phase}`;
  const lock = isRunning(root).running ? (readLock(root)?.stories ?? []) : [];
  const slot = lock.indexOf(other.id);
  if (slot >= 0) return { kind: "live", state: `in runner slot ${slot + 1}${phase}` };
  const cloud = cloudOf(root, other.id);
  if (cloud && isHeld(cloud)) return { kind: "held", state: `held cloud launch, waiting on ${cloud.held!.by.join(", ")}` };
  if (cloud && cloud.stop === undefined && cloud.fired !== null) return { kind: "live", state: `in the cloud, fired ${ago(cloud.fired, now)}` };
  const claim = claimOf(root, other.id);
  if (claim) {
    const view = claimView(root, other.id, claim, { ...deps.claimRead, now });
    if (claim.stopped) return { kind: "idle", state: `claimed by a session build, stopped ${ago(claim.stopped, now)}` };
    return { kind: view.stale ? "idle" : "live", state: `claimed by a session build, ${activityText(view, now)}` };
  }
  const stop = state.stop ?? (cloud?.stop === undefined ? undefined : { reason: cloud.stop, at: "" });
  if (stop) return { kind: "idle", state: `stopped${stop.at ? ` ${ago(stop.at, now)}` : ""} (${stop.reason.split("\n")[0]})` };
  return { kind: "idle", state: `idle${phase ? ` at${phase.slice(1)}` : ""}` };
}

/**
 * The stories that block claiming `candidate` (`by`, the slot checks' blockers among `underWay`), each with its kind
 * and text, grouped by kind in `BLOCK_KINDS` order. A global story, on either side, is of kind `alone`.
 */
export function claimBlocks(root: Checkout, backlog: Backlog, candidate: Story, by: readonly string[], deps: SessionBuildDeps): Block[] {
  const blocks = by.flatMap((id): Block[] => {
    const other = backlog.stories.find((s) => s.id === id);
    if (!other) return [];
    if (alone(other)) return [{ id, kind: "alone", text: `${aloneName(other)} under way` }];
    if (alone(candidate)) return [{ id, kind: "alone", text: `${aloneName(candidate)}, beside ${id} under way` }];
    const why = slotBlockers(backlog, candidate, [other])?.why ?? `beside ${id}`;
    const { kind, state } = blockState(root, other, deps);
    return [{ id, kind, text: `${why}: ${state}` }];
  });
  return BLOCK_KINDS.flatMap((k) => blocks.filter((b) => b.kind === k));
}

/** The refusal's lines: a head, then one line per block with what clears it, aligned. */
export function refusalLines(id: string, blocks: readonly Block[]): string[] {
  const width = Math.max(...blocks.map((b) => b.text.length));
  return [`run-story: claim refused for ${id}`, ...blocks.map((b) => `  ${b.text.padEnd(width)}  (${CLEARS[b.kind]})`)];
}

// ── The claim ──

/** Logs `run-story: <id> not claimed: <why>` and returns exit code 2. */
function refuse(deps: SessionBuildDeps, id: string, why: string): number {
  deps.log(`run-story: ${id} not claimed: ${why}`);
  return 2;
}

/**
 * Makes or keeps story `id`'s run worktree and syncs its packages; for a refill, prunes its standing epic's
 * **Source:** file of each quoted item and commits that file alone on the run branch, as the runner's take-up does.
 * Null, or why it failed.
 */
async function worktreeFor(root: Checkout, story: Story, deps: SessionBuildDeps): Promise<string | null> {
  const made = deps.makeWorktree(story.id);
  if (!made.ok) return `could not make the run worktree: ${made.out}`;
  const wt = runCheckout(worktreePath(story.id, root));
  const synced = await deps.sync(story.id, wt);
  if (synced !== null) return synced;
  if (story.kind !== REFILL_KIND) return null;
  let pruned: { source: string; removed: number } | null;
  try {
    pruned = pruneRefillSource(wt, story.standing ?? story.epic);
  } catch (e) { // fallback: the failure is returned as why the worktree was not made
    return `could not prune the refill's source: ${(e as Error).message}`;
  }
  if (!pruned?.removed || !existsSync(join(wt, pruned.source))) return null;
  const add = deps.git(wt, "add", "--", pruned.source);
  const commit = add.ok ? deps.git(wt, "commit", "-m", `${story.id}: refill source pruned of ${pruned.removed} quoted item(s)`, "--", pruned.source) : add;
  if (!commit.ok) return `committing the pruned refill source in the run worktree failed: ${commit.out.trim()}`;
  deps.log(`run-story: ${story.id} refill: removed ${pruned.removed} follow-up item(s) a story already quotes`);
  return null;
}

/**
 * `<id> --session [--force "<reason>"]`, and `--again` on a story with no claim (§2): the launch checks
 * (`launchBlock` with `session`), the doctor's stops about the story, the slot checks (refused with `refusalLines`, exit 2,
 * unless `force` passes them all, a global story's included), the run worktree, a refill's take-up, the reading,
 * and `session-claimed`. Prints the worktree's path and returns the exit code.
 */
async function claim(root: Checkout, args: SessionBuildArgs, session: string, deps: SessionBuildDeps): Promise<number> {
  const { id } = args;
  const backlog = loadBacklog(root, deps.now());
  const block = launchBlock(root, backlog, id, { session: true }, deps.git);
  if (block !== null && "refuse" in block) return refuse(deps, id, block.refuse);
  const stops = deps.doctor().filter((l) => l.subject === id && l.severity === "stop");
  if (stops.length) return refuse(deps, id, `the doctor: ${stops.map((l) => `${l.problem} (${l.fix})`).join("; ")}`);
  const story = backlog.stories.find((s) => s.id === id)!;
  let forced: Forced | undefined;
  if (block !== null) {
    const blocks = claimBlocks(root, backlog, story, block.hold.by, deps);
    if (args.force === null) {
      for (const line of refusalLines(id, blocks)) deps.log(line);
      return 2;
    }
    forced = { by: blocks.map((b) => b.id), why: args.force };
  }
  const failed = await worktreeFor(root, story, deps);
  if (failed !== null) return refuse(deps, id, failed);
  const wt = relative(root, worktreePath(id, root));
  send(root, { kind: "session-claimed", id, session, worktree: wt, reading: deps.reading(`before ${id}.md session`), ...(forced ? { forced } : {}) });
  if (forced) deps.log(`run-story: ${id} claimed by force beside ${forced.by.join(", ")} (${forced.why})`);
  deps.log(`run-story: ${id} claimed by session ${session}; run worktree ${worktreePath(id, root)}`);
  const full = noRoomLine(loadBacklog(root, deps.now()), id);
  if (full !== null) deps.log(full);
  return 0;
}

/**
 * The line a claim of story `id` prints when it leaves the runner no room (`roomOf` at 0 or below, `slots.md#slots`)
 * beside other stories under way: the runner starts no story until there is room again, and the stories in its slots
 * and the other claims run on, each named, since a claim ends nothing. Null while room is left, or with no other story
 * in a slot or claimed.
 */
export function noRoomLine(backlog: Backlog, id: string): string | null {
  const now = underWayAt(backlog);
  const { parallel } = pickSettings(backlog.root);
  if (roomOf(parallel, now.inSlot.length, now.sessionBuilds) > 0) return null;
  const beside = [...now.inSlot, ...now.sessionBuilds].filter((s) => s.id !== id);
  if (!beside.length) return null;
  return `run-story: ${id}'s claim leaves no room under parallel ${parallel}, so the runner starts no story until there is room again; the stories under way run on: ${beside.map((s) => s.id).join(", ")}`;
}

/**
 * `<id> --session --again`: a claim with no part is a new claim (`claim`); a stopped one, or one that names `session`,
 * takes the session on (`session-joined`, a fresh reading), keeping or remaking the worktree. A live claim of
 * other sessions is refused (exit 2).
 */
async function again(root: Checkout, args: SessionBuildArgs, session: string, deps: SessionBuildDeps): Promise<number> {
  const { id } = args;
  const part = claimOf(root, id);
  if (part === null) return claim(root, args, session, deps);
  if (!part.stopped && !part.sessions.includes(session)) return refuse(deps, id, `claimed by session ${part.sessions.at(-1)}, which has not stopped (--session --stop)`);
  const backlog = loadBacklog(root, deps.now());
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return refuse(deps, id, `no story ${id}`);
  const failed = await worktreeFor(root, story, deps);
  if (failed !== null) return refuse(deps, id, failed);
  send(root, { kind: "session-joined", id, session, reading: deps.reading(`before ${id}.md session`) });
  deps.log(`run-story: ${id} claimed again by session ${session}; run worktree ${worktreePath(id, root)}`);
  return 0;
}

// ── The footprint warning ──

/**
 * The handoff of story `id` as the checkout can see it without fetching: its run worktree's file, else the file on
 * the local `run/<id>`, else on `origin/run/<id>`; null when none has one.
 */
function handoffOf(root: Checkout, id: string, git: GitRun): string | null {
  const rel = `${PLANS_ACTIVE_DIR}/${id}.md`;
  const file = join(worktreePath(id, root), rel);
  if (existsSync(file)) return readFileSync(file, "utf8");
  for (const ref of [runBranch(id), `origin/${runBranch(id)}`]) {
    const shown = git(root, "show", `${ref}:${rel}`);
    if (shown.ok) return shown.out;
  }
  return null;
}

/**
 * `<id> --session --footprint <paths…>` (§4): each story under way beside `id` whose handoff's footprint overlaps
 * `paths`, less the merge-safe paths, one line each with the overlap. A warning only: exit 0 either way.
 */
export function footprintWarning(root: Checkout, args: SessionBuildArgs, deps: SessionBuildDeps): number {
  const { id } = args;
  const backlog = loadBacklog(root, deps.now());
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return refuse(deps, id, `no story ${id}`);
  const attributes = join(root, ".gitattributes");
  const safe = mergeSafePatterns(existsSync(attributes) ? readFileSync(attributes, "utf8") : "");
  let any = false;
  for (const other of underWayBeside(root, backlog, story)) {
    const paths = overlapPaths(args.paths, footprint(handoffOf(root, other.id, deps.git) ?? ""), safe);
    if (!paths.length) continue;
    any = true;
    deps.log(`run-story: ${id} footprint overlaps ${other.id}: ${paths.join(", ")}`);
  }
  if (!any) deps.log(`run-story: ${id} footprint overlaps no story under way`);
  return 0;
}

// ── Stop and release ──

/**
 * `--stop` and `--release` (§6): the build's cost so far (`deps.cost`), then the claim kept and marked stopped
 * (`session-stopped`), or dropped (`session-ended`). A release of a build with commits leaves the lifecycle at its phase
 * for the runner, which carries it on from the handoff; one with none removes the worktree and branch and puts the story
 * back to `todo`, since there is nothing to carry on. Refuses (exit 2) a story with no claim, a release of commits with
 * no handoff (the runner would start them over with no map), and a release of uncommitted work with no commits (removing
 * the worktree would lose it).
 */
function stopOrRelease(root: Checkout, args: SessionBuildArgs, deps: SessionBuildDeps): number {
  const { id } = args;
  const part: SessionBuild | null = claimOf(root, id);
  if (part === null) {
    deps.log(`run-story: ${id} not ${args.action === "stop" ? "stopped" : "released"}: it is not claimed by a session build`);
    return 2;
  }
  if (args.action === "stop") {
    deps.cost(id);
    send(root, { kind: "session-stopped", id });
    deps.log(`run-story: ${id} stopped; the claim stays, and the runner passes the story over`);
    return 0;
  }
  const work = deps.runWork(id);
  const refused = (why: string): number => (deps.log(`run-story: ${id} not released: ${why}`), 2);
  if (work.commits.length && !work.handoff) {
    return refused(`run/${id} has ${work.commits.length} commit(s) and no handoff (${PLANS_ACTIVE_DIR}/${id}.md): write and commit it (session-builds.md#stopping), then release again`);
  }
  if (!work.commits.length) {
    if (work.uncommitted.length) {
      return refused(`run/${id} has no commits, and its worktree has uncommitted work (${work.uncommitted.join(", ")}): commit it with a handoff, or discard it, then release again`);
    }
    const removal = deps.removeRun(id);
    if (removal !== null) return refused(removal);
    deps.cost(id);
    send(root, { kind: "session-ended", id, reset: true });
    deps.log(`run-story: ${id} released with no commits: back to todo, its worktree and run/${id} removed`);
    return 0;
  }
  deps.cost(id);
  send(root, { kind: "session-ended", id });
  deps.log(`run-story: ${id} released at ${stateOf(root, storyId(id)).phase ? `phase ${stateOf(root, storyId(id)).phase}` : "its phase"}; the runner carries it on from its handoff`);
  return 0;
}

/** Runs one `run-story <id> --session …` call in the main checkout `root`; returns the exit code. */
export async function sessionBuild(root: Checkout, args: SessionBuildArgs, deps: SessionBuildDeps): Promise<number> {
  switch (args.action) {
    case "footprint":
      return footprintWarning(root, args, deps);
    case "stop":
    case "release":
      return stopOrRelease(root, args, deps);
    case "claim":
    case "again": {
      const session = deps.session();
      if (typeof session !== "string") return refuse(deps, args.id, session.why);
      return args.action === "claim" ? claim(root, args, session, deps) : again(root, args, session, deps);
    }
  }
}
