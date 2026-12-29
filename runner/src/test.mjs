// `npm test` in the runner's own folder. The runner always runs for a project that holds it as `runner/`, and its tests
// read that project's settings, so this makes one: a copy of `sample/` in a temporary folder with a copy of the runner
// in it, set up as `npm run setup` sets a project up. The tests run there.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import { defineCli } from "./lib/define-cli.mjs";

const RUNNER = join(import.meta.dirname, "..");

export const cli = defineCli({
  summary: "Runs the runner's tests in a copy of its sample project that holds a copy of the runner: every test file, or those named.",
  flags: { keep: { type: "boolean", help: "leave the project, and print its path" } },
  args: [{ name: "FILE", help: "test files, from the runner's folder; all of them with none", optional: true, variadic: true }],
  exits: { 0: "every test passed", 1: "a test failed, or the project could not be made" },
});

const { flags, args } = cli.parse(process.argv.slice(2));

const project = realpathSync(mkdtempSync(join(tmpdir(), "runner-sample-")));
cpSync(join(RUNNER, "sample"), project, { recursive: true });
const copied = (path) => !["node_modules", ".git"].includes(relative(RUNNER, path));
cpSync(RUNNER, join(project, "runner"), { recursive: true, filter: copied });
// The packages: the runner's own, or those of the project that holds it.
let installed = RUNNER;
while (!existsSync(join(installed, "node_modules")) && installed !== dirname(installed)) installed = dirname(installed);
symlinkSync(join(installed, "node_modules"), join(project, "node_modules"));

/** Runs one step before the tests; ends the program when it fails, since no test means anything then. */
function step(command, given) {
  const { status, stdout, stderr } = spawnSync(command, given, { cwd: project, encoding: "utf8" });
  if (status === 0) return;
  console.error(`in ${project}, ${command} ${given.join(" ")} failed:\n${stdout}${stderr}`);
  process.exit(1);
}
step("git", ["init", "--quiet", "--initial-branch=main"]);
step(process.execPath, ["--import", "tsx", "runner/src/setup.ts"]);
step("git", ["add", "."]);
step("git", ["-c", "user.name=sample", "-c", "user.email=sample@example.invalid", "commit", "--quiet", "--message=the sample project"]);

const files = args.FILE?.length ? args.FILE.map((file) => join("runner", file)) : ["runner/src/**/*.test.ts"];
// STORY_RUNNER_MACHINE: no test takes a slot of the machine's or writes in its folder.
const { status } = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-concurrency=4", "--test-timeout=60000", ...files], { cwd: project, stdio: "inherit", env: { ...process.env, STORY_RUNNER_MACHINE: join(project, "tmp", "machine") } });
if (flags.keep) console.log(`the project: ${project}`);
else rmSync(project, { recursive: true, force: true });
process.exitCode = status ?? 1;
