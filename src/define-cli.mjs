/**
 * One argument spec per script (docs/meta/code-layout.md#script-arguments): `defineCli(spec)` drives parsing,
 * refusal and help from the spec, so a script's flags are written down once. Plain JavaScript with
 * `define-cli.d.mts` beside it, so `.ts` scripts, `.mjs` scripts and the bundled `src/<name>/cli.ts` CLIs all
 * import it. It uses Node APIs, so no browser entry may reach it.
 */
import { writeSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { parseArgs } from "node:util";

/** The exit code of every refusal. */
export const REFUSED = 2;

const HELP_FLAG = { type: "boolean", short: "h", help: "print this help and exit; --help=json prints the spec as JSON" };
const REFUSED_CASE = "a bad argument (one line on stderr says which)";

/** Checks a spec once, when it is defined, so a malformed one fails at load and not on some later run. */
function checkSpec(spec, where, nested) {
  if (typeof spec.summary !== "string" || !spec.summary.trim()) throw new Error(`defineCli: ${where} has no summary`);
  const shorts = new Set(["h"]);
  for (const [name, flag] of Object.entries(spec.flags ?? {})) {
    if (name === "help") throw new Error(`defineCli: ${where} declares --help, which the helper owns`);
    if (flag.type !== "string" && flag.type !== "boolean") throw new Error(`defineCli: ${where} --${name} has no type`);
    if (flag.short !== undefined) {
      if (shorts.has(flag.short)) throw new Error(`defineCli: ${where} uses -${flag.short} twice (-h is --help)`);
      shorts.add(flag.short);
    }
    if (flag.type === "boolean" && (flag.path || flag.check || flag.choices || flag.value)) {
      throw new Error(`defineCli: ${where} --${name} is boolean, so it takes no value, path, check or choices`);
    }
  }
  const args = spec.args ?? [];
  args.forEach((arg, i) => {
    if (arg.variadic && i !== args.length - 1) throw new Error(`defineCli: ${where} <${arg.name}> is variadic but not last`);
    if (!arg.optional && args.slice(0, i).some((a) => a.optional)) throw new Error(`defineCli: ${where} <${arg.name}> is required after an optional argument`);
  });
  if (spec.commands) {
    if (nested) throw new Error(`defineCli: ${where} nests commands; one level only`);
    if (args.length || Object.keys(spec.flags ?? {}).length) throw new Error(`defineCli: ${where} has commands, so its flags and arguments go on each command`);
    for (const [name, command] of Object.entries(spec.commands)) checkSpec(command, `${where} ${name}`, true);
  }
}

/**
 * How the user ran the script: `npm run NAME --` when npm ran this very file (npm sets `npm_lifecycle_script`
 * to the script's command, so a script that another script runs directly is not named after its parent), else
 * the file's name.
 */
export function invocation(env = process.env, argv1 = process.argv[1] ?? "") {
  const file = basename(argv1);
  const event = env.npm_lifecycle_event;
  if (event && file && env.npm_lifecycle_script?.includes(file)) return { name: event, usage: `npm run ${event} --` };
  const name = basename(file, extname(file)) || "script";
  return { name, usage: name };
}

function argLabel(arg) {
  const name = `<${arg.name}>${arg.variadic ? "…" : ""}`;
  return arg.optional ? `[${name}]` : name;
}

function flagLabel(name, flag) {
  const long = `--${name}${flag.type === "string" ? ` ${flag.value ?? "VALUE"}` : ""}`;
  return flag.short ? `-${flag.short}, ${long}` : `    ${long}`;
}

/** The notes after an argument's or flag's help: its choices, repeating, path, default. */
function notes(what) {
  const out = [];
  if (what.choices) out.push(`one of ${what.choices.join(", ")}`);
  if (what.multiple) out.push("may repeat");
  if (what.path) out.push("a path from where you ran npm");
  const fallback = what.default;
  if (fallback !== undefined && fallback !== false && !(Array.isArray(fallback) && fallback.length === 0)) {
    out.push(`default ${[fallback].flat().join(",")}`);
  }
  return out.length ? ` (${out.join("; ")})` : "";
}

/** Rows of `label  text`, the text column aligned; a label too wide for the column puts its text on the next line. */
function table(rows) {
  const width = Math.min(28, Math.max(...rows.map(([label]) => label.length)));
  const out = [];
  for (const [label, text] of rows) {
    const lines = text.split("\n");
    if (label.length > width) out.push(`  ${label}`, ...lines.map((line) => `  ${" ".repeat(width)}  ${line}`));
    else out.push(...lines.map((line, i) => `  ${(i === 0 ? label : "").padEnd(width)}  ${line}`.trimEnd()));
  }
  return out;
}

/** Each exit code with its cases, in code order; exit 2 is added when the spec leaves it out. */
function exitCases(exits = {}) {
  const all = { [REFUSED]: REFUSED_CASE, ...exits };
  return Object.keys(all)
    .map(Number)
    .sort((a, b) => a - b)
    .map((code) => [code, [all[code]].flat()]);
}

/** The help text of `spec`, run as `usage` (`npm run NAME --`, plus the command for a subcommand). */
export function helpText(spec, usage = invocation().usage) {
  const flags = Object.entries(spec.flags ?? {});
  const args = spec.args ?? [];
  const out = [...spec.summary.trim().split("\n"), ""];
  if (spec.commands) {
    out.push(`usage: ${usage} <command> [flags]`, `       ${usage} <command> --help`, "", "Commands:");
    out.push(...table(Object.entries(spec.commands).map(([name, command]) => [name, command.summary.trim().split("\n")[0]])));
    out.push("", "Flags:", ...table([[flagLabel("help", HELP_FLAG), HELP_FLAG.help]]));
  } else {
    const shape = [flags.length ? "[flags]" : "", ...args.map(argLabel)].filter(Boolean).join(" ");
    out.push(`usage: ${shape ? `${usage} ${shape}` : usage.replace(/ --$/, "")}`);
    if (args.length) out.push("", "Arguments:", ...table(args.map((arg) => [argLabel(arg), `${arg.help}${notes(arg)}`])));
    const rows = flags.map(([name, flag]) => [flagLabel(name, flag), `${flag.help}${notes(flag)}`]);
    out.push("", "Flags:", ...table([...rows, [flagLabel("help", HELP_FLAG), HELP_FLAG.help]]));
  }
  out.push("", "Exit codes:", ...table(exitCases(spec.exits).map(([code, cases]) => [String(code), cases.join("\n")])));
  return `${out.join("\n")}\n`;
}

/** The spec as plain data (what `--help=json` prints): every field, a `check` function as `checked: true`. */
export function specJson(spec) {
  const plain = ({ check, ...rest }) => (check ? { ...rest, checked: true } : rest);
  const out = { summary: spec.summary };
  if (spec.flags) out.flags = Object.fromEntries(Object.entries(spec.flags).map(([name, flag]) => [name, plain(flag)]));
  if (spec.args) out.args = spec.args.map(plain);
  out.exits = Object.fromEntries(exitCases(spec.exits).map(([code, cases]) => [code, cases]));
  if (spec.commands) out.commands = Object.fromEntries(Object.entries(spec.commands).map(([name, command]) => [name, specJson(command)]));
  return out;
}

class Refusal extends Error {}

/** `value` passed through `what`'s choices and check; a refusal names `label` and what it wanted. */
function checked(what, label, value) {
  if (what.choices && !what.choices.includes(value)) throw new Refusal(`${label} wants one of ${what.choices.join(", ")}, not "${value}"`);
  if (what.check) {
    const verdict = what.check(value);
    if (verdict !== true) throw new Refusal(`${label} wants ${typeof verdict === "string" ? verdict : (what.value ?? "a valid value")}, not "${value}"`);
  }
  return value;
}

/** The flags' starting values: each default, `false` for a boolean, `[]` for a repeating flag. */
function defaults(declared) {
  const flags = {};
  for (const [name, flag] of Object.entries(declared)) {
    if (flag.default !== undefined) flags[name] = Array.isArray(flag.default) ? [...flag.default] : flag.default;
    else if (flag.multiple) flags[name] = [];
    else if (flag.type === "boolean") flags[name] = false;
  }
  return flags;
}

/** One spec without commands read from `argv`: `{ help }` when help was asked for, else `{ flags, args }`. */
function parseLeaf(spec, argv, base) {
  const declared = spec.flags ?? {};
  const options = { help: { type: "boolean", short: "h" } };
  for (const [name, flag] of Object.entries(declared)) options[name] = { type: flag.type, ...(flag.short ? { short: flag.short } : {}) };
  const { tokens } = parseArgs({ args: [...argv], options, strict: false, allowPositionals: true, tokens: true });
  const help = tokens.find((token) => token.kind === "option" && token.name === "help");
  if (help) {
    if (help.inlineValue && help.value !== "json") throw new Refusal(`--help takes no value but json, not "${help.value}"`);
    return { help: help.inlineValue ? "json" : "text" };
  }
  const flags = defaults(declared);
  const given = new Set();
  const positionals = [];
  for (const token of tokens) {
    if (token.kind === "positional") positionals.push(token.value);
    if (token.kind !== "option") continue;
    const flag = Object.hasOwn(declared, token.name) ? declared[token.name] : undefined;
    if (!flag) throw new Refusal(`unknown flag ${token.rawName}`);
    const label = `--${token.name}`;
    let value = true;
    if (flag.type === "boolean") {
      if (token.inlineValue) throw new Refusal(`${label} takes no value, not "${token.value}"`);
    } else {
      // A next word that looks like a flag is a missing value, not the value (`--since --history`).
      if (token.value === undefined || token.value === "" || (!token.inlineValue && /^-./.test(token.value))) {
        throw new Refusal(`${label} needs a value (${flag.value ?? "VALUE"})`);
      }
      value = checked(flag, label, token.value);
      if (flag.path) value = resolve(base, value);
    }
    // A repeating flag's first value replaces its default; a single one's last value wins.
    flags[token.name] = flag.multiple ? [...(given.has(token.name) ? flags[token.name] : []), value] : value;
    given.add(token.name);
  }
  const args = {};
  const specArgs = spec.args ?? [];
  const take = (arg, value) => {
    const kept = checked(arg, `<${arg.name}>`, value);
    return arg.path ? resolve(base, kept) : kept;
  };
  specArgs.forEach((arg, i) => {
    const words = arg.variadic ? positionals.slice(i) : positionals.slice(i, i + 1);
    if (!words.length && !arg.optional) throw new Refusal(`missing <${arg.name}>`);
    const values = words.map((word) => take(arg, word));
    args[arg.name] = arg.variadic ? values : values[0];
  });
  if (!specArgs.at(-1)?.variadic && positionals.length > specArgs.length) throw new Refusal(`unexpected argument "${positionals[specArgs.length]}"`);
  return { flags, args };
}

/**
 * A script's command line, read through one spec. `parse(argv)` returns `{ flags, args }` (and `command` for a
 * spec with `commands`). On `--help` / `-h` it prints the help, on `--help=json` the spec as JSON, and exits 0;
 * on a bad argument it prints one line on stderr and exits 2. Either way the caller's next line never runs.
 */
export function defineCli(spec) {
  checkSpec(spec, "spec", false);
  return {
    spec,
    help: (usage) => helpText(spec, usage),
    parse(argv, io = {}) {
      const env = io.env ?? process.env;
      const run = io.argv1 === undefined ? invocation(env) : invocation(env, io.argv1);
      const out = io.out ?? ((text) => writeSync(1, text));
      const err = io.err ?? ((text) => writeSync(2, text));
      const exit = io.exit ?? ((code) => process.exit(code));
      const base = env.INIT_CWD || io.cwd || process.cwd();
      let usage = run.usage;
      let name = run.name;
      let at = spec;
      let command;
      let words = [...argv];
      try {
        if (spec.commands) {
          const first = words[0];
          if (first !== undefined && !first.startsWith("-")) {
            if (!Object.hasOwn(spec.commands, first)) throw new Refusal(`unknown command "${first}"; the commands are ${Object.keys(spec.commands).join(", ")}`);
            command = first;
            at = spec.commands[first];
            usage = `${usage} ${first}`;
            name = `${name} ${first}`;
            words = words.slice(1);
          }
        }
        const parsed = command === undefined && spec.commands ? parseLeaf({}, words, base) : parseLeaf(at, words, base);
        if (parsed.help) {
          out(parsed.help === "json" ? `${JSON.stringify(specJson(at), null, 1)}\n` : helpText(at, usage));
          return exit(0);
        }
        if (command === undefined && spec.commands) throw new Refusal(`wants a command: ${Object.keys(spec.commands).join(", ")}`);
        return command === undefined ? parsed : { command, ...parsed };
      } catch (error) {
        if (!(error instanceof Refusal)) throw error;
        err(`${name}: ${error.message} (see --help)\n`);
        return exit(REFUSED);
      }
    },
  };
}
