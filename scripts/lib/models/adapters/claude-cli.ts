/**
 * The Claude CLI provider: isolated `claude -p` calls (`claude`, and `claudeCliProvider` as a `ModelProvider`), and
 * the usage-window probe (usage-window.ts). Each call runs from an empty directory with no tools, settings, MCP, or
 * project files, and reports its cost and tokens.
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpPath } from "../../../../src/tmp-paths.ts";
import type { CompleteResult, ModelProvider } from "../provider.js";

/** Tokens one call used: input counts cache reads and writes too. */
export type Tokens = { input: number; output: number };
/** A call's reply; `usage` is the CLI's raw `usage` object (with its `cache_creation` TTL split) and `turns` its `num_turns`. */
export type CallResult = { text: string; structured?: unknown; models: string[]; cost: number; tokens: Tokens; usage?: unknown; turns?: number | undefined };

/** The flags that isolate a `claude -p` call: no tools, settings, MCP, or session file. */
function isolatedArgs(model: string, system: string): string[] {
  return ["-p", "--model", model, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--system-prompt", system];
}

/** One isolated `claude -p` call from `cwd`, which should be an empty directory. */
export function claude(cwd: string, model: string, system: string, prompt: string, schema?: object): Promise<CallResult> {
  const args = [...isolatedArgs(model, system), "--output-format", "json"];
  if (schema) args.push("--json-schema", JSON.stringify(schema));
  return new Promise((resolve, reject) => {
    const child = spawn("claude", args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), 300_000);
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      try {
        const json = JSON.parse(stdout) as {
          is_error?: boolean;
          result?: string;
          structured_output?: unknown;
          modelUsage?: Record<string, unknown>;
          total_cost_usd?: number;
          num_turns?: number;
          usage?: { input_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number; output_tokens?: number };
        };
        if (json.is_error) throw new Error(json.result ?? "is_error");
        const models = Object.keys(json.modelUsage ?? {});
        // The CLI may spend a little on a helper model; the answer must come from the one asked for.
        if (!models.includes(model)) throw new Error(`asked for ${model}, got ${models.join(", ")}`);
        const u = json.usage ?? {};
        const tokens = { input: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), output: u.output_tokens ?? 0 };
        resolve({ text: json.result ?? "", structured: json.structured_output, models, cost: json.total_cost_usd ?? 0, tokens, usage: json.usage, turns: json.num_turns });
      } catch (error) { // fallback: model output that fails (no JSON, an error result, the wrong model) is reported, as the rejection
        reject(new Error(`claude exited ${code}: ${error instanceof Error ? error.message : error}\n${stderr.slice(0, 500)}`));
      }
    });
    child.stdin.end(prompt);
  });
}

/** The empty directory a provider call runs from when its caller names none. */
function emptyCallDir(): string {
  const dir = tmpPath("cache", "claude-cli-empty");
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** A `claude()` reply in the provider's shape: `model` the one asked for, the cached input from the CLI's `usage`. */
export function completeResult(model: string, reply: CallResult): CompleteResult {
  const u = (reply.usage ?? {}) as { cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
  const tokens = { input: reply.tokens.input, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, output: reply.tokens.output };
  return { text: reply.text, structured: reply.structured, model, cost: reply.cost, tokens, usage: reply.usage, turns: reply.turns, models: reply.models };
}

/**
 * The Claude CLI as a `ModelProvider`: each call one isolated `claude -p` run from `cwd` (an empty directory; by
 * default one under `tmp/cache/`), a schema enforced by `--json-schema`, the cost the CLI reports.
 */
export function claudeCliProvider(opts: { cwd?: string | undefined } = {}): ModelProvider {
  return {
    complete: async ({ model, system, prompt, schema }) => completeResult(model, await claude(opts.cwd ?? emptyCallDir(), model, system, prompt, schema)),
  };
}

/** One usage window: the share used (0-100) and when it resets (Unix epoch seconds). */
export type UsageWindow = { used_percentage: number; resets_at: number };
export type UsageWindows = { five_hour?: UsageWindow | undefined; seven_day?: UsageWindow | undefined; cost: number };

/**
 * The account's subscription usage windows, read from the `rate_limit_event` a minimal haiku call
 * streams back (about 600 input tokens, under $0.001). Runs from a fresh empty directory outside
 * the repo so no project instructions load. Rejects when the response carries no windows
 * (no subscription) or the call fails.
 */
export function usageWindows(cwd: string): Promise<UsageWindows> {
  const args = [...isolatedArgs("haiku", "Reply with ok."), "--max-turns", "1", "--disable-slash-commands", "--output-format", "stream-json", "--verbose"];
  return new Promise((resolve, reject) => {
    const child = spawn("claude", args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), 90_000);
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      type Window = { utilization?: number; resetsAt?: number };
      let windows: Record<string, Window> | undefined;
      let cost = 0;
      let failure: string | undefined;
      const lines = stdout.split("\n");
      for (const [index, line] of lines.entries()) {
        if (!line.startsWith("{")) continue;
        let event: { type?: string; is_error?: boolean; result?: string; total_cost_usd?: number; rate_limit_info?: { unifiedWindows?: Record<string, Window> } };
        try {
          event = JSON.parse(line);
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
          // A last line with no newline after it was cut off by the timeout's kill; any other bad line fails the call.
          if (index < lines.length - 1) failure ??= `not a JSON line: ${line.slice(0, 200)}`;
          continue;
        }
        if (event.type === "rate_limit_event") windows = event.rate_limit_info?.unifiedWindows ?? windows;
        if (event.type === "result") {
          cost = event.total_cost_usd ?? 0;
          if (event.is_error) failure = event.result ?? "is_error";
        }
      }
      const pick = (w?: Window): UsageWindow | undefined =>
        typeof w?.utilization === "number" && typeof w.resetsAt === "number" ? { used_percentage: Math.round(w.utilization * 1000) / 10, resets_at: w.resetsAt } : undefined;
      const result = { five_hour: pick(windows?.["five_hour"]), seven_day: pick(windows?.["seven_day"]), cost };
      if (failure || (!result.five_hour && !result.seven_day)) {
        reject(new Error(`claude exited ${code}: ${failure ?? "no usage windows in the response (is this a subscription login?)"}\n${stderr.slice(0, 500)}`));
      } else resolve(result);
    });
    child.stdin.end("ok");
  });
}
