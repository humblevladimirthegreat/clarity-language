#!/usr/bin/env node
// Defines the merge drivers that `.gitattributes` names (`.runner/node_modules/story-runner/docs/slots.md#merge-safe-paths`) in the
// config of the git checkout it runs in (the working directory), which its worktrees share. The npm `prepare` script
// runs it, so `npm ci` in any clone installs them. It sets only what differs, so a second run changes nothing, and
// outside a git checkout it does nothing; either way it exits 0. It imports only Node's builtins,
// `src/define-cli.mjs` and `scripts/lib/git-run.ts`, since it runs at install time. git runs a driver from the
// worktree's top, so the relative script path works in every worktree.
import { defineCli } from "../../src/define-cli.mjs";
import { gitRaw } from "../lib/git-run.ts";

/** Each driver: its name in `.gitattributes`, a short description, and the command git runs. */
export const DRIVERS = [
  { name: "ageben-lexicon", description: "Ageben lexicon CSV rows merged by key", script: "scripts/merge-drivers/lexicon-csv.ts" },
  { name: "ageben-sidebar", description: "Ageben sidebar reading order merged by unit and item", script: "scripts/merge-drivers/sidebar.ts" },
].map((d) => ({ ...d, command: `npx --no-install tsx ${d.script} %O %A %B` }));

/**
 * Sets each driver in the config of the checkout at `cwd`, running git with `git`; the config keys it changed, or null
 * outside a checkout.
 * @param {string} cwd
 * @param {import("../lib/git-run.ts").GitRun} [git]
 */
export function installDrivers(cwd, git = gitRaw) {
  const inside = git(cwd, "rev-parse", "--is-inside-work-tree");
  if (!inside.ok || inside.out.trim() !== "true") return null;
  const changed = [];
  for (const { name, description, command } of DRIVERS) {
    for (const [key, value] of [
      [`merge.${name}.name`, description],
      [`merge.${name}.driver`, command],
    ]) {
      const got = git(cwd, "config", "--get", key);
      if (got.ok && got.out.replace(/\n$/, "") === value) continue;
      const set = git(cwd, "config", key, value);
      if (!set.ok) {
        console.error(`merge-drivers: could not set ${key}: ${set.out}`);
        continue;
      }
      changed.push(key);
    }
  }
  return changed;
}

if (import.meta.main) {
  defineCli({
    summary: "Define the merge drivers that .gitattributes names in the git config of the checkout it runs in.",
    exits: {},
  }).parse(process.argv.slice(2));
  const changed = installDrivers(process.cwd());
  if (changed?.length) console.log(`merge-drivers: set ${changed.join(", ")}`);
}
