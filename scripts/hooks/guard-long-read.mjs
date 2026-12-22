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
 * The refusal carries the page's outline with each heading's agent summary (`outline --summaries`), or for
 * a page that opens with a task table the resolver's task table (`npm run -s procedure -- NAME`), run in
 * the file's own checkout: told only to run the outline, 1 subagent in 27 did, and the rest guessed a
 * range or read the page whole again. A summary outline over MAX_LISTING characters gives way to the plain
 * outline; a listing that fails, times out, prints nothing or is still too long gives way to the command
 * that prints it, so the refusal always goes out.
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
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";
import { checkoutOf, guarded, LIMIT, lineCount, procedureAdvice, procedureArg } from "./guard-long-output.mjs";
import { failClosed } from "./fail-closed.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

/** Subagent types that may read a long page whole without `limit`. */
const EXEMPT = new Set(["style-editor", "phase-owner"]);

/** The most characters of listing a refusal carries (about 6k tokens; the longest grammar page's summary outline is about 17k). */
export const MAX_LISTING = 24000;

/** How long one listing may take, well inside the hook's 10 s timeout. */
const LISTING_MS = 6000;

/**
 * The output of `scripts/<script>.ts` run with `args` in checkout `own` (its tsx, else the project's), trimmed;
 * null when it fails, times out or prints nothing.
 */
export function listing(own, root, script, args) {
  const tsx = [own, root].map((dir) => join(dir, "node_modules", ".bin", "tsx")).find((bin) => existsSync(bin));
  if (!tsx) return null;
  try {
    const out = execFileSync(tsx, [join(own, "scripts", `${script}.ts`), ...args], {
      cwd: own,
      encoding: "utf8",
      timeout: LISTING_MS,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
  } catch { // fallback: a listing is best-effort; the refusal then names the command that prints it
    return null;
  }
}

/** The first of `tries` (each `[script, args]`) whose listing prints something no longer than MAX_LISTING, or null. */
function firstListing(list, own, root, tries) {
  for (const [script, args] of tries) {
    const out = list(own, root, script, args);
    if (out !== null && out.length <= MAX_LISTING) return out;
  }
  return null;
}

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

/** The refusal for this Read, or null when it may run. `list` runs a listing, as `listing` does. */
export function refusal(toolInput, agentType, cwd, root, list = listing) {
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
  if (arg !== null) {
    const table = firstListing(list, own, root, [["procedure", [arg]]]);
    if (table === null) return `${head}${procedureAdvice(arg)} ${whole}`;
    return (
      head +
      `Its task table is below (npm run -s procedure -- ${arg}). ` +
      `Print the sections of the task you are on: npm run -s procedure -- ${arg} TASK… ` +
      `(one section by its id: npm run -s procedure -- ${arg}#ID), and follow what it prints. ` +
      `${whole}\n${table}\n`
    );
  }
  const outline = firstListing(list, own, root, [
    ["outline", ["--summaries", rel]],
    ["outline", [rel]],
  ]);
  const sections = `Read the sections you need with offset and limit, each when the step that needs it starts. `;
  if (outline === null) {
    return head + `List the headings with line ranges first: npm run -s outline -- ${rel}\nThen ${sections}` + whole;
  }
  return (
    head +
    `Its outline is below (npm run -s outline -- --summaries ${rel}): each heading's line range, with its agent summary where it has one. ` +
    `Work from the summaries, and ${sections[0].toLowerCase()}${sections.slice(1)}` +
    `${whole}\n${outline}\n`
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
