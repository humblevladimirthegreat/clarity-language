// Runs the tests: every one, the files named, or with `--changed` those that differ from the last commit.
import { execFileSync, spawnSync } from "node:child_process";
import { globSync } from "node:fs";

const given: string[] = process.argv.slice(2);
const changed = (): string[] =>
  execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" })
    .split("\n")
    .map((line) => line.slice(3))
    .filter((path) => path.endsWith(".test.ts"));
const files: string[] = given.includes("--changed") ? changed() : given.length > 0 ? given : globSync("src/**/*.test.ts");
if (files.length > 0) process.exitCode = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...files], { stdio: "inherit" }).status ?? 1;
