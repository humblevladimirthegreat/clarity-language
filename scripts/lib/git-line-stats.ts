// The git line counts of one session's `tmp/state/full-runs.jsonl` line: what was committed between the HEAD it
// started at and the HEAD it ended at.
import { spawnSync } from "node:child_process";

/** The HEAD commit of the checkout at `cwd`, or null when git cannot read it. */
export function gitHead(cwd: string): string | null {
  const r = spawnSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() || null : null;
}

/** The line counts of a diff: files changed, lines added and removed (as `git diff --numstat` counts them), and lines modified. */
export type LineStats = { files_changed: number; lines_added: number; lines_removed: number; lines_modified: number };

/**
 * Counts a `git diff -U0` text by its hunk headers (`@@ -a,b +c,d @@`, a count of 1 when left out). A hunk's modified
 * lines are the smaller of its removed and added counts: git has no notion of a modified line, so a hunk that replaces
 * three lines with five counts three modified. Added and removed still count every line, modified ones included.
 * A binary file or a pure rename counts as a changed file with no lines.
 */
export function countDiff(text: string): LineStats {
  const stats: LineStats = { files_changed: 0, lines_added: 0, lines_removed: 0, lines_modified: 0 };
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) {
      stats.files_changed++;
      continue;
    }
    const m = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(line);
    if (!m) continue;
    const removed = m[1] === undefined ? 1 : Number(m[1]);
    const added = m[2] === undefined ? 1 : Number(m[2]);
    stats.lines_removed += removed;
    stats.lines_added += added;
    stats.lines_modified += Math.min(removed, added);
  }
  return stats;
}

/**
 * The fields `recordEnd` adds for the commits made in a session: `head_end`, and the line counts of `from..HEAD`
 * (`countDiff`). Uncommitted changes are left out, so a user's edits in the checkout do not count. Only `head_end`
 * when `from` is null or git fails; empty when git cannot read HEAD.
 */
export function sessionLineStats(cwd: string, from: string | null): Record<string, unknown> {
  const head = gitHead(cwd);
  if (!head) return {};
  if (!from) return { head_end: head };
  const r = spawnSync("git", ["diff", "-U0", "-M", "--no-color", "--no-ext-diff", from, head], { cwd, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) return { head_end: head };
  return { head_end: head, ...countDiff(r.stdout) };
}
