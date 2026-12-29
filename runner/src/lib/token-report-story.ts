// One story's run for `token-report --story`: its state, its session records and transcripts across every project
// folder of this repo, which step each session belongs to, and the Steps and Phases sections priced in dollars.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import type { StoryState } from "./backlog.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import { PHASE_OWNER, phaseLabel, readRunLines, sessionRole, type RunLine } from "./full-runs-line.ts";
import { git, type GitRun } from "./git-run.ts";
import { jsonlEntries, readJsonl } from "./jsonl.ts";
import { agentTree, agentTreeIds, findAgent, findRequestAgent, type AgentHome } from "./agent-tree.ts";
import { runStateDir, storyFile, storyStateFile, storyId } from "./plan-paths.ts";
import { stepPoints } from "./step-readings.ts";
import { agentType, analyse, isPriced, listTranscripts, weight, type Analysis, type Transcript, type Usage } from "./token-report-parse.ts";
import { history, windowDeltas, type Reading, type WindowDelta } from "./usage-window-deltas.ts";
import { parseWorktrees } from "./worktree-gc.ts";
import type { Checkout } from "./checkouts.ts";

/** One line of `full-runs.jsonl`, the old name of `RunLine`. */
export type FullRunLine = RunLine;

/** One session of a story's run, from its state or its session records; `file` is its transcript, or null. */
export type StorySession = {
  id: string;
  file: string | null;
  role: string;
  phase: string | null;
  tag: string | null;
  start: string | null;
  end: string | null;
  costUsd: number | null;
  exit: number | null;
  /** The effort a phase owner ran at, from its run line; null when the line keeps none (an older line, a session build's). */
  effort: string | null;
  /** The model a phase owner ran on, from its run line's `owner_model`; null when the line keeps none (an older line, a session build's). */
  ownerModel: string | null;
  /**
   * Where the transcript is when the session ran as a subagent of a driver session (its `session` an agent id): the
   * project folder and the driver session. Absent for a session of its own.
   */
  home?: AgentHome;
  /** The agents a driver's subagent started, at any depth, by their transcripts' `.meta.json`; absent for a session of its own. */
  agents?: string[];
};

/** A story's run, as `resolveStory` reads it from the main checkout and the project folders. */
export type StoryRun = {
  id: string;
  state: StoryState;
  storyFile: string;
  /** The epic's file name, or null for a lone story. */
  epic: string | null;
  fullRuns: RunLine[];
  sessions: StorySession[];
  /** The sessions whose transcript is in no project folder of this repo. */
  missing: string[];
  /** The story's phase reports, absolute paths. */
  reports: string[];
};

/**
 * One row of the main checkout's `tmp/state/heavy-runs.jsonl`: a heavy check that took the machine's lock, or, with
 * `kind: "test"`, a run of named test files that waited for a test slot. A row with no `kind` is a heavy run. A row of
 * `tmp/state/shared-holds.jsonl` has its shape with `kind: "shared"`: a scoped check's shared hold of its checkout's
 * lock, with no `slotsHeld` or `slots`. A row of `tmp/state/parent-waits.jsonl` has it with `kind: "parent"`: a unit
 * worktree's wait on its parent checkout's lock, with no `exit`, `slotsHeld` or `slots` and `ranMs` 0.
 */
export type HeavyRun = { kind?: "test" | "shared" | "parent";checkout: string; command: string; asked: string; waitedMs: number; ranMs: number; exit: number; slotsHeld: number; slots: number; availableMb?: number };

/** A transcript's model (its first API call's), its last timestamp, and its dollars (null when a model has no price). */
export type Priced = { model: string; lastAt: string; usd: number | null };

/** A transcript analysed and priced: what the Steps and Phases sections read. */
export type StoryAnalysis = Analysis & Priced;

/** A step's name for the sessions in no step of the story's `spent`. */
const NO_STEP = "not in a spent step";

// ── Finding the run ──

/** The main checkout's root, from the checkout `cwd` (a run or unit worktree finds the main one). */
export function mainCheckoutRoot(cwd = process.cwd(), run: GitRun = git): string {
  return path.dirname(gitOut(run, cwd, "rev-parse", "--path-format=absolute", "--git-common-dir"));
}

/**
 * The root of the checkout `cwd` is in: a run worktree's own root, where the runner keeps the run's session records
 * and phase reports until the fold carries them to main.
 */
export function checkoutRoot(cwd = process.cwd(), run: GitRun = git): string {
  return gitOut(run, cwd, "rev-parse", "--show-toplevel");
}

/** A git command's stdout in `cwd`; a failure throws, with git's message. */
function gitOut(run: GitRun, cwd: string, ...args: string[]): string {
  const r = run(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} in ${cwd}: ${r.out}`);
  return r.out;
}

/**
 * Every folder under `projects` (default `TOKEN_REPORT_PROJECTS`, else `~/.claude/projects`) that holds this repo's
 * transcripts: the main checkout's slug and every folder whose name starts with it (run and unit worktrees). Main first.
 */
export function repoProjectDirs(mainRoot: string, projects?: string): string[] {
  const root = projects ?? process.env["TOKEN_REPORT_PROJECTS"] ?? path.join(os.homedir(), ".claude", "projects");
  const slug = mainRoot.replace(/[^A-Za-z0-9]/g, "-");
  let names: string[];
  try {
    names = fs.readdirSync(root);
  } catch (error) {
    // fallback: optional data, no projects folder means no transcript yet (the caller reports it); any other error throws
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new Error(`cannot list ${root}: ${(error as Error).message}`, { cause: error });
  }
  return names
    .filter((name) => name.startsWith(slug) && fs.statSync(path.join(root, name)).isDirectory())
    .sort((a, b) => (a === slug ? -1 : b === slug ? 1 : a.localeCompare(b)))
    .map((name) => path.join(root, name));
}

/**
 * The lines of the JSONL file `file` of story `id`: its `story` when the line has one, else its `proposal` `<id>.md` or
 * `opt-<id>.md`; [] when the file is missing.
 */
function runLines(file: string, id: string): RunLine[] {
  const proposals = [`${id}.md`, `opt-${id}.md`];
  return readRunLines(file).filter((o) => (typeof o.story === "string" ? o.story === id : proposals.includes(o.proposal)));
}

/**
 * Story `id`'s lifecycle (its phases, its `sessions`, its `spent`), from the backlog store of `mainRoot`. With no
 * store to read (it cannot be opened, or the record cannot be read), the story's state file while one exists. With
 * neither a store nor a state file it throws what the store threw, one line that says why there is none. `storeGit`
 * finds the clone's store (the real git when not given).
 */
function storyState(mainRoot: Checkout, id: string, storeGit?: GitRun): StoryState {
  try {
    // Only reads, so a store one merge has left older than this code (before the runner's reload) reads too.
    storeFor(mainRoot, storeGit ? { readOnly: true, git: storeGit } : { readOnly: true });
    return stateOf(mainRoot, storyId(id));
  } catch (e) {
    const stateFile = storyStateFile(mainRoot, id);
    if (fs.existsSync(stateFile)) return JSON.parse(fs.readFileSync(stateFile, "utf8")) as StoryState;
    throw e;
  }
}

/**
 * Story `id`'s run: its state (`storyState`), its session records (`<id>.md` lines, and its optimization applier's
 * `opt-<id>.md` lines, of the main checkout's `tmp/state/full-runs.jsonl` and the run state's copy), each session
 * with its transcript found across `repoProjectDirs`, and its phase reports. A `checkout` other than `mainRoot` (the run
 * worktree the retro pack is built in, before the fold) adds its own `tmp/state` records and phase reports, so the
 * pack sees the phases the fold has not yet carried to main. The runner sessions that launched its phase owners
 * (`runnerSessions`) close the list, with role `runner`. A driver launch that ended without the driver's answer keeps
 * its launch request's id on its line; it takes the id of the agent whose transcript names the request
 * (`requestAgent`), as a launch that ended well has. A session with no transcript is listed in `missing`.
 * Throws when the story does not exist, and when its state can be read from nowhere. `storeGit` finds the clone's
 * store, the real git when not given.
 */
export function resolveStory(mainRoot: Checkout, id: string, projects?: string, checkout?: string, storeGit?: GitRun): StoryRun {
  const file = storyFile(mainRoot, id);
  if (!fs.existsSync(file)) throw new Error(`token-report: no story ${id} in ${mainRoot}`);
  // Only the epic is wanted of the story file, so its frontmatter is read here.
  const front = /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(file, "utf8"))?.[1];
  const epic = front ? (JSON.parse(front) as { epic?: unknown }).epic : null;
  const state = storyState(mainRoot, id, storeGit);
  const seen = new Set<string>();
  const roots = checkout && path.resolve(checkout) !== path.resolve(mainRoot) ? [mainRoot, checkout] : [mainRoot];
  const fullRuns = [...roots.map((r) => path.join(r, "tmp", "state", "full-runs.jsonl")), path.join(runStateDir(mainRoot, id), "full-runs.jsonl")]
    .flatMap((f) => runLines(f, id))
    .filter((l) => {
      const key = `${l.session}|${l.start ?? ""}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const ids = [...new Set([...(state.sessions ?? []), ...fullRuns.map((l) => l.session)])];
  const dirs = repoProjectDirs(mainRoot, projects);
  const runners = runnerSessions(dirs, id, fullRuns, new Set(ids));
  const sessions = ids.map((sid): StorySession => {
    const lines = fullRuns.filter((l) => l.session === sid);
    const line = lines.find((l) => l.end) ?? lines[0];
    const dir = dirs.find((d) => fs.existsSync(path.join(d, `${sid}.jsonl`)));
    const own = dir ? null : driverHome(dirs, sid, lines);
    const asked = dir || own ? null : requestAgent(dirs, sid, line, ids);
    const home = own ?? asked?.home ?? null;
    const agent = asked?.agent ?? sid;
    return {
      id: agent,
      file: dir ? path.join(dir, `${sid}.jsonl`) : home ? path.join(home.dir, home.session, "subagents", `agent-${agent}.jsonl`) : null,
      role: !line ? "unknown" : sessionRole(line),
      phase: line?.phase === undefined || line.phase === null ? null : String(line.phase),
      tag: line?.tag ?? null,
      start: line?.start ?? null,
      end: line?.end ?? null,
      costUsd: typeof line?.cost_usd === "number" ? line.cost_usd : null,
      exit: typeof line?.exit === "number" ? line.exit : null,
      effort: line?.effort ?? null,
      ownerModel: line?.owner_model ?? null,
      ...(home ? { home, agents: agentTreeIds(home, agent).slice(1) } : {}),
    };
  });
  for (const r of runners) sessions.push({ id: r.id, file: r.file, role: RUNNER, phase: null, tag: null, start: null, end: null, costUsd: null, exit: null, effort: null, ownerModel: null });
  // A report is kept once, by name: main's copy first, else the checkout's.
  const byName = new Map<string, string>();
  for (const root of roots) {
    const reportDir = path.join(root, "tmp", "state", "full-runs");
    const named = fullRuns.flatMap((l) => (typeof l.report === "string" ? [path.join(root, l.report)] : []));
    const listed = fs.existsSync(reportDir)
      ? fs
          .readdirSync(reportDir)
          .filter((f) => f.startsWith(`${id}-phase-`) && f.endsWith(".md"))
          .map((f) => path.join(reportDir, f))
      : [];
    for (const f of [...listed, ...named]) if (!byName.has(path.basename(f)) && fs.existsSync(f)) byName.set(path.basename(f), f);
  }
  const reports = [...byName.values()].sort();
  return { id, state, storyFile: file, epic: typeof epic === "string" ? epic : null, fullRuns, sessions, missing: sessions.filter((s) => !s.file).map((s) => s.id), reports };
}

/**
 * Where agent `sid`'s transcript is when it ran as a subagent of a driver session: under the `driver_session` its run
 * `lines` name, in the first of `dirs` that holds it, else in any session folder of `dirs` (`findAgent`, for an id that
 * no line names); null when it is in none.
 */
function driverHome(dirs: string[], sid: string, lines: RunLine[]): AgentHome | null {
  for (const session of new Set(lines.flatMap((l) => (l.driver_session ? [l.driver_session] : [])))) {
    const dir = dirs.find((d) => fs.existsSync(path.join(d, session, "subagents", `agent-${sid}.jsonl`)));
    if (dir) return { dir, session };
  }
  return findAgent(dirs, sid);
}

/**
 * The agent that ran launch request `request`, when run line `line` is a driver launch's (`transport` `session`): the
 * one whose transcript, written since the line's start, names the request. Null when none does, and when that agent is
 * among the run's `ids` already (another copy of the line has its id), so that no transcript counts twice.
 */
function requestAgent(dirs: string[], request: string, line: RunLine | undefined, ids: string[]): ReturnType<typeof findRequestAgent> {
  if (line?.transport !== "session") return null;
  const found = findRequestAgent(dirs, request, line.start ? Date.parse(line.start) : 0);
  return found && !ids.includes(found.agent) ? found : null;
}

/** The role of a runner session ([runs.md](../../../runner/docs/runs.md)): the session that launched a story's phase owners. */
export const RUNNER = "runner";

/**
 * The runner sessions of story `id`: each main transcript in `dirs`, not among `known`, that runs `npm run conduct --
 * <id>` in a Bash call and started by the end of the story's run lines. A runner session writes no run line, so this
 * is the only way to find it. Only transcripts written since the first run line's start are read (a file last
 * written before it is skipped unread, as `windowTranscripts` does); with no run line there is no window, and none.
 */
export function runnerSessions(dirs: string[], id: string, fullRuns: RunLine[], known: Set<string>): { id: string; file: string }[] {
  const starts = fullRuns.flatMap((l) => (l.start ? [Date.parse(l.start)] : [])).filter(Number.isFinite);
  const ends = fullRuns.flatMap((l) => [l.start, l.end].flatMap((t) => (t ? [Date.parse(t)] : []))).filter(Number.isFinite);
  if (!starts.length) return [];
  const since = Math.min(...starts);
  const until = Math.max(...ends);
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const conduct = new RegExp(`npm run (?:-s |--silent )?conduct -- ${escaped}(?![\\w.-])`);
  const out: { id: string; file: string }[] = [];
  for (const dir of dirs) {
    for (const f of fs.readdirSync(dir)) {
      const sid = f.slice(0, -6);
      if (!f.endsWith(".jsonl") || known.has(sid) || out.some((o) => o.id === sid)) continue;
      const file = path.join(dir, f);
      if (fs.statSync(file).mtimeMs < since) continue;
      const text = fs.readFileSync(file, "utf8");
      // The raw text is tested first: most transcripts never name the command, and parsing every line costs more.
      if (!conduct.test(text)) continue;
      const entries = jsonlEntries<TranscriptRecord>(text, file);
      const first = entries.find((e) => typeof e.record.timestamp === "string")?.record.timestamp;
      if (typeof first !== "string" || Date.parse(first) > until) continue;
      if (entries.some((e) => conduct.test(e.line) && bashCommands(e.record).some((c) => conduct.test(c)))) out.push({ id: sid, file });
    }
  }
  return out;
}

/** A transcript record, as far as `runnerSessions` reads it. */
type TranscriptRecord = { type?: unknown; timestamp?: unknown; message?: { content?: unknown } };

/** The commands of a transcript record's Bash calls; none for a record that holds none. */
function bashCommands(o: TranscriptRecord): string[] {
  if (o.type !== "assistant" || !Array.isArray(o.message?.content)) return [];
  return (o.message.content as { type?: unknown; name?: unknown; input?: { command?: unknown } }[]).flatMap((c) =>
    c.type === "tool_use" && c.name === "Bash" && typeof c.input?.command === "string" ? [c.input.command] : [],
  );
}

/**
 * The transcripts of the run's sessions, each main transcript followed by its subagents, read with `listTranscripts`.
 * A driver's subagent (`home`) is read with `agentTree` and shaped as a session of its own: its transcript the main one
 * (`sub` false, under its own id), the agents under it its subagents, those it started directly with no parent.
 */
export function storyTranscripts(run: StoryRun): Transcript[] {
  return run.sessions.flatMap((s) => {
    if (!s.file) return [];
    if (s.home) return driverTranscripts(s.id, s.home);
    const dir = path.dirname(s.file);
    const skip = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".jsonl") && f !== `${s.id}.jsonl`)
      .map((f) => f.slice(0, -6));
    return listTranscripts(dir, { since: null, until: null, skip });
  });
}

/** Agent `agent`'s transcripts under driver session `home` (`agentTree`), shaped as session `agent`'s, as `storyTranscripts` says. */
function driverTranscripts(agent: string, home: AgentHome): Transcript[] {
  const depth = new Map([[agent, 0]]);
  return agentTree(home, agent).map((t, i) => {
    if (i === 0) return { ...t, session: agent, sub: false, id: "", desc: "", type: "", parent: null, depth: 0 };
    // `agentTree` lists each agent after the one that started it.
    depth.set(t.id, (depth.get(t.parent ?? "") ?? 0) + 1);
    return { ...t, session: agent, type: agentType(t.type), parent: t.parent === agent ? null : t.parent, depth: depth.get(t.id)! };
  });
}

/**
 * Each session a run line names, with its role (`sessionRole`). Reads every line of the `tmp/state/full-runs.jsonl` of
 * the main checkout, then of each checkout in `worktrees` (`worktreeRoots`), where a running story's planner and phase
 * owners have their lines until the fold; a session's first line with a known role gives it.
 */
export function sessionRoles(mainRoot: string, worktrees: string[] = []): Map<string, string> {
  const roles = new Map<string, string>();
  const roots = [mainRoot, ...worktrees.filter((w) => path.resolve(w) !== path.resolve(mainRoot))];
  for (const root of roots) {
    for (const line of readRunLines(path.join(root, "tmp", "state", "full-runs.jsonl"))) {
      const role = sessionRole(line);
      const had = roles.get(line.session);
      if (had === undefined || had === "unknown") roles.set(line.session, role);
    }
  }
  return roles;
}

/** The root of every checkout of the clone at `mainRoot`, as `git worktree list --porcelain` names them: the main one first. */
export function worktreeRoots(mainRoot: string, run: GitRun = git): string[] {
  return parseWorktrees(gitOut(run, mainRoot, "worktree", "list", "--porcelain")).map((w) => w.path);
}

/**
 * The hook-fire logs a story's report reads: the main checkout's `tmp/state/hook-fires.jsonl`, then `checkout`'s when
 * it is another folder (a run worktree's hooks log there until the fold carries its lines to main).
 */
export function hookFireLogs(mainRoot: string, checkout?: string): string[] {
  const roots = checkout && path.resolve(checkout) !== path.resolve(mainRoot) ? [mainRoot, checkout] : [mainRoot];
  return roots.map((r) => path.join(r, "tmp", "state", "hook-fires.jsonl"));
}

/**
 * The transcripts in the window across every project folder of the repo (`repoProjectDirs`), each with its subagents.
 * A session whose file was last written before `since` is skipped unread: `listTranscripts` reads a file whole before
 * it tests the window, and the repo's folders hold gigabytes of transcripts.
 */
export function windowTranscripts(mainRoot: string, window: { since: Date | null; until: Date | null; skip: string[] }, projects?: string): Transcript[] {
  const since = window.since?.getTime();
  return repoProjectDirs(mainRoot, projects).flatMap((dir) => {
    const stale =
      since === undefined || Number.isNaN(since)
        ? []
        : fs
            .readdirSync(dir)
            .filter((f) => f.endsWith(".jsonl") && fs.statSync(path.join(dir, f)).mtimeMs < since)
            .map((f) => f.slice(0, -6));
    return listTranscripts(dir, { ...window, skip: [...window.skip, ...stale] });
  });
}

/** The heavy runs of the main checkout's `tmp/state/heavy-runs.jsonl`, its test runs left out; [] when it is missing. */
export function readHeavyRuns(mainRoot: string): HeavyRun[] {
  return readRunLog(mainRoot).filter((o) => o.kind === undefined);
}

/** The test runs (`kind: "test"`) of the main checkout's `tmp/state/heavy-runs.jsonl`, the runs that waited for a test slot; [] when it is missing. */
export function readTestRuns(mainRoot: string): HeavyRun[] {
  return readRunLog(mainRoot).filter((o) => o.kind === "test");
}

/** The shared holds of the main checkout's `tmp/state/shared-holds.jsonl`, the scoped checks' holds of their checkout's lock; [] when it is missing. */
export function readSharedRuns(mainRoot: string): HeavyRun[] {
  return readRunLog(mainRoot, "shared-holds.jsonl", ["shared"]);
}

/** The waits of unit worktrees on their parent checkout's lock in the main checkout's `tmp/state/parent-waits.jsonl` (`logParentWait`); [] when it is missing. */
export function readParentWaits(mainRoot: string): HeavyRun[] {
  return readRunLog(mainRoot, "parent-waits.jsonl", ["parent"]);
}

/** Every row of the main checkout's `tmp/state/<name>`, each of one of `kinds`; [] when it is missing. */
function readRunLog(mainRoot: string, name = "heavy-runs.jsonl", kinds: readonly HeavyRun["kind"][] = [undefined, "test"]): HeavyRun[] {
  const file = path.join(mainRoot, "tmp", "state", name);
  if (!fs.existsSync(file)) return [];
  return readJsonl<HeavyRun>(file).map((o, i) => {
    if (o && typeof o.checkout === "string" && typeof o.asked === "string" && kinds.includes(o.kind)) return o;
    throw new Error(`${file}:${i + 1}: not a heavy-lock row (no checkout or asked, or a kind other than ${kinds.map((k) => k ?? "none").join(" or ")})`);
  });
}

/** The usage-window readings of the main checkout (`tmp/state/rate-limits.jsonl`), for the Steps section's window shares. */
export function storyReadings(mainRoot: string): Reading[] {
  return history(path.join(mainRoot, "tmp", "state", "rate-limits.jsonl"));
}

// ── Dollars ──

/**
 * Each model family's price per input token, fitted to `full-runs.jsonl`'s recorded `cost_usd` (opus and sonnet
 * exact on runner-one-stop and two sonnet subagents, fable within 2% on runner-one-stop's retro; haiku not fitted). A
 * family not here leaves its transcript unpriced.
 */
export const INPUT_USD_PER_TOKEN: Record<string, number> = {
  opus: 4 / 1e6,
  sonnet: 2 / 1e6,
  fable: 7.5 / 1e6,
  // Not fitted: a quarter of opus's, as its list price stands to opus's.
  haiku: 1 / 1e6,
};

/**
 * The input tokens' worth one API call is billed as: `weight` with a cache read at 0.05 of an input token, as the
 * API bills it, where `weight` counts 0.1 (pricing cache reads at 0.1 puts the planner 15% over its recorded cost).
 */
export const billedTokens = (u: Usage): number => weight(u) - 0.05 * (u.cache_read_input_tokens ?? 0);

/** A model's family, the key of `INPUT_USD_PER_TOKEN` its name holds, or the name itself. */
export function modelFamily(model: string): string {
  return Object.keys(INPUT_USD_PER_TOKEN).find((f) => model.includes(f)) ?? model;
}

/** A transcript's model, last timestamp and dollars: each API call's billed tokens at its model's input price. */
export function priceTranscript(t: Transcript): Priced {
  const calls = new Map<string, { usage: unknown; model: string }>();
  let model = "";
  let lastAt = t.start;
  for (const l of t.lines) {
    // Each line is a JSON record (`readTranscriptLines`).
    const o = JSON.parse(l);
    if (typeof o.timestamp === "string" && o.timestamp > lastAt) lastAt = o.timestamp;
    if (o.type !== "assistant" || !o.message?.id) continue;
    const m = typeof o.message.model === "string" ? o.message.model : "";
    if (!model && m && m !== "<synthetic>") model = m;
    calls.set(o.message.id, { usage: o.message.usage, model: m });
  }
  let usd: number | null = 0;
  for (const c of calls.values()) {
    // An unpriced call (no usage, or renamed fields) adds no dollars; `analyse` counts it in `unpriced`.
    if (!isPriced(c.usage)) continue;
    const w = billedTokens(c.usage);
    if (!w) continue;
    const price = INPUT_USD_PER_TOKEN[modelFamily(c.model)];
    usd = price === undefined || usd === null ? null : usd + w * price;
  }
  return { model, lastAt, usd };
}

/** The run's transcripts analysed and priced. */
export function storyAnalyses(run: StoryRun): StoryAnalysis[] {
  return storyTranscripts(run).map((t) => ({ ...analyse(t), ...priceTranscript(t) }));
}

// ── Steps ──

/** A step of `spent` with the sessions it holds; `nth` counts earlier steps of the same name. */
/** A `phase <p>` step's name with its phase as `phaseLabel` spells it (`phase 1` → `phase P1`); null for any other step. */
function stepPhaseLabel(step: string): string | null {
  const m = /^phase (\S+)$/.exec(step);
  return m ? `phase ${phaseLabel(m[1]) ?? m[1]}` : null;
}

type Step = { entry: NonNullable<StoryState["spent"]>[number]; nth: number; sessions: StorySession[] };

const ms = (iso: string | null | undefined): number | null => (iso ? Date.parse(iso) : null);

/**
 * Each session's step, by index into the story's `spent` (-1 when none fits): a phase owner with phase P → `phase P`,
 * an old run's `planner` → `planning` (tag `trim` → `trim`) and `plan-checker` → `plan check`, `auditor` → `audit`, `retro` →
 * `retro`, `optimization-applier` → `optimize`, `run-merger` → the `rebase…` step nearest after its start: the
 * first one from the last step known to have started by then (by its sessions' starts and its `before <id>.md
 * <step>` window reading).
 */
export function sessionSteps(run: StoryRun, readings: Reading[] = []): Map<string, number> {
  const spent = run.state.spent ?? [];
  const named = (s: StorySession): string | null => {
    if (s.role === "planner") return s.tag === "trim" ? "trim" : "planning";
    // The step spells the phase bare (`phase 1`), a schema 2 line as `P1`: both read through `phaseLabel`.
    if (s.role === PHASE_OWNER && s.phase) return `phase ${phaseLabel(s.phase) ?? s.phase}`;
    return ({ "plan-checker": "plan check", auditor: "audit", retro: "retro", "optimization-applier": "optimize" } as Record<string, string>)[s.role] ?? null;
  };
  const out = new Map<string, number>();
  const starts: (number | null)[] = spent.map(() => null);
  const used = new Map<string, number>();
  for (const r of readings) {
    const name = r.label?.startsWith(`before ${run.id}.md `) ? r.label.slice(`before ${run.id}.md `.length) : null;
    if (!name) continue;
    const n = used.get(name) ?? 0;
    used.set(name, n + 1);
    const at = spent.map((e, i) => (e.step === name ? i : -1)).filter((i) => i >= 0)[n];
    if (at !== undefined) starts[at] = r.captured_at * 1000;
  }
  for (const s of run.sessions) {
    const name = named(s);
    if (name === null) continue;
    const at = spent.findIndex((e) => e.step === name || stepPhaseLabel(e.step) === name);
    out.set(s.id, at);
    const t = ms(s.start);
    if (at >= 0 && t !== null) starts[at] = Math.min(starts[at] ?? t, t);
  }
  for (const s of run.sessions) {
    if (s.role !== "run-merger") continue;
    const t = ms(s.start);
    let after = -1;
    if (t !== null) starts.forEach((st, i) => (st !== null && st <= t ? (after = i) : undefined));
    // The merger runs inside its rebase step, which may have started (its `before` reading) just before it.
    out.set(s.id, spent.findIndex((e, i) => i >= Math.max(after, 0) && e.step.startsWith("rebase")));
  }
  return out;
}

/** `1.56M`, `312k`, `840`: a token count short. */
const short = (n: number): string => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : `${Math.round(n)}`);
const dollars = (n: number | null): string => (n === null ? "$?" : `$${n.toFixed(2)}`);
const minutes = (from: number | null, to: number | null): number | null => (from !== null && to !== null ? (to - from) / 60000 : null);
const mins = (n: number | null): string => (n === null ? "? min" : `${Math.round(n)} min`);

/**
 * A session's span in ms: its recorded start and end, else its main transcript's start and the last call of any of
 * its transcripts (a launch killed with its workers running has no recorded end, and its subagents outlast its own calls).
 */
export function sessionSpan(s: StorySession, analyses: StoryAnalysis[]): { start: number | null; end: number | null } {
  const own = analyses.filter((a) => a.session === s.id);
  const lasts = own.map((a) => ms(a.lastAt)).filter((t): t is number => t !== null);
  return { start: ms(s.start) ?? ms(own.find((a) => !a.sub)?.start), end: ms(s.end) ?? (lasts.length ? Math.max(...lasts) : null) };
}

/** A session's transcripts' weighted tokens, dollars (null when one is unpriced), models, and span from its transcripts. */
function sessionSpend(s: StorySession, analyses: StoryAnalysis[]) {
  const own = analyses.filter((a) => a.session === s.id);
  const usd = own.some((a) => a.usd === null) ? null : own.reduce((n, a) => n + (a.usd ?? 0), 0);
  const models = [...new Set(own.map((a) => a.model).filter(Boolean))];
  const { start, end } = sessionSpan(s, analyses);
  return { weighted: own.reduce((n, a) => n + a.cost, 0), usd, models, minutes: minutes(start, end), found: own.length > 0 };
}

/** A session's subagents (leaves, specialists, searches) by agent type, each with its count and dollars: `worker ×2 $1.20 · Explore $0.10`; "" when it ran none. */
export function subagentTypes(s: StorySession, analyses: StoryAnalysis[]): string {
  const types = new Map<string, { n: number; usd: number | null }>();
  for (const a of analyses) {
    if (a.session !== s.id || !a.sub) continue;
    const t = types.get(a.type || "agent") ?? { n: 0, usd: 0 };
    types.set(a.type || "agent", { n: t.n + 1, usd: t.usd === null || a.usd === null ? null : t.usd + a.usd });
  }
  return [...types]
    .sort(([, a], [, b]) => (b.usd ?? Infinity) - (a.usd ?? Infinity))
    .map(([type, t]) => `${type}${t.n > 1 ? ` ×${t.n}` : ""} ${dollars(t.usd)}`)
    .join(" · ");
}

/**
 * **Steps:** each `spent` step, in order, with its points (and its dollars when recorded), its share of the 7-day
 * window where a `before`/`after <id>.md <step>` reading pair brackets it (`windowDeltas`), and each session in it:
 * dollars beside the recorded `cost_usd`, weighted tokens, minutes, exit, model, a phase owner's own model and effort
 * (`owner model ?`, `effort ?` when its line keeps none) and tag, and under a phase owner its subagents by type (`subagentTypes`). Sessions in no step close it.
 */
export function stepLines(run: StoryRun, analyses: StoryAnalysis[], readings: Reading[] = []): string[] {
  const spent = run.state.spent ?? [];
  const where = sessionSteps(run, readings);
  const steps: Step[] = spent.map((entry, i) => ({ entry, nth: spent.slice(0, i).filter((e) => e.step === entry.step).length, sessions: [] }));
  const loose: StorySession[] = [];
  for (const s of run.sessions) {
    const at = where.get(s.id) ?? -1;
    if (at >= 0) steps[at]!.sessions.push(s);
    else loose.push(s);
  }
  const deltas = windowDeltas(readings).filter((d) => d.name.startsWith(`${run.id}.md `));
  const share = (step: Step): WindowDelta | undefined => deltas.filter((d) => d.name === `${run.id}.md ${step.entry.step}`)[step.nth];
  const sessionLines = (s: StorySession): string[] => {
    const sp = sessionSpend(s, analyses);
    const parts = [
      `${dollars(sp.found ? sp.usd : null)}${s.costUsd !== null ? ` (recorded ${dollars(s.costUsd)})` : ""}`,
      sp.found ? `${short(sp.weighted)} weighted` : "no transcript",
      mins(sp.minutes),
      `exit ${s.exit ?? "?"}`,
      ...(sp.models.length ? [sp.models.join("+")] : []),
      ...(s.role === PHASE_OWNER ? [`owner model ${s.ownerModel ?? "?"}`, `effort ${s.effort ?? "?"}`] : []),
      ...(s.tag ? [`tag ${s.tag}`] : []),
    ];
    const line = `  ${s.id.slice(0, 8)} ${s.role}${s.phase ? ` ${s.phase}` : ""}: ${parts.join(" · ")}`;
    const under = s.role === PHASE_OWNER ? subagentTypes(s, analyses) : "";
    return under ? [line, `    under it: ${under}`] : [line];
  };
  const out = ["## Steps", ""];
  for (const step of steps) {
    const e = step.entry;
    const d = share(step);
    const points = stepPoints(e);
    const head = [
      points === null ? "– pts" : `${points} pts`,
      ...(e.usd !== undefined ? [`${dollars(e.usd)} recorded`] : []),
      ...(d ? [`window 7d ${d.sevenDay}, 5h ${d.fiveHour}, ${d.minutes} min`] : []),
      ...(e.exit !== undefined ? [`exit ${e.exit}`] : []),
      ...(e.skipped ? [`skipped: ${e.skipped}`] : []),
    ];
    out.push(`${e.step}: ${head.join(" · ")}`, ...step.sessions.flatMap(sessionLines));
  }
  if (loose.length) out.push(`${NO_STEP}:`, ...loose.flatMap(sessionLines));
  if (run.missing.length) out.push("", `No transcript: ${run.missing.join(", ")}`);
  return out;
}

// ── Gaps between sessions ──

/**
 * The `--gaps` lines of a story's run that no transcript holds: each stretch over `minutes` in which none of its
 * sessions ran (a hold, the queue, a relaunch), from the end of the latest session before it to the start of the next.
 * A session's span is its recorded start and end, else its main transcript's start and its transcripts' last call.
 */
export function sessionGapLines(run: StoryRun, analyses: StoryAnalysis[], minutes: number): string[] {
  const spans = run.sessions.flatMap((s) => {
    const { start, end } = sessionSpan(s, analyses);
    return start !== null && end !== null ? [{ s, start, end }] : [];
  });
  spans.sort((a, b) => a.start - b.start);
  const name = (s: StorySession): string => `${s.id.slice(0, 8)} ${s.role}${s.phase ? ` ${s.phase}` : ""}`;
  const rows: string[] = [];
  let last: (typeof spans)[number] | null = null;
  for (const span of spans) {
    if (last && span.start - last.end > minutes * 60_000) {
      const from = new Date(last.end).toISOString().slice(0, 16).replace("T", " ");
      rows.push(`  ${((span.start - last.end) / 60_000).toFixed(1)} min  ${from}  after ${name(last.s)}, before ${name(span.s)}`);
    }
    if (!last || span.end > last.end) last = span;
  }
  return [`  Between the run's sessions, in no transcript (a hold, the queue, a relaunch), over ${minutes} min (${rows.length}): length, from, the sessions before and after`, ...(rows.length ? rows : ["  none"])];
}

// ── Phases ──

/** The total of the spans' union, in minutes. */
function unionMinutes(spans: [number, number][]): number {
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return total / 60000;
}

/** Whether `checkout` is story `id`'s run worktree (`.claude/worktrees/<id>`) or one of its unit worktrees (`tmp/worktrees/<id>.<unit>`). */
const runCheckout = (checkout: string, id: string): boolean => {
  const parts = checkout.split(/[\\/]/);
  return parts.some((name, i) => {
    const parent = parts.slice(Math.max(0, i - 2), i).join("/");
    return (parent === ".claude/worktrees" && name === id) || (parent === "tmp/worktrees" && name.startsWith(`${id}.`));
  });
};

/**
 * **Phases:** each phase's minutes (over all its phase owner's launches), its critical path (the owner's own minutes,
 * when none of its direct subagents ran, plus its slowest subagent's), and the minutes its checkouts waited on the
 * heavy lock (`heavyRuns`), on the parent checkout's lock (`parentWaits`, a unit's plain-flock waits) and for their
 * shared holds (`sharedRuns`, the scoped checks): each the rows of the run worktree, its unit worktrees or a checkout inside one asked
 * within the phase's launches. A shared row of a `--wait` command is left out: its wait is the length of the run it
 * waited for, whose own minutes the heavy lock's part has.
 */
export function phaseLines(run: StoryRun, analyses: StoryAnalysis[], heavyRuns: HeavyRun[], parentWaits: HeavyRun[], sharedRuns: HeavyRun[]): string[] {
  const out = ["## Phases", ""];
  // Grouped by label, so a story's `"1"` and `"P1"` launches are one phase, named as its first launch spells it.
  const label = (s: StorySession): string | undefined => (s.role === PHASE_OWNER ? phaseLabel(s.phase) : undefined);
  const groups = [...new Set(run.sessions.flatMap((s) => label(s) ?? []))];
  for (const group of groups) {
    const launches = run.sessions.filter((s) => label(s) === group);
    const phase = launches[0]!.phase;
    let total = 0;
    let own = 0;
    let slowest: { minutes: number; label: string } | null = null;
    const spans: [number, number][] = [];
    for (const s of launches) {
      const { start, end } = sessionSpan(s, analyses);
      if (start === null || end === null) continue;
      spans.push([start, end]);
      total += (end - start) / 60000;
      const units = analyses
        .filter((a) => a.session === s.id && a.sub && a.depth <= 1)
        .flatMap((a): [number, number, string][] => {
          const a0 = ms(a.start);
          const a1 = ms(a.lastAt);
          return a0 !== null && a1 !== null ? [[a0, a1, `${a.type || "agent"} "${a.desc}"`]] : [];
        });
      own += (end - start) / 60000 - unionMinutes(units.map(([a, b]) => [a, b]));
      for (const [a, b, label] of units) if (!slowest || (b - a) / 60000 > slowest.minutes) slowest = { minutes: (b - a) / 60000, label };
    }
    const inPhase = (rows: HeavyRun[]): HeavyRun[] =>
      rows.filter((h) => {
        const t = Date.parse(h.asked);
        return runCheckout(h.checkout, run.id) && spans.some(([a, b]) => t >= a && t <= b);
      });
    const waitedMin = (rows: HeavyRun[]): string => (rows.reduce((n, h) => n + h.waitedMs, 0) / 60000).toFixed(1);
    const heavy = inPhase(heavyRuns);
    const ran = heavy.reduce((n, h) => n + h.ranMs, 0) / 60000;
    const path_ = slowest ? `critical path ${mins(own + slowest.minutes)} (owner ${mins(own)} + slowest subagent ${mins(slowest.minutes)}, ${slowest.label})` : `critical path ${mins(own)} (owner alone)`;
    const lock = heavy.length ? `heavy lock: waited ${waitedMin(heavy)} min over ${heavy.length} runs (ran ${mins(ran)})` : "heavy lock: no runs";
    const parent = inPhase(parentWaits);
    const parentLock = parent.length ? `parent lock: waited ${waitedMin(parent)} min over ${parent.length} waits` : "parent lock: no waits";
    const shared = inPhase(sharedRuns).filter((h) => !h.command.split(/\s+/).includes("--wait"));
    const holds = shared.length ? `shared holds: waited ${waitedMin(shared)} min over ${shared.length} holds` : "shared holds: no holds";
    const tries = launches.length > 1 ? ` · ${launches.length} launches` : "";
    out.push(`phase ${phase}: ${mins(spans.length ? total : null)}${tries} · ${path_} · ${lock} · ${parentLock} · ${holds}`);
  }
  if (!groups.length) out.push("No phase sessions.");
  return out;
}
