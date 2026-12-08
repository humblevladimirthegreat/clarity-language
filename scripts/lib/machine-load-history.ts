/**
 * How much of past phases' wall time went to heavy builds (a full `npm run verify`, `npm run build`, a bare
 * `npm test`), measured from the phase entries of `tmp/state/full-runs.jsonl` and each phase's Claude Code transcript.
 * `npm run machine-load -- --history` prints it.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Flags that make `npm run verify` a scoped or cached check rather than a full one. */
const SCOPED_VERIFY = new Set(["--changed", "--since", "--last"]);

/** A path-like argument: a test file given to `npm test`. */
const FILE_ARG = /\/|\.(?:m?[jt]s|tsx?)$/;

/** The command with each quoted string emptied, so `echo "npm run build"` names no build. */
function unquoted(command: string): string {
  return command.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
}

/** Whether one simple command (no `&&`, `;`, `|`) runs a heavy build. */
function heavySegment(segment: string): boolean {
  const words = segment.trim().split(/\s+/).filter(Boolean);
  const at = words.indexOf("npm");
  if (at < 0) return false;
  // npm's own flags (`-s`, `--silent`) may sit anywhere before the script name.
  const rest = words.slice(at + 1).filter((w, i, all) => !(/^(?:-s|--silent)$/.test(w) && !all.slice(0, i).includes("--")));
  const [verb, ...after] = rest;
  let script: string | undefined;
  let args: string[];
  if (verb === "run" || verb === "run-script") [script, ...args] = after;
  else if (verb === "test" || verb === "t") [script, args] = ["test", after];
  else return false;
  const names = args.map((w) => w.split("=")[0] ?? w);
  if (script === "build") return true;
  if (script === "verify") return !names.some((n) => SCOPED_VERIFY.has(n)) && !(names.includes("--baseline") && names.includes("--reuse"));
  if (script === "test") {
    const dash = args.indexOf("--");
    return dash < 0 || !args.slice(dash + 1).some((w) => !w.startsWith("-") && FILE_ARG.test(w));
  }
  return false;
}

/**
 * Whether a Bash command runs a heavy build anywhere in it: `npm run verify` (with or without `-s`) without
 * `--changed`, `--since`, `--last` or `--baseline --reuse`; `npm run build`; or `npm test` with no file after `--`.
 */
export function isHeavyCommand(command: string): boolean {
  return unquoted(command)
    .split(/&&|\|\||[;|&\n]/)
    .some(heavySegment);
}

/** Where `heavyHistory` reads, and from when. */
export interface HeavyHistoryOptions {
  /** The `full-runs.jsonl` file. */
  fullRunsFile: string;
  /** Claude Code config folders to look for transcripts in; default `CLAUDE_CONFIG_DIR`, else `~/.claude`. */
  configDirs?: string[];
  /** Only phases that started at or after this time. */
  since?: Date | string | undefined;
}

/** What one phase's transcript shows. */
interface PhaseHeavy {
  story: string;
  phase: string;
  start: string;
  wallMs: number;
  builds: number;
  heavyMs: number;
  background: number;
  unanswered: number;
}

/** The default config folder, as `claude` finds it. */
function defaultConfigDirs(): string[] {
  return [process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude")];
}

/** The path of `<config>/projects/*\/<session>.jsonl` in the first config folder that has it, or null. */
function findTranscript(configDirs: string[], session: string): string | null {
  for (const config of configDirs) {
    const projects = join(config, "projects");
    let dirs: string[];
    try {
      dirs = readdirSync(projects);
    } catch {
      continue;
    }
    for (const dir of dirs) {
      const file = join(projects, dir, `${session}.jsonl`);
      if (existsSync(file)) return file;
    }
  }
  return null;
}

/** Heavy foreground builds in one transcript: count, summed time from call to result, background calls and calls with no result. */
function scanTranscript(text: string): { builds: number; heavyMs: number; background: number; unanswered: number } {
  const calls = new Map<string, number>(); // heavy foreground tool_use id -> its timestamp (ms)
  const seen = new Set<string>();
  const answered = new Set<string>();
  let builds = 0;
  let heavyMs = 0;
  let background = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let o: { type?: string; timestamp?: string; message?: { content?: unknown } };
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    const content = Array.isArray(o.message?.content) ? (o.message.content as Record<string, unknown>[]) : [];
    const at = o.timestamp ? Date.parse(o.timestamp) : NaN;
    for (const c of content) {
      if (o.type === "assistant" && c.type === "tool_use" && c.name === "Bash") {
        const id = String(c.id);
        // A tool_use can repeat on later lines of the same message: one call per id.
        if (seen.has(id)) continue;
        seen.add(id);
        const input = (c.input ?? {}) as { command?: unknown; run_in_background?: unknown };
        if (typeof input.command !== "string" || !isHeavyCommand(input.command)) continue;
        if (input.run_in_background === true) background++;
        else calls.set(id, at);
      } else if (o.type === "user" && c.type === "tool_result") {
        const id = String(c.tool_use_id);
        const asked = calls.get(id);
        if (asked === undefined || answered.has(id)) continue;
        answered.add(id);
        builds++;
        if (Number.isFinite(asked) && Number.isFinite(at) && at > asked) heavyMs += at - asked;
      }
    }
  }
  return { builds, heavyMs, background, unanswered: calls.size - answered.size };
}

const minutes = (ms: number) => (ms / 60000).toFixed(1);
const percent = (part: number, whole: number) => (whole > 0 ? `${((100 * part) / whole).toFixed(1)}%` : "n/a");

/**
 * Measures the share of phase wall time spent in heavy foreground builds. Reads each phase entry of `fullRunsFile`
 * (entries with a `role` and entries without an `end` are left out), finds its session's transcript under
 * `<config>/projects/*\/`, and pairs each heavy Bash call with its result. Returns summary lines and a listing
 * per phase and per story.
 */
export function heavyHistory(opts: HeavyHistoryOptions): { lines: string[]; listing: string[] } {
  const configDirs = opts.configDirs ?? defaultConfigDirs();
  const since = opts.since === undefined ? -Infinity : new Date(opts.since).getTime();
  const entries: Record<string, unknown>[] = [];
  if (existsSync(opts.fullRunsFile)) {
    for (const line of readFileSync(opts.fullRunsFile, "utf8").split("\n")) {
      if (!line.trim()) continue;
      try {
        entries.push(JSON.parse(line) as Record<string, unknown>);
      } catch {
        /* a line that is not JSON is skipped */
      }
    }
  }
  const phases: PhaseHeavy[] = [];
  let missing = 0;
  for (const e of entries) {
    if (e.role !== undefined || typeof e.end !== "string" || typeof e.start !== "string" || typeof e.session !== "string") continue;
    const start = Date.parse(e.start);
    const end = Date.parse(e.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < since) continue;
    const file = findTranscript(configDirs, e.session);
    if (!file) {
      missing++;
      continue;
    }
    const story = String(e.proposal ?? "?").replace(/\.md$/, "");
    phases.push({ story, phase: String(e.phase ?? "?"), start: e.start, wallMs: Math.max(0, end - start), ...scanTranscript(readFileSync(file, "utf8")) });
  }
  const sum = (key: "wallMs" | "builds" | "heavyMs" | "background" | "unanswered", list = phases) => list.reduce((n, p) => n + p[key], 0);
  const builds = sum("builds");
  const heavyMs = sum("heavyMs");
  const lines = [
    `phases read: ${phases.length}; transcripts missing: ${missing}`,
    `heavy builds: ${builds}, ${minutes(heavyMs)} min; mean ${builds ? minutes(heavyMs / builds) : "n/a"} min per build`,
    `background heavy calls left out: ${sum("background")}; heavy calls with no result: ${sum("unanswered")}`,
    `heavy share of phase wall time: ${percent(heavyMs, sum("wallMs"))} (${minutes(heavyMs)} of ${minutes(sum("wallMs"))} min)`,
  ];
  const row = (name: string, list: PhaseHeavy[]) =>
    `${name}  builds ${sum("builds", list)}  heavy ${minutes(sum("heavyMs", list))} min  wall ${minutes(sum("wallMs", list))} min  share ${percent(sum("heavyMs", list), sum("wallMs", list))}`;
  const listing = ["Per phase:", ...phases.map((p) => `  ${p.start}  ${row(`${p.story} ${p.phase}`, [p])}`), "Per story:"];
  const stories = new Map<string, PhaseHeavy[]>();
  for (const p of phases) stories.set(p.story, [...(stories.get(p.story) ?? []), p]);
  for (const [story, list] of stories) listing.push(`  ${row(`${story} (${list.length} phases)`, list)}`);
  return { lines, listing };
}
