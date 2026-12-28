// `story-runner init`: writes what a repository needs before the runner can build its stories (runner/src/lib/project-start.ts).
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PROJECT_SETTINGS_FILE, repositoryRoot } from "./lib/checkout-root.ts";
import { defineCli } from "./lib/define-cli.mjs";
import { startProject } from "./lib/project-start.ts";
import { commandLine } from "./lib/runner-commands.ts";
import { openQuestions } from "./lib/settings-questions.ts";

export const cli = defineCli({
  summary:
    "Starts a project: writes .runner/project.json with the questions only its user can answer marked, the runner's pin,\n" +
    "the backlog's folders, and the lines .gitignore lacks. It keeps every file that is there and commits nothing.\n" +
    "Answer the questions, then run `doctor`, which says what is still missing.",
  exits: { 0: "written, or nothing was missing", 2: "a bad argument, or no Git repository here" },
});

function main(): void {
  cli.parse(process.argv.slice(2));
  const root = repositoryRoot();
  if (root === null) return cli.refuse("there is no Git repository here: run `git init --initial-branch=main` first");
  const written = startProject(root);
  for (const file of written) console.log(`wrote ${file}`);
  if (written.length === 0) console.log("init: nothing was missing");
  const open = openQuestions(JSON.parse(readFileSync(join(root, PROJECT_SETTINGS_FILE), "utf8")));
  if (open.length > 0) console.log(`Answer in ${PROJECT_SETTINGS_FILE}:\n${open.map(({ path, question }) => `  ${path}: ${question}`).join("\n")}`);
  console.log(`Then run \`${commandLine(root, "doctor")}\`.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
