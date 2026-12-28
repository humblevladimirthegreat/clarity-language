import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, beforeEach, describe, it, mock } from "node:test";

import { fakeMachine, type FakeMachine } from "./live-process-fake.ts";
import type { RunnerFacts } from "./machine-runner-text.ts";
import { announceRunner, otherRunners, otherStories, RUNNER_BEAT_MS, RUNNER_FRESH_MS, runnerFile } from "./machine-runners.ts";

const STARTED = "2026-12-28T10:00:00.000Z";
const AT_ONE: RunnerFacts = { stories: [{ id: "login-form", stage: "P2" }], idle: null };

describe("the machine's runners", () => {
  let dir = "";
  let env: NodeJS.ProcessEnv = {};
  let machine: FakeMachine;
  /** A clone of project `name`, its main checkout. */
  const clone = (name: string): string => {
    const root = join(dir, name);
    mkdirSync(join(root, ".runner"), { recursive: true });
    writeFileSync(join(root, ".runner", "project.json"), JSON.stringify({ name }));
    return root;
  };
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "machine-runners-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));
  beforeEach(() => {
    env = { STORY_RUNNER_MACHINE: mkdtempSync(join(dir, "machine-")) };
    machine = fakeMachine({ [process.pid]: { start: 7 } });
  });

  it("lists the runners of other clones with what each is at now, not its own, until each ends or dies", () => {
    mock.timers.enable({ apis: ["setInterval"] });
    try {
      const [mine, acme, tools] = [clone("mine"), clone("acme"), clone("tools")];
      let facts = AT_ONE;
      const start = (mainRoot: string, says: () => RunnerFacts) => announceRunner({ mainRoot, started: STARTED, facts: says, env, machine });
      const others = () => otherRunners(mine, { env, machine }).map((r) => [r.project, r.stories.length || r.idle]);
      assert.deepEqual(others(), [], "no runner has made the folder");
      start(mine, () => AT_ONE);
      const end = start(acme, () => facts);
      start(tools, () => ({ stories: [], idle: "no ready story" }));
      assert.deepEqual(otherRunners(mine, { env, machine })[0], { project: "acme", root: acme, host: null, started: STARTED, ...AT_ONE });
      assert.deepEqual([others(), otherStories(mine, { env, machine }), otherStories(acme, { env, machine })], [[["acme", 1], ["tools", "no ready story"]], 1, 1]);
      facts = { stories: [], idle: "parallel 0 starts no story" };
      mock.timers.tick(RUNNER_BEAT_MS);
      assert.deepEqual(others(), [["acme", "parallel 0 starts no story"], ["tools", "no ready story"]]);
      end();
      mock.timers.tick(RUNNER_BEAT_MS);
      assert.deepEqual(others(), [["tools", "no ready story"]]);
      machine.procs[process.pid] = { start: 8 };
      assert.deepEqual(others(), [], "another process has the dead runner's pid");
    } finally {
      mock.timers.reset();
    }
  });

  it("lists a runner in another container while its file is fresh, with its host", () => {
    const there = fakeMachine({ [process.pid]: { start: 7 } }, { host: "there" });
    const [mine, acme] = [clone("mine"), clone("acme")];
    announceRunner({ mainRoot: acme, started: STARTED, facts: () => AT_ONE, env, machine: there })();
    const hosts = () => otherRunners(mine, { env, machine }).map((r) => r.host);
    assert.deepEqual(hosts(), []);
    const stop = announceRunner({ mainRoot: acme, started: STARTED, facts: () => AT_ONE, env, machine: there });
    machine.procs = {};
    machine.now.ms += RUNNER_FRESH_MS;
    assert.deepEqual(hosts(), ["there"], "no pid of another container is looked up");
    machine.now.ms += 1;
    assert.deepEqual(hosts(), [], "two minutes with no write");
    machine.now.ms -= 1;
    machine.now.boot = "boot-2";
    assert.deepEqual(hosts(), [], "the machine has restarted");
    stop();
  });

  it("names a file that does not read, keeps to what it knows of a newer version's, and never stops the runner that writes", () => {
    const [mine, acme, tools] = [clone("mine"), clone("acme"), clone("tools")];
    const stops = [acme, tools].map((mainRoot) => announceRunner({ mainRoot, started: STARTED, facts: () => AT_ONE, env, machine }));
    const [broken, newer] = [runnerFile(acme, env), runnerFile(tools, env)];
    writeFileSync(broken, "{");
    writeFileSync(newer, JSON.stringify({ ...JSON.parse(readFileSync(newer, "utf8")), later: 1 }));
    const [first, second] = otherRunners(mine, { env, machine });
    assert.deepEqual([first?.root, first?.idle, second], [broken, "its file does not read", { project: "tools", root: tools, host: null, started: STARTED, ...AT_ONE }]);
    for (const stop of stops) stop();
    rmSync(dirname(broken), { recursive: true });
    writeFileSync(dirname(broken), "a file where the folder goes");
    announceRunner({ mainRoot: acme, started: STARTED, facts: () => AT_ONE, env, machine })();
  });
});
