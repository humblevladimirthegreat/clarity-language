// Where a scoped verify (`verify --changed`, `--since`) reads its baseline, and the warning it prints
// about it. A checkout reads its own `tmp/state/verify-baseline.json`. A unit worktree (one with
// `unit-owner.json`, unitOwner in .runner/node_modules/story-runner/src/lib/heavy-lock.mjs) that has none of its own reads the one
// of the checkout that made it: `unit-worktree add` no longer copies it, so a unit can start while the
// phase's baseline still runs. verify.ts reads it after it takes that checkout's heavy lock shared, so
// a running baseline ends before the file is read. In a unit, the baseline should come from the
// commit the unit forked from (`tmp/state/unit-fork.json`); one from another commit gets a warning.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanGit, type GitRun } from "./git-run.ts";
import { unitOwner } from "../../.runner/node_modules/story-runner/src/exports/locks.ts";

const BASELINE = join("tmp", "state", "verify-baseline.json");
const UNIT_FORK = join("tmp", "state", "unit-fork.json");

/**
 * The baseline file a scoped verify in the checkout at `root` reads: its own when it exists; else, in
 * a unit worktree, the one of the checkout that made it; else its own path (which does not exist). `run` runs git.
 */
export function unitBaselinePath(root: string, run: GitRun = cleanGit.git): string {
  const own = join(root, BASELINE);
  if (existsSync(own)) return own;
  const owner = unitOwner(root, run);
  return owner ? join(owner.owner, BASELINE) : own;
}

/**
 * The warning about a baseline whose `head` is not `fork`, or null when it is. `text` is
 * `verify-baseline.json`'s content, or null when there is none; a file that is missing, unparsable or
 * has no string `head` counts as having no head.
 */
export function baselineWarning(text: string | null, fork: string): string | null {
  let saved: unknown = null;
  try {
    saved = text === null ? null : (JSON.parse(text) as { head?: unknown }).head;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    saved = null; // fallback: reported: an unparsable baseline gets the no-head warning
  }
  if (typeof saved !== "string" || !saved) return "baseline has no head: the parent checkout runs verify -- --baseline --reuse";
  return saved === fork ? null : `baseline from ${saved.slice(0, 12)}, the unit forked from ${fork.slice(0, 12)}`;
}

/** The commit the unit worktree at `root` forked from: `head` of its `unit-fork.json`, else its HEAD ("" outside git), read through `run`. */
export function forkCommit(root: string, run: GitRun = cleanGit.git): string {
  const file = join(root, UNIT_FORK);
  if (existsSync(file)) {
    try {
      const head = (JSON.parse(readFileSync(file, "utf8")) as { head?: unknown }).head;
      if (typeof head === "string" && head) return head;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      // fallback: optional data: a record that is not JSON falls back to HEAD below
    }
  }
  const head = run(root, "rev-parse", "HEAD");
  return head.ok ? head.out : "";
}

/** What a scoped verify reads as its baseline. */
export type UnitBaseline = {
  /** The file read (unitBaselinePath). */
  path: string;
  /** Its content, or null when it does not exist. */
  text: string | null;
  /**
   * In a unit worktree, baselineWarning against the fork commit; null outside a unit, and when there is
   * no baseline (verify says so on a line of its own).
   */
  warning: string | null;
};

/**
 * The baseline of the checkout at `root`, read now; it takes no lock (the shared hold that lets a running baseline end
 * first is `verify`'s, around its scoped check). `run` runs git.
 */
export function readUnitBaseline(root: string, run: GitRun = cleanGit.git): UnitBaseline {
  const path = unitBaselinePath(root, run);
  const text = existsSync(path) ? readFileSync(path, "utf8") : null;
  const warning = text !== null && unitOwner(root, run) ? baselineWarning(text, forkCommit(root, run)) : null;
  return { path, text, warning };
}
