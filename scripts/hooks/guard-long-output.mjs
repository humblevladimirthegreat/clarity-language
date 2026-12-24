#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: refuse a command whose whole output would land in
 * the transcript when a repo command prints a summary and saves the rest to a
 * file. Wired in .claude/settings.json. Its rules:
 *
 * Long Markdown. `cat`, `less`, `more`, `bat` or `nl` whose output reaches the
 * transcript (the last stage of a pipeline, no redirect) when the Markdown
 * files it names (under docs/, or AGENTS.md / TODO.md) total more than LIMIT
 * lines: read it in slices instead. Allowed: `cat x.md | grep …`,
 * `cat > x.md <<EOF`, `sed -n 'A,Bp'`, `grep`, `head`, `tail`, and files
 * outside the guarded paths. The `style-editor` and `phase-owner` subagents are
 * exempt (the hook input's `agent_type`), as in guard-long-read.mjs: the first
 * rewords whole lesson pages, the second reads the procedure pages it follows. When the
 * first file opens with a task table, the message names the resolver
 * (`npm run -s procedure`) in place of the outline.
 *
 * Raw test runs. `tsx --test` or `node --test` (also through `npx`) whose
 * output reaches the transcript: a failure prints every assertion's whole
 * input, such as a solver program under `assert.match`. `npm test -- FILE`
 * prints a capped footer and saves the full output to tmp/logs/test-last.log.
 * Allowed: piped into another command (`| grep -E '^# (pass|fail)'`) or
 * redirected to a file.
 *
 * Chained checks. In a subagent (the hook input's `agent_type`, except the `phase-owner`), a
 * command that runs two or more long checks (`npm run verify`, `build`, `grammar-check`,
 * `round-trip`, `npm test`) in one call. A subagent's prompt cache lasts five minutes, and
 * chained checks can run past that, so the next call writes the whole context again. Run each
 * check in its own Bash call.
 *
 * Saved output. A `phase-owner` whose `cat`s print files of over SAVED_CHARS characters in all gets one
 * line of context instead, once per agent: Bash saves such an output and shows 2 KB of it, so owners read
 * the files again in the next turn. Marked per agent under tmp/cache/long-output-nudge/; never denies.
 *
 * Grammar prose. A `phase-owner` whose `cat` or `sed -n 'A,Bp'` prints GRAMMAR_LINES lines or more of one stage page
 * (docs/grammar/ beginner, intermediate or advanced) gets one line of context, once per agent, that names
 * `outline -- --prose`. Marked beside the saved-output nudge, logged as `grammar-prose`; never denies.
 *
 * Exit 2 with a message on stderr blocks the call and shows the message to
 * the model; exit 0 lets it run. A crash blocks the call (`failClosed`).
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";

export const LIMIT = 150;
/** The characters of output Bash shows whole; it saves a longer one to a file and shows a 2 KB preview. */
export const SAVED_CHARS = 30_000;
/** The lines of one stage page a phase owner's call prints before the `outline -- --prose` nudge. */
export const GRAMMAR_LINES = 80;
/** A page `outline -- --prose` can find: one in a band folder, not a cheat sheet or a reference page. */
const STAGE_PAGE = /^docs\/grammar\/(?:beginner|intermediate|advanced)\/[^/]+\.md$/;
const PRINTERS = new Set(["cat", "less", "more", "bat", "nl"]);
/** Subagent types the long-Markdown rule does not apply to. */
const MARKDOWN_EXEMPT = new Set(["style-editor", "phase-owner"]);

function stripHeredocs(command) {
  const lines = command.split("\n");
  const out = [];
  let tag = null;
  for (const line of lines) {
    if (tag !== null) {
      if (line.trim() === tag) tag = null;
      continue;
    }
    out.push(line);
    const m = /<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?/.exec(line);
    if (m) tag = m[1];
  }
  return out.join("\n");
}

function tokens(stage) {
  const result = [];
  const re = /'([^']*)'|"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(stage)) !== null) result.push(m[1] ?? m[2] ?? m[3]);
  return result;
}

/** The checkout a file belongs to: the nearest directory above it holding `.git` (a directory, or a file in a worktree), else the project root. */
export function checkoutOf(file, root) {
  let dir = dirname(file);
  for (;;) {
    if (existsSync(join(dir, ".git"))) return dir;
    const up = dirname(dir);
    if (up === dir) return root;
    dir = up;
  }
}

/** Whether `file` is Markdown the long-Markdown rule guards: under docs/, or AGENTS.md / TODO.md, of `root`. */
export function guarded(file, root) {
  const rel = relative(root, file);
  if (rel.startsWith("..") || isAbsolute(rel)) return false;
  if (!rel.endsWith(".md")) return false;
  return rel.startsWith("docs/") || rel === "AGENTS.md" || rel === "TODO.md";
}

export function lineCount(file) {
  if (!existsSync(file) || !statSync(file).isFile()) return 0;
  return readFileSync(file, "utf8").split("\n").length;
}

/**
 * Whether the page's lead holds a task table, by the rule of `taskTable` in scripts/lib/procedure-sections.ts
 * (a plain .mjs cannot import it): before the first heading of level 2 or deeper, outside a fence, the first
 * row of a table whose first cell is `Task`, followed by a separator row.
 */
export function hasTaskTable(text) {
  const lines = text.split("\n");
  let fence = null;
  const isRow = (line) => line !== undefined && line.trimStart().startsWith("|");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const mark = /^\s*(```|~~~)/.exec(line);
    if (mark) {
      if (fence === null) fence = mark[1];
      else if (mark[1] === fence) fence = null;
      continue;
    }
    if (fence !== null) continue;
    if (/^#{2,6}\s/.test(line)) return false;
    if (!isRow(line) || (i > 0 && isRow(lines[i - 1]))) continue;
    const next = lines[i + 1];
    if (!isRow(next) || !/^\|?\s*:?-+/.test(next.trim())) continue;
    const first = line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/)[0].trim();
    if (first === "Task") return true;
  }
  return false;
}

/**
 * The argument that names this page to `npm run -s procedure`, or null when the page has no task table. It follows
 * `pageArg` in scripts/procedure.ts: the bare name for a page under docs/meta/procedures/, and for one under
 * docs/meta/ that no procedure shadows, else the path from the checkout `own`.
 */
export function procedureArg(file, own) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return null; // the command named a page that does not exist
    throw error;
  }
  if (!hasTaskTable(text)) return null;
  const rel = relative(own, file).split("\\").join("/");
  const m = /^docs\/meta\/(procedures\/)?([^/]+)\.md$/.exec(rel);
  if (!m) return rel;
  if (m[1] === undefined && existsSync(join(own, "docs", "meta", "procedures", `${m[2]}.md`))) return rel;
  return m[2];
}

/** The resolver calls for a page that has a task table, in place of the outline advice. */
export function procedureAdvice(arg) {
  return (
    `Print its task table first: npm run -s procedure -- ${arg}\n` +
    `Then print the sections of the task you are on: npm run -s procedure -- ${arg} TASK… ` +
    `(one section by its id: npm run -s procedure -- ${arg}#ID), and follow what it prints.`
  );
}

/** The long-Markdown refusal: the files as `check` lists them, and the first file's `procedureArg`. */
export function markdownRefusal(offenders, arg) {
  const list = offenders.map(([f, n]) => `${f} (${n} lines)`).join(", ");
  const first = offenders[0][0];
  const head = `Blocked: this prints ${list} whole (over ${LIMIT} lines in one call). `;
  if (arg !== null) return `${head}${procedureAdvice(arg)}\n`;
  return (
    head +
    `List the headings with line ranges first: npm run -s outline -- ${first}\n` +
    `Then read only the ranges you need, one file per call: sed -n 'A,Bp' ${first} ` +
    `(or the Read tool with offset and limit).\n`
  );
}

/** `npm run` scripts that take minutes; with `npm test`, two of them in one subagent call are blocked. */
const LONG_SCRIPTS = new Set(["verify", "build", "grammar-check", "round-trip"]);
/** Agent types whose prompt cache outlives a long check (a `claude -p` session caches for an hour). */
const CHAIN_EXEMPT = new Set(["phase-owner"]);

/** The long checks a command runs, in order: `verify`, `build`, `grammar-check`, `round-trip`, `test`. */
export function longChecks(command) {
  const found = [];
  for (const statement of stripHeredocs(command).split(/;|&&|\|\||\||\n/)) {
    const words = tokens(statement.replace(/^\s*\(+\s*/, "")).filter((w) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(w));
    if (basename(words[0] ?? "") !== "npm") continue;
    const rest = words.slice(1).filter((w) => w !== "-s" && w !== "--silent");
    if (rest[0] === "test" || rest[0] === "t") found.push("test");
    else if ((rest[0] === "run" || rest[0] === "run-script") && LONG_SCRIPTS.has(rest[1] ?? "")) found.push(rest[1]);
  }
  return found;
}

/** Whether a subagent of this type may not chain these checks in one call. */
export function chainBlocked(command, agentType) {
  if (!agentType || CHAIN_EXEMPT.has(agentType)) return false;
  return longChecks(command).length >= 2;
}

/** A direct node:test run: `tsx --test …`, `node --test …`, or either through `npx`, after any `VAR=value` words. */
export function rawTestRun(words) {
  const rest = words.filter((w) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(w));
  let i = 0;
  if (basename(rest[i] ?? "") === "npx") {
    i++;
    while (rest[i]?.startsWith("-")) i++;
  }
  return ["tsx", "node"].includes(basename(rest[i] ?? "")) && rest.slice(i + 1).includes("--test");
}

/** The characters of `file`, or 0 when it is no file. */
function charCount(file) {
  return existsSync(file) && statSync(file).isFile() ? readFileSync(file, "utf8").length : 0;
}

/** The context line for a phase owner's call whose `cat`s print `chars` characters of files, or null. */
export function savedAdvice(chars, agentType) {
  if (agentType !== "phase-owner" || chars <= SAVED_CHARS) return null;
  return (
    `The files this call prints hold ${chars} characters, and Bash saves an output over ${SAVED_CHARS} to a file and shows 2 KB of it. ` +
    "Split the files over parallel calls, or read only the ranges you need."
  );
}

/** The files a `cat` or a one-range `sed -n 'A,Bp'` prints, each with the count of its lines printed; none for another command. */
function printedLines(words, dir) {
  const args = words.slice(1).filter((w) => !w.startsWith("-"));
  let [from, to] = [1, Infinity];
  if (words[0] === "sed" && words.includes("-n")) {
    const range = /^(\d+),(\d+|\$)p$/.exec(args.shift() ?? "");
    if (!range) return [];
    from = Number(range[1]);
    if (range[2] !== "$") to = Number(range[2]);
  } else if (words[0] !== "cat") return [];
  return args.map((w) => resolve(dir, w)).map((f) => [f, Math.min(to, lineCount(f)) - from + 1]);
}

/** The context line for a phase owner's wide read of the stage page `page` (its file name), or null. */
export function proseAdvice(page, agentType) {
  if (agentType !== "phase-owner" || page === null) return null;
  return (
    `To learn what a section says, \`npm run -s outline -- --prose ${page}#ID\` prints it without its row block, tables or example lines; ` +
    "read the file's own lines for those, or to edit it."
  );
}

/**
 * The long Markdown a command prints (`markdown`), whether it is a raw test run, the characters of the files its `cat`s
 * print (`catChars`), and the file name of the first stage page it prints GRAMMAR_LINES lines or more of, or null (`stagePage`).
 */
export function check(command, cwd, root, agentType) {
  const text = stripHeredocs(command);
  let dir = cwd;
  const offenders = [];
  let rawTest = false;
  let catChars = 0;
  let stagePage = null;
  // Split into commands on ; && || and newlines, then each into pipeline stages.
  for (const statement of text.split(/;|&&|\|\||\n/)) {
    const stages = statement.replace(/^\s*\(+\s*/, "").replace(/\s*\)+\s*$/, "").split("|");
    stages.forEach((stage, index) => {
      const words = tokens(stage);
      if (words.length === 0) return;
      if (words[0] === "cd" && words[1]) {
        dir = resolve(dir, words[1]);
        return;
      }
      if (index !== stages.length - 1) return; // output feeds another command
      if (/(^|\s)\d?>(?!&)/.test(stage) || stage.includes("<<")) return; // writes a file
      if (rawTestRun(words)) rawTest = true;
      const wide = printedLines(words, dir).find(([f, n]) => n >= GRAMMAR_LINES && STAGE_PAGE.test(relative(checkoutOf(f, root), f)));
      if (wide) stagePage ??= basename(wide[0]);
      if (!PRINTERS.has(words[0])) return;
      const paths = words
        .slice(1)
        .filter((w) => !w.startsWith("-"))
        .map((w) => resolve(dir, w));
      if (words[0] === "cat") catChars += paths.reduce((sum, f) => sum + charCount(f), 0);
      const files = paths
        .map((f) => [f, checkoutOf(f, root)])
        .filter(([f, own]) => guarded(f, own));
      if (files.length === 0) return;
      offenders.push(...files.map(([f, own]) => [relative(own, f), lineCount(f), f, own]));
    });
  }
  // The limit applies to the whole call: two mid-size files in one command count together.
  const total = offenders.reduce((sum, [, n]) => sum + n, 0);
  const exempt = MARKDOWN_EXEMPT.has(agentType ?? "");
  return { markdown: !exempt && total > LIMIT ? offenders : [], rawTest, catChars, stagePage };
}

/** `check` on a Bash call's hook input. */
function checkCall(input) {
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  return check(input.tool_input.command, input.cwd || root, root, input.agent_type);
}

/** The block reason for a Bash call's hook input, or null to let it run; `checked` is its `check`. */
export function denial(input, checked = checkCall(input)) {
  const { command } = input.tool_input;
  if (chainBlocked(command, input.agent_type)) {
    return (
      `Blocked: this call chains ${longChecks(command).join(", ")}. Your prompt cache lasts five minutes, and chained checks ` +
      "can run past that, so the next call would write your whole context again. Run each check in its own Bash call.\n"
    );
  }
  if (checked.rawTest) {
    return (
      "Blocked: a direct tsx --test / node --test run prints each failure's whole input (a failed assert.match prints the full program). " +
      "Run npm test -- FILE (add --test-name-pattern=NAME for one test; env vars such as UPDATE_GOLDEN=1 pass through): " +
      "it prints a capped footer and saves the full output to tmp/logs/test-last.log. " +
      "To keep the raw run, pipe it into a filter (| grep -E '^# (pass|fail)') or redirect it to a file under tmp/scratch/.\n"
    );
  }
  const offenders = checked.markdown;
  return offenders.length === 0 ? null : markdownRefusal(offenders, procedureArg(offenders[0][2], offenders[0][3]));
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (typeof input?.tool_input?.command !== "string") process.exit(0);
  const checked = checkCall(input);
  const blocked = denial(input, checked);
  if (blocked !== null) {
    logFire("guard-long-output", "deny", input);
    process.stderr.write(blocked);
    process.exit(2);
  }
  const agent = input.agent_id || input.session_id;
  const marks = process.env.LONG_OUTPUT_NUDGE_DIR || tmpPath("cache", "long-output-nudge");
  const nudges = [
    ["guard-long-output", savedAdvice(checked.catChars, input.agent_type), agent],
    ["grammar-prose", proseAdvice(checked.stagePage, input.agent_type), `${agent}-grammar-prose`],
  ].filter(([, advice, mark]) => advice && typeof agent === "string" && agent && firstFire(marks, mark));
  for (const [name] of nudges) logFire(name, "nudge", input);
  if (nudges.length > 0) {
    const additionalContext = nudges.map(([, advice]) => advice).join("\n");
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext } }));
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  failClosed(main);
}
