#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: on a subagent's first `sed -n`, `cat` or `head` of one file under
 * `scripts/`, `src/` or `docs/`, add one line of context: Edit and Write refuse a file read only
 * through Bash. Workers that read a file with `cat` and then edited it had their Edits refused with
 * *has not been read yet*, and made them again after a Read (OPT-028 in docs/meta/optimization-ledger.md).
 * Wired in .claude/settings.json; the worker rule is in .claude/agents/worker.md.
 *
 * Fires at most once per agent, keyed by the hook input's `agent_id` in one small file per agent
 * under tmp/cache/read-nudge/. Never denies: the main session (no `agent_id`) and any other command
 * let the call through silently. A crash blocks the call (`failClosed`).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

export const TEXT =
  "Edit and Write refuse a file read only through Bash: read the ranges you will change with Read.";

/** A file path under `scripts/`, `src/` or `docs/`, relative or inside an absolute worktree path. */
const WATCHED = /(?:^|\/)(?:scripts|src|docs)\/[^\s*?]+\.[A-Za-z0-9]+$/;

/** The one watched file a command's `sed -n`, `cat` or `head` segment reads, or null. */
export function bashReadFile(command) {
  for (const segment of command.split(/&&|\|\||[;|\n]/)) {
    const words = segment.trim().split(/\s+/).map((w) => w.replace(/^['"]|['"]$/g, ""));
    const [tool, ...args] = words;
    if (tool !== "cat" && tool !== "head" && tool !== "sed") continue;
    if (tool === "sed" && !args.includes("-n")) continue;
    const files = args.filter((arg) => WATCHED.test(arg));
    if (files.length === 1) return files[0];
  }
  return null;
}

/** True once per `agentId` in `dir`: the first call marks the agent's file `fired`. */
export function firstFire(dir, agentId) {
  const file = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  try {
    if (readFileSync(file, "utf8") === "fired") return false;
  } catch (error) {
    if (error?.code !== "ENOENT") throw error; // no file yet: this agent has not been nudged
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, "fired");
  return true;
}

/** Whether hook input `input` gets the nudge: a subagent's first single-file read, by its marker in `dir`. */
export function nudgeDue(input, dir) {
  const agentId = input?.agent_id;
  const command = input?.tool_input?.command;
  return typeof agentId === "string" && !!agentId && typeof command === "string" && bashReadFile(command) !== null && firstFire(dir, agentId);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (nudgeDue(input, process.env.READ_NUDGE_DIR || tmpPath("cache", "read-nudge"))) {
      logFire("nudge-read-before-edit", "nudge", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: TEXT } }));
    }
  });
  process.exit(0);
}
