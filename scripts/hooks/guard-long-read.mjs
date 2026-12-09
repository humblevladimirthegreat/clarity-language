#!/usr/bin/env node
/**
 * PreToolUse hook on Read: in a subagent, refuse a Read with no `limit` of a long Markdown page.
 * Wired in .claude/settings.json. The Read tool's counterpart of the long-Markdown rule in
 * guard-long-output.mjs, with the same pages (under docs/, or AGENTS.md / TODO.md, of the checkout
 * the file is in) and the same LIMIT. Workers have read whole procedure pages they used two
 * sections of, and carried them for the rest of the unit (docs/meta/procedures/conducting.md,
 * step 2 of running with subagents).
 *
 * A Read that passes `limit` goes through, so a whole read stays possible on purpose. The main
 * session (no `agent_type` in the hook input) and the types in EXEMPT go through: `style-editor`
 * rewords whole lesson pages, and `conductor` reads the sections of conducting.md and runs.md that
 * its definition lists.
 *
 * The refusal names the outline. For a page that opens with a task table it names the resolver
 * (`npm run -s procedure`) in its place.
 *
 * Exit 2 with a message on stderr blocks the call and shows the message to the model; exit 0 lets
 * it run. Any internal error lets the call run.
 */
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { logFire } from "./fire-log.mjs";
import { checkoutOf, guarded, LIMIT, lineCount, procedureAdvice, procedureArg } from "./guard-long-output.mjs";

/** Subagent types that may read a long page whole without `limit`. */
const EXEMPT = new Set(["style-editor", "conductor"]);

/** The refusal for this Read, or null when it may run. */
export function refusal(toolInput, agentType, cwd, root) {
  if (!agentType || EXEMPT.has(agentType)) return null;
  const path = toolInput?.file_path;
  if (typeof path !== "string" || toolInput.limit !== undefined) return null;
  const file = resolve(cwd, path);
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

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const root = process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
  const message = refusal(input?.tool_input, input?.agent_type, input?.cwd || root, root);
  if (!message) process.exit(0);
  logFire("guard-long-read", "deny", input);
  process.stderr.write(message);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch {
    process.exit(0);
  }
}
