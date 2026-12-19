import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { finishLaunch, waitForRequest } from "./launch-driver.ts";
import { mockGit } from "./lib/git-mock.ts";
import { agentTree, findAgent } from "./lib/agent-tree.ts";
import { beat, CANCEL_ERROR, cancelStoryLaunches, cancelText, claim, heartbeatAge, launchesDir, launchNote, promptPath, requestLaunch, requestText, type LaunchRequest } from "./lib/launch-requests.ts";
import { priceTranscript, repoProjectDirs } from "./lib/token-report-story.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { markerDir, markerPath } from "./hooks/context-threshold.mjs";

const T0 = Date.parse("2026-12-16T12:00:00.000Z");
const at = (ms: number) => new Date(T0 + ms).toISOString();

/** A request of story `alpha`'s phase 2, written `startMs` after T0, its line in `runs`. */
function request(id: string, startMs: number, runs: string): LaunchRequest {
  return {
    schema: 1,
    id,
    role: "phase-owner",
    agent: "phase-owner",
    story: "alpha",
    phase: "2",
    description: `runner ${id}`,
    prompt: `Carry out phase 2. Your launch request is \`${id}\`.`,
    cwd: "/repo/main/.claude/worktrees/alpha",
    addDirs: [],
    model: "opus",
    effort: "high",
    contextThreshold: 200000,
    fableOverride: false,
    result: "/repo/main/.claude/worktrees/alpha/tmp/state/full-runs/alpha-phase-2.md",
    resume: null,
    runs,
    line: id,
    headStart: null,
    start: at(startMs),
  };
}

/** One assistant call of a transcript: its message id, model, timestamp and usage. */
const call = (id: string, model: string, ms: number, usage: Record<string, number>) => JSON.stringify({ type: "assistant", timestamp: at(ms), message: { id, model, usage } });

describe("launch-driver", () => {
  let root: string;
  let dir: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "launch-driver-"));
    dir = launchesDir(join(root, "main"));
    mkdirSync(dir, { recursive: true });
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("wait claims the oldest open request, beating at each poll, and returns null once its time is out", async () => {
    const runs = join(root, "runs.jsonl");
    for (const r of [request("alpha-p2-new", 2000, runs), request("alpha-p2-old", 1000, runs), request("alpha-p2-taken", 0, runs)]) writeFileSync(join(dir, `${r.id}.request.json`), JSON.stringify(r));
    claim(dir, "alpha-p2-taken", new Date(T0));
    let now = T0;
    const clock = { now: () => now, sleep: async (ms: number) => void (now += ms) };
    assert.equal((await waitForRequest(dir, 60_000, clock, 7))?.request.id, "alpha-p2-old");
    assert.equal((await waitForRequest(dir, 60_000, clock, 7))?.request.id, "alpha-p2-new");
    assert.equal(await waitForRequest(dir, 60_000, clock, 7), null);
    assert.equal(now, T0 + 60_000);
    assert.equal(heartbeatAge(dir, now), 0, "the last poll beat");
  });

  it("wait prints a request in its short form, the prompt a one-line pointer to the file that holds it whole", async () => {
    const runs = join(root, "runs.jsonl");
    const whole = request("alpha-p2-dry", 0, runs);
    const prompt = `${launchNote(whole.cwd, whole.id)}Carry out phase 2 of story alpha.\n\nA long prompt the driver never reads.`;
    beat(dir, new Date(T0));
    let now = T0;
    let printed = "";
    // The runner writes the request; the driver's wait, at the runner's first poll, claims it and prints it.
    const clock = {
      now: () => now,
      sleep: async (ms: number) => {
        now += ms;
        if (printed) return;
        const entry = await waitForRequest(dir, 60_000, { now: () => now, sleep: async () => {} }, 7);
        assert.equal(entry?.kind, "launch");
        const claimed = entry.request;
        printed = requestText(claimed);
        writeFileSync(join(dir, `${claimed.id}.response.json`), JSON.stringify({ schema: 1, id: claimed.id, agent: "a1", driverSession: null, end: at(now - T0), error: null }));
      },
    };
    await requestLaunch(dir, { ...whole, prompt }, { clock });
    const file = promptPath(dir, "alpha-p2-dry");
    assert.equal(
      printed,
      [
        "launch-driver: request alpha-p2-dry",
        "  agent: phase-owner",
        "  model: opus",
        "  effort: high",
        "  description: runner alpha-p2-dry",
        "  resume: none",
        `  prompt: Your launch request is \`alpha-p2-dry\`. Read \`${file}\` and follow it word for word as your task.`,
      ].join("\n"),
    );
    assert.equal(existsSync(file), false, "the runner removes the prompt file with the request's");
  });

  it("wait writes the prompt file of a request from a runner before prompt files, and done removes it", async () => {
    const runs = join(root, "runs.jsonl");
    writeFileSync(runs, `${JSON.stringify({ schema: 2, role: "phase", story: "alpha", proposal: "alpha.md", phase: "P2", session: "alpha-p2-old", start: at(0), head_start: null })}\n`);
    writeFileSync(join(dir, "alpha-p2-old.request.json"), JSON.stringify(request("alpha-p2-old", 0, runs)));
    const clock = { now: () => T0, sleep: async () => {} };
    const entry = await waitForRequest(dir, 0, clock, 7);
    assert.equal(entry?.kind, "launch");
    const claimed = entry.request;
    const file = promptPath(dir, "alpha-p2-old");
    assert.equal(claimed.promptFile, file);
    assert.equal(readFileSync(file, "utf8"), "Carry out phase 2. Your launch request is `alpha-p2-old`.");
    assert.doesNotMatch(requestText(claimed!), /Carry out/, "the printed form never holds the prompt");
    const git = mockGit({}, { ok: false, out: "fatal: not a git repository", reason: "other" });
    finishLaunch(dir, "alpha-p2-old", "a1", null, { now: new Date(T0 + 1000), projects: [], mainRoot: join(root, "main"), hookRoot: join(root, "main"), git });
    assert.equal(existsSync(file), false);
  });

  it("done writes the launch's line, its cost the agent's transcript tree priced as token-report prices it, its peak context and warning, and the response", () => {
    const mainRoot = join(root, "main");
    const projects = join(root, "projects");
    const subs = join(projects, mainRoot.replace(/[^A-Za-z0-9]/g, "-"), "drv-1", "subagents");
    mkdirSync(subs, { recursive: true });
    const write = (agent: string, meta: Record<string, unknown>, lines: string[]) => {
      writeFileSync(join(subs, `agent-${agent}.meta.json`), JSON.stringify(meta));
      writeFileSync(join(subs, `agent-${agent}.jsonl`), `${lines.join("\n")}\n`);
    };
    const second = call("m2", "claude-opus-5-5", 3000, { input_tokens: 5, cache_read_input_tokens: 1000, cache_creation_input_tokens: 200, output_tokens: 50 });
    // The owner, its call m2 written twice as a transcript does; its leaf; and another owner's leaf, left out.
    write("aowner", { agentType: "phase-owner", spawnDepth: 1 }, [call("m1", "claude-opus-5-5", 2000, { input_tokens: 10, cache_creation_input_tokens: 1000, output_tokens: 100 }), second, second]);
    write("bleaf", { agentType: "worker", parentAgentId: "aowner", spawnDepth: 2 }, [call("m3", "claude-sonnet-5-5", 2500, { input_tokens: 20, cache_creation_input_tokens: 500, output_tokens: 30 })]);
    write("cother", { agentType: "worker", parentAgentId: "zother", spawnDepth: 2 }, [call("m4", "claude-opus-5-5", 2600, { input_tokens: 999, output_tokens: 999 })]);
    const runs = join(root, "runs.jsonl");
    writeFileSync(runs, `${JSON.stringify({ schema: 2, role: "phase", story: "alpha", proposal: "alpha.md", phase: "P2", session: "alpha-p2-x", start: at(0), head_start: null })}\n`);
    writeFileSync(join(dir, "alpha-p2-x.request.json"), JSON.stringify(request("alpha-p2-x", 0, runs)));
    claim(dir, "alpha-p2-x", new Date(T0));
    // No repo: `done` reads only HEAD from git here, and git-line-stats' and run-line's own tests cover the line counts.
    const git = mockGit({}, { ok: false, out: "fatal: not a git repository", reason: "other" });
    const dirs = repoProjectDirs(mainRoot, projects);
    // The context hook warned the owner: its marker, by agent id, in the driver session's checkout.
    const driver = join(root, "driver");
    mkdirSync(markerDir(driver), { recursive: true });
    writeFileSync(markerPath(markerDir(driver), "aowner"), "warned\n");

    const { found } = finishLaunch(dir, "alpha-p2-x", "aowner", null, { now: new Date(T0 + 10_000), projects: dirs, mainRoot, hookRoot: driver, git, projectsRoot: projects });

    const home = findAgent(dirs, "aowner")!;
    const priced = agentTree(home, "aowner").reduce((sum, t) => sum + priceTranscript(t).usd!, 0);
    const line = JSON.parse(readFileSync(runs, "utf8"));
    assert.equal(found, true);
    assert.equal(line.cost_usd, Math.round(priced * 1e6) / 1e6, "the owner's and its leaf's dollars, as token-report prices each");
    assert.deepEqual(
      { ...line, cost_usd: undefined, models: Object.keys(line.models), agents: line.agents.map((a: { type: string; count: number }) => [a.type, a.count]) },
      {
        schema: 2,
        role: "phase",
        story: "alpha",
        proposal: "alpha.md",
        phase: "P2",
        session: "aowner",
        start: at(0),
        head_start: null,
        transport: "session",
        driver_session: "drv-1",
        end: at(10_000),
        exit: 0,
        cost_usd: undefined,
        turns: 2,
        input_tokens: 35,
        output_tokens: 180,
        cache_read_tokens: 1000,
        cache_write_tokens: 1700,
        models: ["claude-opus-5-5", "claude-sonnet-5-5"],
        agents: [["worker", 1]],
        wall_ms: 10_000,
        peak_context: 1205,
        context_warned: true,
      },
    );
    assert.equal(line.agents[0].peak_context, 520, "the leaf's own peak, from its transcript");
    assert.deepEqual(JSON.parse(readFileSync(join(dir, "alpha-p2-x.response.json"), "utf8")), { schema: 1, id: "alpha-p2-x", agent: "aowner", driverSession: "drv-1", end: at(10_000), error: null });
  });

  it("a cancel of a story's claimed launch is the next wait's, ahead of a new request, and `done --error cancelled` ends the runner's wait", async () => {
    const runs = join(root, "runs.jsonl");
    // Alpha's owner, launched; beta's run merger, launched; and a new request of beta's, not yet taken.
    for (const r of [request("alpha-p2-run", 0, runs), { ...request("beta-merge-run", 0, runs), story: "beta" }, { ...request("beta-p1-new", 1000, runs), story: "beta" }]) writeFileSync(join(dir, `${r.id}.request.json`), JSON.stringify(r));
    for (const id of ["alpha-p2-run", "beta-merge-run"]) claim(dir, id, new Date(T0));
    const git = mockGit({}, { ok: false, out: "fatal: not a git repository", reason: "other" });
    let now = T0;
    let printed = "";
    // The driver plays its part at the runner's first poll: its wait prints the cancel, and it answers it.
    const clock = {
      now: () => now,
      sleep: async (ms: number) => {
        now += ms;
        if (printed) return;
        const entry = await waitForRequest(dir, 0, { now: () => now, sleep: async () => {} }, 7);
        assert.equal(entry?.kind, "cancel");
        printed = cancelText(entry.request);
        finishLaunch(dir, entry.request.id, "a1", CANCEL_ERROR, { now: new Date(now), projects: [], mainRoot: join(root, "main"), hookRoot: join(root, "main"), git });
      },
    };
    const outcome = await cancelStoryLaunches(dir, "alpha", { clock });
    assert.equal(
      printed,
      [
        "launch-driver: cancel alpha-p2-run",
        "  description: runner alpha-p2-run",
        "  stop: the agent this session started for alpha-p2-run, with TaskStop",
        "  then: npm run -s launch-driver -- done alpha-p2-run --agent <its agent id> --error cancelled",
      ].join("\n"),
    );
    assert.deepEqual(outcome, { ended: true, answered: [], line: "story alpha's launches ended: cancelled alpha-p2-run" });
    assert.equal(JSON.parse(readFileSync(join(dir, "alpha-p2-run.response.json"), "utf8")).error, "cancelled");
    assert.equal((await waitForRequest(dir, 0, { now: () => now, sleep: async () => {} }, 7))?.request.id, "beta-p1-new", "the cancel is printed once, and beta's launches go on");
    assert.equal(existsSync(join(dir, "beta-merge-run.response.json")), false);
  });
});
