// `story-runner doctor`: names what a project lacks before the runner can build its stories (runner/src/lib/project-doctor.ts).
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { repositoryRoot } from "./lib/checkout-root.ts";
import { defineCli } from "./lib/define-cli.mjs";
import { projectFaults } from "./lib/project-doctor.ts";

export const cli = defineCli({
  summary:
    "Names each thing missing or wrong in this project before the runner can build its stories, with what settles it:\n" +
    "the settings and their open questions, the runner's pin, Git, the agents and hooks, the checks' commands, the\n" +
    "backlog's store, and the setup of a new worktree, which it runs in a throwaway one. It changes nothing.",
  flags: { "skip-setup": { type: "boolean", help: "leave out the setup of a new worktree, which may take minutes" } },
  exits: { 0: "nothing is missing", 1: "something is, each named", 2: "a bad argument, or no Git repository here" },
});

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const root = repositoryRoot();
  if (root === null) return cli.refuse("there is no Git repository here: run `git init --initial-branch=main` first");
  const faults = await projectFaults(root, { trySetup: !flags["skip-setup"] });
  for (const { what, settle } of faults) console.log(`- ${what}\n  settle it: ${settle}`);
  if (faults.length > 0) process.exitCode = 1;
  else console.log("OK: nothing is missing. The runner can build this project's stories.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
