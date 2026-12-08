// Starts the conductor of one phase of a run as a top-level `claude -p` process, and waits for it.
//
// Run: npm run conduct -- <plan> <phase> [--rest] [--model MODEL] [--effort LEVEL]
//   <plan>      the plan's file name, with or without `.md`, or its path (it must be in a `PLAN_DIRS` folder of scripts/lib/plan-paths.ts)
//   <phase>     the phase's name as the plan gives it: a number (`3`) or a label (`P5a`)
//   --rest      the prompt says *the rest of phase N* (the phase was started before and ended `PARTIAL`)
//   --model     the conductor's model (default opus)
//   --effort    the conductor's effort: low, medium, high, xhigh or max (default high)
//
// The process runs `--agent conductor` with `--permission-mode auto`, `--strict-mcp-config` and a
// session id picked here, with CLAUDE_CODE_DISABLE_CLAUDE_MDS=1 in its environment so it starts without
// AGENTS.md (`claude -p --agent` ignores the agent file's `omitClaudeMd`), and CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0
// so `claude -p` waits for a running worker instead of terminating after 600s. The conductor writes its phase report to tmp/state/full-runs/<name>-phase-<N>.md;
// the process runs with `--output-format json`: its result object goes to tmp/logs/conduct-<name>-phase-<N>.json, and its
// stderr and, at exit, its final text to tmp/logs/conduct-<name>-phase-<N>.log. When the process starts, one
// line is appended to tmp/state/full-runs.jsonl (the plan's file name under the key `proposal`, phase, rest, session, start); at exit that line is
// rewritten in place with end and exit added, and the cost fields of the result (`parseResult`: cost_usd from
// `total_cost_usd`, turns, api_ms, token counts, cost per model; a launcher that died keeps the start fields only), and
// the git line counts of what the session committed (`head_start` on the start line; `head_end`, files_changed,
// lines_added, lines_removed, lines_modified at exit; scripts/lib/git-line-stats.ts). One
// result line is printed at exit:
//   conduct: <report path> exit <code> session <uuid>
//   conduct: FAIL report missing <report path> exit <code> session <uuid>
// It exits 2 when the phase's wave holds more units than this machine's unit cap (`MAX_WORKERS`;
// scripts/lib/unit-cap.ts), so a plan made where the cap is higher does not run out of memory here.
// Before it starts the process, the launcher checks `claude --version` against MIN_CLAUDE and exits 2 with a
// message when it is older, since an older Agent tool takes no `effort`.
// The launcher exits with the process's exit code, or 1 when the report is missing or was not written
// during this run (a report older than the start counts as missing).
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { pathToFileURL } from "node:url";

import { z } from "zod";

import { REPO_ROOT } from "../src/repo-paths.js";
import { gitHead, sessionLineStats } from "./lib/git-line-stats.js";
import { PLAN_DIRS, planFile } from "./lib/plan-paths.js";
import { nextPhase, planPhases } from "./lib/run-queue-state.js";
import { UNIT_CAP_ENV, phaseOverCap, unitCap } from "./lib/unit-cap.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

export const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;

/** The oldest `claude` whose Agent tool takes `effort` in a `-p` process (2.1.285 does not), so units run at the plan's effort. */
export const MIN_CLAUDE = "2.1.332";

/** Whether `claude --version` output names a version at or above `min`; false when it names none. */
export function versionAtLeast(text: string, min: string): boolean {
  const found = /(\d+)\.(\d+)\.(\d+)/.exec(text);
  if (!found) return false;
  const have = found.slice(1).map(Number);
  const want = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (have[i] !== want[i]) return have[i]! > want[i]!;
  return true;
}

export type ConductArgs = { name: string; phase: string; rest: boolean; model: string; effort: string; fableOverride: boolean };

const USAGE = "Usage: npm run conduct -- <plan> <phase> [--rest] [--model MODEL] [--effort LEVEL] [--fable-override]";

/** Parses the launcher's arguments; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): ConductArgs {
  const positional: string[] = [];
  let rest = false;
  let fableOverride = false;
  let model = "opus";
  let effort = "high";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--rest") rest = true;
    else if (arg === "--fable-override") fableOverride = true;
    else if (arg === "--model" || arg === "--effort") {
      const value = argv[++i];
      if (!value || value.startsWith("--")) throw new Error(`${arg} needs a value\n${USAGE}`);
      if (arg === "--model") model = value;
      else effort = value;
    } else if (arg.startsWith("--")) throw new Error(`unknown option ${arg}\n${USAGE}`);
    else positional.push(arg);
  }
  if (positional.length !== 2) throw new Error(`expected a plan and a phase, got ${positional.length} argument(s)\n${USAGE}`);
  const [plan, phaseText] = positional as [string, string];
  if (!/^(?:[1-9]|[A-Za-z])[A-Za-z0-9.-]*$/.test(phaseText)) throw new Error(`the phase must be the plan's name for it, a positive number or a label such as P5a, got ${phaseText}\n${USAGE}`);
  if (!(EFFORTS as readonly string[]).includes(effort)) throw new Error(`--effort must be one of ${EFFORTS.join(", ")}, got ${effort}`);
  const name = basename(plan).replace(/\.md$/, "");
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(name)) throw new Error(`not a plan file name: ${plan}`);
  return { name, phase: phaseText, rest, model, effort, fableOverride };
}

/** The repo-relative staging path of a phase's report. */
export function reportRel(name: string, phase: string): string {
  return tmpRel("state", "full-runs", `${name}-phase-${phase}.md`);
}

/**
 * The one-line prompt the conductor starts from. It names the start time, because the background Bash call that runs
 * this launcher is killed at 2 hours: the conductor returns `PARTIAL` at the first unit boundary after 90 minutes.
 */
export function buildPrompt(args: ConductArgs, session: string, started: Date = new Date(), last = false): string {
  const what = args.rest ? `the rest of phase ${args.phase}` : `phase ${args.phase}`;
  const settled = args.rest
    ? ` A decision the user settled is recorded under Open decisions in the story's body, \`docs/backlog/stories/${args.name}.md\`, beside the epic.`
    : "";
  const lands = last
    ? " This phase is the plan's last, so the plan lands: do not consolidate it; `git rm` the plan and its run-state folder in the phase's last commit (`conducting.md`, *When a plan lands*)."
    : "";
  return `Carry out ${what} of \`${args.name}.md\` as a run's conductor.${settled} Your session id is \`${session}\`; write your report to \`${reportRel(args.name, args.phase)}\`. You started at ${started.toISOString()}.${lands}`;
}

/**
 * Whether `phase` is the plan's last: no runnable phase follows it in `text`. The phase is matched to the plan's name
 * for it as `findPhase` does (`P2`, `p2` and `2` all name `**P2`); a phase the plan does not list is not its last.
 */
export function isLastPhase(text: string, phase: string): boolean {
  const phases = planPhases(text);
  const bare = (name: string): string => name.trim().replace(/^(phase\s*|p)/i, "").toLowerCase();
  const found = phases.find((p) => bare(p.name) === bare(phase));
  if (!found) return false;
  return nextPhase(phases, [], found.name) === undefined;
}

/** The `claude` arguments for one conductor process; `last` says the phase is the plan's last. */
export function claudeArgs(args: ConductArgs, session: string, started: Date = new Date(), last = false): string[] {
  return [
    "-p",
    buildPrompt(args, session, started, last),
    "--agent",
    "conductor",
    "--model",
    args.model,
    "--effort",
    args.effort,
    "--permission-mode",
    "auto",
    "--strict-mcp-config",
    "--output-format",
    "json",
    "--session-id",
    session,
  ];
}

/**
 * The conductor process's environment: this one's, with AGENTS.md and CLAUDE.md files turned off, and no ceiling
 * on how long `claude -p` waits for background tasks (by default it terminates after 600s, killing a running worker).
 * With `fableOverride` on it sets `FABLE_OVERRIDE=1`, which the Agent-tool hook reads to turn unit models `opus` into `fable`.
 */
export function claudeEnv(env: NodeJS.ProcessEnv = process.env, fableOverride = false): NodeJS.ProcessEnv {
  return { ...env, CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1", CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0", ...(fableOverride ? { FABLE_OVERRIDE: "1" } : {}) };
}

/** Appends the start line of a run to the JSONL file. */
export function recordStart(file: string, entry: Record<string, unknown>): void {
  appendFileSync(file, `${JSON.stringify(entry)}\n`);
}

/** Rewrites the line of one session in place, adding the exit fields; appends the line when it is missing. */
export function recordEnd(file: string, session: string, fields: Record<string, unknown>): void {
  const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
  let found = false;
  const out = lines.map((l) => {
    try {
      const o = JSON.parse(l) as Record<string, unknown>;
      if (o.session === session) {
        found = true;
        return JSON.stringify({ ...o, ...fields });
      }
    } catch {
      /* keep a line that is not JSON as it is */
    }
    return l;
  });
  if (!found) out.push(JSON.stringify({ session, ...fields }));
  writeFileSync(file, `${out.join("\n")}\n`);
}

/** The string field `key` of one session's line in the JSONL file, or null when the line or the field is missing. */
export function sessionField(file: string, session: string, key: string): string | null {
  if (!existsSync(file)) return null;
  for (const l of readFileSync(file, "utf8").split("\n")) {
    try {
      const o = JSON.parse(l) as Record<string, unknown>;
      if (o.session === session) return typeof o[key] === "string" ? (o[key] as string) : null;
    } catch {
      /* skip a line that is not JSON */
    }
  }
  return null;
}

/**
 * The `cost_usd` of each session line in the JSONL file whose `proposal` is `proposal`, by session; a line with no
 * cost yet (its process still running, or dead before its result) is left out. Empty when the file is missing.
 */
export function sessionCosts(file: string, proposal: string): Map<string, number> {
  const costs = new Map<string, number>();
  if (!existsSync(file)) return costs;
  for (const l of readFileSync(file, "utf8").split("\n")) {
    try {
      const o = JSON.parse(l) as Record<string, unknown>;
      if (o.proposal === proposal && typeof o.session === "string" && typeof o.cost_usd === "number") costs.set(o.session, o.cost_usd);
    } catch {
      /* skip a line that is not JSON */
    }
  }
  return costs;
}

/** The fields of `claude -p --output-format json`'s result object read here; other keys are dropped. */
const ClaudeResult = z.object({
  result: z.string().optional(),
  num_turns: z.number().optional(),
  duration_api_ms: z.number().optional(),
  total_cost_usd: z.number().optional(),
  modelUsage: z
    .record(
      z.string(),
      z.object({
        inputTokens: z.number().optional(),
        outputTokens: z.number().optional(),
        cacheReadInputTokens: z.number().optional(),
        cacheCreationInputTokens: z.number().optional(),
        costUSD: z.number().optional(),
      }),
    )
    .optional(),
});

/** Where a process's JSON result goes: beside its log, `.json` in place of `.log`. */
export function resultJsonPath(log: string): string {
  return log.replace(/\.log$/, "") + ".json";
}

const usd = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * The cost fields `recordEnd` adds from a `claude -p --output-format json` result, and its final text. A resumed session
 * reports its whole cost so far, not the resume's alone, so the fields replace the line's earlier ones. Tokens are summed
 * over `modelUsage`, which counts every model the session used, its subagents' included. Empty fields when the text holds
 * no result object (the process died before it printed one).
 */
export function parseResult(text: string): { fields: Record<string, unknown>; result: string | null } {
  const trimmed = text.trim();
  let json: z.infer<typeof ClaudeResult> | null = null;
  for (const candidate of [trimmed, trimmed.split("\n").pop() ?? ""]) {
    try {
      const parsed = ClaudeResult.safeParse(JSON.parse(candidate));
      if (parsed.success) {
        json = parsed.data;
        break;
      }
    } catch {
      /* try the last line, then give up */
    }
  }
  if (!json || json.total_cost_usd === undefined) return { fields: {}, result: json?.result ?? null };
  const usage = Object.entries(json.modelUsage ?? {});
  const sum = (key: "inputTokens" | "outputTokens" | "cacheReadInputTokens" | "cacheCreationInputTokens") => usage.reduce((n, [, u]) => n + (u[key] ?? 0), 0);
  const fields: Record<string, unknown> = {
    cost_usd: usd(json.total_cost_usd),
    turns: json.num_turns,
    api_ms: json.duration_api_ms,
    input_tokens: sum("inputTokens"),
    output_tokens: sum("outputTokens"),
    cache_read_tokens: sum("cacheReadInputTokens"),
    cache_write_tokens: sum("cacheCreationInputTokens"),
    models: Object.fromEntries(usage.map(([model, u]) => [model, usd(u.costUSD ?? 0)])),
  };
  return { fields, result: json.result ?? null };
}

/**
 * Reads a finished process's JSON result from `jsonFile`, appends its final text to `log` (so the log reads as the plain
 * text output did), and returns the cost fields for `recordEnd`; empty when the file is missing or holds no result.
 */
export function finishOutput(jsonFile: string, log: string): Record<string, unknown> {
  if (!existsSync(jsonFile)) return {};
  const { fields, result } = parseResult(readFileSync(jsonFile, "utf8"));
  if (result !== null) appendFileSync(log, `${result}\n`);
  return fields;
}

/** The result line printed when the process exits. */
export function resultLine(report: string, ok: boolean, exit: number, session: string): string {
  return `conduct: ${ok ? "" : "FAIL report missing "}${report} exit ${exit} session ${session}`;
}

async function main(): Promise<void> {
  let args: ConductArgs;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`conduct: ${(e as Error).message}`);
    process.exit(2);
  }
  const plan = planFile(REPO_ROOT, args.name);
  if (!plan) {
    console.error(`conduct: no plan ${args.name}.md in ${PLAN_DIRS.map((dir) => `${dir}/`).join(" or ")}`);
    process.exit(2);
  }
  let last = false;
  try {
    const text = readFileSync(plan, "utf8");
    const capped = phaseOverCap(text, args.phase, unitCap());
    last = isLastPhase(text, args.phase);
    if (capped) throw new Error(`${capped}; run it where ${UNIT_CAP_ENV} is higher, or replan the phase`);
  } catch (e) {
    console.error(`conduct: ${(e as Error).message}`);
    process.exit(2);
  }
  const version = spawnSync("claude", ["--version"], { encoding: "utf8" });
  if (version.error || !versionAtLeast(version.stdout ?? "", MIN_CLAUDE)) {
    const have = version.error ? `could not run claude (${version.error.message})` : `claude is ${(version.stdout ?? "").trim() || "of unknown version"}`;
    console.error(`conduct: ${have}; a run needs ${MIN_CLAUDE} or later, whose Agent tool takes \`effort\`. Upgrade the claude on PATH, then launch again.`);
    process.exit(2);
  }
  const session = randomUUID();
  const report = tmpPath("state", "full-runs", `${args.name}-phase-${args.phase}.md`);
  const log = tmpPath("logs", `conduct-${args.name}-phase-${args.phase}.log`);
  mkdirSync(dirname(report), { recursive: true });
  mkdirSync(dirname(log), { recursive: true });
  const logFd = openSync(log, "w");
  const json = resultJsonPath(log);
  const jsonFd = openSync(json, "w");
  const start = new Date();
  const runs = tmpPath("state", "full-runs.jsonl");
  const headStart = gitHead(REPO_ROOT);
  recordStart(runs, { proposal: `${args.name}.md`, phase: args.phase, rest: args.rest, session, start: start.toISOString(), head_start: headStart });
  const child = spawn("claude", claudeArgs(args, session, start, last), { cwd: REPO_ROOT, env: claudeEnv(process.env, args.fableOverride), stdio: ["ignore", jsonFd, logFd] });
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => child.kill(signal));
  const exit = await new Promise<number>((resolve) => {
    child.on("error", (e) => {
      appendFileSync(log, `\nconduct: could not start claude: ${e.message}\n`);
      resolve(127);
    });
    child.on("close", (code, signal) => resolve(code ?? (signal ? 128 : 1)));
  });
  closeSync(logFd);
  closeSync(jsonFd);
  const end = new Date();
  const ok = existsSync(report) && statSync(report).mtimeMs >= start.getTime();
  recordEnd(runs, session, { end: end.toISOString(), exit, report: reportRel(args.name, args.phase), ...finishOutput(json, log), ...sessionLineStats(REPO_ROOT, headStart) });
  console.log(resultLine(reportRel(args.name, args.phase), ok, exit, session));
  process.exit(ok ? exit : exit || 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
