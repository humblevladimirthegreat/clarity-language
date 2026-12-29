#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: a `phase-owner` whose `cat` or `sed -n 'A,Bp'` prints GRAMMAR_LINES lines or more of one
 * stage page (docs/grammar/ beginner, intermediate or advanced) gets one line of context, once per agent, that names
 * `outline -- --prose`. It never denies.
 *
 * A rule of the runner's one Bash hook, which .runner/project.json names under `hooks.bash`.
 */
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

import { checkCall, firstForAgent, runRules } from "../../.runner/node_modules/story-runner/src/exports/hooks.mjs";

/** The lines of one stage page a call prints before the nudge. */
export const GRAMMAR_LINES = 80;
/** A page `outline -- --prose` can find: one in a band folder, not a cheat sheet or a reference page. */
const STAGE_PAGE = /^docs\/grammar\/(?:beginner|intermediate|advanced)\/[^/]+\.md$/;

/** The file name of the first stage page a call prints widely, or null. */
export function widePage(input) {
  const wide = checkCall(input).printed.find(({ path, lines }) => lines >= GRAMMAR_LINES && STAGE_PAGE.test(path));
  return wide ? basename(wide.path) : null;
}

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  if (typeof input?.tool_input?.command !== "string" || input.agent_type !== "phase-owner") return null;
  const page = widePage(input);
  if (page === null || !firstForAgent("grammar-prose", input, process.env.GRAMMAR_PROSE_NUDGE_DIR)) return null;
  return {
    context:
      `To learn what a section says, \`npm run -s outline -- --prose ${page}#ID\` prints it without its row block, tables or example lines; ` +
      "read the file's own lines for those, or to edit it.",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["grammar-prose", rule]]);
