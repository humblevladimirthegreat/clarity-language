#!/usr/bin/env node
/**
 * PostToolUse hook on every tool: count a proposal subagent's tool calls and remind it of its call
 * cap. Wired in .claude/settings.json. A worker briefed with a cap of about 40 calls cannot count
 * its own calls, and workers have run to 60 and 90 (docs/meta/procedures/proposals.md, step 1).
 *
 * Counts only the agent types in COUNTED, keyed by the hook input's `agent_id`, in one small file
 * per agent under tmp/cache/call-counts/. At CAP calls, and every STEP calls after, it returns
 * `additionalContext` telling the agent to stop at the next item boundary. Any other input (the
 * main session, another agent type, no `agent_id`) and any internal error let the call through
 * silently: the hook never blocks.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";

export const CAP = 40;
export const STEP = 10;
/** Agent types that run one proposal unit from a brief with a call cap. */
export const COUNTED = new Set(["proposal-worker", "checkpoint-writer"]);

/** The reminder for the `n`th call, or null when `n` is not a reminder point. */
export function reminder(n) {
  if (n < CAP || (n - CAP) % STEP !== 0) return null;
  return (
    `You have made ${n} tool calls; your brief's cap is about ${CAP}. ` +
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
  const text = reminder(bump(tmpPath("cache", "call-counts"), agentId));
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
