import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { replay, replayAsync } from "./git-replay.ts";
import { SCENES, T0 } from "./git-scenes/run-queue-procs.ts";
import { mockGit } from "./git-mock.ts";
import { launchNote, type LaunchRequest } from "./launch-requests.ts";
import { agentLogPath, childEnv, resultPath, runAgent, subagentSpans, type AgentLaunch, type AgentSys } from "./run-queue-procs.ts";

describe("run-queue procs: git's readers", () => {
  it("reads status entries, changed files and a remote tip: a leading-space code, a path with a space, an untracked file, a rename's new path", () => {
    const { status, changed, added, tip, none, main } = replay(SCENES, "readers").result;
    assert.deepEqual(status, [
      { code: "R ", path: "g.txt" },
      { code: " M", path: "keep.txt" },
      { code: "??", path: "with space.txt" },
    ]);
    assert.deepEqual([changed, added], [["a b.txt", "keep.txt"], ["a b.txt"]]);
    assert.deepEqual([tip, none], [main, null]);
    assert.deepEqual(replay(SCENES, "worktree").result.clean, []);
  });

  it("fails loudly, with git's message, when a reader's git fails", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.equal(result, `git status --porcelain=v1 -z failed in ${root} (other): fatal: not a git repository (or any of the parent directories): .git`);
    assert.match(replay(SCENES, "readers").result.unknown, /^git diff --name-only -z main\.\.nope failed in .* \(no-such-ref\): fatal: ambiguous argument 'main\.\.nope'/);
    assert.match(replay(SCENES, "worktree").result.noOrigin, /\(other\): fatal: 'origin' does not appear to be a git repository/);
  });
});

describe("run-queue procs: run worktrees", () => {
  it("makes a run worktree on its branch with node_modules linked and tmp/scratch made, once, and hands back git's failure from a ref git lacks", () => {
    const { path, added, branch, linked, scratch, again, refused } = replay(SCENES, "worktree").result;
    assert.ok(added.ok, added.out);
    assert.equal(branch, "run/a");
    assert.ok(linked, "makeWorktree links node_modules");
    assert.ok(scratch, "makeWorktree makes tmp/scratch");
    assert.deepEqual(again, { ok: true, out: `exists: ${path}` });
    assert.deepEqual(refused, { ok: false, out: "fatal: invalid reference: origin/run/z", reason: "no-such-ref" });
  });
});

describe("run-queue procs: the child environment", () => {
  it("drops npm_config_allow_scripts and keeps the rest", () => {
    const saved = process.env["npm_config_allow_scripts"];
    process.env["npm_config_allow_scripts"] = "true";
    try {
      const env = childEnv();
      assert.ok(!("npm_config_allow_scripts" in env));
      assert.equal(env["PATH"], process.env["PATH"]);
      assert.equal(process.env["npm_config_allow_scripts"], "true", "this process's own environment is left as it was");
    } finally {
      if (saved === undefined) delete process.env["npm_config_allow_scripts"];
      else process.env["npm_config_allow_scripts"] = saved;
    }
  });
});

describe("run-queue procs: subagent spans", () => {
  it("skips a .meta.json of another shape, as a missing one", () => {
    const config = mkdtempSync(join(tmpdir(), "run-queue-procs-config-"));
    const saved = process.env["CLAUDE_CONFIG_DIR"];
    process.env["CLAUDE_CONFIG_DIR"] = config;
    try {
      const cwd = "/w/x";
      const sub = join(config, "projects", "-w-x", "s1", "subagents");
      mkdirSync(sub, { recursive: true });
      const line = (t: string) => `{"timestamp":"${t}"}\n`;
      writeFileSync(join(sub, "a.meta.json"), JSON.stringify({ agentType: "worker", description: "one" }));
      writeFileSync(join(sub, "a.jsonl"), line("2026-12-05T01:00:00Z") + line("2026-12-05T02:00:00Z"));
      writeFileSync(join(sub, "b.meta.json"), JSON.stringify({ agentType: 7 }));
      writeFileSync(join(sub, "b.jsonl"), line("2026-12-05T01:00:00Z"));
      writeFileSync(join(sub, "c.meta.json"), "not json");
      writeFileSync(join(sub, "c.jsonl"), line("2026-12-05T01:00:00Z"));
      const spans = subagentSpans(cwd, "s1", new Date("2026-12-05T00:00:00Z"));
      assert.deepEqual(spans, [{ type: "worker", description: "one", start: new Date("2026-12-05T01:00:00Z"), end: new Date("2026-12-05T02:00:00Z") }]);
    } finally {
      if (saved === undefined) delete process.env["CLAUDE_CONFIG_DIR"];
      else process.env["CLAUDE_CONFIG_DIR"] = saved;
      rmSync(config, { recursive: true, force: true });
    }
  });
});

describe("run-queue procs: agent lines", () => {
  /** The agent scene's launches, replayed once for the tests below. */
  let agents: ReturnType<typeof replayAsync<typeof SCENES.scenes, "agents">> | null = null;
  const launches = async () => (await (agents ??= replayAsync(SCENES, "agents"))).result;

  // The one launch on a real process: the stub `claude`, whose stdout and exit show the spawn's wiring (the command,
  // its output files, the exit code).
  it("writes a schema 2 line: role, story and wall_ms beside the cost", async () => {
    const { head, one } = await launches();
    assert.equal(one.exit, 0);
    assert.equal(one.lines.length, 1);
    const line = one.lines[0]!;
    assert.equal(line["schema"], 2);
    assert.equal(line["role"], "retro");
    assert.equal(line["story"], `rqp-one-${process.pid}`);
    assert.equal(line["proposal"], `rqp-one-${process.pid}.md`);
    assert.equal(typeof line["wall_ms"], "number");
    assert.equal(line["cost_usd"], 0.5);
    assert.equal(line["head_start"], head);
    assert.ok(!("phases_planned" in line) && !("small" in line));
  });

  it("names an opt- id's story without the prefix, its proposal with it, and times the run by the clock", async () => {
    const { two } = await launches();
    assert.deepEqual(two.spawned, [{ command: "claude", cwd: (await agents!).root }]);
    const line = two.lines[0]!;
    assert.deepEqual(
      { story: line["story"], proposal: line["proposal"], start: line["start"], end: line["end"], wall_ms: line["wall_ms"], cost_usd: line["cost_usd"] },
      { story: `rqp-two-${process.pid}`, proposal: `opt-rqp-two-${process.pid}.md`, start: "2026-12-05T01:00:00.000Z", end: "2026-12-05T01:01:30.000Z", wall_ms: 90_000, cost_usd: 0.5 },
    );
  });

  it("keeps a resumed session's one line, its start the first launch's", async () => {
    // The first launch runs a minute; the resumed one starts an hour later and runs two minutes.
    const { resumed } = await launches();
    assert.equal(resumed.lines.length, 1);
    const line = resumed.lines[0]!;
    assert.deepEqual([line["start"], line["end"], line["wall_ms"]], [new Date(T0).toISOString(), "2026-12-05T02:02:00.000Z", 3_720_000]);
  });

  it("reads a result file stamped a little before the launch, and not one stamped well before it", async () => {
    // A file's mtime comes from a coarse clock that can lag the launch's start: within the slack it is this run's.
    const { early, stale } = await launches();
    assert.deepEqual(early.result, { ok: true });
    assert.equal(stale.result, null, "an earlier run's file is not read");
  });
});

describe("run-queue procs: a launch through the driver session", () => {
  it("writes a request with every field and its line marked session, waits, and returns the driver's agent and the result", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "rqp-session-"));
    // A run worktree's `.git` file, which names the checkout's kind; no git reads it here.
    writeFileSync(join(cwd, ".git"), "gitdir: /nowhere\n");
    const launch: AgentLaunch = { role: "retro", id: `rqp-session-${process.pid}`, model: "opus", effort: "medium", prompt: "Go over the run.", cwd, transport: "session" };
    const seen: LaunchRequest[] = [];
    const request: NonNullable<AgentSys["request"]> = async (_dir, r) => {
      seen.push(r);
      // The agent writes its result while it runs.
      mkdirSync(dirname(r.result), { recursive: true });
      writeFileSync(r.result, '{"ok":true}');
      return { ok: true, response: { schema: 1, id: r.id, agent: "a9f", driverSession: "drv", end: new Date(T0 + 60_000).toISOString(), error: null } };
    };
    // No repo: the launch reads only HEAD from git here; the agent scene covers the git a launch reads.
    const run = mockGit({}, { ok: false, out: "fatal: not a git repository", reason: "other" });
    try {
      const out = await runAgent(launch, run, { now: () => new Date(T0), request, launches: join(cwd, "launches") });
      const r = seen[0]!;
      assert.match(r.id, new RegExp(`^rqp-session-${process.pid}-retro-[0-9a-f]{8}$`));
      const runs = join(cwd, "tmp", "state", "full-runs.jsonl");
      assert.deepEqual(r, {
        schema: 1,
        id: r.id,
        role: "retro",
        agent: "retro",
        story: launch.id,
        phase: null,
        description: `retro ${launch.id}`,
        prompt: `Go over the run.${launchNote(cwd, r.id)}`,
        cwd,
        addDirs: [],
        model: "opus",
        effort: "medium",
        contextThreshold: null,
        fableOverride: false,
        result: resultPath(cwd, launch),
        resume: null,
        runs,
        line: r.id,
        headStart: null,
        start: new Date(T0).toISOString(),
      });
      assert.deepEqual(out, { session: "a9f", exit: 0, result: { ok: true }, log: agentLogPath(launch) });
      const line = JSON.parse(readFileSync(runs, "utf8"));
      assert.deepEqual([line.role, line.session, line.transport], ["retro", r.id, "session"]);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
      rmSync(agentLogPath(launch), { force: true });
    }
  });
});
