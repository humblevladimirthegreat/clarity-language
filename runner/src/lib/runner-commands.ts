/**
 * The runner's commands as the project it runs for calls them. A project with a `package.json` may give each an npm
 * script (`npm run backlog -- next`); any other calls the installed package's one program (`story-runner backlog next`).
 * The runner's pages, agents and prompts are written with the first form, and `inProjectForm` turns a text into the
 * project's. `runner-commands.json` holds each command with its program. No CLI.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { INSTALLED, INSTALLED_DIR } from "./checkout-root.ts";
import commands from "./runner-commands.json" with { type: "json" };
import { runnerFile, tsxChild } from "./tsx-child.ts";

/** Each command's program, from the runner's `src/`. */
export const COMMANDS: Readonly<Record<string, string>> = commands;

/** The installed package's program, from the project's root, where npm links it. */
export const PROGRAM = `${INSTALLED_DIR.slice(0, INSTALLED_DIR.lastIndexOf("/"))}/.bin/story-runner`;

/** Whether the project at `root` has npm scripts for the runner's commands. */
export function hasNpmScripts(root: string): boolean {
  const file = join(root, "package.json");
  if (!existsSync(file)) return false;
  const { scripts } = JSON.parse(readFileSync(file, "utf8")) as { scripts?: Record<string, string> };
  return scripts?.["backlog"] !== undefined;
}

/** How a text spells a call of one of the commands: `npm run -s backlog --`, its `--` only before arguments. */
const NPM_CALL = new RegExp(`\\bnpm run (?:-s )?(${Object.keys(COMMANDS).sort((a, b) => b.length - a.length).join("|")})(?![\\w:-])(?: --(?= ))?`, "g");
/** A path into the runner's folder, as its own texts write it from the root of a project that holds it. */
const RUNNER_PATH = /(?<![\w./-])runner\/(?=(?:src|docs|agents)\/|hooks\.json|agent-rules\.json)/g;

/**
 * `text` with the runner's commands and the paths of its files as the project at `root` has them; unchanged in one that
 * holds the runner in `runner/` and has the scripts. `installed` is for a test.
 */
export function inProjectForm(root: string, text: string, installed = INSTALLED): string {
  if (!installed) return text;
  const placed = text.replace(RUNNER_PATH, `${INSTALLED_DIR}/`);
  return hasNpmScripts(root) ? placed : placed.replace(NPM_CALL, `${PROGRAM} $1`);
}

/** The command line that runs `command` in the project at `root`, for a message. */
export const commandLine = (root: string, command: string): string => inProjectForm(root, `npm run ${command}`);

/**
 * The words that start one of the runner's own commands: its npm script, which runs the code of the checkout it starts
 * in, or an installed runner's program, whose project may have no script.
 */
export function ownCommand(command: string, args: readonly string[] = []): string[] {
  if (!INSTALLED) return ["npm", "run", "-s", command, ...(args.length ? ["--", ...args] : [])];
  const file = COMMANDS[command];
  if (file === undefined) throw new Error(`the runner has no command \`${command}\``);
  const run = tsxChild(runnerFile(file), args);
  return [run.command, ...run.args];
}
