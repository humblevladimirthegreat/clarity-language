import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { replay, replayAsync } from "./git-replay.ts";
import { SCENES, T0 } from "./git-scenes/run-queue-procs.ts";
import { mockGit } from "./git-mock.ts";
import { launchesDir, launchNote, type LaunchClock, type LaunchRequest } from "./launch-requests.ts";
import { machineAt } from "./live-process-fake.ts";
import { agentLogPath, childEnv, endStoryPhase, killStory, listProcs, phaseArgs, type ProcEntry, type ProcTable, resultPath, runAgent, subagentSpans, sweepProcs, track, type AgentLaunch, type AgentSys } from "./run-queue-procs.ts";

describe("run-queue procs: git's readers", () => {
  it("reads status entries, changed files and a remote tip: a leading-space code, a path with a space, an untracked file, a rename's new path", () => {
    const { status, changed, added, tip, none, main } = replay(SCENES, "readers").result;
    assert.deepEqual(status, [
      { code: "R ", path: "g.txt", from: "f.txt" },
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
  it("drops what npm sets for the runner's own start, and keeps the rest", () => {
    const names = ["npm_config_allow_scripts", "INIT_CWD"];
    const saved = names.map((name) => process.env[name]);
    for (const name of names) process.env[name] = "/elsewhere";
    try {
      const env = childEnv();
      for (const name of names) assert.ok(!(name in env), name);
      assert.equal(env["PATH"], process.env["PATH"]);
      for (const name of names) assert.equal(process.env[name], "/elsewhere", "this process's own environment is left as it was");
    } finally {
      for (const [i, name] of names.entries()) {
        if (saved[i] === undefined) delete process.env[name];
        else process.env[name] = saved[i];
      }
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
        prompt: `${launchNote(cwd, r.id)}Go over the run.`,
        cwd,
        addDirs: [],
        model: "opus",
        effort: "medium",
        contextThreshold: null,
        modelOverrides: {},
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

/** A detached node process tracked as story `story`'s, settled once it runs; with `deaf`, it ignores SIGTERM. */
async function sleeper(story: string, deaf = false): Promise<ChildProcess> {
  const body = `${deaf ? "process.on('SIGTERM', () => {});" : ""} setInterval(() => {}, 1000); console.log('ready');`;
  const child = track(spawn(process.execPath, ["-e", body], { stdio: ["ignore", "pipe", "ignore"], detached: true }), story);
  await new Promise<void>((resolve) => child.stdout!.once("data", () => resolve()));
  return child;
}

/** Settles once `child` has closed. */
const closed = (child: ChildProcess): Promise<void> => (child.exitCode !== null || child.signalCode !== null ? Promise.resolve() : new Promise((resolve) => child.once("close", () => resolve())));

/** A clock that moves only when the waiter sleeps, each pause a turn of the event loop, so a child's close can land. */
function steppedClock(): LaunchClock {
  let now = T0;
  return { now: () => now, machine: machineAt(() => now), sleep: (ms) => new Promise((resolve) => setTimeout(() => resolve(void (now += ms)), 5)) };
}

/** A faked process table holding `procs`: each kill is recorded in `killed`, and one of a pid in `gone` fails as a process already gone. */
function procTable(procs: ProcEntry[], gone: readonly number[] = []): ProcTable & { killed: string[] } {
  const killed: string[] = [];
  return {
    killed,
    list: () => procs,
    kill: (pid, signal) => {
      if (gone.includes(pid)) throw Object.assign(new Error("kill ESRCH"), { code: "ESRCH" });
      killed.push(`${pid} ${signal}`);
    },
  };
}

describe("run-queue procs: ending one story's phase", () => {
  it("sweepProcs signals each process whose cwd lies in a checkout, but this one, a spared one and one already gone", () => {
    const table = procTable(
      [
        { pid: 11, cwd: "/m/tmp/worktrees/run-a" },
        { pid: 12, cwd: "/m/tmp/worktrees/run-a/scripts" },
        { pid: 13, cwd: "/m/tmp/worktrees/run-ab" },
        { pid: 14, cwd: "/m/tmp/worktrees/run-a.C1" },
        { pid: 15, cwd: "/m" },
        { pid: process.pid, cwd: "/m/tmp/worktrees/run-a" },
        { pid: 16, cwd: "/m/tmp/worktrees/run-a" },
        { pid: 17, cwd: "/m/tmp/worktrees/run-a" },
      ],
      [17],
    );
    assert.deepEqual(sweepProcs(["/m/tmp/worktrees/run-a", "/m/tmp/worktrees/run-a.C1"], table, new Set([16])), [11, 12, 14]);
    assert.deepEqual(table.killed, ["11 SIGTERM", "12 SIGTERM", "14 SIGTERM"]);
  });

  it("listProcs reads each numbered process's cwd, skipping one whose cwd does not read, and an empty list with no /proc", () => {
    const proc = mkdtempSync(join(tmpdir(), "rqp-proc-"));
    try {
      for (const name of ["12", "13", "self"]) mkdirSync(join(proc, name));
      symlinkSync("/some/cwd", join(proc, "12", "cwd"));
      assert.deepEqual(listProcs(proc), [{ pid: 12, cwd: "/some/cwd" }]);
      assert.deepEqual(listProcs(join(proc, "none")), []);
    } finally {
      rmSync(proc, { recursive: true, force: true });
    }
  });

  it("killStory ends only its story's process groups", async () => {
    const [a, b, none] = [await sleeper("rqp-a"), await sleeper("rqp-b"), await sleeper("rqp-none")];
    try {
      assert.equal(killStory("rqp-a"), 1);
      await closed(a);
      assert.deepEqual([a.signalCode, b.exitCode, b.signalCode, none.exitCode], ["SIGTERM", null, null, null]);
    } finally {
      for (const story of ["rqp-b", "rqp-none"]) killStory(story, "SIGKILL");
      await Promise.all([closed(b), closed(none)]);
    }
  });

  it("under the process transport, ends the story's groups and waits for them to close", async () => {
    const child = await sleeper("rqp-c");
    // The story's own group leader is spared by the sweep, which signals the leaf's command left in a unit worktree.
    const table = procTable([{ pid: child.pid!, cwd: "/w/run" }, { pid: 99_001, cwd: "/w/unit/x" }, { pid: 99_002, cwd: "/elsewhere" }]);
    const out = await endStoryPhase("/nowhere", "rqp-c", { transport: "process", clock: steppedClock(), checkouts: ["/w/run", "/w/unit"], procs: table });
    assert.deepEqual(out, { ended: true, line: "story rqp-c's processes ended: 1 process group sent SIGTERM; 1 other process in its checkouts sent SIGTERM" });
    assert.equal(child.signalCode, "SIGTERM");
    assert.deepEqual(table.killed, ["99001 SIGTERM"]);
    assert.deepEqual(await endStoryPhase("/nowhere", "rqp-c", { transport: "process", clock: steppedClock(), procs: procTable([]) }), { ended: true, line: "no process group of story rqp-c was running" });
  });

  it("under the process transport, gives up on a group still running after the wait", async () => {
    const child = await sleeper("rqp-d", true);
    try {
      const out = await endStoryPhase("/nowhere", "rqp-d", { transport: "process", clock: steppedClock(), waitMs: 3 * 60_000, pollMs: 60_000, procs: procTable([]) });
      assert.deepEqual(out, { ended: false, line: "story rqp-d's processes did not end: 1 of 1 still running 3 min after SIGTERM" });
    } finally {
      killStory("rqp-d", "SIGKILL");
      await closed(child);
    }
  });

  it("under the session transport, answers a request no driver took, ends its launch-log line, and sweeps the story's checkouts", async () => {
    const root = mkdtempSync(join(tmpdir(), "rqp-end-"));
    try {
      const dir = launchesDir(root);
      mkdirSync(dir, { recursive: true });
      const runs = join(root, "runs.jsonl");
      writeFileSync(runs, `${JSON.stringify({ schema: 2, role: "run-merger", story: "rqp-e", proposal: "rqp-e.md", session: "rqp-e-run-merger-x1", start: new Date(T0).toISOString(), head_start: null, transport: "session" })}\n`);
      // A request file may hold its prompt itself (one from before prompt files), which spares the prompt file here.
      writeFileSync(join(dir, "rqp-e-run-merger-x1.request.json"), JSON.stringify({ ...sessionRequest("rqp-e-run-merger-x1", "rqp-e"), runs }));
      // A gate's npm and a leaf's command, both outside any group the runner tracks, run in the story's checkouts.
      const table = procTable([{ pid: 99_003, cwd: join(root, "tmp", "worktrees", "rqp-e") }, { pid: 99_004, cwd: "/u/rqp-e.C2/scripts" }]);
      const out = await endStoryPhase(root, "rqp-e", { transport: "session", clock: steppedClock(), checkouts: [join(root, "tmp", "worktrees", "rqp-e"), "/u/rqp-e.C2"], procs: table });
      assert.deepEqual(out, { ended: true, line: "story rqp-e's launches ended: answered rqp-e-run-merger-x1, which no driver had taken; 2 other processes in its checkouts sent SIGTERM" });
      assert.deepEqual(table.killed, ["99003 SIGTERM", "99004 SIGTERM"]);
      const line = JSON.parse(readFileSync(runs, "utf8"));
      assert.deepEqual([line.session, line.end, line.exit], ["rqp-e-run-merger-x1", new Date(T0).toISOString(), 1]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

/** A run merger's launch request of story `story`, as `agentRequest` builds one. */
function sessionRequest(id: string, story: string): LaunchRequest {
  return {
    schema: 1,
    id,
    role: "run-merger",
    agent: "run-merger",
    story,
    phase: null,
    description: `run-merger ${story}`,
    prompt: "Merge it.",
    cwd: "/repo/worktree",
    addDirs: [],
    model: "opus",
    effort: "high",
    contextThreshold: null,
    modelOverrides: {},
    result: "/repo/worktree/tmp/state/queues/result.json",
    resume: null,
    runs: "/repo/worktree/tmp/state/full-runs.jsonl",
    line: id,
    headStart: null,
    start: new Date(T0).toISOString(),
  };
}

describe("run-queue procs: a phase's conduct arguments", () => {
  it("passes one --model-override FROM=TO per pair of the map, and none for an empty map", () => {
    const launch = { rest: false, final: false, model: "opus", effort: "high", modelOverrides: { opus: "fable", sonnet: "haiku" }, contextThreshold: 200000 };
    const conduct = ["alpha", "2", "--model", "opus", "--effort", "high", "--context", "200000"];
    assert.deepEqual(phaseArgs("alpha", "2", launch), [...conduct, "--model-override", "opus=fable", "--model-override", "sonnet=haiku"]);
    assert.deepEqual(phaseArgs("alpha", "2", { ...launch, modelOverrides: {} }), conduct);
  });
});
