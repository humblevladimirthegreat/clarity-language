#!/usr/bin/env node
/**
 * The stand-in for the agent in the runner's tests on the sample projects: they put it on the `PATH` as `claude`, so the
 * runner starts it as it starts the real one, and nothing is paid for. `SAMPLE_AGENT` names the sample's `agent/`
 * folder, which holds what the agent does, a shell script for each step of a story: `<story>/phase-1.sh`,
 * `phase-1-rest.sh` for the rest of a phase, `phase-1-fix.sh` after a failed gate, and `<story>/<agent>.sh` for an
 * agent that is no phase owner. A script runs in the agent's folder with `REPORT`, the report or the result file that the
 * prompt names, and `SAMPLES`, this folder, whose `agent.sh` holds what the scripts share. A step with no script fails, so a run that goes another way than the sample says is seen.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const valueOf = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const print = (value) => console.log(JSON.stringify(value));
const result = (text) => print({ type: "result", is_error: false, result: text, total_cost_usd: 0, usage: {}, modelUsage: {} });

/** The step of its story that a prompt asks for, and the file the agent answers in. */
function asked(agent, prompt) {
  const story = /(?:docs\/backlog\/stories\/|`run\/)([\w-]+)/.exec(prompt)?.[1];
  if (agent !== "phase-owner") return { step: `${story}/${agent}`, report: /`([^`]+\.json)`/.exec(prompt)?.[1] };
  const phase = /\bphase (\S+) of story\b/.exec(prompt)?.[1];
  const kind = /gate after it failed/.test(prompt) ? "-fix" : /fails the handoff check/.test(prompt) ? "-handoff" : /This is the rest of phase/.test(prompt) ? "-rest" : "";
  return { step: `${story}/phase-${phase}${kind}`, report: /write your report to `([^`]+)`/.exec(prompt)?.[1] };
}

if (args.includes("--version")) {
  console.log("999.0.0 (stand-in)");
} else if (!args.includes("--agent")) {
  // The reading of the account's usage: little used, and a reset that is the same at each reading.
  const day = 86_400;
  const window = { utilization: 0.01, resetsAt: (Math.ceil(Date.now() / 1000 / day) + 1) * day };
  print({ type: "rate_limit_event", rate_limit_info: { unifiedWindows: { five_hour: window, seven_day: window } } });
  result("ok");
} else {
  const { step, report } = asked(valueOf("--agent"), valueOf("-p"));
  const script = join(process.env.SAMPLE_AGENT, `${step}.sh`);
  if (!existsSync(script)) {
    console.error(`the stand-in has no ${step}.sh for: ${valueOf("-p")}`);
    process.exit(1);
  }
  const { status } = spawnSync("sh", ["-eu", script], { stdio: ["ignore", 2, 2], env: { ...process.env, REPORT: report, SAMPLES: import.meta.dirname } });
  result(`${step} exited ${status}`);
  process.exitCode = status ?? 1;
}
