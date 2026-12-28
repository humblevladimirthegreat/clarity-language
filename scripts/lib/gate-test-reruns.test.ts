import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GATE_ENDED, type GateDeps, runGate } from "./gate-test-reruns.ts";
import { type CheckResult, checkResultSchema } from "./project-checks.ts";
import { parseProjectSettings, type ProjectChecks } from "./project-settings.ts";

const BRANCH = "/wt/alpha";
const MAIN = "/wt/alpha.gate.baseline";
const HANDOFF = "## Closed files\n\n- `src/closed.py`\n\n## Clusters left\n\n1. C2: `src/left.py`\n";

const checksOf = (checks: object): ProjectChecks => parseProjectSettings(JSON.stringify({ version: 1, name: "x", checks })).checks;
const lint = ["lint"];
const suite = ["suite"];
const EVERY = checksOf({ full: { command: ["all"], gate: [lint, suite] }, failures: { command: ["what-failed", "{log}"] }, rerun: { command: ["some", "{files}"] } });
const ONLY_FULL = checksOf({ full: { command: ["all"] } });

type Answer = { exit?: number; result?: Partial<CheckResult>; failed?: string[] };
/**
 * Fake runs: `answers` gives what each run came to, by its checkout and its command or `rerun`; any other passes.
 * `onMain`: the files main has.
 */
function fakes(answers: Record<string, Answer>, { mainFiles = ["a", "b"], endedAt = Infinity }: { mainFiles?: string[]; endedAt?: number } = {}) {
  const runs: string[] = [];
  const lines: string[] = [];
  const dropped: string[] = [];
  const listed = new Map<string, string>();
  const deps: GateDeps = {
    cwd: BRANCH,
    run: async (checkout, command, _spec, log, files) => {
      const where = checkout === MAIN ? "main " : "";
      runs.push(`${where}${command[0]}${files ? ` ${files.join(" ")}` : ""}`);
      const answer = answers[`${where}${command[0]}`] ?? {};
      listed.set(`${checkout} ${log}`, (answer.failed ?? []).map((f) => `${f.replace(":", "\t")}\n`).join(""));
      return { exit: answer.exit ?? (answer.failed || answer.result?.errors ? 1 : 0), result: answer.result ? checkResultSchema.parse(answer.result) : null };
    },
    failures: async (checkout, log) => listed.get(`${checkout} ${log}`) ?? "",
    named: (command) => command.join(" "),
    readLog: () => "its last line\n",
    has: (_checkout, file) => mainFiles.includes(file),
    onMain: async (body) => body(MAIN),
    ended: () => runs.length >= endedAt,
    log: (line) => lines.push(line),
    dropped: (line) => dropped.push(line),
  };
  return { deps, runs, lines, dropped };
}
const gate = (f: ReturnType<typeof fakes>, checks = EVERY): Promise<string[]> => runGate(f.deps, checks, "alpha", HANDOFF);

describe("the gate's commands", () => {
  it("runs each command of `gate` in turn, or the whole check when there is none, and passes when they do", async () => {
    const f = fakes({});
    assert.deepEqual([await gate(f), f.runs], [[], ["lint", "suite"]]);
    const one = fakes({});
    assert.deepEqual([await gate(one, ONLY_FULL), one.runs], [[], ["all"]]);
  });

  it("skips the rest once a pass says that it stands for the whole, and never on a failure that says so", async () => {
    const f = fakes({ lint: { result: { reused: "abc123abc123def", complete: true } } });
    assert.deepEqual([await gate(f), f.runs], [[], ["lint"]]);
    assert.match(f.lines[0]!, /the rest of the gate is skipped: `lint` took over the pass of abc123abc123, /);
    const partly = fakes({ lint: { result: { reused: "abc123abc123def" } } });
    assert.deepEqual([await gate(partly), partly.runs], [[], ["lint", "suite"]]);
    const failed = fakes({ lint: { exit: 1, result: { complete: true } } });
    assert.deepEqual([(await gate(failed)).length, failed.runs], [1, ["lint", "suite"]]);
  });

  it("goes by a failed command's result: an error in a closed file fails it, one a later cluster owns is logged, and the next command still runs", async () => {
    const f = fakes({ lint: { result: { errors: [{ message: "bad", files: ["src/closed.py"], always: false, later: false }, { message: "left", files: ["src/left.py"], always: false, later: false }] } } });
    assert.deepEqual(await gate(f), ["`lint` has 1 new error(s) in closed files or naming no file: bad"]);
    assert.deepEqual([f.lines, f.runs], [["run-queue: alpha: 1 new error(s) of `lint` are in files a cluster left still owns, so they do not fail the gate"], ["lint", "suite"]]);
  });

  it("takes no result of a check that did not run to its end, and runs it nowhere else", async () => {
    for (const exit of [69, 124, 126, 127]) {
      const f = fakes({ all: { exit, result: { errors: [{ message: "left", files: ["src/left.py"], always: false, later: false }] } }, "main all": { exit } });
      assert.deepEqual([await gate(f, ONLY_FULL), f.runs], [["`all` fails: its last line; its output is in `tmp/logs/gate-1.log`"], ["all"]]);
    }
  });

  it("stops once a mark ended the gate, before the next command and before a rerun", async () => {
    const between = fakes({ lint: { result: { complete: true } } }, { endedAt: 1 });
    assert.deepEqual([await gate(between), between.runs], [[GATE_ENDED], ["lint"]]);
    const rerun = fakes({ suite: { failed: ["a:x"] } }, { endedAt: 2 });
    assert.deepEqual([await gate(rerun), rerun.runs], [[GATE_ENDED], ["lint", "suite"]]);
    const onMain = fakes({ all: { exit: 1 } }, { endedAt: 1 });
    assert.deepEqual([await gate(onMain, ONLY_FULL), onMain.runs], [[GATE_ENDED], ["all"]]);
  });
});

describe("a failure with no result", () => {
  it("reruns the failed files on the branch, then the files still failing on main, and keeps only the branch's failures", async () => {
    const f = fakes({ suite: { failed: ["a:both sides", "a:second in a", "b:flaky", "c:new file"] }, some: { failed: ["a:both sides", "a:second in a", "c:new file"] }, "main some": { failed: ["a:both sides", "a:another"] } });
    const issues = await gate(f);
    assert.deepEqual(f.runs, ["lint", "suite", "some a b c", "main some a"], "main reruns only the files still failing that it holds");
    assert.deepEqual(f.dropped, [`run-queue: alpha: "flaky" in b passed on a rerun; not the branch's`, `run-queue: alpha: "both sides" in a also fails on main; not the branch's`]);
    assert.equal(issues.length, 1);
    assert.match(issues[0]!, /^`suite` fails: "second in a" in a, "new file" in c; the output is in `tmp\/logs\/gate-2-rerun\.log`; left out as not the branch's: /);
  });

  it("passes when every failure passed on the rerun or fails on main too, with no checkout of main when the rerun passed", async () => {
    const both = fakes({ suite: { failed: ["a:both sides", "b:flaky"] }, some: { failed: ["a:both sides"] }, "main some": { failed: ["a:both sides"] } });
    assert.deepEqual(await gate(both), []);
    const flaky = fakes({ suite: { failed: ["a:x"] } });
    assert.deepEqual([await gate(flaky), flaky.runs], [[], ["lint", "suite", "some a"]]);
  });

  it("reruns nothing when the failed check lists nothing, and quotes the end of its log", async () => {
    const f = fakes({ suite: { exit: 1 } });
    assert.deepEqual([await gate(f), f.runs], [["`suite` fails: its last line; its output is in `tmp/logs/gate-2.log`"], ["lint", "suite"]]);
  });

  it("with no `rerun`, runs the check itself on main, and drops the failures main has too", async () => {
    const checks = checksOf({ full: { command: ["all"] }, failures: { command: ["what-failed", "{log}"] } });
    const f = fakes({ all: { failed: ["a:x", "b:y"] }, "main all": { failed: ["a:x"] } });
    assert.deepEqual([await gate(f, checks), f.runs, f.dropped.length], [[`\`all\` fails: "y" in b; the output is in \`tmp/logs/gate-1.log\`; left out as not the branch's: "x" in a also fails on main`], ["all", "main all"], 1]);
  });

  it("with no `failures`, takes the whole failure as one: main's when the check fails there too, the branch's when it passes or finds nothing out there", async () => {
    const both = fakes({ all: { exit: 1 }, "main all": { exit: 2 } });
    assert.deepEqual([await gate(both, ONLY_FULL), both.dropped], [[], ["run-queue: alpha: `all` also fails on main; not the branch's"]]);
    for (const exit of [0, 69, 127]) {
      const f = fakes({ all: { exit: 1 }, "main all": { exit } });
      assert.deepEqual([(await gate(f, ONLY_FULL)).length, f.runs], [1, ["all", "main all"]]);
    }
  });
});
