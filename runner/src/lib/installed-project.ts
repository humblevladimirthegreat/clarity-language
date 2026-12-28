/**
 * The runner installed in a test's project as npm would install the package: its files in
 * `.runner/node_modules/story-runner/`, its packages where node finds them from there, and its program linked beside.
 * The packages are links to this checkout's, so no test reaches the network.
 */
import { cpSync, existsSync, mkdirSync, symlinkSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { INSTALLED_DIR } from "./checkout-root.ts";
import { PROGRAM } from "./runner-commands.ts";

const PACKAGE = join(import.meta.dirname, "..", "..");
/** What the copy leaves out: packages, and what no program of the runner reads. */
const LEFT_OUT = /(?:^|\/)(?:node_modules|git-answers|git-scenes|samples?)$|\.test\.ts$/;

/** The nearest `node_modules` from the runner's folder up. */
function packages(): string {
  let dir = PACKAGE;
  while (!existsSync(join(dir, "node_modules"))) {
    if (dir === dirname(dir)) throw new Error(`no node_modules from ${PACKAGE} up`);
    dir = dirname(dir);
  }
  return join(dir, "node_modules");
}

/** Installs the runner in the project at `root`. */
export function installRunner(root: string): void {
  const to = join(root, INSTALLED_DIR);
  cpSync(PACKAGE, to, { recursive: true, filter: (path) => !LEFT_OUT.test(relative(PACKAGE, path)) });
  symlinkSync(packages(), join(to, "node_modules"));
  mkdirSync(dirname(join(root, PROGRAM)), { recursive: true });
  symlinkSync("../story-runner/src/story-runner.mjs", join(root, PROGRAM));
}
