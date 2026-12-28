// The Dollars and commits section of `npm run token-report -- --session <id or title>`, and the title lookup: what each
// named session cost, with its subagents, and the commits it and they landed on main.
import fs from "node:fs";
import path from "node:path";

import { readRunLines, type RunLine } from "./full-runs-line.ts";
import { gitInput, gitRaw, type GitInputRun, type GitResult, type GitRun } from "./git-run.ts";
import { MAIN_BRANCH } from "./this-project.ts";
import type { Transcript } from "./token-report-parse.ts";
import { priceTranscript } from "./token-report-story.ts";

// ── Titles ──

/**
 * A session's title: the last title line of its transcript (`customTitle` from a rename, else `aiTitle`), or null. Only
 * the lines that may hold a title are parsed; one that does not parse throws naming `file` and its line, unless it is
 * a cut-off last line (no newline after it), which a writer is still appending.
 */
export function transcriptTitle(text: string, file = "transcript"): string | null {
  let custom: string | null = null;
  let ai: string | null = null;
  const lines = text.split("\n");
  for (const [i, l] of lines.entries()) {
    if (!l.includes('-title"')) continue;
    let o;
    try {
      o = JSON.parse(l);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      if (i === lines.length - 1) break;
      throw new Error(`${file}:${i + 1}: not a JSON line: ${error.message}`, { cause: error });
    }
    if (o.type === "custom-title" && typeof o.customTitle === "string") custom = o.customTitle;
    if (o.type === "ai-title" && typeof o.aiTitle === "string") ai = o.aiTitle;
  }
  return custom ?? ai;
}

const mainFiles = (dirs: readonly string[]) => dirs.flatMap((d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".jsonl")).map((f) => path.join(d, f)) : []));

/**
 * The session a `--session` entry that starts no transcript's file name in `dirs` names by title: the most recently
 * written main transcript whose title holds the entry, case aside, with that title. Null when the entry is an id prefix
 * or no title holds it. Files are read newest first, and the first match ends the search.
 */
export function sessionByTitle(dirs: readonly string[], entry: string): { session: string; title: string } | null {
  const files = mainFiles(dirs);
  if (files.some((f) => path.basename(f).startsWith(entry))) return null;
  const want = entry.toLowerCase();
  for (const { f } of files.map((f) => ({ f, at: fs.statSync(f).mtimeMs })).sort((a, b) => b.at - a.at)) {
    const title = transcriptTitle(fs.readFileSync(f, "utf8"), f);
    if (title?.toLowerCase().includes(want)) return { session: path.basename(f, ".jsonl"), title };
  }
  return null;
}

// ── Commits ──

/** A commit reachable from main: its short hash, author date (kept by a rebase), subject and lines added plus deleted. */
export type Commit = { hash: string; at: string; subject: string; lines: number };

/** A Bash call that ran `git commit`: its command, when it was issued, and when its result came back (null if never). */
export type CommitCall = { command: string; from: string; to: string | null };

/** A command that runs `git commit` (in this checkout or, with `-C`, another). */
export const COMMIT = /\bgit\b(?: -C \S+)? commit\b/;

/** The `git commit` calls of a transcript, from its Bash tool calls and their results. */
export function commitCalls(t: Pick<Transcript, "lines">): CommitCall[] {
  const calls = new Map<string, CommitCall>();
  for (const l of t.lines) {
    if (!l.includes("tool_use") && !l.includes("tool_result")) continue;
    // Each line is a JSON record (`readTranscriptLines`).
    const o = JSON.parse(l);
    const content = o.message?.content;
    if (!Array.isArray(content) || typeof o.timestamp !== "string") continue;
    for (const b of content) {
      if (b?.type === "tool_use" && b.name === "Bash" && typeof b.input?.command === "string" && COMMIT.test(b.input.command)) {
        calls.set(b.id, { command: b.input.command, from: o.timestamp, to: null });
      } else if (b?.type === "tool_result" && calls.has(b.tool_use_id)) {
        calls.get(b.tool_use_id)!.to = o.timestamp;
      }
    }
  }
  return [...calls.values()];
}

/**
 * The commits reachable from `ref` in checkout `root` dated at or after `since` (git's commit date), less those authored
 * after `until`; null when `ref` is not there (a `-` option such as `--all` is not probed). Any other git failure throws. Their sizes (`lines`) are diffed only for the commits kept, and only with
 * `sizes`, since `--numstat` costs seconds over a long history; without it `lines` is 0. `until` filters by author date
 * here, not with git's `--until`, which reads the commit date: a branch rebased after its session ends keeps its commits.
 */
export function mainCommits(
  root: string,
  since: Date | null,
  { ref = MAIN_BRANCH, until = null, sizes = true, run = gitRaw, runInput = gitInput }: { ref?: string; until?: Date | null; sizes?: boolean; run?: GitRun; runInput?: GitInputRun } = {},
): Commit[] | null {
  const out = (r: GitResult, args: readonly string[]): string => {
    if (!r.ok) throw new Error(`git ${args.join(" ")} in ${root}: ${r.out}`);
    return r.out;
  };
  const args = ["log", ref, "--abbrev=10", "--format=%h%x00%aI%x00%s"];
  if (since) args.push(`--since=${since.toISOString()}`);
  if (!ref.startsWith("-")) {
    const probe = ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`];
    const r = run(root, ...probe);
    // fallback: a probe whose failure is the answer: `--verify --quiet` fails with no message when `ref` is not there; any other failure throws
    if (!r.ok && r.out === "") return null;
    out(r, probe);
  }
  const listed = out(run(root, ...args), args);
  const commits = listed
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [hash = "", at = "", subject = ""] = line.split("\0");
      return { hash, at, subject, lines: 0 };
    })
    .filter((c) => !until || Date.parse(c.at) <= until.getTime());
  if (!sizes || !commits.length) return commits;
  const sizeOf = new Map<string, number>();
  const statArgs = ["log", "--stdin", "--no-walk=unsorted", "--abbrev=10", "--format=%x01%h", "--numstat"];
  const stats = out(runInput(root, commits.map((c) => c.hash).join("\n") + "\n", ...statArgs), statArgs);
  for (const block of stats.split("\x01").slice(1)) {
    const [hash = "", ...stat] = block.split("\n");
    const lines = stat.reduce((n, s) => {
      const [a, d] = s.split("\t");
      return n + (Number(a) || 0) + (Number(d) || 0);
    }, 0);
    sizeOf.set(hash, lines);
  }
  return commits.map((c) => ({ ...c, lines: sizeOf.get(c.hash) ?? 0 }));
}

/** Slack on each side of a call's window, for clock rounding (git keeps whole seconds). */
const SLACK_MS = 5000;
/** How long a call with no result is taken to have run. */
const OPEN_MS = 10 * 60000;
/** How many leading characters of a subject a command must hold, backslashes and quotes left out of both. */
const SUBJECT_CHARS = 40;
const bare = (s: string) => s.replace(/[\\"'`]/g, "");

/**
 * The commits `calls` made: for each call, the commit not yet in `taken` whose author date falls in the call's window
 * and whose subject's start the command holds, nearest the call's end. Adds each match to `taken`, so a commit goes to
 * one call only.
 */
export function matchCommits(calls: readonly CommitCall[], commits: readonly Commit[], taken: Set<string>): Commit[] {
  const found: Commit[] = [];
  for (const c of calls) {
    const from = Date.parse(c.from) - SLACK_MS;
    const to = (c.to ? Date.parse(c.to) : Date.parse(c.from) + OPEN_MS) + SLACK_MS;
    const cmd = bare(c.command);
    let best: Commit | null = null;
    for (const k of commits) {
      if (taken.has(k.hash)) continue;
      const at = Date.parse(k.at);
      if (at < from || at > to || !cmd.includes(bare(k.subject).slice(0, SUBJECT_CHARS))) continue;
      if (!best || Math.abs(at - to) < Math.abs(Date.parse(best.at) - to)) best = k;
    }
    if (best) {
      taken.add(best.hash);
      found.push(best);
    }
  }
  return found;
}

// ── Dollars ──

/** Every run line of the main checkout: `tmp/state/full-runs.jsonl` and each story's `docs/plans/run-state/<id>/full-runs.jsonl`, once each. */
export function allRunLines(mainRoot: string): RunLine[] {
  const files = [path.join(mainRoot, "tmp", "state", "full-runs.jsonl")];
  const stateDir = path.join(mainRoot, "docs", "plans", "run-state");
  if (fs.existsSync(stateDir)) for (const d of fs.readdirSync(stateDir)) files.push(path.join(stateDir, d, "full-runs.jsonl"));
  const seen = new Set<string>();
  return files.flatMap(readRunLines).filter((l) => {
    const key = `${l.session}|${l.start ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** One session with its subagents: what it cost and what it landed on main. */
export type SessionCost = {
  session: string;
  start: string;
  model: string;
  /** Recorded `cost_usd` when every run line of the session has one, else its transcripts' priced dollars; null when a model has no price. */
  usd: number | null;
  recorded: boolean;
  subagents: number;
  commits: Commit[];
};

/** Each session of `transcripts` (main and subagents), oldest first, so a commit goes to the session that made it. */
export function sessionCosts(transcripts: readonly Transcript[], runLines: readonly RunLine[], commits: readonly Commit[]): SessionCost[] {
  const groups = new Map<string, Transcript[]>();
  for (const t of transcripts) groups.set(t.session, [...(groups.get(t.session) ?? []), t]);
  const taken = new Set<string>();
  return [...groups]
    .map(([session, ts]) => ({ session, ts, start: ts.map((t) => t.start).sort()[0] ?? "" }))
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(({ session, ts, start }) => {
      const mine = runLines.filter((l) => l.session === session);
      const priced = ts.map(priceTranscript);
      const recorded = mine.length > 0 && mine.every((l) => typeof l.cost_usd === "number");
      const usd = recorded ? mine.reduce((a, l) => a + l.cost_usd!, 0) : priced.every((p) => p.usd !== null) ? priced.reduce((a, p) => a + p.usd!, 0) : null;
      const main = ts.findIndex((t) => !t.sub);
      return {
        session,
        start,
        model: main < 0 ? "" : priced[main]!.model,
        usd,
        recorded,
        subagents: ts.filter((t) => t.sub).length,
        commits: matchCommits(ts.flatMap(commitCalls), commits, taken),
      };
    });
}

const lineSum = (cs: readonly Commit[]) => cs.reduce((a, c) => a + c.lines, 0);

/** The section's lines: each session's dollars and commits, then a total when there are several. `noMain`: no branch main to find commits on. */
export function sessionCostLines(costs: readonly SessionCost[], noMain = false): string[] {
  const out = ["", `## Dollars and commits: session, start, model, dollars, subagents, commits on ${MAIN_BRANCH}, lines changed`];
  if (noMain) out.push(`  (no branch ${MAIN_BRANCH} in the main checkout: commits not counted)`);
  for (const c of costs) {
    const usd = c.usd === null ? "unpriced (a model with no price)" : `$${c.usd.toFixed(2)} ${c.recorded ? "(recorded)" : "(priced)"}`;
    out.push(`  ${c.session.slice(0, 8)}  ${c.start.slice(0, 16)}  ${(c.model || "-").replace(/^claude-/, "")}  ${usd}  ${c.subagents} subagents  ${c.commits.length} commits  ${lineSum(c.commits)} lines`);
    for (const k of c.commits) out.push(`    ${k.hash}  ${String(k.lines).padStart(6)}  ${k.subject.slice(0, 90)}`);
  }
  if (costs.length > 1) {
    const all = costs.flatMap((c) => c.commits);
    const total = costs.reduce((a, c) => a + (c.usd ?? 0), 0);
    out.push(`  total: $${total.toFixed(2)}, ${all.length} commits, ${lineSum(all)} lines${costs.some((c) => c.usd === null) ? " (unpriced sessions left out)" : ""}`);
  }
  out.push("  Dollars: recorded cost_usd for a run queue session, else each API call priced at its model's rates, with");
  out.push(`  cache reads and 1 h and 5 min cache writes at their own rates. Commits: reachable from ${MAIN_BRANCH}, author date`);
  out.push("  inside a git commit call of the session or its subagents, subject named in that call's command.");
  return out;
}
