#!/usr/bin/env node
/**
 * PreToolUse hook on Agent: when a session starts a `worker` in the background while the leaf cap of background
 * `worker` launches in its transcript (leafCap, what `npm run -s unit-cap` prints) have no completion notice yet, add
 * one line of context naming the cap (runner/docs/planning.md#the-unit-cap). A phase owner started eight
 * test-running leaves in one message and their scoped verifies ran the container out of memory; test runs now share the machine's test slots (runner/src/lib/heavy-lock.mjs), so the
 * cap counts leaves, whatever their work. Wired in .claude/settings.json.
 *
 * A subagent's launches are in its own transcript (`transcriptPath` of count-calls.mjs), not in the `transcript_path`
 * of its session, which is the main session's: a phase owner that runs as a subagent of the driver session starts its
 * workers there. A launch is finished once a `<task-notification>` names its tool-use id. Fires at most once per agent (the main
 * session's `session_id`, or a subagent's `agent_id`), keyed by one small file under tmp/cache/leaf-cap-nudge/, and
 * logs the fire as `nudge-leaf-cap`. Never denies: any other call goes through silently. A crash blocks the call
 * (`failClosed`).
 *
 * At the same launches it adds a second line when the full baseline of the launching agent's checkout stopped before
 * its tests: `verify -- --baseline` exits 0 all the same, and three leaves of `plan-resume` each found the missing
 * package behind it alone. It has its own marker (tmp/cache/broken-baseline-nudge/) and logs as `nudge-broken-baseline`.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { checkoutRoot } from "../lib/checkout-root.ts";
import { tmpPath, tmpRel } from "../lib/tmp-paths.ts";
import { jsonlEntries } from "../lib/jsonl.ts";
import { logFire } from "./fire-log.mjs";
import { transcriptPath } from "./count-calls.mjs";
import { failClosed } from "./fail-closed.mjs";
import { launchOf, mainRoot } from "./launch-of.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

/** The nudge's line for a machine whose leaf cap is `cap`. */
export const text = (cap) =>
  `${cap} background workers are still running, this machine's leaf cap (\`npm run -s unit-cap\`). Start the next leaf ` +
  "when one reports (`planning.md#the-unit-cap`): the test slots bound the leaves' test runs, and the cap everything else they run.";

/** The nudge's line for a start baseline that stopped before its tests. */
export const BROKEN_BASELINE =
  "The start baseline stopped early: its build never reached the tests. Before you start a leaf, read the end of " +
  "`tmp/logs/verify-last.log` and fix what stopped it. For a missing package, run `test -L node_modules && unlink node_modules`, " +
  "then the project's setup check (`checks.setup` in `.runner/project.json`). Then build the baseline again with `npm run verify -- --baseline`, without `--reuse`.";

/**
 * This machine's leaf cap, from runner/src/lib/unit-cap.ts run under tsx as `npm run -s unit-cap` runs it: plain node,
 * which runs this hook, cannot load that module's imports. Run only for a background `worker` launch. Throws when the
 * script fails or prints no whole number of at least 1.
 */
export function leafCap(root = checkoutRoot()) {
  const run = spawnSync(process.execPath, ["--import", import.meta.resolve("tsx"), join(import.meta.dirname, "..", "lib", "unit-cap.ts")], { cwd: root, encoding: "utf8" });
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

/**
 * Whether the baseline saved in `checkout` is a full one whose build never reached the `test` job. False with no
 * baseline, and for one with no `ran` list (a reused one).
 */
export function baselineStopped(checkout) {
  let text;
  try {
    text = readFileSync(join(checkout, tmpRel("state", "verify-baseline.json")), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
  try {
    const baseline = JSON.parse(text);
    return baseline?.fast === false && Array.isArray(baseline.ran) && !baseline.ran.includes("test");
  } catch (error) {
    // fallback: verify may be writing the file as the hook reads it; it reads as no baseline
    if (error instanceof SyntaxError) return false;
    throw error;
  }
}

/** Whether hook input `input` gets the broken-baseline nudge: a background `worker` launch from a checkout whose baseline stopped, once per agent by its marker in `dir`. */
export function brokenBaselineDue(input, dir, env = process.env) {
  const agent = input?.agent_id || input?.session_id;
  if (!backgroundWorker(input?.tool_input) || typeof agent !== "string" || !agent) return false;
  const root = mainRoot(input, env);
  return baselineStopped(launchOf(input, root)?.cwd ?? root) && firstFire(dir, agent);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (!backgroundWorker(input?.tool_input)) return;
    const lines = [];
    const cap = leafCap();
    if (nudgeDue(input, process.env.LEAF_CAP_NUDGE_DIR || tmpPath("cache", "leaf-cap-nudge"), cap)) {
      logFire("nudge-leaf-cap", "nudge", input);
      lines.push(text(cap));
    }
    if (brokenBaselineDue(input, process.env.BROKEN_BASELINE_NUDGE_DIR || tmpPath("cache", "broken-baseline-nudge"))) {
      logFire("nudge-broken-baseline", "nudge", input);
      lines.push(BROKEN_BASELINE);
    }
    if (lines.length > 0) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: lines.join("\n") } }));
  });
  process.exit(0);
}
