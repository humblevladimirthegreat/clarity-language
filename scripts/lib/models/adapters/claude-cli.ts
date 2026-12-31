/**
 * The Claude CLI provider: isolated `claude -p` calls. Each call runs from an empty directory with no tools, settings,
 * MCP, or project files, and reports its cost and tokens.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpPath } from "../../../../src/tmp-paths.ts";
import type { CompleteResult, ModelProvider } from "../provider.js";

/** Tokens one call used: input counts cache reads and writes too. */
type Tokens = { input: number; output: number };
/** A call's reply; `usage` is the CLI's raw `usage` object (with its `cache_creation` TTL split) and `turns` its `num_turns`. */
type CallResult = { text: string; structured?: unknown; models: string[]; cost: number; tokens: Tokens; usage?: unknown; turns?: number | undefined };

/** Linux takes at most 128 KiB in one argument, so a longer system prompt goes in a file. */
const ARG_BYTES = 100_000;

/** The flags that give a call its system prompt: itself, or a file named by its hash, so calls that share it share the file. */
function systemArgs(system: string): string[] {
  if (Buffer.byteLength(system) <= ARG_BYTES) return ["--system-prompt", system];
  const dir = tmpPath("cache", "claude-cli-system");
  const file = join(dir, `${createHash("sha256").update(system).digest("hex").slice(0, 16)}.txt`);
  if (!existsSync(file)) {
    mkdirSync(dir, { recursive: true });
    // Written whole under another name first: a call beside this one never reads half of it.
    const draft = `${file}.${process.pid}`;
    writeFileSync(draft, system);
    renameSync(draft, file);
  }
  return ["--system-prompt-file", file];
}

/** The flags that isolate a `claude -p` call: no tools, settings, MCP, or session file. */
function isolatedArgs(model: string, system: string): string[] {
  return ["-p", "--model", model, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", ...systemArgs(system)];
}

/** One isolated `claude -p` call from `cwd`, which should be an empty directory. */
function claude(cwd: string, model: string, system: string, prompt: string, schema?: object): Promise<CallResult> {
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
function completeResult(model: string, reply: CallResult): CompleteResult {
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
