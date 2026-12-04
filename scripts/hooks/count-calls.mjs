#!/usr/bin/env node
/**
 * PostToolUse hook on every tool: count a proposal subagent's tool calls and remind it of its call
 * cap. Wired in .claude/settings.json. A worker briefed with a cap of about 40 calls cannot count
 * its own calls, and workers have run to 60 and 90 (docs/meta/procedures/conducting.md, step 1).
 *
 * Counts only the agent types in COUNTED, keyed by the hook input's `agent_id`, in one small file
 * per agent under tmp/cache/call-counts/. At CAP calls, and every STEP calls after, it returns
 * `additionalContext`: with the worker's context (read from the tail of its transcript) under
 * CONTEXT_LIMIT, to go on with items whose files it has read; at or past it, or unknown, to stop at
 * the next item boundary. Any other input (the main session, another agent type, no `agent_id`) and
 * any internal error (a missing or unreadable transcript included) let the call through silently,
 * with today's text where a reminder is due: the hook never blocks.
 *
 * It also counts, under tmp/cache/idle-calls/, the calls since the agent last wrote a file
 * (`isWrite`). At IDLE calls with no write it says once per agent to write the first item now.
 */
import { closeSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";

export const CAP = 40;
export const STEP = 10;
/** Agent types that run one proposal unit from a brief with a call cap. */
export const COUNTED = new Set(["worker", "checkpoint-writer"]);

/** Context size, in tokens, at or past which the reminder says to stop at the next item boundary. */
export const CONTEXT_LIMIT = 100_000;
/** How much of the transcript's end the hook reads. */
export const TAIL_BYTES = 256 * 1024;
/** Calls with no write at which the once-per-agent idle nudge fires. */
export const IDLE = 20;
export const IDLE_TEXT =
  `You have made ${IDLE} tool calls and written nothing. Write and check your first item now from what you have read. ` +
  "If no item can be written yet, stop and report **left:** and **read:**.";

/** Bash shapes that write a file: `sed -i`, a `>` or `>>` redirect (not to /dev/), a `python3 -` heredoc with `open(…, "w")`. */
const BASH_WRITES = [
  /\bsed\s+(?:-[A-Za-z]*\s+)*-[A-Za-z]*i/,
  /(?:^|[\s;|&(])>>?\s*(?!&|\/dev\/)[\w.~\/$"'-]/,
  /\bpython3?\s+-[\s\S]*\bopen\([^)]*,\s*["'][wa]/,
];

/** Whether a tool call writes a file: `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, or a `Bash` write shape. */
export function isWrite(toolName, toolInput) {
  if (["Edit", "Write", "MultiEdit", "NotebookEdit"].includes(toolName)) return true;
  const command = toolInput?.command;
  return toolName === "Bash" && typeof command === "string" && BASH_WRITES.some((re) => re.test(command));
}

/**
 * Count one call for `agentId` in `dir` toward the idle nudge: a write resets the count to 0. True
 * once, at the call that reaches IDLE with no write; after that the file holds `fired` for good.
 */
export function idleDue(dir, agentId, wrote) {
  const file = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  let state = "";
  try {
    state = readFileSync(file, "utf8");
  } catch {
    state = "";
  }
  if (state === "fired") return false;
  const n = wrote ? 0 : (Number.parseInt(state, 10) || 0) + 1;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, n >= IDLE ? "fired" : String(n));
  return n >= IDLE;
}

/**
 * The worker's transcript file from the hook input: `agent_transcript_path` when given, else
 * `<transcript_path without .jsonl>/subagents/agent-<agent_id>.jsonl` (this project's layout), else null.
 */
export function transcriptPath(input) {
  const direct = input?.agent_transcript_path;
  if (typeof direct === "string" && direct) return direct;
  const session = input?.transcript_path;
  const agentId = input?.agent_id;
  if (typeof session !== "string" || !session || typeof agentId !== "string" || !agentId) return null;
  return join(session.replace(/\.jsonl$/, ""), "subagents", `agent-${agentId}.jsonl`);
}

/** The last `TAIL_BYTES` of `file` as text, or null on any read error. */
export function readTail(file) {
  let fd;
  try {
    fd = openSync(file, "r");
    const size = fstatSync(fd).size;
    const length = Math.min(size, TAIL_BYTES);
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, size - length);
    return buf.toString("utf8");
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // ignore
      }
    }
  }
}

/**
 * The context size from a transcript's tail text: `input_tokens + cache_read_input_tokens +
 * cache_creation_input_tokens` of the last assistant message's `usage`, or null when none has one.
 * Lines that do not parse (the tail's first line may be cut) are skipped.
 */
export function contextTokens(tail) {
  if (typeof tail !== "string") return null;
  const lines = tail.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry?.type !== "assistant") continue;
    const usage = entry?.message?.usage;
    if (!usage || typeof usage !== "object") continue;
    const parts = [usage.input_tokens, usage.cache_read_input_tokens, usage.cache_creation_input_tokens];
    if (!parts.some((p) => typeof p === "number")) continue;
    return parts.reduce((sum, p) => sum + (typeof p === "number" ? p : 0), 0);
  }
  return null;
}

/**
 * The reminder for the `n`th call, or null when `n` is not a reminder point. `context` is the
 * worker's context in tokens, or null/undefined when unknown (then the text names no context).
 */
export function reminder(n, context) {
  if (n < CAP || (n - CAP) % STEP !== 0) return null;
  const known = typeof context === "number" && Number.isFinite(context);
  const k = known ? Math.round(context / 1000) : 0;
  if (known && context < CONTEXT_LIMIT) {
    return (
      `You have made ${n} tool calls; your context is about ${k}k, under the 100k limit. ` +
      "Go on with the items whose files you have already read. " +
      "Stop at the first item boundary once your context passes 100k, or now if the next item needs files you have not read; " +
      "then leave the tree green and report done, **left:** (as steps), **read:** (file ranges and what you found there) and files touched."
    );
  }
  const head = known
    ? `You have made ${n} tool calls; your context is about ${k}k; your brief's cap is about ${CAP}. `
    : `You have made ${n} tool calls; your brief's cap is about ${CAP}. `;
  return (
    head +
    "Stop at the next item boundary, leave the tree green, and report done, **left:** (as steps), and files touched. " +
    "Finish past the cap only when what is left is a few edits on pages you have already read."
  );
}

/** Add one call for `agentId` in `dir` and return the new count. */
export function bump(dir, agentId) {
  const file = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  let n = 0;
  try {
    n = Number.parseInt(readFileSync(file, "utf8"), 10) || 0;
  } catch {
    n = 0;
  }
  n += 1;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, String(n));
  return n;
}

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const agentId = input?.agent_id;
  if (typeof agentId !== "string" || !agentId || !COUNTED.has(input?.agent_type ?? "")) process.exit(0);
  const n = bump(tmpPath("cache", "call-counts"), agentId);
  let context = null;
  if (reminder(n) !== null) {
    try {
      const file = transcriptPath(input);
      context = file ? contextTokens(readTail(file)) : null;
    } catch {
      context = null;
    }
  }
  let text = reminder(n, context);
  if (text) logFire("count-calls", "nudge", input);
  if (idleDue(tmpPath("cache", "idle-calls"), agentId, isWrite(input?.tool_name, input?.tool_input))) {
    logFire("count-calls-idle", "nudge", input);
    text = text ? `${IDLE_TEXT} ${text}` : IDLE_TEXT;
  }
  if (text) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch {
    process.exit(0);
  }
}
