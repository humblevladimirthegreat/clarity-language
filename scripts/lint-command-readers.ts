// Fails on a file that runs a command another module owns (`COMMAND_OWNERS`, scripts/lib/command-readers.ts), and on an
// owner that no longer runs its command (docs/meta/code-layout.md#one-reader).
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { runsCommand } from "./lib/command-names.ts";
import { COMMAND_OWNERS, type CommandOwner, type CommandPlace, commandPlaces } from "./lib/command-readers.ts";

const cli = defineCli({
  summary:
    "Fails on a file that runs an outside command another module owns, and on an owner that no longer runs its command;\n" +
    "prints each finding as `file:line: command-reader: message`.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  flags: {
    list: { type: "boolean", help: "print every place that runs an outside command instead: its name, `?` for one the finder cannot name, and whether its output is taken apart" },
  },
  exits: { 0: "no finding, or --list", 1: "a finding; each is listed on stdout" },
});

/** One finding: a place that runs an owned command, or an owner's row (no place) whose module does not run its command. */
export type ReaderFinding = { file: string; line: number; message: string };

/** The names as a sentence lists its choices: `a, b or c`. */
const choices = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`);

/** The findings on `places`, every place of a repo that runs a command. */
export function commandReaders(places: readonly CommandPlace[], owners: Readonly<Record<string, CommandOwner>> = COMMAND_OWNERS): ReaderFinding[] {
  return Object.entries(owners).flatMap(([command, { module, call }]) => {
    const runs = places.filter((place) => place.command !== null && runsCommand(place.command, command));
    const found = runs
      .filter((place) => place.file !== module)
      .map(({ file, line }) => ({ file, line, message: `\`${command}\` is read only by ${module}: call ${choices(call)}` }));
    if (!runs.some((place) => place.file === module)) found.push({ file: module, line: 1, message: `\`${command}\` has this module as its owner in COMMAND_OWNERS, and it does not run it: name the module that does, or take the row out` });
    return found;
  });
}

/** The lint's output for its findings, and its exit code. */
export function commandReadersOutput(findings: readonly ReaderFinding[]): { lines: string[]; code: number } {
  if (!findings.length) return { lines: ["OK: every command with an owner is run only by the module that owns it."], code: 0 };
  return { lines: findings.map((f) => `${f.file}:${f.line}: command-reader: ${f.message}`), code: 1 };
}

/** One place as `--list` prints it. */
const placeLine = (p: CommandPlace): string => `${p.file}:${p.line}: ${p.command ?? "?"}${p.apart ? " (taken apart)" : ""}: ${p.text}`;

function main(): void {
  const { args, flags } = cli.parse(process.argv.slice(2));
  const places = commandPlaces(args.root ?? process.cwd());
  const { lines, code } = flags.list ? { lines: places.map(placeLine), code: 0 } : commandReadersOutput(commandReaders(places));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
