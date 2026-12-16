#!/usr/bin/env node
/**
 * PreToolUse hook on Read: in a subagent, refuse a Read with no `limit` of a long Markdown page.
 * Wired in .claude/settings.json. The Read tool's counterpart of the long-Markdown rule in
 * guard-long-output.mjs, with the same pages (under docs/, or AGENTS.md / TODO.md, of the checkout
 * the file is in) and the same LIMIT. Workers have read whole procedure pages they used two
 * sections of, and carried them for the rest of their task (docs/meta/meta-docs.md#sections-by-task).
 *
 * A Read that passes `limit` goes through, so a whole read stays possible on purpose. The main
 * session (no `agent_type` in the hook input) and the types in EXEMPT go through: `style-editor`
 * rewords whole lesson pages, and `phase-owner` reads the sections of the procedure pages it
 * follows.
 *
 * The refusal names the outline. For a page that opens with a task table it names the resolver
 * (`npm run -s procedure`) in its place.
 *
 * It also refuses, for every subagent, a Read with no `limit` of a long saved tool output (a file
 * under a `tool-results/` folder of `~/.claude/projects/`): a leaf read a researcher's 196-line
 * saved answer whole and carried it for 86 calls.
 *
 * A `phase-owner`, exempt from the refusal, gets one line of context instead, once per agent: on a
 * Read of a long page under docs/ but not docs/meta/procedures/, with no `limit` or one over LIMIT.
 * Owners read whole grammar pages, or 500-line ranges, only to map work they then edited three
 * paragraphs of. Keyed by `agent_id` (or `session_id`) in one small file per agent under
 * tmp/cache/long-read-nudge/; never denies.
 *
 * Exit 2 with a message on stderr blocks the call and shows the message to the model; exit 0 lets
 * it run. A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";
import { checkoutOf, guarded, LIMIT, lineCount, procedureAdvice, procedureArg } from "./guard-long-output.mjs";
import { failClosed } from "./fail-closed.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

/** Subagent types that may read a long page whole without `limit`. */
const EXEMPT = new Set(["style-editor", "phase-owner"]);

/** Whether `file` is a saved tool output: a file under a `tool-results/` folder of `.claude/projects/`. */
export function savedOutput(file) {
  return /\/\.claude\/projects\/[^/]+\/(?:.+\/)?tool-results\/[^/]+$/.test(file);
}

/** The refusal for a Read of a saved tool output, or null when it may run. */
function savedOutputRefusal(file) {
  const lines = lineCount(file);
  if (lines <= LIMIT) return null;
  return (
    `Blocked: ${file} is a saved tool output of ${lines} lines, and a Read with no limit carries all of it for the rest of your task. ` +
    `Read the inputs your brief names first. Then find what you need here with grep -n, and Read only those ranges with offset and limit. ` +
    `If you really need the whole file, Read it again with limit: ${lines}.\n`
  );
}

/** The refusal for this Read, or null when it may run. */
export function refusal(toolInput, agentType, cwd, root) {
  if (!agentType) return null;
  const path = toolInput?.file_path;
  if (typeof path !== "string" || toolInput.limit !== undefined) return null;
  const file = resolve(cwd, path);
  if (savedOutput(file)) return savedOutputRefusal(file);
  if (EXEMPT.has(agentType)) return null;
  const own = checkoutOf(file, root);
  if (!guarded(file, own)) return null;
  const lines = lineCount(file);
  if (lines <= LIMIT) return null;
  const rel = relative(own, file);
  const head = `Blocked: ${rel} has ${lines} lines, and a Read with no limit carries all of it for the rest of your task. `;
  const whole = `If you really need the whole page, Read it again with limit: ${lines}.\n`;
  const arg = procedureArg(file, own);
  if (arg !== null) return `${head}${procedureAdvice(arg)} ${whole}`;
  return (
    head +
    `List the headings with line ranges first: npm run -s outline -- ${rel}\n` +
    `Then Read the sections you need with offset and limit, each when the step that needs it starts. ` +
    whole
  );
}

/** The context line for a phase owner's long Read of a non-procedure page under docs/, or null. */
export function ownerAdvice(toolInput, agentType, cwd, root) {
  if (agentType !== "phase-owner") return null;
  const path = toolInput?.file_path;
  if (typeof path !== "string") return null;
  const limit = toolInput.limit;
  if (limit !== undefined && !(typeof limit === "number" && limit > LIMIT)) return null;
  const file = resolve(cwd, path);
  const own = checkoutOf(file, root);
  if (!guarded(file, own)) return null;
  const rel = relative(own, file);
  if (!rel.startsWith("docs/") || rel.startsWith("docs/meta/procedures/")) return null;
  const lines = lineCount(file);
  if (lines <= LIMIT) return null;
  return (
    `${rel} has ${lines} lines, and this Read carries most of it to your hand-off. ` +
    `To map work, list its headings first (npm run -s outline -- ${rel}) and Read only the section you will edit, with offset and limit.`
  );
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const root = process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
  const message = refusal(input?.tool_input, input?.agent_type, input?.cwd || root, root);
  if (!message) {
    const advice = ownerAdvice(input?.tool_input, input?.agent_type, input?.cwd || root, root);
    const agent = input?.agent_id || input?.session_id;
    if (advice && typeof agent === "string" && agent && firstFire(process.env.LONG_READ_NUDGE_DIR || tmpPath("cache", "long-read-nudge"), agent)) {
      logFire("guard-long-read", "nudge", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: advice } }));
    }
    process.exit(0);
  }
  logFire("guard-long-read", "deny", input);
  process.stderr.write(message);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  failClosed(main);
}
