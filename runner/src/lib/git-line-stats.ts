// The git line counts of one session's `tmp/state/full-runs.jsonl` line: what was committed between the HEAD it
// started at and the HEAD it ended at; and the same counts of a story's merge commit, for its done record.
import type { MergeChanges } from "./backlog-schemas.ts";
import { RUNNER_DIR } from "./checkout-root.ts";
import { git, gitRaw, type GitRun } from "./git-run.ts";
import { matchesAny } from "./path-patterns.ts";
import { BACKLOG_ROOT, PLANS_ROOT } from "./plan-paths.ts";
import { PROJECT } from "./this-project.ts";

/** The HEAD commit of the checkout at `cwd`, or null when git cannot read it. */
export function gitHead(cwd: string, run: GitRun = git): string | null {
  const r = run(cwd, "rev-parse", "HEAD");
  return r.ok ? r.out || null : null;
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
export function sessionLineStats(cwd: string, from: string | null, run?: GitRun): Record<string, unknown> {
  const head = gitHead(cwd, run);
  if (!head) return {};
  if (!from) return { head_end: head };
  const r = (run ?? gitRaw)(cwd, "diff", "-U0", "-M", "--no-color", "--no-ext-diff", from, head);
  if (!r.ok) return { head_end: head };
  return { head_end: head, ...countDiff(r.out) };
}

/** What a changed path is, for counting a diff's lines by kind: one of the runner's (`generated`, `test`, `code`, `meta`, `backlog`, `other`), or one of the project's (`report.lineKinds`). */
export type LineKind = string;

const OWN_KINDS = Object.keys(PROJECT.report.lineKinds).filter((kind) => kind !== "generated");
/** Every kind, in the order a count gives them. */
export const LINE_KINDS: readonly LineKind[] = ["code", "test", ...OWN_KINDS, "meta", "backlog", "generated", "other"];

/**
 * The kind of a repo-relative path, by the first rule that matches: generated output (`*.generated.ts`), tests and
 * fixtures, source, the project's own `kinds` in their order, notes (the runner's pages, the project's (`folders.notes`), `.claude/` and
 * the root Markdown), backlog and plans, and the rest. The one classifier: `run-stats` and any later tool that counts lines by kind classify through it.
 */
export function pathKind(path: string, kinds: Readonly<Record<string, readonly string[]>> = PROJECT.report.lineKinds): LineKind {
  if (path.endsWith(".generated.ts")) return "generated";
  if (/\.test\.(?:ts|mjs)$/.test(path) || /(?:^|\/)fixtures\//.test(path)) return "test";
  if (/\.(?:ts|mts|mjs|js|vue|css)$/.test(path)) return "code";
  const own = Object.keys(kinds).find((kind) => matchesAny(kinds[kind]!, path));
  if (own !== undefined) return own;
  if (path.startsWith(`${PROJECT.folders.notes}/`) || path.startsWith(`${RUNNER_DIR}/docs/`) || path.startsWith(".claude/") || /^[^/]+\.md$/.test(path)) return "meta";
  if (path.startsWith(BACKLOG_ROOT) || path.startsWith(PLANS_ROOT)) return "backlog";
  return "other";
}

/** The lines of one kind: added and removed as `countDiff` counts them, and `moved`, the added lines git matched as moved. */
export type KindLines = { added: number; removed: number; moved: number };

/** One file of a `-U0` diff: its old and new paths (null for `/dev/null`), its line counts, and its new-side moved lines. */
type DiffFile = { from: string | null; to: string | null; added: number; removed: number; moved: number };

// Truecolor escapes no other diff line uses, so a moved line is known by its first bytes.
const MOVED_COLORS = { oldMoved: "#010201", oldMovedAlternative: "#010202", newMoved: "#010203", newMovedAlternative: "#010204" };
const NEW_MOVED_STARTS = ["\x1b[38;2;1;2;3m", "\x1b[38;2;1;2;4m"];

const ANSI = /\x1b\[[0-9;]*m/g;

/** A path of a `---` / `+++` header line, without its `a/` or `b/` prefix; null for `/dev/null`. */
function headerPath(rest: string): string | null {
  if (rest === "/dev/null") return null;
  const unquoted = rest.startsWith('"') && rest.endsWith('"') ? rest.slice(1, -1) : rest;
  return unquoted.replace(/^[ab]\//, "");
}

/**
 * Splits a `git diff -U0` text into its files. With `colored`, the text is `--color=always` output: escapes are
 * stripped before a line is read, and a hunk line that starts with a new-side moved color counts as moved.
 */
function diffFiles(text: string, colored: boolean): DiffFile[] {
  const files: DiffFile[] = [];
  let file: DiffFile | null = null;
  let inHunk = false;
  for (const raw of text.split("\n")) {
    const line = colored ? raw.replace(ANSI, "") : raw;
    if (line.startsWith("diff --git ")) {
      file = { from: null, to: null, added: 0, removed: 0, moved: 0 };
      files.push(file);
      inHunk = false;
      continue;
    }
    if (!file) continue;
    if (!inHunk && line.startsWith("--- ")) file.from = headerPath(line.slice(4));
    else if (!inHunk && line.startsWith("+++ ")) file.to = headerPath(line.slice(4));
    const m = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(line);
    if (m) {
      inHunk = true;
      file.removed += m[1] === undefined ? 1 : Number(m[1]);
      file.added += m[2] === undefined ? 1 : Number(m[2]);
    } else if (inHunk && colored && NEW_MOVED_STARTS.some((s) => raw.startsWith(s))) file.moved++;
  }
  return files;
}

/**
 * The lines of `from..to` by the kind of the file they are in (`pathKind`): added and removed as `countDiff` counts
 * them, removed lines by the old path's kind and added ones by the new path's, and `moved`, the added lines that
 * `--color-moved=zebra` matched to removed ones (old-side moved lines are part of `removed`). A rename `-M` pairs
 * counts only its edits. Every kind is present, with zeros when it has no lines; null when git fails.
 */
export function lineKinds(cwd: string, from: string, to: string, run: GitRun = gitRaw): Record<LineKind, KindLines> | null {
  const diff = (config: string[], flags: string[]) => {
    const r = run(cwd, "-c", "core.quotePath=false", ...config, "diff", "-U0", "-M", "--no-ext-diff", ...flags, from, to);
    return r.ok ? r.out : null;
  };
  const plainText = diff([], ["--no-color"]);
  if (plainText === null) return null;
  const colorConfig = Object.entries(MOVED_COLORS).flatMap(([k, v]) => ["-c", `color.diff.${k}=${v}`]);
  const coloredText = diff(colorConfig, ["--color=always", "--color-moved=zebra"]);
  if (coloredText === null) return null;
  const plain = diffFiles(plainText, false);
  const colored = diffFiles(coloredText, true);
  const out = new Map(LINE_KINDS.map((kind): [LineKind, KindLines] => [kind, { added: 0, removed: 0, moved: 0 }]));
  const of = (path: string | null): KindLines => {
    const lines = out.get(pathKind(path ?? ""));
    if (!lines) throw new Error(`no count for the kind of ${path}`);
    return lines;
  };
  plain.forEach((f, i) => {
    const to = of(f.to ?? f.from);
    to.added += f.added;
    to.moved += colored[i]?.moved ?? 0;
    of(f.from ?? f.to).removed += f.removed;
  });
  return Object.fromEntries(out);
}

/**
 * What merge commit `merge` changed on the branch it was made on, as a run line counts a session's commits: the line
 * counts (`countDiff`) and the lines by kind (`lineKinds`) of the merge against its first parent, so the lines a rebase
 * brought in from that branch never count, and `commits`, those the merge brought in (`<merge>^1..<merge>^2`). Or why
 * git could not say, as for a commit that is no merge.
 */
export function mergeChanges(cwd: string, merge: string, run: GitRun = gitRaw): { ok: true; changes: MergeChanges } | { ok: false; why: string } {
  const base = `${merge}^1`;
  const diff = run(cwd, "diff", "-U0", "-M", "--no-color", "--no-ext-diff", base, merge);
  if (!diff.ok) return { ok: false, why: `git diff ${base} ${merge} failed: ${diff.out.trim()}` };
  const count = run(cwd, "rev-list", "--count", `${base}..${merge}^2`);
  const commits = count.ok ? Number(count.out.trim()) : NaN;
  if (!Number.isInteger(commits)) return { ok: false, why: `git rev-list --count ${base}..${merge}^2 failed: ${count.out.trim()}` };
  const lines = lineKinds(cwd, base, merge, run);
  if (lines === null) return { ok: false, why: `git diff ${base} ${merge} by kind failed` };
  return { ok: true, changes: { ...countDiff(diff.out), commits, lines } };
}
