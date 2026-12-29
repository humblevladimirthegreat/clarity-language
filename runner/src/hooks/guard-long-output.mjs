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
 * outside the guarded paths. The `phase-owner`, which reads the procedure pages it
 * follows, and the agents of the project's that `hooks.wholePages` names are exempt
 * (the hook input's `agent_type`), as in guard-long-read.mjs. When the
 * first file opens with a task table, the message names the resolver
 * (`npm run -s procedure`) in place of the outline.
 *
 * Raw test runs. `tsx --test` or `node --test` (also through `npx`) whose
 * output reaches the transcript: a failure prints every assertion's whole
 * input, such as a long text under `assert.match`. `npm test -- FILE`
 * prints a capped footer and saves the full output to tmp/logs/test-last.log.
 * Allowed: piped into another command (`| grep -E '^# (pass|fail)'`) or
 * redirected to a file.
 *
 * Chained checks. In a subagent (the hook input's `agent_type`, except the `phase-owner`), a
 * command that runs two or more long checks (`npm test`, and the npm scripts that
 * `hooks.longScripts` names) in one call. A subagent's prompt cache lasts five minutes, and
 * chained checks can run past that, so the next call writes the whole context again. Run each
 * check in its own Bash call.
 *
 * Lost failures. A command that runs `npm test` or a lint (`npm run lint:…`), drops its exit code with a
 * pipe or goes on past it with `;`, and then runs `git commit` or the project's `quick` or `full` check:
 * the commit or the long check runs though the first one failed. Join them with `&&`, with no pipe between.
 * Allowed: a check whose code the command reads (`$?`), one in an `if`, one before `|| exit`, and one under
 * `set -e` (past a pipe, `pipefail` too).
 *
 * Saved output. A `phase-owner` whose `cat`s print files of over SAVED_CHARS characters in all gets one
 * line of context instead, once per agent: Bash saves such an output and shows 2 KB of it, so owners read
 * the files again in the next turn. Marked per agent under tmp/cache/long-output-nudge/; never denies.
 *
 * A command the shell reader cannot read runs.
 *
 * A rule of `bash.mjs`, which every Bash call runs; run on its own, it blocks
 * with exit 2 and the reason on stderr. A crash blocks the call (`rules.mjs`).
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { firstForAgent, inputFiles } from "./nudge-read-before-edit.mjs";
import { checkScripts, hookSettings, projectFolders } from "./project-rules.mjs";
import { runRules } from "./rules.mjs";
import { commandCall, commandsIn, commandStart, gitCall, npmRun, readCommand, textsOf } from "./shell-read.mjs";

export const LIMIT = 150;
/** The characters of output Bash shows whole; it saves a longer one to a file and shows a 2 KB preview. */
export const SAVED_CHARS = 30_000;
const PRINTERS = new Set(["cat", "less", "more", "bat", "nl"]);
/** Whether a subagent of this type may read a long page whole: the phase owner, and the project's `agents` (`hooks.wholePages`). */
export const readsWhole = (agentType, agents = hookSettings().wholePages ?? []) => agentType === "phase-owner" || agents.includes(agentType);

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

/** Whether `file` is Markdown the long-Markdown rule guards: under docs/ or runner/docs/, or AGENTS.md / TODO.md, of `root`. */
export function guarded(file, root) {
  const rel = relative(root, file);
  if (rel.startsWith("..") || isAbsolute(rel)) return false;
  if (!rel.endsWith(".md")) return false;
  return rel.startsWith("docs/") || rel.startsWith("runner/docs/") || rel === "AGENTS.md" || rel === "TODO.md";
}

export function lineCount(file) {
  if (!existsSync(file) || !statSync(file).isFile()) return 0;
  return readFileSync(file, "utf8").split("\n").length;
}

/**
 * Whether the page's lead holds a task table, by the rule of `taskTable` in runner/src/lib/procedure-sections.ts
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

/** The folders a page named bare is looked for in, in order, as in runner/src/procedure.ts, which this hook does not load. */
const pageDirs = () => {
  const { procedures, notes } = projectFolders();
  return ["runner/docs", procedures, notes];
};

/**
 * The argument that names this page to `npm run -s procedure`, or null when the page has no task table. It follows
 * `pageArg` in runner/src/procedure.ts: the bare name for a page of a folder of `pageDirs` that no earlier one
 * shadows, else the path from the checkout `own`.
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
  const dirs = pageDirs();
  const at = dirs.indexOf(posix.dirname(rel));
  const shadowed = dirs.slice(0, at).some((dir) => existsSync(join(own, dir, posix.basename(rel))));
  return at < 0 || shadowed ? rel : posix.basename(rel, ".md");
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

/** Agent types whose prompt cache outlives a long check (a `claude -p` session caches for an hour). */
const CHAIN_EXEMPT = new Set(["phase-owner"]);

/** The long checks a command runs, in order: `test`, and the project's npm `scripts` that take minutes (`hooks.longScripts`). */
export function longChecks(command, scripts = hookSettings().longScripts ?? []) {
  return commandsIn(command).map((c) => npmRun(c)?.script).filter((script) => script === "test" || scripts.includes(script));
}

/** Whether a subagent of this type may not chain these checks in one call. */
export function chainBlocked(command, agentType, scripts) {
  if (!agentType || CHAIN_EXEMPT.has(agentType)) return false;
  return longChecks(command, scripts).length >= 2;
}

/** A flag with which a check's script checks nothing: it prints or writes. */
const NO_CHECK = /^--(?:help|list|last|wait|write|record)\b/;
/** The words that end a script or give its failure on. */
const GIVES_UP = new Set(["exit", "return", "false"]);

/**
 * The test or lint whose failure a command loses before it commits or starts a check of `scripts` (the project's `quick`
 * and `full`), as `{ check, then }`, each as written, or null: a pipe drops the first one's exit code, or a `;`, a newline
 * or a `&` goes on past it.
 */
export function lostCheck(command, scripts = checkScripts()) {
  const { commands, error } = readCommand(command);
  if (error !== null) return null;
  const runs = (c, wanted) => {
    const run = npmRun(c);
    return run !== null && wanted(run.script) && !run.args.some((arg) => NO_CHECK.test(arg));
  };
  let errexit = false;
  let pipefail = false;
  let held = null; // a check whose exit code still decides whether what follows runs
  let lost = null;
  for (const c of commands) {
    const call = commandCall(c);
    if (c.keyword === null && /\$\?|pipestatus/i.test(c.raw)) held = lost = null;
    if (held && c.op === "||" && GIVES_UP.has(call?.name)) held = null;
    else if (held && [";", "&"].includes(c.op) && !errexit) [held, lost] = [null, lost ?? held];
    if (lost && (gitCall(c)?.sub === "commit" || runs(c, (script) => scripts.includes(script)))) return { check: lost.raw, then: c.raw };
    if (call?.name === "set") {
      errexit ||= call.args.some((arg) => /^-[a-z]*e|^errexit$/.test(arg));
      pipefail ||= call.args.includes("pipefail");
    }
    if (c.blocks.some((b) => b.keyword === "if") || !runs(c, (script) => script === "test" || /^lint(?::|$)/.test(script))) continue;
    if (c.piped && !pipefail) lost ??= c;
    else held = c;
  }
  return null;
}

/** Whether a command's texts are a direct node:test run: `tsx --test …`, `node --test …`, or either through `npx`, past any wrappers. */
export function rawTestRun(texts) {
  let i = commandStart(texts);
  if (basename(texts[i] ?? "") === "npx") {
    i++;
    while (texts[i]?.startsWith("-")) i++;
  }
  return ["tsx", "node"].includes(basename(texts[i] ?? "")) && texts.slice(i + 1).includes("--test");
}

/** A command's text on one line, cut to a length a refusal can quote. */
const quoted = (text) => {
  const line = text.replace(/\s+/g, " ");
  return line.length > 80 ? `${line.slice(0, 79)}…` : line;
};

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
function printedLines(name, args, dir) {
  const files = args.filter((w) => !w.startsWith("-"));
  let [from, to] = [1, Infinity];
  if (name === "sed" && args.includes("-n")) {
    const range = /^(\d+),(\d+|\$)p$/.exec(files.shift() ?? "");
    if (!range) return [];
    from = Number(range[1]);
    if (range[2] !== "$") to = Number(range[2]);
  } else if (name !== "cat") return [];
  return files.map((w) => resolve(dir, w)).map((f) => [f, Math.min(to, lineCount(f)) - from + 1]);
}

/** Whether a command, or a block's head for all in it, writes to a file. */
const redirected = (command) => command.redirects.some((r) => /^&?>[>|]?$/.test(r.op));

/** The commands of a reading, those a shell is handed too, each with whether its output reaches the transcript (`shown`). */
const withOutput = ({ commands }, shown = true) =>
  commands.flatMap((c) => {
    const here = shown && !c.piped && ![c, ...c.blocks].some(redirected);
    return [{ command: c, shown: here }, ...(c.handed ? withOutput(c.handed, here) : [])];
  });

/**
 * The long Markdown a command prints (`markdown`), whether it is a raw test run, the characters of the files its `cat`s
 * print (`catChars`), and each file a `cat` or a `sed -n 'A,Bp'` prints, with its path in its checkout and the count of
 * its lines printed (`printed`); `agents` are those of `readsWhole`.
 */
export function check(command, cwd, root, agentType, agents) {
  const reading = readCommand(command);
  let dir = cwd;
  const offenders = [];
  let rawTest = false;
  let catChars = 0;
  const printed = [];
  for (const { command: c, shown } of reading.error === null ? withOutput(reading) : []) {
    const call = commandCall(c);
    if (call === null) continue;
    const { name } = call;
    if (name === "cd" && call.args[0]) dir = resolve(dir, call.args[0]);
    if (!shown) continue;
    if (rawTestRun(textsOf(c))) rawTest = true;
    const args = [...call.args, ...inputFiles(c)];
    printed.push(...printedLines(name, args, dir).map(([f, lines]) => ({ path: relative(checkoutOf(f, root), f), lines })));
    if (!PRINTERS.has(name)) continue;
    const paths = args.filter((w) => !w.startsWith("-")).map((w) => resolve(dir, w));
    if (name === "cat") catChars += paths.reduce((sum, f) => sum + charCount(f), 0);
    const files = paths.map((f) => [f, checkoutOf(f, root)]).filter(([f, own]) => guarded(f, own));
    offenders.push(...files.map(([f, own]) => [relative(own, f), lineCount(f), f, own]));
  }
  // The limit applies to the whole call: two mid-size files in one command count together.
  const total = offenders.reduce((sum, [, n]) => sum + n, 0);
  return { markdown: total > LIMIT && !readsWhole(agentType, agents) ? offenders : [], rawTest, catChars, printed };
}

/** `check` on a Bash call's hook input. */
export function checkCall(input) {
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
  const lost = lostCheck(command);
  if (lost !== null) {
    return (
      `Blocked: \`${quoted(lost.then)}\` would run though \`${quoted(lost.check)}\` failed, since a pipe or a \`;\` drops that check's exit code. ` +
      "Join the two with `&&` and no pipe between: `npm run -s lint:NAME && git commit …`. A named test run prints a capped footer, " +
      "so it needs no `| tail`; to keep a long output, redirect it to a file under tmp/scratch/ and still join with `&&`.\n"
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

/** The hook's rule (`rules.mjs`): the refusal, or the nudge due. */
export function rule(input) {
  if (typeof input?.tool_input?.command !== "string") return null;
  const checked = checkCall(input);
  const blocked = denial(input, checked);
  if (blocked !== null) return { deny: blocked };
  const advice = savedAdvice(checked.catChars, input.agent_type);
  return advice && firstForAgent("long-output-nudge", input, process.env.LONG_OUTPUT_NUDGE_DIR) ? { context: advice } : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["guard-long-output", rule]], { exit2: true });
