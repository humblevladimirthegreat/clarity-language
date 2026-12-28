// `npm run setup`: writes the queue runner's agents and hooks where Claude Code reads them (runner/src/lib/runner-setup.ts).
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "./lib/define-cli.mjs";
import { commandLine, inProjectForm } from "./lib/runner-commands.ts";
import { REPO_ROOT } from "./lib/repo-paths.ts";
import { AGENTS_LINES, setupChanges, writeSetup } from "./lib/runner-setup.ts";

export const cli = defineCli({
  summary:
    "Writes what Claude Code reads of the queue runner: each agent of runner/agents/ with the project's part\n" +
    "(.runner/agents/) and rules (.runner/agent-rules.json) into .claude/agents/, and the hooks of runner/hooks.json into\n" +
    ".claude/settings.json. It marks what it writes and leaves every other agent, hook and setting as it is, so a second\n" +
    "run changes nothing. It prints the lines AGENTS.md lacks, and never edits that file.",
  flags: { check: { type: "boolean", help: "write nothing, and name each file that differs" } },
  exits: { 0: "written, or nothing differs", 1: "with --check, a file differs" },
});

function main(): void {
  const { check } = cli.parse(process.argv.slice(2)).flags;
  const changes = setupChanges(REPO_ROOT);
  if (check) {
    for (const { file } of changes) console.error(`${file}: differs from its sources: run \`${commandLine(REPO_ROOT, "setup")}\``);
    if (changes.length > 0) process.exitCode = 1;
    else console.log("OK: the runner's agents and hooks are as setup writes them.");
    return;
  }
  for (const file of writeSetup(REPO_ROOT, changes)) console.log(`wrote ${file}`);
  if (changes.length === 0) console.log("setup: nothing to change");
  const guide = join(REPO_ROOT, "AGENTS.md");
  if (!existsSync(guide) || !readFileSync(guide, "utf8").includes(inProjectForm(REPO_ROOT, "npm run -s procedure -- "))) console.log(inProjectForm(REPO_ROOT, ["Add to AGENTS.md:", ...AGENTS_LINES].join("\n")));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
