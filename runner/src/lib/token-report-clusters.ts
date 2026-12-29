// The *Cluster growth* section of `token-report --session` and `--story`, and of the retro pack: how much each cluster of
// a phase owner's work grew its context, against the tokens `outline --cluster` gives the files it read or edited, so
// `CLUSTER_FACTOR` (cluster-size.ts) is set from runs. A cluster's commits name it (`<id> C2: …`).
import fs from "node:fs";
import path from "node:path";

import { invariant } from "./assert.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { isWrite } from "../hooks/count-calls.mjs";
import { CLUSTER_FACTOR } from "./cluster-size.ts";
import { tokensOf } from "./token-estimate.ts";
import { PHASE_OWNER, phaseLabel } from "./full-runs-line.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { bashCommands, repoPath } from "./ledger-probe.ts";
import { PLANS_ROOT } from "./plan-paths.ts";
import { callReads, shareable } from "./token-report-closure.ts";
import type { Analysis, ToolCallRow } from "./token-report-parse.ts";
import { k } from "./token-report-sections.ts";
import { COMMIT, mainCommits, type Commit } from "./token-report-session-cost.ts";
import type { StoryRun } from "./token-report-story.ts";

// ── Spans ──

/** One owner session as the measure reads it: its story (null: the one its cluster commits name), its phase label, its transcript. */
export type GrowthSession = { story: string | null; phase: string; analysis: Analysis };

/** One cluster's span: the clusters its last commit closes, its calls, the file tokens it read and the context it grew. */
export type ClusterSpan = { story: string; phase: string; clusters: string[]; calls: number; read: number; growth: number };

/** A session's calls before its first span (the start) and after its last cluster commit (the end), with the context at each side. */
export type SessionEdges = { story: string; phase: string; start: { calls: number; from: number; to: number }; end: { calls: number; from: number; to: number } };

/** The text of a repo file as it stood at the commit a cluster's last commit call made; null when it cannot be read. */
export type TextAt = (file: string, commit: ToolCallRow) => string | null;

/**
 * `<story> C2: …`, `<story> C2, C3: …` or `<story> C2+C3: …` in a commit message, at a line start or after a quote; a
 * few words may stand between the ids and the colon (`<story> C6a, C6b code: …`).
 */
const CLUSTER_SUBJECT = /(?:^|[\s"'(])([a-z0-9][\w.-]*) (C\d+[a-z]?(?:(?:, ?| ?\+ ?| and | & )C\d+[a-z]?)*)(?: [^:\n"'`]{1,30})?:/gm;
const EDITS = new Set(["Edit", "MultiEdit", "Write", "NotebookEdit"]);
const OUTLINE_CLUSTER = /\boutline\b[^\n|;&]*--cluster\b/;
const byId = (a: string, b: string): number => a.localeCompare(b, "en", { numeric: true });

/**
 * The story and clusters a `git commit` command's message names; null for any other command, or a message naming no
 * cluster. With `story` known, only its own count: a command may hold another's in a test it writes.
 */
export function commitClusters(command: string, story: string | null = null): { story: string; clusters: string[] } | null {
  return COMMIT.test(command) ? namedClusters(command, story) : null;
}

/** The story and clusters `text`, a commit's subject or a command that holds one, names first, those of `story` when it is given; null when it names none. */
function namedClusters(text: string, story: string | null = null): { story: string; clusters: string[] } | null {
  const m = [...text.matchAll(CLUSTER_SUBJECT)].find((found) => story === null || found[1] === story);
  return m ? { story: m[1]!, clusters: [...new Set(m[2]!.match(/C\d+[a-z]?/g)!)] } : null;
}

const commandOf = (c: ToolCallRow): string | null => (!c.error && c.name === "Bash" && typeof c.input.command === "string" ? c.input.command : null);

/**
 * The `commits` made while Bash call `c` ran, by their author times (whole seconds), oldest first: how a commit is
 * found whose command holds no `git commit`, such as a script that runs it. None for a call whose times are unknown.
 */
function madeDuring(c: ToolCallRow, commits: readonly Commit[]): Commit[] {
  if (commandOf(c) === null || !c.ran) return [];
  const { from, to } = c.ran;
  return commits.filter(({ at }) => Date.parse(at) > from - 1000 && Date.parse(at) <= to);
}

/**
 * Whether a call ends the session's start: a commit (the preflight's handoff), its `git commit` in the command or one
 * of `commits` made while it ran, or an `outline --cluster` call (the map's sizing). The start runs through the last
 * such call before the session's first edit.
 */
function endsStart(c: ToolCallRow, commits: readonly Commit[]): boolean {
  const cmd = commandOf(c);
  return cmd !== null && (COMMIT.test(cmd) || OUTLINE_CLUSTER.test(cmd) || madeDuring(c, commits).length > 0);
}

/** The redirect operators that write their target. */
const WRITES_TARGET = new Set([">", ">>", ">|", "&>", "&>>"]);
/** The path literal of a Python `open(…, "w")` or `open(…, "a")`. */
const PYTHON_OPEN = /\bopen\(\s*(["'])([^"'\n]+)\1\s*,\s*["'][wa]/g;

/** The files a Bash command writes, as written: each `sed -i` file operand, each redirect's target (not under `/dev/`), and each path literal a Python `open(…, "w")` names. */
function bashWritePaths(command: string): string[] {
  const paths: string[] = [];
  for (const { words, redirects } of bashCommands(command)) {
    for (const { op, target } of redirects) if (target && WRITES_TARGET.has(op) && !target.text.startsWith("/dev/")) paths.push(target.text);
    const [head, ...args] = words.map((w) => w.text);
    if (head !== "sed" || !args.some((a) => /^-[A-Za-z]*i/.test(a))) continue;
    const operands = args.filter((a) => !a.startsWith("-"));
    paths.push(...(args.includes("-e") ? operands.slice(args.filter((a) => a === "-e").length) : operands.slice(1)));
  }
  for (const m of command.matchAll(PYTHON_OPEN)) paths.push(m[2]!);
  return paths.filter(Boolean);
}

/**
 * The repo paths a call writes: an Edit, Write or NotebookEdit's file, or the files a Bash write (`isWrite` of
 * runner/src/hooks/count-calls.mjs) names; an empty list for a Bash write that names no file it writes, and null for a
 * call that writes nothing or failed.
 */
function editPaths(c: ToolCallRow, mainRoot: string): string[] | null {
  if (c.error) return null;
  const command = commandOf(c);
  if (command !== null) return isWrite(c.name, c.input) ? bashWritePaths(command).map((f) => repoPath(f, mainRoot)) : null;
  if (!EDITS.has(c.name)) return null;
  const file = typeof c.input.file_path === "string" ? c.input.file_path : typeof c.input["notebook_path"] === "string" ? c.input["notebook_path"] : null;
  return file === null ? null : [repoPath(file, mainRoot)];
}

/**
 * Whether a call writes outside the start's own output: a write to a repo file under neither `docs/plans/` nor `tmp/`
 * (a path outside the repo, as the scratchpad, is no work), or a Bash write that names no file.
 */
function writesWork(c: ToolCallRow, mainRoot: string): boolean {
  const paths = editPaths(c, mainRoot);
  return paths !== null && (paths.length === 0 || paths.some((p) => !path.isAbsolute(p) && !p.startsWith(PLANS_ROOT) && !p.startsWith("tmp/")));
}

/**
 * The file tokens a span read: each repo file it read (`callReads`: a Read, or one a Bash call prints) or edited,
 * once, as `tokensOf` of the whole file at the span's last commit; a file read only in ranges (a Read's offset or
 * limit, `sed -n 'A,Bp'`, `head`) counts the lines they took. Paths outside the repo and under `tmp/` are left out, as
 * `outline --cluster` never lists them.
 */
export function spanReadTokens(calls: readonly ToolCallRow[], commit: ToolCallRow, textAt: TextAt, mainRoot: string): number {
  const whole = new Set<string>();
  const ranges = new Map<string, [number, number][]>();
  for (const c of calls) {
    for (const r of callReads(c, mainRoot)) {
      if (r.lines) ranges.set(r.path, [...(ranges.get(r.path) ?? []), ...r.lines]);
      else whole.add(r.path);
    }
    for (const edited of editPaths(c, mainRoot) ?? []) whole.add(edited);
  }
  let read = 0;
  for (const p of new Set([...whole, ...ranges.keys()])) {
    if (!shareable(p)) continue;
    const text = textAt(p, commit);
    if (text === null) continue;
    if (whole.has(p)) {
      read += tokensOf(text);
      continue;
    }
    const lines = text.split("\n");
    const taken = new Set<number>();
    for (const [from, to] of ranges.get(p)!) for (let i = from; i <= Math.min(to, lines.length); i++) taken.add(i);
    read += tokensOf([...taken].sort((a, b) => a - b).map((i) => lines[i - 1]).join("\n"));
  }
  return read;
}

/**
 * A session's spans and edges. A cluster's span runs from the call after the previous span's last call through the
 * cluster's own last commit; clusters whose last commit is the same call share one span. The first span starts after
 * the start: the calls through the last `git commit` or `outline --cluster` call before the session's first write
 * outside `docs/plans/` and `tmp/` (an Edit, a Write or a Bash write; none: an empty start). Growth is the sum of
 * each call's rise over the one before it, from the call before the span's first, so a compaction inside a span takes
 * nothing off what the context grew on either side of it. A call whose command names no cluster takes the clusters of
 * the story's own `commits` made while it ran (`madeDuring`); a session with no story takes none, since another
 * session's commits may lie in its time.
 */
export function sessionGrowth(s: GrowthSession, textAt: TextAt, mainRoot: string, commits: readonly Commit[] = []): { spans: ClusterSpan[]; edges: SessionEdges | null } {
  const calls = s.analysis.toolCalls;
  const lastOf = new Map<string, number>();
  let story = s.story;
  const own = story === null ? [] : commits.filter((c) => c.subject.startsWith(`${story}:`) || namedClusters(c.subject)?.story === story);
  calls.forEach((c, i) => {
    const cmd = commandOf(c);
    const inCommand = cmd === null ? null : commitClusters(cmd, s.story);
    for (const named of inCommand ? [inCommand] : madeDuring(c, own).flatMap((made) => namedClusters(made.subject) ?? [])) {
      story ??= named.story;
      for (const id of named.clusters) lastOf.set(id, i);
    }
  });
  if (!lastOf.size || story === null) return { spans: [], edges: null };
  const closes = new Map<number, string[]>();
  for (const [id, i] of lastOf) closes.set(i, [...(closes.get(i) ?? []), id]);
  const ends = [...closes.keys()].sort((a, b) => a - b);
  // The handoff and scratch files are the start's own output: a write to them does not end the start.
  const firstEdit = calls.findIndex((c, i) => i < ends[0]! && writesWork(c, mainRoot));
  const limit = firstEdit < 0 ? ends[0]! : firstEdit;
  let startEnd = -1;
  for (let i = 0; i < limit; i++) if (endsStart(calls[i]!, own)) startEnd = i;
  const ctxAt = (i: number): number => (i < 0 ? s.analysis.ctx0 : calls[i]!.ctx);
  const spans: ClusterSpan[] = [];
  let prev = startEnd;
  for (const end of ends) {
    const commit = calls[end]!;
    let growth = 0;
    for (let i = prev + 1; i <= end; i++) growth += Math.max(0, ctxAt(i) - ctxAt(i - 1));
    spans.push({
      story,
      phase: s.phase,
      clusters: closes.get(end)!.sort(byId),
      calls: end - prev,
      read: spanReadTokens(calls.slice(prev + 1, end + 1), commit, textAt, mainRoot),
      growth,
    });
    prev = end;
  }
  const last = calls.length - 1;
  return {
    spans,
    edges: { story, phase: s.phase, start: { calls: startEnd + 1, from: s.analysis.ctx0, to: ctxAt(startEnd) }, end: { calls: last - prev, from: ctxAt(prev), to: ctxAt(last) } },
  };
}

// ── Sessions ──

/** `--session`: each main transcript, in order of its start, its phase named by its session id's first 8 characters. */
export function sessionGrowthSessions(analyses: readonly Analysis[]): GrowthSession[] {
  return analyses
    .filter((a) => !a.sub)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((a) => ({ story: null, phase: a.session.slice(0, 8), analysis: a }));
}

/** `--story`: the main transcript of each phase owner session of the run, in order of its launch, with its phase label. */
export function storyGrowthSessions(run: StoryRun, analyses: readonly Analysis[]): GrowthSession[] {
  const owners = run.sessions.filter((s) => s.role === PHASE_OWNER && phaseLabel(s.phase)).sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));
  const seen = new Set<string>();
  return owners.flatMap((s) => {
    if (seen.has(s.id)) return [];
    seen.add(s.id);
    return analyses.filter((a) => a.session === s.id && !a.sub).map((a) => ({ story: run.id, phase: phaseLabel(s.phase)!, analysis: a }));
  });
}

// ── Files at a commit ──

const bare = (s: string): string => s.replace(/[\\"'`]/g, "");
/** git's refusal of `git show <commit>:<path>` for a path the commit does not hold. */
const MISSING_PATH = /fatal: path '.*' (?:does not exist in|exists on disk, but not in) /;
/** How many leading characters of a commit's subject its command must hold, backslashes and quotes left out of both. */
const SUBJECT_CHARS = 40;

/** The commits on any ref of checkout `mainRoot` since the day before the first of `sessions` began, oldest first. A git failure throws. */
export function sessionCommits(mainRoot: string, sessions: readonly GrowthSession[], run: GitRun = gitRaw): Commit[] {
  const starts = sessions.map((s) => s.analysis.start).filter(Boolean).sort();
  const since = starts.length ? new Date(Date.parse(starts[0]!) - 86_400_000) : null;
  // `--all` is not probed as a ref, so the list is never null (an empty one is no commits).
  const listed = mainCommits(mainRoot, since, { ref: "--all", sizes: false, run });
  invariant(listed !== null, `git log --all in ${mainRoot} gave no list`);
  return [...listed].reverse();
}

/**
 * Files as they stood at each cluster commit, read with `git show` in checkout `mainRoot`. A commit call is matched to
 * the oldest of `commits` (`sessionCommits`) whose subject's start its command holds, else to the last one made while
 * it ran, each commit to one call; a call with no match, or a file its commit does not hold, reads the file in `mainRoot` as it is now.
 */
export function gitTextAt(mainRoot: string, sessions: readonly GrowthSession[], run: GitRun = gitRaw, commits: readonly Commit[] = sessionCommits(mainRoot, sessions, run)): TextAt {
  const taken = new Set<string>();
  const hashOf = new Map<ToolCallRow, string | null>();
  const texts = new Map<string, string | null>();
  const show = (hash: string, file: string): string | null => {
    const r = run(mainRoot, "show", `${hash}:${file}`);
    if (r.ok) return r.out;
    // fallback: optional data, a file its commit does not hold reads as it is now; any other git failure throws
    if (MISSING_PATH.test(r.out)) return null;
    throw new Error(`git show ${hash}:${file} in ${mainRoot}: ${r.out}`);
  };
  const now = (file: string): string | null => {
    try {
      return fs.readFileSync(path.join(mainRoot, file), "utf8");
    } catch (error) {
      // fallback: optional data, a file since deleted, or a folder a Read named, has no text now; any other read error throws
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "EISDIR") return null;
      throw error;
    }
  };
  return (file, commit) => {
    if (!hashOf.has(commit)) {
      const cmd = bare(commandOf(commit) ?? "");
      const free = commits.filter((c) => !taken.has(c.hash));
      const hit = free.find((c) => cmd.includes(bare(c.subject).slice(0, SUBJECT_CHARS))) ?? madeDuring(commit, free).at(-1);
      if (hit) taken.add(hit.hash);
      hashOf.set(commit, hit?.hash ?? null);
    }
    const hash = hashOf.get(commit) ?? null;
    const key = `${hash ?? "now"}:${file}`;
    if (!texts.has(key)) texts.set(key, (hash === null ? null : show(hash, file)) ?? now(file));
    return texts.get(key)!;
  };
}

// ── Section ──

/**
 * The fewest file tokens a span reads for its ratio to count: under it, the owner read the cluster's files before the
 * span or edited them by a script, which the measure does not see, so the ratio measures nothing.
 */
const MIN_READ = 1000;

const ratioOf = (s: ClusterSpan): number | null => (s.read >= MIN_READ ? s.growth / s.read : null);

/**
 * The *Cluster growth* section: one line per span (story, phase, clusters, read, growth, ratio, calls), then each
 * session's start and end, then the mean ratio over the spans beside `CLUSTER_FACTOR`; or *no cluster commits*. A span
 * that read no file has no ratio and stays out of the mean, and one that read
 * under `MIN_READ` tokens is printed as unmeasured and stays out too. `commits` finds those a script made (`sessionGrowth`).
 */
export function clusterGrowthLines(sessions: readonly GrowthSession[], textAt: TextAt, mainRoot: string, commits: readonly Commit[] = []): string[] {
  const out = ["\n## Cluster growth: each cluster's context growth against the tokens outline --cluster gives the files it read or edited (story · phase · clusters: read, growth, ratio, calls)"];
  const got = sessions.map((s) => sessionGrowth(s, textAt, mainRoot, commits));
  const spans = got.flatMap((g) => g.spans);
  if (!spans.length) return [...out, "  no cluster commits"];
  for (const s of spans) {
    const r = ratioOf(s);
    const why = r !== null ? r.toFixed(1) : s.read > 0 ? `unmeasured (under ${k(MIN_READ)} read)` : "none (no file read)";
    out.push(`  ${s.story} · ${s.phase} · ${s.clusters.join("+")}: read ${k(s.read)} · growth ${k(s.growth)} · ratio ${why} · ${s.calls} calls`);
  }
  for (const e of got.flatMap((g) => g.edges ?? [])) {
    out.push(`  ${e.story} · ${e.phase}: start ${e.start.calls} calls, context ${k(e.start.from)} → ${k(e.start.to)} · end ${e.end.calls} calls, context ${k(e.end.from)} → ${k(e.end.to)}`);
  }
  const measured = spans.filter((s) => ratioOf(s) !== null);
  const phases = new Set(measured.map((s) => `${s.story}|${s.phase}`)).size;
  const mean = measured.reduce((n, s) => n + ratioOf(s)!, 0) / (measured.length || 1);
  out.push(
    measured.length
      ? `  mean ratio ${mean.toFixed(2)} over ${measured.length} span${measured.length === 1 ? "" : "s"} in ${phases} phase${phases === 1 ? "" : "s"} · CLUSTER_FACTOR ${CLUSTER_FACTOR}`
      : `  mean ratio: no span has one · CLUSTER_FACTOR ${CLUSTER_FACTOR}`,
  );
  return out;
}
