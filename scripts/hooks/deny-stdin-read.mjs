#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny a stdin read that nothing feeds, in a command that holds a heredoc (`<<`, `<<-`) or a
 * here-string (`<<<`). The Bash tool runs most commands with `/dev/null` as stdin, but leaves the shell's stdin open
 * (a socket that never closes) when the command holds either, so another statement there that reads stdin waits
 * until the call times out: a stray `cat > /dev/null` before a heredoc held a worker for 400 seconds and then in the
 * background. Wired in .claude/settings.json; `diagnose-background.mjs` names the blocked process when a hang gets past
 * this guard.
 *
 * Decision: heredocs themselves pass. A ban on every heredoc (OPT-049) cost more than it saved: agents still spent the
 * tokens writing the heredoc, only to have it denied and write it again another way. This guard denies only the stray
 * reader, which is rare.
 *
 * Only a command for which `hasHeredoc` holds is inspected. In it, each statement outside a loop body is split into
 * its pipeline; the first stage is denied when no `<`, `<<` or `<<<` feeds it and it is:
 * - `cat`, `head`, `tail`, `wc`, `sort`, `uniq`, `grep` (not `-r`), `sed`, `awk`, `cut` or `jq` (not `-n`) with no
 *   file operand, or with only `-`;
 * - `tee`, `tr`, `xargs` (not `-a`) or `read` (not `-u`), which read stdin whatever their operands;
 * - `node`, `python`, `python3` or `tsx` (also behind `npx`) with no script (bare, or `-`), or `tsx` with an empty
 *   `-e` or `--eval` script, which opens a prompt;
 * - one of the filters above whose only file operand is an unquoted `$var`, which zsh drops when it is empty, unless
 *   an earlier statement that surely ran set it to a value holding literal text (`f=$B/a.md; wc -l $f`;
 *   `knownVariables`). A variable set only as another command's prefix (`f=a.md wc -l $f`) stays unknown.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { maskCommand } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

/** Arithmetic `((…))` and `$((…))`, one level of inner parentheses, where `<<` is a shift. */
const ARITHMETIC = /\$?\(\([^()]*(?:\([^()]*\)[^()]*)*\)\)/g;

/** The command with each single-quoted string outside double quotes blanked; double-quoted text stays. */
export function blankSingleQuoted(command) {
  let out = "";
  let inDouble = false;
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (c === "\\") {
      out += command.slice(i, i + 2);
      i++;
    } else if (c === '"') {
      inDouble = !inDouble;
      out += c;
    } else if (c === "'" && !inDouble) {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? command.length : end;
      out += `'${"_".repeat(stop - i - 1)}'`;
      i = stop;
    } else {
      out += c;
    }
  }
  return out;
}

/** A shell given its script with `-c`, then a quoted script holding `<<`. */
const SHELL_C = /(?:^|[\s;&|(`/])(?:ba|z|da)?sh\s+(?:-[a-zA-Z]+\s+)*-[a-zA-Z]*c\s+(?:'[^']*<<|"[^"]*<<)/;

/** True when a shell command holds a heredoc or a here-string that the shell would run. */
export function hasHeredoc(command) {
  if (!command.includes("<<")) return false;
  if (maskCommand(command).replace(ARITHMETIC, "").includes("<<")) return true;
  if (/\$\([^)]*<<|`[^`]*<</.test(blankSingleQuoted(command).replace(ARITHMETIC, ""))) return true;
  return SHELL_C.test(command);
}

/**
 * Filters that read stdin when given no file: the short options that take a separate argument, how many leading
 * operands are not files (a pattern, a script), the options that make every operand a file, and those that stop it
 * reading stdin at all.
 */
const FILTERS = {
  cat: { args: "", lead: 0 },
  head: { args: "nc", lead: 0 },
  tail: { args: "ncs", lead: 0 },
  wc: { args: "", lead: 0 },
  sort: { args: "ktoST", lead: 0 },
  uniq: { args: "fsw", lead: 0 },
  cut: { args: "dfcb", lead: 0 },
  grep: { args: "efmABCdD", lead: 1, allFiles: "ef", noStdin: "rR", long: ["--recursive", "--dereference-recursive"] },
  egrep: { args: "efmABCdD", lead: 1, allFiles: "ef", noStdin: "rR" },
  fgrep: { args: "efmABCdD", lead: 1, allFiles: "ef", noStdin: "rR" },
  sed: { args: "efl", lead: 1, allFiles: "ef" },
  awk: { args: "fvF", lead: 1, allFiles: "f" },
  jq: { args: "fL", lead: 1, allFiles: "f", noStdin: "n", long: ["--null-input"], longTwo: ["--arg", "--argjson", "--slurpfile", "--rawfile"] },
};

/** Commands that read stdin whatever their operands, unless one of the listed short options is given. */
const ALWAYS = { tee: "", tr: "", xargs: "a", read: "u" };

/** Words before the command that leave its stdin alone. */
const PREFIXES = new Set(["if", "then", "else", "elif", "!", "{", "time", "command", "builtin", "nohup", "env", "exec"]);

/** A word that is an unquoted `$var` or `${var}`: zsh drops it when the variable is empty. */
const BARE_VAR = /^\$(?:\w+|\{\w+\})$/;

const unquote = (w) => w.replace(/^(["'])(.*)\1$/, "$2");

/**
 * The operands of a filter call, with the flags that change how they count: options and their arguments are left
 * out, and everything after `--` is an operand.
 */
function parseOperands(words, spec) {
  const operands = [];
  const flags = new Set();
  for (let i = 0; i < words.length; i++) {
    const w = unquote(words[i]);
    if (w === "--") {
      operands.push(...words.slice(i + 1));
      break;
    }
    if (w.startsWith("--")) {
      const name = w.split("=")[0];
      if ((spec.long ?? []).includes(name)) flags.add(name);
      if ((spec.longTwo ?? []).includes(name)) i += 2;
      continue;
    }
    if (w.startsWith("-") && w !== "-") {
      for (let k = 1; k < w.length; k++) {
        flags.add(w[k]);
        if (spec.args.includes(w[k])) {
          if (k === w.length - 1) i++;
          break;
        }
      }
      continue;
    }
    operands.push(words[i]);
  }
  return { operands, flags };
}

const hasAny = (flags, letters = "", long = []) => [...letters].some((l) => flags.has(l)) || long.some((l) => flags.has(l));

/** True when `tsx` gets no script: bare, `-`, or an empty `-e` or `--eval` argument, each of which reads stdin. */
function tsxHasNoScript(rest) {
  const [first, second] = rest.map(unquote);
  if (rest.length <= 1) return first === undefined || first === "-" || /^--eval=(?:""|'')?$/.test(first);
  return rest.length === 2 && (first === "-e" || first === "--eval") && second === "";
}

/** The word a command substitution leaves in its statement: one operand, whatever it prints. */
const SUBST = "__SUBST__";

/** An option or operand that is nothing but expansions (`$n`, `-n$n`, `-n"$n"` as masked), so it may be empty or lack its value. */
const MAY_VANISH = /^(?:-\w+)?(?:\$(?:\w+|\{[^}]*\})|__SUBST__)+$|^-\w+"_/;

/**
 * True when a word other than the file operands `files` may be empty, so the shell could take a file for the pattern or
 * the option's value it stands for (`grep $p $f`, `head -n $n $f`). `known` holds the variables that are not empty.
 */
function fileMayBeTaken(rest, files, known) {
  const vanishes = (w) => MAY_VANISH.test(w) && !known.has(/^(?:-\w+)?\$\{?(\w+)\}?$/.exec(w)?.[1]);
  return rest.filter(vanishes).length > files.filter(vanishes).length;
}

/**
 * Why the first stage of a pipeline reads stdin with nothing feeding it, or null. `known` holds the names of the
 * variables known not to be empty.
 */
export function stageReadsStdin(words, known = new Set()) {
  let at = 0;
  while (at < words.length && (PREFIXES.has(words[at]) || /^\w+=/.test(words[at]))) at++;
  if (words[at] === "npx") {
    at++;
    while (words[at]?.startsWith("-")) at++;
    if (words[at] !== "tsx") return null;
  }
  const name = words[at]?.replace(/^.*\//, "");
  const rest = words.slice(at + 1);
  if (!name) return null;
  if (name in ALWAYS) {
    const letters = ALWAYS[name];
    const flagged = rest.some((w) => /^-[a-zA-Z]+$/.test(w) && [...letters].some((l) => w.includes(l)));
    return flagged ? null : `\`${name}\` reads stdin`;
  }
  if (["node", "python", "python3"].includes(name)) {
    return rest.length === 0 || (rest.length === 1 && rest[0] === "-") ? `\`${name}\` with no script reads stdin` : null;
  }
  if (name === "tsx") return tsxHasNoScript(rest) ? "`tsx` with no script reads stdin" : null;
  const spec = FILTERS[name];
  if (!spec) return null;
  const { operands, flags } = parseOperands(rest, spec);
  if (hasAny(flags, spec.noStdin, spec.long)) return null;
  const files = hasAny(flags, spec.allFiles, []) ? operands : operands.slice(spec.lead);
  if (files.length === 0 || files.every((f) => unquote(f) === "-")) return `\`${name}\` with no file reads stdin`;
  const isKnown = (f) => known.has(f.replace(/[${}]/g, ""));
  if (files.every((f) => BARE_VAR.test(f)) && (!files.some(isKnown) || fileMayBeTaken(rest, files, known))) {
    return `\`${name}\`'s only file is an unquoted \`${files[0]}\`, which zsh drops when it is empty, so it would read stdin; quote it`;
  }
  return null;
}

/** Output redirections (`> f`, `2>&1`, `&>> f`, `>| f`), removed before the command is split at `&`. */
const OUTPUT_REDIRECT = /(?:\d*|&)>{1,2}[&|]?\s*[^\s<>;|&()]*/g;

/** What stands around the lifted text of a command substitution, so its statements are told from its caller's. */
const LIFTED = { open: "\x01", close: "\x02" };

/**
 * The (masked) command with each `$(…)` and `` `…` `` replaced by `SUBST`, so a substitution standing as an argument
 * counts as one operand of its statement, and its own text moved to the end of the statement it sits in (before the
 * next `;`, `&`, `||`, newline or parenthesis) between the `LIFTED` marks, where it is checked as statements of its
 * own. Nested substitutions are lifted the same way; an unclosed one runs to the end.
 */
function liftSubstitutions(text) {
  let out = "";
  let pending = [];
  const flush = () => {
    for (const inner of pending) out += `${LIFTED.open}${inner}${LIFTED.close}`;
    pending = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "$" && text[i + 1] === "(") {
      let depth = 1;
      let j = i + 2;
      for (; j < text.length && depth > 0; j++) {
        if (text[j] === "(") depth++;
        else if (text[j] === ")") depth--;
      }
      const end = depth === 0 ? j - 1 : text.length;
      pending.push(liftSubstitutions(text.slice(i + 2, end)));
      out += SUBST;
      i = depth === 0 ? j - 1 : text.length;
    } else if (c === "`") {
      const close = text.indexOf("`", i + 1);
      const end = close < 0 ? text.length : close;
      pending.push(liftSubstitutions(text.slice(i + 1, end)));
      out += SUBST;
      i = end;
    } else {
      if (";&\n()".includes(c) || (c === "|" && text[i + 1] === "|")) flush();
      out += c;
    }
  }
  flush();
  return out;
}

/**
 * True when an assigned (masked) value surely holds literal text, whatever its variables and substitutions hold. A
 * quoted part counts only without `_`, which `maskCommand` also writes for a `$` in quotes. A value whose text may start
 * with `-` does not count: it would be an option or stdin. Nor does one with a zsh subscript or modifier (`$B:t`).
 */
function holdsLiteral(value) {
  let text = value.replaceAll(SUBST, "${}"); // each expansion in braces becomes `$?`, which ends where it stands
  for (let last = ""; last !== text; ) {
    last = text;
    text = text.replace(/\$\{[^{}]*\}/g, "$$?");
  }
  if (text.includes("${") || /\$[\^=~+#]*(?:\w+|\?)[[:]/.test(text)) return false;
  const literal = text
    .replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => ((a ?? b).includes("_") ? "" : (a ?? b)))
    .replace(/\$[\^=~+#]*(?:\w+|[?@*#!$-])?/g, "");
  return literal !== "" && !/^\\?-/.test(literal);
}

/** Words that open a compound command, whose statements may not run, and those that close one as a statement's first word. */
const OPENERS = new Set(["if", "for", "foreach", "select", "while", "until", "repeat", "{"]);
const CLOSERS = new Set(["fi", "done", "end", "}"]);

/** A function definition or a `case`, whose order or parentheses the walk below does not follow. */
const UNFOLLOWED = /\(\s*\)|\bfunction\s|(?:^|[\s;&|(])case\s+\S+\s+in\b/;

/**
 * The variables known not to be empty as a walk over the statements of `text` goes on: `names()` is the set before the
 * next statement, `pass(statement, after)` takes a statement and the separator after it. Only a statement
 * of assignments alone adds a name, and only where it surely ran in this shell: not in a loop, an `if`, a group, a
 * comment, a pipeline or the background, nor after `||`. One after `&&` holds to the end of its `&&` chain, and one in a
 * subshell or a substitution to its end. A statement that names a known variable in any other way than `$name`
 * (`read f`, `for f in`, `unset f`) makes it unknown again.
 */
function knownVariables(text) {
  const off = UNFOLLOWED.test(text);
  /** `chained`: the names set after `&&`; `listStart`: the known names where the list began; `previous`: before the last statement. */
  let state = { known: new Set(), chained: new Set(), listStart: new Set(), previous: new Set(), op: ";" };
  const outer = [];
  let compound = 0;
  let comment = false;

  const separate = (separator, afterEmpty) => {
    if (separator === "(" || separator === LIFTED.open) {
      outer.push(state);
      const from = separator === "(" ? state.known : state.previous;
      state = { known: new Set(from), chained: new Set(), listStart: new Set(from), previous: new Set(from), op: ";" };
    } else if (separator === ")" || separator === LIFTED.close) {
      state = outer.pop() ?? state;
      if (separator === ")") state.op = ")";
    } else if (separator === "&&") state.op = "&&";
    else if (!(separator === "\n" && afterEmpty && (state.op === "&&" || state.op === "||"))) {
      for (const name of state.chained) state.known.delete(name);
      state.chained.clear();
      if (separator === "&") for (const name of state.known) if (!state.listStart.has(name)) state.known.delete(name);
      if (separator !== "||") state.listStart = new Set(state.known);
      state.op = separator === "||" ? "||" : ";";
    }
    if (separator === "\n") comment = false;
  };

  const assign = (statement, after) => {
    const words = statement.split(/[\s|]+/).filter(Boolean);
    if (words.length === 0) return;
    state.previous = new Set(state.known);
    if (words.some((w) => w.startsWith("#"))) comment = true;
    if (CLOSERS.has(words[0])) compound = Math.max(0, compound - 1);
    compound += words.filter((w) => OPENERS.has(w)).length;
    if (words[0] === "." || words.some((w) => ["eval", "source", "unset"].includes(w)) || statement.includes("::=")) {
      state.known.clear();
      return;
    }
    const assigned = ["export", "local", "typeset"].includes(words[0]) ? words.slice(1) : words;
    const alone = !/[|<]/.test(statement) && assigned.every((w) => /^[A-Za-z_]\w*=/.test(w));
    if (!alone) {
      for (const w of words) state.known.delete(/^(\w+)(?:$|[[=])/.exec(unquote(w))?.[1]);
      return;
    }
    const sure = !off && compound === 0 && !comment && after !== "(" && (state.op === ";" || state.op === "&&");
    for (const w of assigned) {
      const at = w.indexOf("=");
      const name = w.slice(0, at);
      if (!holdsLiteral(w.slice(at + 1))) state.known.delete(name);
      else if (sure && !state.known.has(name)) {
        state.known.add(name);
        if (state.op === "&&") state.chained.add(name);
      }
    }
  };

  return {
    names: () => state.known,
    pass(statement, after) {
      assign(statement, after);
      if (after !== undefined) separate(after, statement.trim() === "");
    },
  };
}

/** Where the lifted command is split into statements; the separators are kept. */
const STATEMENT_END = /(&&|\|\||[;&\n()\x01\x02])/;

/**
 * Why a command would block reading stdin, or null: only a command that holds a heredoc or here-string is inspected,
 * since only such a command gets an open stdin. Statements inside a loop body (`do … done`) are skipped, since a
 * `done < file` or a pipe into the loop may feed them. A command substitution is one operand of the statement it
 * stands in (`grep x $(cat list)` has a file), and its own text is checked as statements of their own. A file operand
 * `$f` counts as a file once `knownVariables` holds `f`.
 */
export function stdinReader(command) {
  if (!hasHeredoc(command)) return null;
  const masked = maskCommand(command).replace(ARITHMETIC, " ").replace(OUTPUT_REDIRECT, " ");
  let depth = 0;
  const lifted = liftSubstitutions(masked);
  const variables = knownVariables(lifted);
  const parts = lifted.split(STATEMENT_END);
  for (let i = 0; i < parts.length; i += 2) {
    const statement = parts[i];
    const known = new Set(variables.names());
    variables.pass(statement, parts[i + 1]);
    let words = statement.trim().split(/\s+/).filter(Boolean);
    const outer = depth === 0;
    for (const w of words) {
      if (w === "do") depth++;
      if (w === "done") depth = Math.max(0, depth - 1);
    }
    if (!outer || words.some((w) => ["while", "until", "for", "select", "do", "done"].includes(w))) continue;
    const stage = statement.split(/\|/)[0];
    if (stage.includes("<")) continue;
    words = stage.trim().split(/\s+/).filter(Boolean);
    const why = stageReadsStdin(words, known);
    if (why) return { statement: stage.trim(), why };
  }
  return null;
}

export const reason = ({ statement, why }) =>
  `Denied: \`${statement}\`: ${why}. This command holds a heredoc or here-string, so the Bash tool leaves the ` +
  "shell's stdin open and that read would wait until the call times out. Give it a file, feed it with `<` or a pipe, " +
  "or drop it; the heredoc itself is fine.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    const found = typeof command === "string" ? stdinReader(command) : null;
    if (found) {
      logFire("deny-stdin-read", "deny", input);
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: reason(found),
          },
        }),
      );
    }
  });
  process.exit(0);
}
