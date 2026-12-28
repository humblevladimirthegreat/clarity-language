#!/usr/bin/env node
/**
 * The package's one program: `story-runner COMMAND …` runs a command of the runner (`lib/runner-commands.json`) for the
 * project of the folder it is started in. It is plain JavaScript, since node strips no types from an installed package;
 * the command itself runs under tsx, found from this file.
 */
import { spawn } from "node:child_process";
import { join } from "node:path";

import COMMANDS from "./lib/runner-commands.json" with { type: "json" };

const [command, ...given] = process.argv.slice(2);
// npm's form of a call carries a `--` before the arguments, which means nothing here.
const args = given[0] === "--" ? given.slice(1) : given;

if (command === undefined || command === "--help" || command === "-h") {
  console.log(`usage: story-runner <command> [arguments]\n\nCommands, each with its own --help:\n${Object.keys(COMMANDS).map((name) => `  ${name}`).join("\n")}`);
} else if (!Object.hasOwn(COMMANDS, command)) {
  console.error(`story-runner: no command \`${command}\`; \`story-runner --help\` lists them`);
  process.exitCode = 2;
} else {
  const child = spawn(process.execPath, ["--import", import.meta.resolve("tsx"), join(import.meta.dirname, COMMANDS[command]), ...args], { stdio: "inherit" });
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => child.kill(signal));
  child.on("error", (error) => {
    console.error(`story-runner: ${command} did not start: ${error.message}`);
    process.exitCode = 1;
  });
  child.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal === "SIGINT" ? 130 : 143);
  });
}
