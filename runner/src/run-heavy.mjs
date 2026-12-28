#!/usr/bin/env node
// Runs the command its arguments give, in the folder it runs from, as a heavy run: it takes that checkout's heavy lock,
// then one of the machine's slots for heavy runs (`holdHeavyLock`, runner/src/lib/heavy-lock.mjs), and exits with the
// command's code, or 127 when the command did not start. `runCheck` (runner/src/lib/project-checks.ts) runs a check of
// weight `heavy` through it, so the project's command needs to know nothing of the slots.
import { spawnSync } from "node:child_process";

import { holdHeavyLock } from "./lib/heavy-lock.mjs";

const [program, ...args] = process.argv.slice(2);
if (program === undefined) {
  console.error("run-heavy: name the command to run");
  process.exit(2);
}
await holdHeavyLock(process.cwd());
const ran = spawnSync(program, args, { stdio: "inherit" });
if (ran.error) console.error(`run-heavy: ${program} did not start: ${ran.error.message}`);
process.exit(ran.error ? 127 : (ran.status ?? 1));
