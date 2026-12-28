/**
 * The hooks' one shell reader: `readCommand(text)` gives the commands of a Bash
 * call's text, over the parser of the package `unbash`. A hook asks it for commands and applies its own rule to them;
 * none splits a command's text itself.
 *
 * A reading is `{ commands, error }`. `commands` are the text's own commands in the order written, those inside a block
 * (`if`, a loop, `( … )`) too, each block's head before them. Each command holds:
 *
 * - `words`: its name and arguments, each a word (below); none for a block's head or a lone assignment;
 * - `assigns`: its leading `NAME=value` words as `{ name, value, raw }`, `value` a word, or null for an array;
 * - `redirects`: `{ op, target, body }`, `target` a word or null, `body` a heredoc's text or null;
 * - `op`: the operator before it: `""` for the first of its list, `;` (a newline too), `&`, `&&`, `||` or `|`;
 * - `fed` and `piped`: whether its input comes from a pipe or a `<`, and whether its output goes on to another command,
 *   by its own place or that of a block around it;
 * - `keyword`: null, or for a block's head `(`, `{`, `if`, `for`, `select`, `while`, `until`, `case`, `[[`, `((`,
 *   `function` or `coproc`, with its `operands` (a loop's variable and list, a `case`'s word, a function's name);
 * - `blocks`: the heads of the blocks around it, outermost first; `background`: whether it or a block runs behind `&`;
 * - `subs`: the substitutions in it, at any depth of quotes, as `{ reading, raw, tick, quoted, prose }`;
 * - `handed`: the reading of the text it hands a shell or npx (`bash -c "…"`, `npx -c "…"`), or null;
 * - `raw`: its text as written.
 *
 * A word is `{ text, raw, quoted, subs }`: `text` as the shell reads it, quotes and escapes gone and each expansion as
 * written, `quoted` when that differs from `raw`.
 *
 * A substitution is `prose` when it is a backtick inside double quotes or a heredoc's body: the shell runs it, yet it is
 * nearly always Markdown in a commit message or a note, so `allCommands` leaves it out. A `$(…)` there counts.
 *
 * `error` is the parser's first error, in a substitution or a handed text too, else null. The parser knows Bash and not
 * zsh, which some sessions run. The hooks that guard releases and the runner refuse a command with an error
 * (`UNREAD_REASON`), and every other hook lets it through.
 *
 * The package loads on the first `readCommand`, so a hook that reads no command works without it. When it cannot load,
 * `readCommand` throws `ParserMissing`, and `failClosed` blocks the call by `withoutParser`.
 */
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

import { INSTALLED, PROJECT_SETTINGS_FILE, rootFrom } from "../lib/checkout-root.ts";

/** The commands that run the command after them. */
const WRAPPERS = new Set(["env", "time", "exec", "command", "nohup", "nice", "timeout", "setsid"]);

/** The flags of a wrapper that take the next word as their value, which `commandStart` passes over with it. */
const WRAPPER_VALUE_FLAGS = new Map([
  ["timeout", new Set(["-s", "--signal", "-k", "--kill-after"])],
  ["env", new Set(["-u", "--unset", "-C", "--chdir"])],
  ["nice", new Set(["-n", "--adjustment"])],
  ["time", new Set(["-f", "--format", "-o", "--output"])],
  ["xargs", new Set(["-I", "-n", "-P", "-L", "-d", "-a", "-s", "-E", "--max-args", "--max-procs", "--max-lines", "--max-chars", "--delimiter", "--arg-file"])],
  ["sudo", new Set(["-u", "--user", "-g", "--group"])],
]);

/** The shells whose `-c` argument is a command, read as one more text. */
const SHELLS = new Set(["bash", "sh", "zsh", "dash"]);

/** npm's flags that take the next word as their value. */
const NPM_VALUE_FLAGS = new Set(["-w", "--workspace", "--prefix", "-C", "--loglevel", "--script-shell", "--registry", "--userconfig", "--cache"]);
const NPM_RUN = new Set(["run", "run-script", "rum", "urn"]);
const NPM_TEST = new Set(["test", "t", "tst"]);

/** `git` options that take the next word as their value. */
const GIT_VALUE_OPTIONS = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"]);

/** The parser's package cannot be loaded. */
export class ParserMissing extends Error {
  constructor(cause) {
    super(`the package unbash, which reads a shell command, cannot be loaded: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "ParserMissing";
  }
}

let parser = null;

/** The parser's module, loaded once and synchronously, so that every hook's own functions stay synchronous. */
function loadParser() {
  if (parser !== null) return parser;
  try {
    parser = createRequire(import.meta.url)("unbash");
  } catch (error) {
    throw new ParserMissing(error);
  }
  return parser;
}

/** Whether the parser can be loaded, for a hook that reads commands on another tool's call and must not stop that call. */
export function parserLoads() {
  try {
    loadParser();
    return true;
  } catch (error) {
    if (!(error instanceof ParserMissing)) throw error;
    return false;
  }
}

/** The installed runner's program, by its base name (`story-runner.mjs`), whose first word is one of the runner's commands. */
export const RUNNER_PROGRAM = "story-runner";

/** The commands that install the parser, for the project `cwd` is in: the package of an installed runner, else the project's setup check, and `npm ci`. */
function installCommands(cwd) {
  if (INSTALLED) return ["npm ci --prefix .runner"];
  let setup = null;
  try {
    setup = JSON.parse(readFileSync(join(rootFrom(resolve(cwd)), PROJECT_SETTINGS_FILE), "utf8")).checks?.setup?.command;
  } catch { // fallback: optional data: a folder of no project, or settings that do not read, leave npm's own command
  }
  return [...(Array.isArray(setup) ? [setup.join(" ")] : []), "npm ci"];
}

const missingReason = (install) =>
  "Blocked: the hooks read a shell command with the package unbash, which is not installed here, and no command runs unread. " +
  `Run \`${install}\` as the whole command, with nothing before or after it, then this command again.\n`;

/** The nearest folder from `cwd` up that holds a package.json, where npm installs, or null. */
function packageRoot(cwd) {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (existsSync(join(dir, "package.json"))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/**
 * Why Bash command `command`, run in `cwd`, is blocked while the parser is missing, or null to let it run: only a lone
 * command that installs it (`installCommands`) runs unread, and only where `node_modules` is no link, since through a link it empties the packages of
 * the checkout behind it, which every worktree linked to them uses.
 */
export function withoutParser(command, cwd) {
  const installs = installCommands(cwd);
  const asked = command.replace(/\n$/, "").trim().replace(/[ \t]+/g, " ");
  if (!installs.includes(asked)) return missingReason(installs[0]);
  const root = INSTALLED ? join(rootFrom(resolve(cwd)), ".runner") : packageRoot(cwd);
  const modules = root && join(root, "node_modules");
  if (!modules || lstatSync(modules, { throwIfNoEntry: false })?.isSymbolicLink() !== true) return null;
  const main = existsSync(modules) ? dirname(realpathSync(modules)) : "the main checkout";
  return (
    `Blocked: node_modules in ${root} is a link, and \`${asked}\` through it would empty the packages every worktree uses. ` +
    `Run \`${asked}\` in ${INSTALLED ? dirname(main) : main} instead, as the whole command.\n`
  );
}

/** Nodes that hold commands of their own, which `reading` walks; `subsOf` stops at them. */
const HOLDS_COMMANDS = new Set(["CompoundList", "Statement", "Command", "Pipeline", "AndOr", "Redirected"]);

/** The substitutions under syntax node `node`, whose text is in `source`; `quoted` when it stands in double quotes or a heredoc's body. */
function subsOf(node, source, quoted = false) {
  const out = [];
  loadParser().forEachChild(node, (child) => {
    if (HOLDS_COMMANDS.has(child.type)) return;
    if (child.type === "CommandExpansion" || child.type === "ProcessSubstitution" || child.type === "ArithmeticCommandExpansion") {
      const tick = source[child.pos] === "`";
      out.push({ reading: child.script ? reading(child.script, source) : { commands: [], error: "a substitution that cannot be read" }, raw: source.slice(child.pos, child.end), tick, quoted, prose: tick && quoted });
    } else out.push(...subsOf(child, source, quoted || ["DoubleQuoted", "LocaleString", "HereDocBody"].includes(child.type)));
  });
  return out;
}

/** The word of a `Word` node, or of an `Assignment` standing as an argument (`export A=b`). */
function wordOf(node, source) {
  const raw = source.slice(node.pos, node.end);
  const value = node.type === "Assignment" ? node.value : node;
  const text = value.type === "Word" ? raw.slice(0, value.pos - node.pos) + value.value : raw;
  return { text, raw, quoted: text !== raw, subs: subsOf(node, source) };
}

function redirectOf(node, source) {
  if (node.type === "HereDoc") return { op: node.operator, target: null, body: node.body.text };
  return { op: node.operator, target: node.target ? wordOf(node.target, source) : null, body: null };
}

const BLOCKS = { Subshell: "(", BraceGroup: "{", If: "if", For: "for", ArithmeticFor: "for", Select: "select", Case: "case", TestCommand: "[[", ArithmeticCommand: "((", Function: "function", Coproc: "coproc" };

/** The words a block's head names beside its body. */
const operandsOf = (node) => [node.name, node.word, ...(node.wordlist ?? [])].filter((w) => w?.type === "Word");

/** The bodies of block `node`, in order: lists of statements, or a function's or a coproc's one command. */
function bodiesOf(node) {
  if (node.type === "Case") return node.items.map((item) => item.body);
  return [node.clause, node.then, ...(node.elif ?? []).flatMap((e) => [e.clause, e.then]), node.else, node.body].filter((b) => b && typeof b === "object");
}

/** The reading of parsed `script`, whose text is in `text`. */
function reading(script, text) {
  const source = script.source ?? text;
  const commands = [];

  /** Adds the command of `node`, whose redirects are `nodes`, at `at`. */
  const add = (node, nodes, at, own) => {
    const redirects = nodes.map((r) => redirectOf(r, source));
    const subs = [...subsOf(node, source), ...(node.type === "Command" ? [] : nodes.flatMap((r) => subsOf(r, source)))];
    const command = {
      words: [], assigns: [], keyword: null, operands: [], redirects, subs, handed: null, raw: source.slice(node.pos, node.end),
      op: at.op, fed: at.fed || redirects.some((r) => r.op.startsWith("<")), piped: at.piped, blocks: at.blocks, background: at.background, ...own,
    };
    commands.push(command);
    return command;
  };

  const stage = (node, at, redirects = []) => {
    if (node.type === "Redirected") return stage(node.command, at, node.redirects);
    if (node.type === "Command") {
      const words = [node.name, ...node.args].filter(Boolean).map((w) => wordOf(w, source));
      const assigns = node.prefix.filter((p) => p.type === "Assignment").map((p) => ({
        name: p.name, raw: source.slice(p.pos, p.end), value: p.value.type === "Word" ? wordOf(p.value, source) : null,
      }));
      return add(node, node.redirects, at, { words, assigns, handed: handedText(words.map((w) => w.text)) });
    }
    const head = add(node, redirects, at, { keyword: node.kind ?? BLOCKS[node.type], operands: operandsOf(node).map((w) => wordOf(w, source)) });
    const inside = { op: "", fed: head.fed, piped: at.piped, blocks: [...at.blocks, head], background: at.background };
    for (const body of bodiesOf(node)) if (body.type === "CompoundList") list(body.commands, inside); else if (BODY_TYPES.has(body.type)) stage(body, inside);
  };

  const pipeline = (node, at) => {
    if (node.type !== "Pipeline") return stage(node, at);
    const last = node.commands.length - 1;
    node.commands.forEach((c, i) => stage(c, { ...at, op: i > 0 ? "|" : at.op, fed: at.fed || i > 0, piped: at.piped || i < last }));
  };

  const list = (statements, around) => {
    let op = "";
    for (const { command, background } of statements) {
      const at = { ...around, op, background: around.background || background === true };
      if (command.type === "AndOr") command.commands.forEach((c, i) => pipeline(c, i === 0 ? at : { ...at, op: command.operators[i - 1] }));
      else pipeline(command, at);
      op = background ? "&" : ";";
    }
  };

  list(script.commands, { op: "", fed: false, piped: false, blocks: [], background: false });
  return { commands, error: script.errors?.[0]?.message ?? nestedError(commands) };
}

/** What a function's or a coproc's body may be beside a list. */
const BODY_TYPES = new Set(["Command", "Redirected", "While", ...Object.keys(BLOCKS)]);

/** The first error in the texts that run inside `commands`, or null. */
function nestedError(commands) {
  for (const { subs, handed } of commands) {
    for (const sub of subs) if (!sub.prose && sub.reading.error !== null) return sub.reading.error;
    if (handed?.error) return handed.error;
  }
  return null;
}

let last = { text: null, reading: null };

/** The reading of shell command `text`. Throws `ParserMissing` when the parser cannot be loaded. */
export function readCommand(text) {
  if (last.text !== text) last = { text, reading: reading(loadParser().parse(text), text) };
  return last.reading;
}

/** Every command a reading runs, in order: each one, then those of its substitutions (but `prose`) and of the text it hands on. */
export const allCommands = ({ commands }) =>
  commands.flatMap((c) => [c, ...c.subs.filter((s) => !s.prose).flatMap((s) => allCommands(s.reading)), ...(c.handed ? allCommands(c.handed) : [])]);

/** The commands `text` runs (`allCommands`), none when it holds an error: for the hooks that let a command they cannot read through. */
export function commandsIn(text) {
  const read = readCommand(text);
  return read.error === null ? allCommands(read) : [];
}

/**
 * A command's own text as written: its assignments, words, operands and redirects, without the substitutions that are
 * commands of their own, a heredoc's body or a block's body. A `[[ … ]]` or `(( … ))` is whole.
 */
export function ownText(command) {
  const parts = ["[[", "(("].includes(command.keyword) ? [command.raw] : [...command.assigns, ...command.words, ...command.operands].map((p) => p.raw);
  const text = [...parts, ...command.redirects.map((r) => `${r.op}${r.target?.raw ?? ""}`)].join(" ");
  return command.subs.filter((s) => !s.prose).reduce((left, s) => left.replace(s.raw, () => ""), text);
}

/** A command's name without its folder (`/usr/bin/env` is `env`). */
export const baseName = (word) => word.replace(/^.*\//, "");

/** The texts of a command's words. */
export const textsOf = (command) => command.words.map((w) => w.text);

/**
 * The index of a command's name among its words `texts`: past the `NAME=value` words after `env` and wrappers such as
 * `nohup`, `env`, `/usr/bin/env`, `timeout 60`, with their flags, numbers and the values of their value flags
 * (`WRAPPER_VALUE_FLAGS`: `timeout -s KILL 60`, `env -u X`). Only those flags' values: any other plain word is the wrapped
 * command. `more` names the words a hook passes over beside the shared wrappers (`xargs`, `sudo`).
 */
export function commandStart(texts, more = []) {
  let i = 0;
  let wrapper = null;
  while (i < texts.length) {
    const word = texts[i];
    const name = baseName(word);
    if (/^\w+=/.test(word)) {
      i++;
    } else if (WRAPPERS.has(name) || more.includes(name)) {
      wrapper = name;
      i++;
    } else if (i > 0 && /^-|^\d+[smh]?$/.test(word)) {
      i += wrapper !== null && WRAPPER_VALUE_FLAGS.get(wrapper)?.has(word) ? 2 : 1;
    } else break;
  }
  return i;
}

/**
 * What a command runs, past its wrappers (`more` as in `commandStart`): `{ name, args }`, the name without its folder and the
 * texts after it, or null for none.
 */
export function commandCall(command, more) {
  const texts = textsOf(command);
  const at = commandStart(texts, more);
  return at < texts.length ? { name: baseName(texts[at]), args: texts.slice(at + 1) } : null;
}

/**
 * The script a command has npm run: `{ script, args }`, `args` the words after the script, or null. `npm test` runs `test`.
 * A call of the installed runner's program (`story-runner backlog next`) reads as the npm script of that name.
 * npm's own flags are passed over, with the values of those that take one; a script named by a variable gives null.
 */
export function npmRun(command) {
  const call = commandCall(command);
  if (call?.name === RUNNER_PROGRAM) return call.args.length > 0 ? { script: call.args[0], args: call.args.slice(1) } : null;
  if (call?.name !== "npm") return null;
  const { args } = call;
  const plain = (from) => {
    let i = from;
    while (i < args.length && args[i].startsWith("-")) i += NPM_VALUE_FLAGS.has(args[i]) ? 2 : 1;
    return i;
  };
  const sub = plain(0);
  if (NPM_TEST.has(args[sub])) return { script: "test", args: args.slice(sub + 1) };
  if (!NPM_RUN.has(args[sub])) return null;
  const at = plain(sub + 1);
  return /^[\w:.-]+$/.test(args[at] ?? "") ? { script: args[at], args: args.slice(at + 1) } : null;
}

/** The git subcommand of a command, its arguments and the folder its last `-C` names (null with none), or null when it runs no git. */
export function gitCall(command) {
  const call = commandCall(command);
  if (call?.name !== "git") return null;
  const { args } = call;
  let i = 0;
  let dir = null;
  while (i < args.length && args[i].startsWith("-")) {
    if (args[i] === "-C") dir = args[i + 1] ?? null;
    i += GIT_VALUE_OPTIONS.has(args[i]) ? 2 : 1;
  }
  return i < args.length ? { sub: args[i], args: args.slice(i + 1), dir } : null;
}

/**
 * The reading of the text a command hands a shell or npx, or null. A shell (`bash -c "…"`, also `sh`, `zsh` or `dash`, and
 * `-lc`, `-ic` or `-l -c`) hands the first word after its flags once one of them holds `c`; a flag ending in `o` or `O`
 * (`-o pipefail`, `+O extglob`, `-eo pipefail`) takes the next word as its value. npx hands its `-c` or `--call` value;
 * before it, a plain word after a flag may be that flag's value and is passed over, and any other plain word is the
 * package's command, which ends the search.
 */
function handedText(texts) {
  const start = commandStart(texts);
  const head = baseName(texts[start] ?? "");
  const hand = (text) => (text ? reading(loadParser().parse(text), text) : null);
  if (head === "npx") {
    for (let j = start + 1; j < texts.length; j++) {
      if (texts[j] === "-c" || texts[j] === "--call") return hand(texts[j + 1]);
      if (texts[j].startsWith("--call=")) return hand(texts[j].slice("--call=".length));
      if (!texts[j].startsWith("-") && !/^-[^=]*$/.test(texts[j - 1])) return null;
    }
    return null;
  }
  if (!SHELLS.has(head)) return null;
  let command = false;
  let j = start + 1;
  for (; j < texts.length && /^[-+][A-Za-z]+$/.test(texts[j]); j++) {
    if (texts[j].startsWith("-") && texts[j].includes("c")) command = true;
    if (/[oO]$/.test(texts[j])) j++;
  }
  return command ? hand(texts[j]) : null;
}

/** The reason the hooks that guard releases and the runner give for a command the parser cannot read, with its `error`. */
export const UNREAD_REASON = (error) =>
  `Denied: this command cannot be read (${error}), so the hook that keeps releases and the runner the user's cannot tell what it runs. ` +
  "Write it in plain Bash: close each quote and block, and use no form only zsh has (`for f (a b)`). A long script goes in a file under tmp/scratch/.";
