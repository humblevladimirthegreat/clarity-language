#!/usr/bin/env node
/**
 * PreToolUse hook on Agent: when a session starts a `worker` in the background while the leaf cap of background
 * `worker` launches in its transcript (leafCap, what `npm run -s unit-cap` prints) have no completion notice yet, add
 * one line of context naming the cap (docs/meta/procedures/planning.md#the-unit-cap). A phase owner started eight
 * test-running leaves in one message and their scoped verifies ran the container out of memory (OPT-085 in
 * docs/meta/optimization-ledger.md); test runs now share the machine's test slots (scripts/lib/heavy-lock.mjs), so the
 * cap counts leaves, whatever their work. Wired in .claude/settings.json.
 *
 * A subagent's launches are in its own transcript (`transcriptPath` of count-calls.mjs), not in the `transcript_path`
 * of its session, which is the main session's: a phase owner that runs as a subagent of the driver session starts its
 * workers there. A launch is finished once a `<task-notification>` names its tool-use id. Fires at most once per agent (the main
 * session's `session_id`, or a subagent's `agent_id`), keyed by one small file under tmp/cache/leaf-cap-nudge/, and
 * logs the fire as `nudge-leaf-cap`. Never denies: any other call goes through silently. A crash blocks the call
 * (`failClosed`).
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { jsonlEntries } from "../lib/jsonl.ts";
import { logFire } from "./fire-log.mjs";
import { transcriptPath } from "./count-calls.mjs";
import { failClosed } from "./fail-closed.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

/** The nudge's line for a machine whose leaf cap is `cap`. */
export const text = (cap) =>
  `${cap} background workers are still running, this machine's leaf cap (\`npm run -s unit-cap\`). Start the next leaf ` +
  "when one reports (`planning.md#the-unit-cap`): the test slots bound the leaves' test runs, and the cap everything else they run.";

/**
 * This machine's leaf cap, from scripts/lib/unit-cap.ts run under tsx as `npm run -s unit-cap` runs it: plain node,
 * which runs this hook, cannot load that module's imports. Run only for a background `worker` launch. Throws when the
 * script fails or prints no whole number of at least 1.
 */
export function leafCap(root = join(dirname(fileURLToPath(import.meta.url)), "..", "..")) {
  const run = spawnSync(join(root, "node_modules", ".bin", "tsx"), [join(root, "scripts", "lib", "unit-cap.ts")], { encoding: "utf8" });
  const cap = Number(run.stdout?.trim() || NaN);
  if (run.status !== 0 || !Number.isInteger(cap) || cap < 1) throw new Error(`unit-cap printed no leaf cap: ${run.error?.message ?? (run.stderr || run.stdout)}`);
  return cap;
}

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
 * Whether hook input `input` gets the nudge: a background `worker` launch while `cap` others still run, by the
 * transcript `read` returns, once per agent by its marker in `dir`.
 */
export function nudgeDue(input, dir, cap, read = (file) => readFileSync(file, "utf8")) {
  if (!backgroundWorker(input?.tool_input)) return false;
  const agent = input?.agent_id || input?.session_id;
  const file = transcriptPath(input) ?? input?.transcript_path;
  if (typeof agent !== "string" || !agent || typeof file !== "string" || !file) return false;
  const running = runningWorkers(read(file), file).filter((id) => id !== input?.tool_use_id);
  return running.length >= cap && firstFire(dir, agent);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (!backgroundWorker(input?.tool_input)) return;
    const cap = leafCap();
    if (nudgeDue(input, process.env.LEAF_CAP_NUDGE_DIR || tmpPath("cache", "leaf-cap-nudge"), cap)) {
      logFire("nudge-leaf-cap", "nudge", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: text(cap) } }));
    }
  });
  process.exit(0);
}
