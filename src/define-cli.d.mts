// Types for define-cli.mjs, which plain `node` scripts and the bundled CLIs import too.

/** `true` accepts a value; `false` refuses it as not the flag's `value`; a string refuses it, naming what was wanted. */
export type CheckResult = boolean | string;

export interface FlagSpec {
  type: "string" | "boolean";
  /** One line (or a few) for `--help`. */
  help: string;
  /** A one-letter alias, `-x`; `-h` is `--help`'s. */
  short?: string;
  /** The value's name in help and refusals: `DATE`, `FILE`. String flags only. */
  value?: string;
  default?: string | boolean | readonly string[];
  /** The flag may repeat; its value is the list of every value given. */
  multiple?: boolean;
  /** The value is a path, resolved against `INIT_CWD` (where the user ran npm), else the working directory. */
  path?: boolean;
  choices?: readonly string[];
  check?: (value: string) => CheckResult;
  /** String flags only: given alone (`--program`) the flag takes this value and not the next word; `--program=full` gives its own. */
  bare?: string;
  /** String flags only: after its value the flag also takes each next word this accepts (`--seq a=1 b=2`); its value is then the list of its words. `check` and `choices` read the first word only; the words `more` takes go unchecked. */
  more?: (word: string) => boolean;
  /**
   * String flags only: the flag takes no word of its own; each word after it that no other flag takes, up to the next
   * flag that gathers, is one of its values (`--render --write a.md`: a.md is --render's). Given again, it adds to
   * them. Its value is the list, empty when given alone, `undefined` when not given.
   */
  gathers?: boolean;
  /** String flags only: the flag takes an empty value (`--replace ''`), which is otherwise refused as a missing one. */
  empty?: boolean;
}

export interface ArgSpec {
  name: string;
  help: string;
  optional?: boolean;
  /** The last argument may take every remaining word; at least one unless `optional`. */
  variadic?: boolean;
  path?: boolean;
  choices?: readonly string[];
  check?: (value: string) => CheckResult;
}

export interface CliSpec {
  /** What the script is for; its first line is the summary a parent's command list shows. */
  summary: string;
  flags?: Readonly<Record<string, FlagSpec>>;
  args?: readonly ArgSpec[];
  /** Each exit code the script uses and why; several cases as a list. Exit 2 (a bad argument) is added when absent. */
  exits?: Readonly<Record<number, string | readonly string[]>>;
  /** Subcommands, each with its own spec (one level). Flags or args beside them read a command line that names no command. */
  commands?: Readonly<Record<string, CliSpec>>;
}

type FlagValue<F extends FlagSpec> = F["type"] extends "boolean"
  ? F["multiple"] extends true ? boolean[] : boolean
  : F["gathers"] extends true ? string[] | undefined
  : F["more"] extends (word: string) => boolean ? (F["multiple"] extends true ? string[][] : string[] | undefined)
  : F["multiple"] extends true ? string[]
  : F extends { default: string } ? string
  : string | undefined;

export type FlagValues<S extends CliSpec> = S["flags"] extends Readonly<Record<string, FlagSpec>>
  ? { -readonly [K in keyof S["flags"]]: FlagValue<S["flags"][K]> }
  : Record<never, never>;

type ArgValue<A extends ArgSpec> = A["variadic"] extends true ? string[] : A["optional"] extends true ? string | undefined : string;

export type ArgValues<S extends CliSpec> = S["args"] extends readonly ArgSpec[]
  ? { -readonly [A in S["args"][number] as A["name"]]: ArgValue<A> }
  : Record<never, never>;

/** One flag as given on the command line: its name and its value as read (`true` for a boolean). */
export interface Given {
  name: string;
  value: string | string[] | true;
}

/** One spec's reading: its flags, its arguments, and every flag in command-line order. */
type Leaf<S extends CliSpec> = { flags: FlagValues<S>; args: ArgValues<S>; given: Given[] };

/** Whether a spec with commands has a default reading: flags or arguments of its own. */
type HasDefault<S extends CliSpec> = S["args"] extends readonly [unknown, ...unknown[]]
  ? true
  : S["flags"] extends Readonly<Record<string, FlagSpec>>
    ? keyof S["flags"] extends never ? false : true
    : false;

export type Parsed<S extends CliSpec> = S["commands"] extends Readonly<Record<string, CliSpec>>
  ?
      | { [K in keyof S["commands"] & string]: { command: K } & Leaf<S["commands"][K]> }[keyof S["commands"] & string]
      | (HasDefault<S> extends true ? { command: undefined } & Leaf<S> : never)
  : Leaf<S>;

/** What `parse` writes to and reads from; tests replace them. `exit` must not return. */
export interface CliIo {
  env?: NodeJS.ProcessEnv;
  cwd?: string;
  /** The script file, for the name in usage lines and refusals (default `process.argv[1]`). */
  argv1?: string;
  out?: (text: string) => void;
  err?: (text: string) => void;
  exit?: (code: number) => never;
}

export interface Cli<S extends CliSpec> {
  spec: S;
  /** The help text, run as `usage` (default: how this process was run). */
  help(usage?: string): string;
  /** The command line read through the spec; `--help` and a bad argument end the process here. */
  parse(argv: readonly string[], io?: CliIo): Parsed<S>;
  /** As `parse`, but a bad argument throws a `CliRefusal` with its bare message; `--help` still ends the process. */
  read(argv: readonly string[], io?: CliIo): Parsed<S>;
  /** Ends the run as a bad argument does: one line on stderr naming the script (and `command`, when given), then exit 2. */
  refuse(message: string, io?: CliIo, command?: string): never;
}

/** A bad argument, as `read` throws it. */
export class CliRefusal extends Error {
  /** The subcommand whose line was refused, when there is one. */
  command?: string;
}

export const REFUSED: 2;
export function defineCli<const S extends CliSpec>(spec: S): Cli<S>;
export function helpText(spec: CliSpec, usage?: string): string;
export function specJson(spec: CliSpec): unknown;
export function invocation(env?: NodeJS.ProcessEnv, argv1?: string): { name: string; usage: string };
