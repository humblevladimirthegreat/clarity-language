#!/usr/bin/env node
/**
 * PostToolUse hook on every tool: the context hook of a phase owner (docs/meta/procedures/queues.md, the context
 * hook). Wired in .claude/settings.json. The first time the session's context passes the context threshold, it tells
 * the owner to finish the cluster it is in and hand off; it fires once per session.
 *
 * It acts only in a phase owner's session: one whose environment has `PHASE_OWNER_CONTEXT`, which `npm run conduct`
 * sets from the runner's `contextThreshold` setting (an empty or unreadable value means DEFAULT_THRESHOLD). A hook
 * input with an `agent_id` comes from a subagent (a leaf or a specialist), which count-calls.mjs tells instead. The context is
 * input plus cache read plus cache write of the session's latest call, read from the tail of its transcript as
 * count-calls.mjs reads a worker's. A marker file per session under tmp/cache/context-threshold/ keeps it to once.
 *
 * After each `git commit` the owner runs below the threshold, it also reports the context and what is left of the
 * threshold, since a commit ends a cluster and the owner sizes the next one against that (`outline --cluster`).
 *
 * Any other input and any internal error let the call through silently: the hook never blocks.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { contextTokens, DEFAULT_THRESHOLD, readTail, THRESHOLD_ENV } from "./count-calls.mjs";
import { logFire } from "./fire-log.mjs";

/**
 * The environment variable that marks a phase owner's session and holds its threshold in tokens, and the threshold
 * when it is set but empty or not a positive number; count-calls.mjs owns both, since it gives a worker the same one.
 */
export { DEFAULT_THRESHOLD, THRESHOLD_ENV };

/** The threshold `env` sets, or null when the session is no phase owner's. */
export function threshold(env) {
  const raw = env?.[THRESHOLD_ENV];
  if (raw === undefined) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_THRESHOLD;
}

/** The text the owner gets, naming its context and the threshold. */
export function warning(context, limit) {
  return (
    `Your context is at ${Math.round(context / 1000)}k tokens, past the context threshold of ${Math.round(limit / 1000)}k. ` +
    "Hand off at a cluster boundary: finish the cluster you are in, run its tests, commit, rewrite the handoff, and stop. " +
    "Open no file of another cluster."
  );
}

/**
 * The warning due for hook input `input` in the environment `env`, or null: null for a session that is no phase
 * owner's, a subagent's call, a context under the threshold or unknown, and a session already told (its marker in
 * `dir`). `context` reads the session's context from its transcript path; a warning writes the marker.
 */
export function due(input, env, dir, context = (file) => contextTokens(readTail(file))) {
  const limit = threshold(env);
  if (limit === null) return null;
  if (typeof input?.agent_id === "string" && input.agent_id) return null;
  const session = input?.session_id;
  const file = input?.transcript_path;
  if (typeof session !== "string" || !session || typeof file !== "string" || !file) return null;
  const marker = join(dir, session.replace(/[^A-Za-z0-9_-]/g, "_"));
  if (existsSync(marker)) return null;
  const tokens = context(file);
  if (typeof tokens !== "number" || tokens < limit) return null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(marker, `${new Date().toISOString()} ${tokens}\n`);
  return warning(tokens, limit);
}

/** Whether Bash hook input `input` runs `git commit` (with any `-C DIR` before it). */
export function isCommit(input) {
  const command = input?.tool_name === "Bash" ? input?.tool_input?.command : undefined;
  return typeof command === "string" && /\bgit(?:\s+-C\s+\S+)*\s+commit(?![\w-])/.test(command);
}

/** The text the owner gets after a commit: its context, the threshold, and what is left for the next cluster. */
export function commitReport(context, limit) {
  const k = (n) => `${Math.round(n / 1000)}k`;
  return (
    `Context after this commit: ${k(context)} tokens, ${k(limit - context)} left before the context threshold of ${k(limit)}. ` +
    "Before you start the next cluster, size it with `npm run -s outline -- --cluster PATH[:START-END] …`; if its size is more than what is left, hand off now."
  );
}

/**
 * The commit report due for hook input `input` in the environment `env`, or null: only for a phase owner's own
 * `git commit` under the threshold (past it, the warning of `due` has been given).
 */
export function commitDue(input, env, context = (file) => contextTokens(readTail(file))) {
  const limit = threshold(env);
  if (limit === null || !isCommit(input)) return null;
  if (typeof input?.agent_id === "string" && input.agent_id) return null;
  const file = input?.transcript_path;
  if (typeof file !== "string" || !file) return null;
  const tokens = context(file);
  if (typeof tokens !== "number" || tokens >= limit) return null;
  return commitReport(tokens, limit);
}

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const warned = due(input, process.env, tmpPath("cache", "context-threshold"));
  const text = warned ?? commitDue(input, process.env);
  if (text) {
    logFire("context-threshold", "nudge", input);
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
