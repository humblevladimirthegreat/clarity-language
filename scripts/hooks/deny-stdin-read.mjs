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
 * Only a command for which `hasHeredoc` holds is inspected, by the commands the shell reader gives, those in
 * substitutions and in a text handed to a shell too; one it cannot read passes. A command outside a loop is denied when no
 * pipe, `<`, `<<` or `<<<` feeds it or a block around it and it is:
 * - `cat`, `head`, `tail`, `wc`, `sort`, `uniq`, `grep` (not `-r`), `sed`, `awk`, `cut` or `jq` (not `-n`) with no
 *   file operand, or with only `-`;
 * - `tee`, `tr`, `xargs` (not `-a`) or `read` (not `-u`), which read stdin whatever their operands;
 * - `node`, `python`, `python3` or `tsx` (also behind `npx`) with no script (bare, or `-`), or `tsx` with an empty
 *   `-e` or `--eval` script, which opens a prompt;
 * - one of the filters above whose only file operand is an unquoted `$var`, which zsh drops when it is empty, unless
 *   an earlier statement that surely ran set it to a value holding literal text (`f=$B/a.md; wc -l $f`;
 *   `unfedReader`). A variable set only as another command's prefix (`f=a.md wc -l $f`) stays unknown.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { commandsIn, readCommand } from "./shell-read.mjs";

/** True when a shell command holds a heredoc or a here-string that the shell would run. */
export const hasHeredoc = (command) =>
  command.includes("<<") && commandsIn(command).some((c) => c.redirects.some((r) => r.op.startsWith("<<")));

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
const PREFIXES = new Set(["time", "command", "builtin", "nohup", "env", "exec"]);

/** A word that is an unquoted `$var` or `${var}`: zsh drops it when the variable is empty. */
const BARE_VAR = /^\$(?:\w+|\{\w+\})$/;

/**
 * The operands of a filter call, with the flags that change how they count: options and their arguments are left
 * out, and everything after `--` is an operand.
 */
function parseOperands(words, spec) {
  const operands = [];
  const flags = new Set();
  for (let i = 0; i < words.length; i++) {
    const w = words[i].text;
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

/** True when `tsx` with arguments `rest` gets no script: bare, `-`, or an empty `-e` or `--eval` argument, each of which reads stdin. */
function tsxHasNoScript(rest) {
  const [first, second] = rest;
  if (rest.length <= 1) return first === undefined || first === "-" || first === "--eval=";
  return rest.length === 2 && (first === "-e" || first === "--eval") && second === "";
}

/** `raw` with each of its substitutions `subs` written as the expansion `${}`. */
const withoutSubs = (raw, subs) => subs.reduce((left, s) => left.replace(s.raw, () => "${}"), raw);

/** An option or operand that is nothing but expansions (`$n`, `-n$n`, `-n"$n"`), so it may be empty or lack its value. */
const MAY_VANISH = /^(?:-\w+)?(?:\$(?:\w+|\{[^}]*\}))+$|^-\w+"(?:\$(?:\w+|\{[^}]*\}))+"$/;

/**
 * True when a word other than the file operands `files` may be empty, so the shell could take a file for the pattern or
 * the option's value it stands for (`grep $p $f`, `head -n $n $f`). `known` holds the variables that are not empty.
 */
function fileMayBeTaken(rest, files, known) {
  const vanishes = ({ raw, subs }) =>
    MAY_VANISH.test(withoutSubs(raw, subs)) && !known.has(/^(?:-\w+)?"?\$\{?(\w+)\}?"?$/.exec(raw)?.[1]);
  return rest.filter(vanishes).length > files.filter(vanishes).length;
}

/**
 * Why a command with words `words` reads stdin when nothing feeds it, or null. `known` holds the names of the variables
 * known not to be empty.
 */
function readsStdin(words, known) {
  const texts = words.map((w) => w.text);
  let at = 0;
  while (at < texts.length && (PREFIXES.has(texts[at]) || /^\w+=/.test(texts[at]))) at++;
  if (texts[at] === "npx") {
    at++;
    while (texts[at]?.startsWith("-")) at++;
    if (texts[at] !== "tsx") return null;
  }
  const name = texts[at]?.replace(/^.*\//, "");
  const args = texts.slice(at + 1);
  if (!name) return null;
  if (Object.hasOwn(ALWAYS, name)) {
    const flagged = args.some((w) => /^-[a-zA-Z]+$/.test(w) && [...ALWAYS[name]].some((l) => w.includes(l)));
    return flagged ? null : `\`${name}\` reads stdin`;
  }
  if (["node", "python", "python3"].includes(name)) {
    return args.length === 0 || (args.length === 1 && args[0] === "-") ? `\`${name}\` with no script reads stdin` : null;
  }
  if (name === "tsx") return tsxHasNoScript(args) ? "`tsx` with no script reads stdin" : null;
  if (!Object.hasOwn(FILTERS, name)) return null;
  const rest = words.slice(at + 1);
  const spec = FILTERS[name];
  const { operands, flags } = parseOperands(rest, spec);
  if (hasAny(flags, spec.noStdin, spec.long)) return null;
  const files = hasAny(flags, spec.allFiles, []) ? operands : operands.slice(spec.lead);
  if (files.every((f) => f.text === "-")) return `\`${name}\` with no file reads stdin`;
  const isKnown = (f) => known.has(f.raw.replace(/[${}]/g, ""));
  if (files.every((f) => BARE_VAR.test(f.raw)) && (!files.some(isKnown) || fileMayBeTaken(rest, files, known))) {
    return `\`${name}\`'s only file is an unquoted \`${files[0].raw}\`, which zsh drops when it is empty, so it would read stdin; quote it`;
  }
  return null;
}

/** Arithmetic `$((…))`, one level of inner parentheses. */
const ARITHMETIC = /\$\(\([^()]*(?:\([^()]*\)[^()]*)*\)\)/g;

/**
 * True when an assigned value, written `raw` with substitutions `subs`, surely holds literal text, whatever its variables
 * and substitutions hold. A value whose text may start with `-` does not count: it would be an option or stdin. Nor does an
 * array, or a value with a zsh subscript or modifier (`$B:t`).
 */
function holdsLiteral(raw, subs) {
  let text = withoutSubs(raw, subs).replace(ARITHMETIC, "${}"); // each expansion in braces becomes `$?`, which ends where it stands
  for (let last = ""; last !== text; ) {
    last = text;
    text = text.replace(/\$\{[^{}]*\}/g, "$$?");
  }
  if (text.startsWith("(") || text.includes("${") || /\$[\^=~+#]*(?:\w+|\?)[[:]/.test(text)) return false;
  const literal = text.replace(/\$[\^=~+#]*(?:\w+|[?@*#!$-])?/g, "").replace(/["'\\]/g, "");
  return literal !== "" && !literal.startsWith("-");
}

/** The blocks whose commands are not judged. */
const LOOPS = new Set(["for", "select", "while", "until"]);

/** The commands that assign their `NAME=value` arguments. */
const ASSIGNERS = new Set(["export", "local", "typeset"]);
const PLAIN_ASSIGNMENT = /^[A-Za-z_]\w*=/;

/** The assignments of a command that does nothing else (`f=a g=b`, `export f=a`), each `{ raw, subs }`, or null. */
function assignmentsOf({ assigns, words }) {
  if (assigns.length > 0 && words.length > 0) return null;
  const assigned = ASSIGNERS.has(words[0]?.text) ? words.slice(1) : [...assigns.map((a) => ({ raw: a.raw, subs: a.value?.subs ?? [] })), ...words];
  return assigned.every((a) => PLAIN_ASSIGNMENT.test(a.raw)) ? assigned : null;
}

/**
 * Takes command `c` into `known`, the variables known not to be empty, and returns the names it adds. Only a command of
 * assignments alone adds a name, and only when it is `sure` to run in this shell. One that names a known variable in any
 * other way than `$name` (`read f`, `for f in`, `unset f`) makes it unknown again. `stage`: `c` is part of a pipeline.
 */
function learn(c, known, sure, stage) {
  const parts = [...c.assigns, ...c.words, ...c.operands];
  const texts = parts.map((p) => p.text ?? p.raw);
  if (texts[0] === "." || texts.some((w) => ["eval", "source", "unset"].includes(w)) || parts.some((p) => p.raw.includes("::="))) {
    known.clear();
    return [];
  }
  const assigned = stage || c.keyword !== null ? null : assignmentsOf(c);
  if (assigned === null) {
    for (const w of texts) known.delete(/^(\w+)(?:$|[[=])/.exec(w)?.[1]);
    return [];
  }
  const added = [];
  for (const { raw, subs } of assigned) {
    const eq = raw.indexOf("=");
    const name = raw.slice(0, eq);
    if (!holdsLiteral(raw.slice(eq + 1), subs)) known.delete(name);
    else if (sure && !known.has(name)) {
      known.add(name);
      added.push(name);
    }
  }
  return added;
}

/**
 * The first of `commands`, a reading's or a block's, that reads stdin with nothing feeding it, those in its substitutions
 * and in a text it hands a shell too, or null. `known` holds the variables known not to be empty and changes as the
 * commands run; a subshell, a substitution and a handed text get a copy. An assignment after `&&` holds to the end of its
 * `&&` chain, one in a list behind `&` to the end of that list, and one after `||`, or anywhere but at `top` (outside every
 * block but a subshell), adds nothing. `fed`: something feeds the text these commands stand in.
 */
function unfedReader(commands, known, { top, fed }) {
  const chained = new Set();
  let listStart = new Set(known);
  for (let i = 0; i < commands.length; ) {
    const c = commands[i];
    let end = i + 1;
    while (commands[end]?.blocks.includes(c)) end++;
    const stage = c.op === "|" || commands[end]?.op === "|";

    if (!["&&", "|"].includes(c.op)) {
      for (const name of chained) known.delete(name);
      chained.clear();
      if (c.op === "&") for (const name of known) if (!listStart.has(name)) known.delete(name);
      if (c.op !== "||") listStart = new Set(known);
    }

    if (!c.blocks.some((b) => LOOPS.has(b.keyword))) {
      const why = fed || c.fed ? null : readsStdin(c.words, known);
      if (why) return { statement: [...c.assigns, ...c.words].map((w) => w.raw).join(" "), why };
      for (const { reading, raw, prose } of c.subs) {
        const found = prose ? null : unfedReader(reading.commands, new Set(known), { top, fed: raw.startsWith(">(") });
        if (found) return found;
      }
      const found = c.handed && unfedReader(c.handed.commands, new Set(known), { top, fed: fed || c.fed });
      if (found) return found;
    }

    for (const name of learn(c, known, top && c.op !== "||", stage)) if (c.op === "&&") chained.add(name);
    const subshell = c.keyword === "(";
    const found = unfedReader(commands.slice(i + 1, end), subshell ? new Set(known) : known, { top: top && subshell, fed });
    if (found) return found;
    i = end;
  }
  return null;
}

/**
 * Why a command would block reading stdin, as `{ statement, why }`, or null: only a command that holds a heredoc or
 * here-string is inspected, since only such a command gets an open stdin. A command inside a loop is skipped, since what
 * the loop reads may be meant for it. A command substitution is one operand of the command it stands in
 * (`grep x $(cat list)` has a file), and its own commands are checked too. A file operand `$f` counts as a file once `f`
 * is known not to be empty (`unfedReader`), which no variable is where a function or a `case` is, whose order is not followed.
 */
export function stdinReader(command) {
  if (!hasHeredoc(command)) return null;
  const followed = !commandsIn(command).some((c) => c.keyword === "function" || c.keyword === "case");
  return unfedReader(readCommand(command).commands, new Set(), { top: followed, fed: false });
}

export const reason = ({ statement, why }) =>
  `Denied: \`${statement}\`: ${why}. This command holds a heredoc or here-string, so the Bash tool leaves the ` +
  "shell's stdin open and that read would wait until the call times out. Give it a file, feed it with `<` or a pipe, " +
  "or drop it; the heredoc itself is fine.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = hookInput();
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
