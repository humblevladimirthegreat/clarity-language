// The retro pack's *File closure* (`token-report --story <id> --retro`): each read by a later phase of a file that an
// earlier phase's handoff listed under *Closed files*, with its calls and result tokens. A phase owner closes a file so
// that no later phase reopens it (docs/meta/procedures/queues.md, *The phase owner*); each row is a read that rule was
// meant to save. The handoff of a phase is read from git at the phase's last `head_end`.
import { PHASE_OWNER, phaseLabel } from "./full-runs-line.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { h2Sections, sectionPaths } from "./handoff-check.ts";
import { bashSimpleCommands, repoPath, sedPrintPaths } from "./ledger-probe.ts";
import { PLANS_ACTIVE_DIR } from "./plan-paths.ts";
import type { Analysis, ToolCallRow } from "./token-report-parse.ts";
import { k } from "./token-report-sections.ts";
import type { StoryRun } from "./token-report-story.ts";

/** One phase as the measure reads it: its label, the paths its handoff lists as closed, and its sessions' transcripts. */
export type ClosurePhase = { label: string; closed: string[]; analyses: Analysis[] };

/** One file read after it was closed: the phase that closed it, the phase that read it, the calls and their result tokens. */
export type ClosureRow = { path: string; closedIn: string; readIn: string; calls: number; tok: number };

/** Commands that print a file they are given: `cat`, `head` and `tail` print every operand, `sed -n` its file operands. */
const PRINTERS = new Set(["cat", "head", "tail"]);

/** One file a tool call reads: its repo path, and the 1-based inclusive line ranges it took (none: the whole file). */
export type FileRead = { path: string; lines?: [number, number][] };

/** A `sed -n` script that prints line numbers only (`10,40p`, `5p`, `9,$p`, several joined by `;`): its ranges; null for any other. */
function sedLineRanges(words: string[]): [number, number][] | null {
  const args = words.slice(1);
  const scripts = args.includes("-e") ? args.filter((_, i) => args[i - 1] === "-e") : args.filter((a) => !a.startsWith("-")).slice(0, 1);
  const out: [number, number][] = [];
  for (const part of scripts.flatMap((s) => s.split(";")).map((s) => s.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:,(\d+|\$))?p$/.exec(part);
    if (!m) return null;
    const from = Number(m[1]);
    out.push([from, m[2] === undefined ? from : m[2] === "$" ? Infinity : Number(m[2])]);
  }
  return out.length ? out : null;
}

/** The line count of a `head` (`-n N`, `-N`, `--lines=N`; 10 when none is given). */
export function headLines(words: string[]): number {
  for (const [i, w] of words.entries()) {
    if (w === "-n" && /^\d+$/.test(words[i + 1] ?? "")) return Number(words[i + 1]);
    const m = /^(?:-n?|--lines=)(\d+)$/.exec(w);
    if (m) return Number(m[1]);
  }
  return 10;
}

/**
 * The repo files a tool call reads, each with the lines it took: a Read's `file_path` (its `offset` and `limit`
 * as a range), or the files a Bash call prints with `cat`, `tail` (whole), `head` (its first lines) or `sed -n` (the
 * lines a line-number script names; whole for any other script). A heredoc's body is text, not a read.
 */
export function callReads(call: ToolCallRow, mainRoot: string): FileRead[] {
  if (call.error) return [];
  if (call.name === "Read") {
    if (typeof call.input.file_path !== "string") return [];
    const path = repoPath(call.input.file_path, mainRoot);
    if (call.input["offset"] === undefined && call.input["limit"] === undefined) return [{ path }];
    const from = Math.max(1, Number(call.input["offset"] ?? 1));
    return [{ path, lines: [[from, from + Number(call.input["limit"] ?? 2000) - 1]] }];
  }
  if (call.name !== "Bash" || typeof call.input.command !== "string") return [];
  const out: FileRead[] = [];
  for (const words of bashSimpleCommands(call.input.command)) {
    const head = words[0] ?? "";
    if (PRINTERS.has(head)) {
      const n = head === "head" ? headLines(words) : 0;
      for (const f of words.slice(1).filter((w) => !w.startsWith("-") && !/^\d+$/.test(w))) out.push({ path: repoPath(f, mainRoot), ...(n ? { lines: [[1, n]] as [number, number][] } : {}) });
      continue;
    }
    const files = sedPrintPaths(words);
    const lines = files.length ? sedLineRanges(words) : null;
    for (const f of files) out.push({ path: repoPath(f, mainRoot), ...(lines ? { lines } : {}) });
  }
  return out;
}

/** The repo paths a tool call reads, each once: `callReads` without the lines. */
export function callReadPaths(call: ToolCallRow, mainRoot: string): string[] {
  return [...new Set(callReads(call, mainRoot).map((r) => r.path))];
}

/**
 * The reads of closed files, phase by phase in order: a file is closed from the first phase whose handoff lists it, and
 * each read of it in a later phase is counted, a call that reads several paths splitting its tokens among them.
 */
export function closureRows(phases: readonly ClosurePhase[], mainRoot: string): ClosureRow[] {
  const closedIn = new Map<string, string>();
  const rows = new Map<string, ClosureRow>();
  for (const phase of phases) {
    for (const a of phase.analyses)
      for (const call of a.toolCalls) {
        const paths = callReadPaths(call, mainRoot);
        for (const path of paths) {
          const by = closedIn.get(path);
          if (by === undefined) continue;
          const key = `${path}|${phase.label}`;
          const row = rows.get(key) ?? { path, closedIn: by, readIn: phase.label, calls: 0, tok: 0 };
          row.calls++;
          row.tok += call.tok / paths.length;
          rows.set(key, row);
        }
      }
    for (const path of phase.closed) if (!closedIn.has(path)) closedIn.set(path, phase.label);
  }
  return [...rows.values()].sort((a, b) => b.tok - a.tok || a.path.localeCompare(b.path));
}

/** The paths under *Closed files* in story `id`'s handoff at commit `sha` of checkout `root`; [] when git has no handoff there. */
export function closedAt(root: string, sha: string, id: string, run: GitRun = gitRaw): string[] {
  const r = run(root, "show", `${sha}:${PLANS_ACTIVE_DIR}/${id}.md`);
  return r.ok ? sectionPaths(h2Sections(r.out).get("Closed files") ?? []) : [];
}

/** The run's phases in order of their first launch, each with its handoff's closed files (at its last `head_end`) and its transcripts. */
export function runClosurePhases(run: StoryRun, analyses: readonly Analysis[], root: string, gitRun: GitRun = gitRaw): ClosurePhase[] {
  const owners = run.sessions.filter((s) => s.role === PHASE_OWNER && phaseLabel(s.phase)).sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));
  const labels = [...new Set(owners.map((s) => phaseLabel(s.phase)!))];
  return labels.map((label) => {
    const sessions = new Set(owners.filter((s) => phaseLabel(s.phase) === label).map((s) => s.id));
    const ends = run.fullRuns.filter((l) => phaseLabel(l.phase) === label && typeof l.head_end === "string" && l.end).sort((a, b) => String(a.end).localeCompare(String(b.end)));
    const sha = ends.at(-1)?.head_end;
    return { label, closed: typeof sha === "string" ? closedAt(root, sha, run.id, gitRun) : [], analyses: analyses.filter((a) => sessions.has(a.session)) };
  });
}

/** The *File closure* section: one row per file and reading phase, the most tokens first, then a total; or why there is nothing to measure. */
export function closureLines(phases: readonly ClosurePhase[], mainRoot: string): string[] {
  const out = ["\n## File closure: reads by a later phase of a file an earlier phase closed (file, closed in, read in, calls, result tokens)"];
  if (phases.length < 2) return [...out, "  one phase: nothing to measure"];
  if (!phases.some((p) => p.closed.length)) return [...out, "  no handoff lists a closed file"];
  const rows = closureRows(phases, mainRoot);
  for (const r of rows) out.push(`  ${r.path}: closed ${r.closedIn} · read ${r.readIn} · ${r.calls} calls · ${k(r.tok)}`);
  if (!rows.length) return [...out, "  none"];
  out.push(`  total: ${rows.reduce((n, r) => n + r.calls, 0)} calls · ${k(rows.reduce((n, r) => n + r.tok, 0))} over ${new Set(rows.map((r) => r.path)).size} files`);
  return out;
}

/** Whether a read path is a repo file whose content a second reader gets again: not outside the repo, not under `tmp/`, not named by a variable or a substitution, which another call may set to another file. */
export const shareable = (path: string): boolean => !/[$`]/.test(path) && !path.startsWith("/") && !path.startsWith("tmp/") && !path.startsWith("../");

/**
 * One file a subagent read that its phase already had: the session, the path, who read it first (`owner`, or the id
 * of an earlier subagent of the session), the subagents that read it again, their calls, result tokens and carry.
 */
export type SharedReadRow = { session: string; path: string; first: string; readers: string[]; calls: number; tok: number; carry: number };

/**
 * The reads by a session's subagents of a file the session already had: one its owner (the main transcript) read
 * before the Agent call that started the subagent (matched by description; any owner read when none matches), or one
 * an earlier-started subagent of the session read. A read by the owner after a subagent is not counted: an owner checks
 * what a leaf did. A call that reads several paths splits its tokens and carry among them. Paths outside the repo (a
 * brief the owner wrote for its leaves) and under `tmp/` (a log each run rewrites) are not counted.
 */
export function sharedReadRows(analyses: readonly Analysis[], mainRoot: string): SharedReadRow[] {
  const rows = new Map<string, SharedReadRow>();
  const sessions = [...new Set(analyses.map((a) => a.session))];
  for (const session of sessions) {
    const owner = analyses.find((a) => a.session === session && !a.sub);
    const subs = analyses.filter((a) => a.session === session && a.sub).sort((a, b) => a.start.localeCompare(b.start));
    if (!subs.length) continue;
    const ownerReads = (owner?.toolCalls ?? []).map((c) => ({ n: c.n, paths: callReadPaths(c, mainRoot) }));
    const launches = (owner?.toolCalls ?? []).filter((c) => c.name === "Agent" || c.name === "Task");
    const seenBy = new Map<string, string>();
    for (const sub of subs) {
      const launch = launches.find((c) => c.input.description === sub.desc);
      const had = new Map(seenBy);
      for (const r of ownerReads) if (!launch || r.n < launch.n) for (const p of r.paths) had.set(p, "owner");
      for (const call of sub.toolCalls) {
        const paths = callReadPaths(call, mainRoot);
        for (const path of paths.filter(shareable)) {
          const first = had.get(path);
          if (first !== undefined) {
            const key = `${session}|${path}`;
            const row = rows.get(key) ?? { session, path, first, readers: [], calls: 0, tok: 0, carry: 0 };
            if (!row.readers.includes(sub.id)) row.readers.push(sub.id);
            row.calls++;
            row.tok += call.tok / paths.length;
            row.carry += call.carry / paths.length;
            rows.set(key, row);
          }
          if (!seenBy.has(path)) seenBy.set(path, sub.id);
        }
      }
    }
  }
  return [...rows.values()].sort((a, b) => b.carry - a.carry || b.tok - a.tok || a.path.localeCompare(b.path));
}

/** The *Shared reads* section: the `top` rows with the most carry, then a total; nothing when no transcript is a subagent. */
export function sharedReadLines(analyses: readonly Analysis[], mainRoot: string, top = 20): string[] {
  if (!analyses.some((a) => a.sub)) return [];
  const out = ["\n## Shared reads: subagent reads of a file the owner read before starting it, or an earlier subagent read (file, first by, read again by, calls, result tokens, carry weighted)"];
  const rows = sharedReadRows(analyses, mainRoot);
  if (!rows.length) return [...out, "  none"];
  const short = (id: string) => (id === "owner" ? id : id.slice(0, 8));
  for (const r of rows.slice(0, top)) out.push(`  ${r.path}: first ${short(r.first)} · again ${r.readers.map(short).join(" ")} · ${r.calls} calls · ${k(r.tok)} · carry ${k(r.carry)}`);
  if (rows.length > top) out.push(`  … ${rows.length - top} more left out`);
  const fromOwner = rows.filter((r) => r.first === "owner");
  out.push(
    `  total: ${rows.reduce((n, r) => n + r.calls, 0)} calls · ${k(rows.reduce((n, r) => n + r.tok, 0))} · carry ${k(rows.reduce((n, r) => n + r.carry, 0))} over ${rows.length} files; ` +
      `of them first read by the owner: ${fromOwner.length} files · carry ${k(fromOwner.reduce((n, r) => n + r.carry, 0))}`,
  );
  return out;
}
