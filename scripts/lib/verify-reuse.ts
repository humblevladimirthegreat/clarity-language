/**
 * Whether `verify --baseline --reuse` may copy the last full run's keys instead of running the build again.
 *
 * A full verify records `{ saved, head, keys }` in tmp/state/verify-last-full.json. The keys still
 * describe the tree when nothing the build reads has changed since: the commits since `head` and the
 * tracked changes in the tree touch only the backlog and plan folders (`BACKLOG_ROOT`, `PLANS_ROOT` in
 * plan-paths.ts) and `tmp/`, which no build job reads.
 */
import { BACKLOG_ROOT, PLANS_ROOT } from "./plan-paths.ts";
import type { ErrorKey } from "./verify.ts";

/** The record a full verify leaves: when it ran, the commit it checked, and its raw error keys. */
export type LastFull = { saved: string; head: string; keys: ErrorKey[] };

export type ReuseDecision = { reuse: true } | { reuse: false; reason: string };

/** Folders no build job reads: a change under them leaves a full run's keys valid. */
export const REUSABLE_ROOTS = [BACKLOG_ROOT, PLANS_ROOT, "tmp/"] as const;

export function outsideReusable(path: string): boolean {
  return !REUSABLE_ROOTS.some((root) => path.startsWith(root));
}

/**
 * The reuse decision. `changed` is `git diff --name-only <record.head> HEAD`, or null when that
 * commit no longer exists; `dirty` is the tracked paths `git status` shows as changed now.
 */
export function reuseDecision(record: LastFull | undefined, changed: readonly string[] | null, dirty: readonly string[]): ReuseDecision {
  if (!record) return { reuse: false, reason: "no record of a full run" };
  const sha = record.head.slice(0, 12);
  if (changed === null) return { reuse: false, reason: `the last full run's commit ${sha} no longer exists` };
  const [committed, ...committedRest] = changed.filter(outsideReusable);
  if (committed !== undefined) {
    const reason = committedRest.length === 0 ? `${committed} changed since ${sha}` : `${committed} and ${committedRest.length} more paths changed since ${sha}`;
    return { reuse: false, reason };
  }
  const [local, ...localRest] = dirty.filter(outsideReusable);
  if (local !== undefined) {
    const reason = localRest.length === 0 ? `${local} has uncommitted changes` : `${local} and ${localRest.length} more paths have uncommitted changes`;
    return { reuse: false, reason };
  }
  return { reuse: true };
}
