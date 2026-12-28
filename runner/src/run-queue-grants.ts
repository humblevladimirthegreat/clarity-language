// The grant launcher (docs/meta/procedures/queues.md#granted-commands): runs in the dev container, started by
// .devcontainer/post-start.sh, and runs each runner command the user granted with `authorize run-queue [flags]`
// (runner/src/hooks/grant-run-queue.mjs) as the user's own: `run-queue` with the grant's words, detached, in the main
// checkout, with no Claude Code session's variables (`grantEnv`). It polls the grants folder every LAUNCHER_POLL_MS,
// renews its heartbeat there each time, and writes each grant's result (runner/src/lib/run-queue-grant.ts). It exits at
// once when another launcher's heartbeat is fresh.
import { spawn } from "node:child_process";
import { defineCli } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.ts";
import { holderOf } from "./lib/live-process.mjs";
import { beat, grantEnv, type GrantSpawn, LAUNCHER_POLL_MS, liveBeat, pendingGrants, runGrant } from "./lib/run-queue-grant.ts";
import { runnerFile, tsxChild } from "./lib/tsx-child.ts";

const cli = defineCli({
  summary:
    "Run the runner commands the user granted with `authorize run-queue [flags]`, each once, as the user's own, until stopped.\n" +
    "Started with the dev container (.devcontainer/post-start.sh); exits at once when another launcher runs.",
  flags: {},
  exits: { 3: "another launcher's heartbeat is fresh" },
});
cli.parse(process.argv.slice(2));

const root = REPO_ROOT;
const me = holderOf();
const other = liveBeat(root);
// Two hosts may give their launchers the same pid.
if (other !== null && (other.pid !== me.pid || other.host !== me.host)) {
  console.log(`run-queue-grants: a launcher already runs (pid ${other.pid} on ${other.host}, beat ${other.at})`);
  process.exit(3);
}

/** Starts `run-queue` with `args`, detached and in its own group, so it outlives this launcher. */
const start: GrantSpawn = (args, out) => {
  const run = tsxChild(runnerFile("run-queue.ts"), args);
  const child = spawn(run.command, run.args, { cwd: root, detached: true, stdio: ["ignore", out, out], env: grantEnv(process.env) });
  child.unref();
  return {
    pid: child.pid,
    onExit: (done) => {
      child.on("exit", (code, signal) => done(code, signal));
    },
  };
};

const log = (line: string): void => console.log(`${new Date().toISOString()} run-queue-grants: ${line}`);
log(`started, pid ${process.pid}, watching the grants of ${root}`);
const tick = (): void => {
  beat(root);
  for (const grant of pendingGrants(root)) {
    const result = runGrant(root, grant, start);
    log(`${grant.id} (${grant.args.join(" ")}): ${result.status}${"why" in result ? `: ${result.why}` : ""}${"pid" in result ? `, pid ${result.pid}` : ""}`);
  }
};
tick();
setInterval(tick, LAUNCHER_POLL_MS);
