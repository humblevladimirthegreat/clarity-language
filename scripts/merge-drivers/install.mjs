#!/usr/bin/env node
// Defines the merge drivers that `.gitattributes` names (`docs/meta/procedures/queues.md#merge-safe-paths`) in the
// config of the git checkout it runs in (the working directory), which its worktrees share. The npm `prepare` script
// runs it, so `npm ci` in any clone installs them. It sets only what differs, so a second run changes nothing, and
// outside a git checkout it does nothing; either way it exits 0. It imports only Node's builtins and
// `src/define-cli.mjs`, since it runs at install time. git runs a driver from the worktree's top, so the relative
// script path works in every worktree.
import { spawnSync } from "node:child_process";
import { defineCli } from "../../src/define-cli.mjs";

/** Each driver: its name in `.gitattributes`, a short description, and the command git runs. */
export const DRIVERS = [
  { name: "ageben-lexicon", description: "Ageben lexicon CSV rows merged by key", script: "scripts/merge-drivers/lexicon-csv.ts" },
  { name: "ageben-sidebar", description: "Ageben sidebar reading order merged by unit and item", script: "scripts/merge-drivers/sidebar.ts" },
].map((d) => ({ ...d, command: `npx --no-install tsx ${d.script} %O %A %B` }));

const git = (cwd, ...args) => spawnSync("git", args, { cwd, encoding: "utf8" });

/** Sets each driver in the config of the checkout at `cwd`; the config keys it changed, or null outside a checkout. */
export function installDrivers(cwd) {
  const inside = git(cwd, "rev-parse", "--is-inside-work-tree");
  if (inside.error || inside.status !== 0 || inside.stdout.trim() !== "true") return null;
  const changed = [];
  for (const { name, description, command } of DRIVERS) {
    for (const [key, value] of [
      [`merge.${name}.name`, description],
      [`merge.${name}.driver`, command],
    ]) {
      if (git(cwd, "config", "--get", key).stdout.replace(/\n$/, "") === value) continue;
      const set = git(cwd, "config", key, value);
      if (set.status !== 0) {
        console.error(`merge-drivers: could not set ${key}: ${set.stderr.trim()}`);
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
