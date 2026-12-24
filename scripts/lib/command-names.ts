/**
 * The name of an outside command, from what its arguments are known to be: its program, its subcommand and the flags that
 * set the shape of what it prints (`git diff --name-only`). The finder of command readers (command-readers.ts) groups
 * calls by it. `-z` is left out, since asking with and without it is a way in which readers of one command differ.
 */
import type ts from "typescript";

/**
 * One word of a command as the code holds it: its text; the text it starts with (`` `--format=${x}` ``); one word not
 * known; or any number of words not known. `param` is the parameter an unknown one comes from.
 */
export type Word =
  | { kind: "text"; text: string }
  | { kind: "start"; text: string }
  | { kind: "one"; param?: ts.Symbol }
  | { kind: "many"; param?: ts.Symbol };

/**
 * A command's name, or null when the program or the subcommand is not known. A name that ends in ` …` may take more flags
 * that the call does not show. `params` are the parameters the name turns on: a function that has one runs its caller's command.
 */
export type CommandName = { name: string | null; params: ts.Symbol[] };

const MORE = " …";

/** git's options before the subcommand that take the next word as their value. */
const GIT_VALUE_OPTIONS: ReadonlySet<string> = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);

/** The git subcommands whose next word is a subcommand too. */
const GIT_FAMILIES: ReadonlySet<string> = new Set(["worktree", "stash", "remote", "submodule", "notes", "reflog", "bundle"]);

/** The flags that set what a command prints for each thing it lists, or which of its facts it prints. */
const SHAPE_FLAGS: ReadonlySet<string> = new Set([
  ...["--porcelain", "--porcelain=v2", "--short", "--long", "--branch", "--oneline", "--graph", "--patch", "-p", "--raw", "--cc"],
  ...["--name-only", "--name-status", "--numstat", "--shortstat", "--stat", "--summary", "--stage", "--count", "--left-right"],
  ...["--show-toplevel", "--show-prefix", "--show-current", "--git-dir", "--git-common-dir", "--absolute-git-dir", "--abbrev-ref", "--symbolic-full-name"],
  ...["--is-inside-work-tree", "--is-ancestor", "--get", "--get-all", "--version", "--json"],
]);

/** The flags that give the shape as text: the text is part of the name. */
const FORMAT_FLAG = /^--(?:format|pretty)=/;

/** Flags written two ways, by the way a name writes them. `-s` lists stages only in `git ls-files`. */
function shapeFlag(word: Word, sub: string): string | null {
  if (word.kind === "start") return FORMAT_FLAG.test(word.text) ? `${word.text}…` : null;
  if (word.kind !== "text") return null;
  if (word.text === "--porcelain=v1") return "--porcelain";
  if (word.text === "-s" && sub === "ls-files") return "--stage";
  return SHAPE_FLAGS.has(word.text) || FORMAT_FLAG.test(word.text) ? word.text : null;
}

/** The programs that run the program or script their next word names. */
const RUNS_NEXT: ReadonlySet<string> = new Set(["npx", "tsx", "node"]);
const SHELLS: ReadonlySet<string> = new Set(["sh", "bash", "zsh"]);

/** The text after a path's last slash. */
const base = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

const isParam = (word: Word | undefined): ts.Symbol[] => (word && word.kind !== "text" && word.kind !== "start" && word.param ? [word.param] : []);
const unknown = (word: Word | undefined): CommandName => ({ name: null, params: isParam(word) });

/** The names of the commands `words` run: one, but for a shell text that holds several. */
export function commandNames(words: readonly Word[]): CommandName[] {
  const [program, ...rest] = words;
  if (program?.kind !== "text") return [unknown(program)];
  // One text with spaces is what a shell reads, whatever runs it (`exec("git status")`).
  if (/\s/.test(program.text.trim())) return shellNames(program.text, rest);
  const name = base(program.text);
  if (SHELLS.has(name)) {
    const at = rest.findIndex((word) => word.kind === "text" && /^-\w*c$/.test(word.text));
    const text = rest[at + 1];
    if (at < 0) return [unknown(rest.find((word) => word.kind !== "text"))];
    return text?.kind === "text" ? shellNames(text.text, rest.slice(at + 2)) : [unknown(text)];
  }
  if (RUNS_NEXT.has(name)) {
    const at = rest.findIndex((word) => (word.kind !== "text" && word.kind !== "start") || !word.text.startsWith("-"));
    if (at < 0) return [{ name: [name, ...rest.flatMap((word) => shapeFlag(word, "") ?? [])].join(" "), params: [] }];
    const next = rest[at]!;
    if (next.kind !== "text") return [unknown(next)];
    return RUNS_NEXT.has(base(next.text)) ? commandNames(rest.slice(at)) : [{ name: `${name} ${next.text}`, params: [] }];
  }
  return [plainName(name, rest)];
}

/** The name of `program` run with `words`: the subcommand, then the shape flags in a fixed order. */
function plainName(program: string, words: readonly Word[]): CommandName {
  const git = program === "git";
  const subs: string[] = [];
  let i = 0;
  // git refuses a call with no subcommand; another program may have none (`claude --version`).
  for (let want = git || program === "npm" ? 1 : 0; i < words.length && want > 0; i++) {
    const word = words[i]!;
    if (word.kind !== "text") return unknown(word);
    if (word.text.startsWith("-")) {
      if (git && GIT_VALUE_OPTIONS.has(word.text)) i++;
      if (word.text === "--version") break;
      continue;
    }
    subs.push(word.text);
    want--;
    if (subs.length === 1 && (git ? GIT_FAMILIES.has(word.text) : word.text === "run")) want = 1;
  }
  const flags = new Set<string>();
  const params: ts.Symbol[] = [];
  let more = false;
  for (const word of words.slice(i)) {
    if (word.kind === "text" && word.text === "--") break;
    if (word.kind === "many") {
      more = true;
      params.push(...isParam(word));
    }
    const flag = shapeFlag(word, subs[0] ?? "");
    if (flag) flags.add(flag);
  }
  return { name: [program, ...subs, ...[...flags].sort()].join(" ") + (more ? MORE : ""), params };
}

/** The names of the commands of a shell text, `rest` the words it takes as `$0`, `$1` and on. */
function shellNames(text: string, rest: readonly Word[]): CommandName[] {
  // `exec "$0" "$@"` runs the words themselves.
  if (/^\s*(?:exec\s+)?"\$0"\s+"\$@"/.test(text)) return commandNames(rest);
  const out: CommandName[] = [];
  for (const part of text.split(/&&|\|\||[;|\n]/)) {
    const words = [...part.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]!);
    while (words[0] !== undefined && (/^\w+=/.test(words[0]) || words[0] === "exec")) words.shift();
    if (!words.length) continue;
    out.push(...commandNames(words.map((word): Word => (word.startsWith("$") ? { kind: "one" } : { kind: "text", text: word }))));
  }
  return out;
}

/** Whether a call named `name` runs `command`: the command itself, or it with more flags. */
export function runsCommand(name: string, command: string): boolean {
  return name === command || name.startsWith(`${command} `);
}

/** `name` less its mark for flags the call does not show. */
export const shownName = (name: string): string => (name.endsWith(MORE) ? name.slice(0, -MORE.length) : name);
