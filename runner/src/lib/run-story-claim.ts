/**
 * The stories claimed by a session build, as the checkout's backlog store says: a story is claimed while its
 * record has a `sessionBuild` part (`backlog-record.ts`), which `run-story <id> --session` writes and its `--release` or
 * `--land` removes. This module only reads. As `run-story-cloud.ts` does for the cloud, each reader has a form for one
 * story of a root and one for a caller that holds the backlog and reads the store once. A claim counts as under way
 * for every slot check, as a story in the cloud does (`underWayNow`, backlog-queue.ts), so `elsewhere` and
 * `elsewhereIds` join the two for the callers that pass both over. A claim's activity is the newest modification time
 * among its sessions' transcripts; one idle past `STALE_MS` is stale, which is only shown, never acted on.
 */
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import type { Backlog, Story } from "./backlog.ts";
import type { Forced, SessionBuild, LandingStep, StoryRecord } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import { git as gitRun, type GitRun } from "./git-run.ts";
import { runBranch, storyId } from "./plan-paths.ts";
import { cloudIds, storyRecords } from "./run-story-cloud.ts";
import { mainCheckoutRoot, repoProjectDirs } from "./token-report-story.ts";
import type { Checkout } from "./checkouts.ts";

/** How long a claim may go with no transcript activity before it shows as stale: 6 hours. */
export const STALE_MS = 6 * 60 * 60 * 1000;

/** The reason `next` and the runner's pick give for passing over a claimed story. */
export const CLAIMED = "claimed by a session build";

/**
 * A claim as `--status`, the runner UI and the doctor show it: the story, its sessions, when it was claimed, its run
 * worktree, the newest activity among its sessions' transcripts (`active`, an ISO time; null when none is found),
 * whether it is `stale` (no activity, or none since the claim, for `STALE_MS`), the tip of its local `run/<id>`
 * (`tip`, null when the branch is missing), and its `forced`, `stopped`, `stop` and `landing` when set.
 */
export type ClaimView = {
  id: string;
  sessions: string[];
  claimed: string;
  worktree: string;
  active: string | null;
  stale: boolean;
  tip: string | null;
  forced?: Forced | undefined;
  stopped?: string | undefined;
  stop?: string | undefined;
  landing?: LandingStep | undefined;
};

/** What the readers take besides the store: the clock, the transcripts' root folder and git. */
export type ClaimReadOptions = { now?: Date; projects?: string; git?: GitRun };

/** The `sessionBuild` part of story `id`'s record in the store of `root`; null for a story no session has claimed. */
export function claimOf(root: Checkout, id: string): SessionBuild | null {
  return storeFor(root).story(storyId(id))?.sessionBuild ?? null;
}

/** The claimed stories under `root`, sorted by id, each with its record. */
function claimRecords(root: Checkout): { id: string; record: StoryRecord & { sessionBuild: SessionBuild } }[] {
  const records = storyRecords(root);
  return Object.keys(records)
    .sort()
    .flatMap((id) => {
      const record = records[id]!;
      return record.sessionBuild ? [{ id, record: { ...record, sessionBuild: record.sessionBuild } }] : [];
    });
}

/** The ids of the claimed stories, sorted, from one read of the store: every record with a `sessionBuild` part, a done story's too. */
export function claimIds(from: Checkout | Backlog): string[] {
  return claimRecords(typeof from === "string" ? from : from.root).map((c) => c.id);
}

/** The ids of the stories built off the runner's slots, in the cloud or claimed by a session build, from one read of the store. */
export function elsewhereIds(from: Checkout | Backlog): string[] {
  return [...new Set([...cloudIds(from), ...claimIds(from)])].sort();
}

/**
 * An exclusion for `next` and the runner's pick, from one read of `backlog`'s store: `in cloud` for a story in the
 * cloud, `CLAIMED` for one claimed by a session build, else null. Neither is ever taken up by the runner.
 */
export function elsewhere(backlog: Backlog): (story: Story) => string | null {
  const cloud = new Set(cloudIds(backlog));
  const claimed = new Set(claimIds(backlog));
  return (story) => (cloud.has(story.id) ? "in cloud" : claimed.has(story.id) ? CLAIMED : null);
}

/** The newest modification time (ms) of `file`, or of any file in folder `dir` (one level), or null. */
function newest(paths: readonly string[]): number | null {
  let best: number | null = null;
  for (const path of paths) {
    try {
      const t = statSync(path).mtimeMs;
      if (best === null || t > best) best = t;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; // a missing file is no activity
    }
  }
  return best;
}

/** The files in folder `dir`, as paths; [] when it is missing. */
function filesIn(dir: string): string[] {
  try {
    return readdirSync(dir).map((name) => join(dir, name));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

/**
 * The newest activity of `sessions` (an ISO time), or null when no transcript of theirs is found: the modification
 * time of each session's transcript `<dir>/<session>.jsonl` and of its subagents' (`<dir>/<session>/subagents/`), in
 * every folder of the transcripts of the repo whose main checkout is `mainRoot` (`repoProjectDirs`).
 */
export function claimActivity(mainRoot: string, sessions: readonly string[], projects?: string): string | null {
  const dirs = repoProjectDirs(mainRoot, projects);
  const paths = dirs.flatMap((dir) => sessions.flatMap((s) => [join(dir, `${s}.jsonl`), ...filesIn(join(dir, s, "subagents"))]));
  const t = newest(paths);
  return t === null ? null : new Date(t).toISOString();
}

/** Whether a claim made at `claimed` with its last activity at `active` is stale at `now`: idle past `STALE_MS`. */
export function isStale(claimed: string, active: string | null, now: Date): boolean {
  const since = Math.max(Date.parse(claimed) || 0, active === null ? 0 : Date.parse(active) || 0);
  return now.getTime() - since > STALE_MS;
}

/** The claim of story `id` (`claim`) as a view, reading its transcripts' activity and its branch's tip. */
export function claimView(root: Checkout, id: string, claim: SessionBuild, opts: ClaimReadOptions = {}): ClaimView {
  const now = opts.now ?? new Date();
  const git = opts.git ?? gitRun;
  const active = claimActivity(mainCheckoutRoot(root, git), claim.sessions, opts.projects);
  const tip = git(root, "rev-parse", "--verify", "--quiet", "--short", `refs/heads/${runBranch(id)}`);
  const view: ClaimView = { id, sessions: claim.sessions, claimed: claim.claimed, worktree: claim.worktree, active, stale: isStale(claim.claimed, active, now), tip: tip.ok && tip.out.trim() ? tip.out.trim() : null };
  if (claim.forced) view.forced = claim.forced;
  if (claim.stopped !== undefined) view.stopped = claim.stopped;
  if (claim.stop !== undefined) view.stop = claim.stop;
  if (claim.landing !== undefined) view.landing = claim.landing;
  return view;
}

/** The claimed stories as views, sorted by id, from one read of the store. */
export function claimViews(from: Checkout | Backlog, opts: ClaimReadOptions = {}): ClaimView[] {
  const root = typeof from === "string" ? from : from.root;
  return claimRecords(root).map(({ id, record }) => claimView(root, id, record.sessionBuild, opts));
}

/** How long ago `at` was at `now`, in whole minutes, hours or days: `4 min ago`, `3 h ago`, `2 days ago`. */
export function ago(at: string, now: Date): string {
  const min = Math.max(0, Math.floor((now.getTime() - Date.parse(at)) / 60_000));
  if (min < 120) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.floor(h / 24)} days ago`;
}

/** A view's activity as its line and the runner UI show it: `active 4 min ago`, `no activity seen`, then `, stale` past the threshold. */
export function activityText(v: Pick<ClaimView, "active" | "stale">, now: Date): string {
  return `${v.active === null ? "no activity seen" : `active ${ago(v.active, now)}`}${v.stale ? ", stale" : ""}`;
}

/**
 * One line per claim (`--status`'s **Session** block), or `session: none`: the story, its sessions, when it was claimed, its
 * activity, its branch's tip, then `forced`, `stopped` and `stop` when set.
 */
export function claimLines(views: readonly ClaimView[], now: Date = new Date()): string[] {
  if (!views.length) return ["session: none"];
  return views.map((v) => {
    const parts = [`sessions ${v.sessions.join(", ")}`, `claimed ${v.claimed}`, activityText(v, now), v.tip === null ? "branch missing" : `branch ${v.tip}`];
    if (v.forced) parts.push(`forced beside ${v.forced.by.join(", ")} (${v.forced.why})`);
    if (v.stopped !== undefined) parts.push(`stopped ${v.stopped}`);
    if (v.landing !== undefined) parts.push(`landing ${v.landing}`);
    if (v.stop !== undefined) parts.push(`stop: ${v.stop}`);
    return `session: ${v.id} ${parts.join(", ")}`;
  });
}
