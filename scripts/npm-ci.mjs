#!/usr/bin/env node
// `npm ci` in the checkout it runs from (the working directory), as a heavy run: it takes that
// checkout's heavy lock exclusive, then one of HEAVY_SLOTS, and appends its line to the heavy-run
// log (.runner/node_modules/story-runner/src/lib/heavy-lock.mjs), so a scoped check in the checkout waits for it as for a full
// verify instead of reading packages npm is rewriting. The queue runner runs it as
// `node <checkout>/scripts/npm-ci.mjs` from the checkout when that checkout's node_modules is out of
// step with its package-lock.json. It runs while node_modules is gone, so it imports only Node's
// builtins and the runner's exported locks. Install scripts run: npm_config_allow_scripts is dropped from
// npm's environment. It exits with npm's exit code, or 1 when npm did not start.
import { spawnSync } from "node:child_process";

import { holdHeavyLock } from "../.runner/node_modules/story-runner/src/exports/plain-locks.mjs";

await holdHeavyLock(process.cwd());

const env = { ...process.env };
delete env.npm_config_allow_scripts;
const npm = spawnSync("npm", ["ci"], { cwd: process.cwd(), stdio: "inherit", env });
if (npm.error) console.error(`npm-ci: npm did not start: ${npm.error.message}`);
process.exit(npm.status ?? 1);
