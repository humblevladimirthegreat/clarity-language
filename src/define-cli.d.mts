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
  /** Subcommands, each with its own spec (one level). A spec with commands has no flags or args of its own. */
  commands?: Readonly<Record<string, CliSpec>>;
}

type FlagValue<F extends FlagSpec> = F["type"] extends "boolean"
  ? F["multiple"] extends true ? boolean[] : boolean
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

export type Parsed<S extends CliSpec> = S["commands"] extends Readonly<Record<string, CliSpec>>
  ? { [K in keyof S["commands"] & string]: { command: K; flags: FlagValues<S["commands"][K]>; args: ArgValues<S["commands"][K]> } }[keyof S["commands"] & string]
  : { flags: FlagValues<S>; args: ArgValues<S> };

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
}

export const REFUSED: 2;
export function defineCli<const S extends CliSpec>(spec: S): Cli<S>;
export function helpText(spec: CliSpec, usage?: string): string;
export function specJson(spec: CliSpec): unknown;
export function invocation(env?: NodeJS.ProcessEnv, argv1?: string): { name: string; usage: string };
