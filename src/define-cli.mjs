/**
 * One argument spec per script (docs/meta/code-layout.md#script-arguments): `defineCli(spec)` drives parsing,
 * refusal and help from the spec, so a script's flags are written down once. Plain JavaScript with
 * `define-cli.d.mts` beside it, so `.ts` scripts, `.mjs` scripts and the bundled `src/<name>/cli.ts` CLIs all
 * import it. It loads Node's builtins only when a function here runs, never at import.
 */
/**
 * Node's builtins, loaded on first use and not at import, so that a module a browser imports may include this file
 * (the agent bundle, `src/agent/ageben.ts`) as long as it calls nothing here outside Node, Deno or Bun.
 */
const node = (name) => globalThis.process.getBuiltinModule(name);
const path = () => node("node:path");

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
    if (flag.type === "boolean" && (flag.path || flag.check || flag.choices || flag.value || flag.bare !== undefined || flag.more || flag.gathers || flag.empty)) {
      throw new Error(`defineCli: ${where} --${name} is boolean, so it takes no value, path, check, choices, bare, more, gathers or empty`);
    }
    if (flag.bare !== undefined && flag.more) throw new Error(`defineCli: ${where} --${name} has both bare and more`);
    if (flag.gathers && (flag.bare !== undefined || flag.more || flag.multiple || flag.default !== undefined)) {
      throw new Error(`defineCli: ${where} --${name} gathers, so it takes no bare, more, multiple or default`);
    }
  }
  const args = spec.args ?? [];
  args.forEach((arg, i) => {
    if (arg.variadic && i !== args.length - 1) throw new Error(`defineCli: ${where} <${arg.name}> is variadic but not last`);
    if (!arg.optional && args.slice(0, i).some((a) => a.optional)) throw new Error(`defineCli: ${where} <${arg.name}> is required after an optional argument`);
  });
  if (spec.commands) {
    if (nested) throw new Error(`defineCli: ${where} nests commands; one level only`);
    for (const [name, command] of Object.entries(spec.commands)) checkSpec(command, `${where} ${name}`, true);
  }
}

/**
 * How the user ran the script: `npm run NAME --` when npm ran this very file (npm sets `npm_lifecycle_script`
 * to the script's command, so a script that another script runs directly is not named after its parent), else
 * the file's name.
 */
export function invocation(env = process.env, argv1 = process.argv[1] ?? "") {
  const file = path().basename(argv1);
  const event = env.npm_lifecycle_event;
  if (event && file && env.npm_lifecycle_script?.includes(file)) return { name: event, usage: `npm run ${event} --` };
  const name = path().basename(file, path().extname(file)) || "script";
  return { name, usage: name };
}

function argLabel(arg) {
  const name = `<${arg.name}>${arg.variadic ? "…" : ""}`;
  return arg.optional ? `[${name}]` : name;
}

function flagLabel(name, flag) {
  const value = flag.value ?? "VALUE";
  const shape = flag.type !== "string" ? "" : flag.gathers ? ` [${value}…]` : flag.bare !== undefined ? `[=${value}]` : ` ${value}${flag.more ? "…" : ""}`;
  const long = `--${name}${shape}`;
  return flag.short ? `-${flag.short}, ${long}` : `    ${long}`;
}

/** The notes after an argument's or flag's help: its choices, repeating, path, default. */
function notes(what) {
  const out = [];
  if (what.choices) out.push(`one of ${what.choices.join(", ")}`);
  if (what.bare !== undefined) out.push(`alone: ${what.bare}`);
  if (what.gathers) out.push("takes each word after it, up to the next such flag; may repeat");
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
  const shape = [flags.length ? "[flags]" : "", ...args.map(argLabel)].filter(Boolean).join(" ");
  const usages = [];
  if (!spec.commands || hasDefault(spec)) usages.push(shape ? `${usage} ${shape}` : usage.replace(/ --$/, ""));
  if (spec.commands) usages.push(`${usage} <command> [flags]`, `${usage} <command> --help`);
  out.push(...usages.map((line, i) => `${i === 0 ? "usage: " : "       "}${line}`));
  if (spec.commands) {
    out.push("", "Commands:");
    out.push(...table(Object.entries(spec.commands).map(([name, command]) => [name, command.summary.trim().split("\n")[0]])));
  }
  if (args.length) out.push("", "Arguments:", ...table(args.map((arg) => [argLabel(arg), `${arg.help}${notes(arg)}`])));
  const rows = flags.map(([name, flag]) => [flagLabel(name, flag), `${flag.help}${notes(flag)}`]);
  out.push("", "Flags:", ...table([...rows, [flagLabel("help", HELP_FLAG), HELP_FLAG.help]]));
  out.push("", "Exit codes:", ...table(exitCases(spec.exits).map(([code, cases]) => [String(code), cases.join("\n")])));
  return `${out.join("\n")}\n`;
}

/** The spec as plain data (what `--help=json` prints): every field, a `check` function as `checked: true`. */
export function specJson(spec) {
  const plain = ({ check, more, ...rest }) => ({ ...rest, ...(check ? { checked: true } : {}), ...(more ? { more: true } : {}) });
  const out = { summary: spec.summary };
  if (spec.flags) out.flags = Object.fromEntries(Object.entries(spec.flags).map(([name, flag]) => [name, plain(flag)]));
  if (spec.args) out.args = spec.args.map(plain);
  out.exits = Object.fromEntries(exitCases(spec.exits).map(([code, cases]) => [code, cases]));
  if (spec.commands) out.commands = Object.fromEntries(Object.entries(spec.commands).map(([name, command]) => [name, specJson(command)]));
  return out;
}

/** A bad argument: what `read` throws with its bare message, and what `parse` prints in one line before it exits 2. */
export class CliRefusal extends Error {
  /** The subcommand whose line was refused, when there is one. */
  command;
}

/** Whether a spec with commands also reads a command line that names none: it has flags or arguments of its own. */
function hasDefault(spec) {
  return Boolean(spec.args?.length || Object.keys(spec.flags ?? {}).length);
}

/** `value` passed through `what`'s choices and check; a refusal names `label` and what it wanted. */
function checked(what, label, value) {
  if (what.choices && !what.choices.includes(value)) throw new CliRefusal(`${label} wants one of ${what.choices.join(", ")}, not "${value}"`);
  if (what.check) {
    const verdict = what.check(value);
    if (verdict !== true) throw new CliRefusal(`${label} wants ${typeof verdict === "string" ? verdict : (what.value ?? "a valid value")}, not "${value}"`);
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

/**
 * One spec's flags and arguments read from `argv`: `{ help }` when help was asked for, else `{ flags, args, given }`,
 * `given` holding each flag as given, in command-line order.
 */
function parseLeaf(spec, argv, base) {
  const declared = spec.flags ?? {};
  const options = { help: { type: "boolean", short: "h" } };
  for (const [name, flag] of Object.entries(declared)) {
    // A flag with a bare value, or one that gathers, is a boolean to parseArgs, so it never takes the next word; `--x=v` still gives v.
    options[name] = { type: flag.bare === undefined && !flag.gathers ? flag.type : "boolean", ...(flag.short ? { short: flag.short } : {}) };
  }
  const { tokens } = node("node:util").parseArgs({ args: [...argv], options, strict: false, allowPositionals: true, tokens: true });
  const help = tokens.find((token) => token.kind === "option" && token.name === "help");
  if (help) {
    if (help.inlineValue && help.value !== "json") throw new CliRefusal(`--help takes no value but json, not "${help.value}"`);
    return { help: help.inlineValue ? "json" : "text" };
  }
  const flags = defaults(declared);
  const seen = new Set();
  const given = [];
  const positionals = [];
  /** The last flag given, while it has `more` and the words since it are all its own. */
  let open;
  /** The last flag given that gathers: each word that no flag takes is one of its values. */
  let gathering;
  const gather = (at, value) => at.value.push(at.flag.path ? path().resolve(base, checked(at.flag, at.label, value)) : checked(at.flag, at.label, value));
  for (const token of tokens) {
    if (token.kind === "positional") {
      // A word `more` takes is the flag's own and goes unchecked; `check` reads the flag's value, its first word.
      if (open?.flag.more(token.value)) open.value.push(token.value);
      else if (gathering) {
        open = undefined;
        gather(gathering, token.value);
      } else {
        open = undefined;
        positionals.push(token.value);
      }
      continue;
    }
    open = undefined;
    if (token.kind !== "option") continue;
    const flag = Object.hasOwn(declared, token.name) ? declared[token.name] : undefined;
    if (!flag) throw new CliRefusal(`unknown flag ${token.rawName}`);
    const label = `--${token.name}`;
    let value = true;
    if (flag.type === "boolean") {
      if (token.inlineValue) throw new CliRefusal(`${label} takes no value, not "${token.value}"`);
    } else if (flag.gathers) {
      // Given again, it adds to its values; `--x=v` gives v as its first.
      flags[token.name] ??= [];
      gathering = { flag, label, value: flags[token.name] };
      if (token.inlineValue) gather(gathering, token.value);
      seen.add(token.name);
      given.push({ name: token.name, value: flags[token.name] });
      continue;
    } else if (flag.bare !== undefined) {
      value = token.inlineValue ? checked(flag, label, token.value) : flag.bare;
    } else {
      // A next word that looks like a flag is a missing value, not the value (`--since --history`); '' is one unless the flag takes `empty`.
      if (token.value === undefined || (token.value === "" && !flag.empty) || (!token.inlineValue && /^-./.test(token.value))) {
        throw new CliRefusal(`${label} needs a value (${flag.value ?? "VALUE"})`);
      }
      value = checked(flag, label, token.value);
      if (flag.path) value = path().resolve(base, value);
      if (flag.more) {
        value = [value];
        open = { flag, label, value };
      }
    }
    // A repeating flag's first value replaces its default; a single one's last value wins.
    flags[token.name] = flag.multiple ? [...(seen.has(token.name) ? flags[token.name] : []), value] : value;
    seen.add(token.name);
    given.push({ name: token.name, value });
  }
  const args = {};
  const specArgs = spec.args ?? [];
  const take = (arg, value) => {
    const kept = checked(arg, `<${arg.name}>`, value);
    return arg.path ? path().resolve(base, kept) : kept;
  };
  specArgs.forEach((arg, i) => {
    const words = arg.variadic ? positionals.slice(i) : positionals.slice(i, i + 1);
    if (!words.length && !arg.optional) throw new CliRefusal(`missing <${arg.name}>`);
    const values = words.map((word) => take(arg, word));
    args[arg.name] = arg.variadic ? values : values[0];
  });
  if (!specArgs.at(-1)?.variadic && positionals.length > specArgs.length) throw new CliRefusal(`unexpected argument "${positionals[specArgs.length]}"`);
  return { flags, args, given };
}

/**
 * Makes stdout and stderr write in full before the next line runs. Into a pipe, node only queues a write, and
 * `process.exit` drops what the reader has not taken yet: a failing test run lost most of its report to the build that
 * way. A file or a terminal is written in full already.
 */
function writeInFull() {
  for (const stream of [process.stdout, process.stderr]) stream._handle?.setBlocking?.(true);
}

/** What a run reads from and writes to: `io`'s replacements, else the process's own. */
function runContext(io) {
  const env = io.env ?? process.env;
  return {
    run: io.argv1 === undefined ? invocation(env) : invocation(env, io.argv1),
    out: io.out ?? ((text) => node("node:fs").writeSync(1, text)),
    err: io.err ?? ((text) => node("node:fs").writeSync(2, text)),
    exit: io.exit ?? ((code) => process.exit(code)),
    base: env.INIT_CWD || io.cwd || process.cwd(),
  };
}

/** `argv` read through `spec`: help printed and the run ended, a result returned, or a `CliRefusal` thrown. */
function readLine(spec, argv, context) {
  writeInFull();
  let usage = context.run.usage;
  let at = spec;
  let command;
  let words = [...argv];
  try {
    if (spec.commands) {
      const first = words[0];
      // A first word that names no command is the default reading's, when the spec has one.
      if (first !== undefined && !first.startsWith("-") && (Object.hasOwn(spec.commands, first) || !hasDefault(spec))) {
        if (!Object.hasOwn(spec.commands, first)) throw new CliRefusal(`unknown command "${first}"; the commands are ${Object.keys(spec.commands).join(", ")}`);
        command = first;
        at = spec.commands[first];
        usage = `${usage} ${first}`;
        words = words.slice(1);
      }
    }
    const parsed = parseLeaf(command === undefined && spec.commands && !hasDefault(spec) ? {} : at, words, context.base);
    if (parsed.help) {
      context.out(parsed.help === "json" ? `${JSON.stringify(specJson(at), null, 1)}\n` : helpText(at, usage));
      return context.exit(0);
    }
    if (command === undefined && spec.commands && !hasDefault(spec)) throw new CliRefusal(`wants a command: ${Object.keys(spec.commands).join(", ")}`);
    return spec.commands ? { command, ...parsed } : parsed;
  } catch (error) {
    if (error instanceof CliRefusal && command !== undefined) error.command ??= command;
    throw error;
  }
}

/**
 * A script's command line, read through one spec. `parse(argv)` returns `{ flags, args, given }` (and `command` for
 * a spec with `commands`: undefined for its default reading). On `--help` / `-h` it prints the help, on
 * `--help=json` the spec as JSON, and exits 0; on a bad argument it prints one line on stderr and exits 2. Either
 * way the caller's next line never runs. `read` is `parse` with a bad argument thrown as a `CliRefusal` instead,
 * and `refuse` ends the run as a bad argument does, for a refusal the script finds after `parse`. From `parse` or
 * `read` on, all the script prints reaches a pipe's reader, even right before a `process.exit` (`writeInFull`).
 */
export function defineCli(spec) {
  checkSpec(spec, "spec", false);
  const refuseWith = (context, message, command) => {
    context.err(`${context.run.name}${command ? ` ${command}` : ""}: ${message} (see --help)\n`);
    return context.exit(REFUSED);
  };
  return {
    spec,
    help: (usage) => helpText(spec, usage),
    read: (argv, io = {}) => readLine(spec, argv, runContext(io)),
    parse(argv, io = {}) {
      const context = runContext(io);
      try {
        return readLine(spec, argv, context);
      } catch (error) {
        if (!(error instanceof CliRefusal)) throw error;
        return refuseWith(context, error.message, error.command);
      }
    },
    refuse: (message, io = {}, command) => refuseWith(runContext(io), message, command),
  };
}
