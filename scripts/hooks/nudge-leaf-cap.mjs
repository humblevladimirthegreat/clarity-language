#!/usr/bin/env node
/**
 * PreToolUse hook on Agent: when a session starts a `worker` in the background while two background `worker` launches
 * in its transcript have no completion notice yet, add one line of context naming the *two at a time* rule
 * (docs/meta/procedures/planning.md#the-unit-cap). A phase owner started eight test-running leaves in one message and
 * their scoped verifies ran the container out of memory (OPT-085 in docs/meta/optimization-ledger.md). Wired in
 * .claude/settings.json.
 *
 * A subagent's launches are in its own transcript (`transcriptPath` of count-calls.mjs), not in the `transcript_path`
 * of its session, which is the main session's: a phase owner that runs as a subagent of the driver session starts its
 * workers there. A launch is finished once a `<task-notification>` names its tool-use id. Fires at most once per agent (the main
 * session's `session_id`, or a subagent's `agent_id`), keyed by one small file under tmp/cache/leaf-cap-nudge/, and
 * logs the fire as `nudge-leaf-cap`. Never denies: any other call goes through silently. A crash blocks the call
 * (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { jsonlEntries } from "../lib/jsonl.ts";
import { logFire } from "./fire-log.mjs";
import { transcriptPath } from "./count-calls.mjs";
import { failClosed } from "./fail-closed.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

export const TEXT =
  "Two background workers are still running. Leaves that run tests start two at a time, the next when one reports " +
  "(`planning.md#the-unit-cap`); start a third only when none of the three runs tests, or for short checks on purpose.";

/** Whether an Agent call's input starts a `worker` in the background. */
const backgroundWorker = (input) => input?.subagent_type === "worker" && input?.run_in_background === true;

/** The ids of the background `worker` launches in transcript text `text` that no task notification has named. */
export function runningWorkers(text, file = "transcript") {
  const launched = new Set();
  const done = new Set();
  for (const { line, record } of jsonlEntries(text, file)) {
    if (line.includes("<task-notification>")) for (const m of line.matchAll(/<tool-use-id>(\w+)<\/tool-use-id>/g)) done.add(m[1]);
    if (record?.type !== "assistant" || !Array.isArray(record.message?.content)) continue;
    for (const c of record.message.content) {
      if (c?.type === "tool_use" && (c.name === "Agent" || c.name === "Task") && backgroundWorker(c.input)) launched.add(c.id);
    }
  }
  return [...launched].filter((id) => !done.has(id));
}

/**
 * Whether hook input `input` gets the nudge: a background `worker` launch while two others still run, by the
 * transcript `read` returns, once per agent by its marker in `dir`.
 */
export function nudgeDue(input, dir, read = (file) => readFileSync(file, "utf8")) {
  if (!backgroundWorker(input?.tool_input)) return false;
  const agent = input?.agent_id || input?.session_id;
  const file = transcriptPath(input) ?? input?.transcript_path;
  if (typeof agent !== "string" || !agent || typeof file !== "string" || !file) return false;
  const running = runningWorkers(read(file), file).filter((id) => id !== input?.tool_use_id);
  return running.length >= 2 && firstFire(dir, agent);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (nudgeDue(input, process.env.LEAF_CAP_NUDGE_DIR || tmpPath("cache", "leaf-cap-nudge"))) {
      logFire("nudge-leaf-cap", "nudge", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: TEXT } }));
    }
  });
  process.exit(0);
}
