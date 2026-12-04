import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { AgentLaunch, AgentRun, PhaseRun, Reading } from "./lib/run-queue-procs.ts";
import {
  blockingDirtyPaths,
  buildReads,
  insertAfter,
  phaseForecast,
  planPhases,
  plannerBudget,
  reportOutcome,
  reportUnits,
  validateQueue,
  wholePlanGate,
  type Queue,
} from "./lib/run-queue-state.ts";
import { parseArgs, QueueRun, type Deps } from "./run-queue.ts";

function planWith(phases: number, prefix = "P"): string {
  const bullets = Array.from({ length: phases }, (_, i) => `- **${prefix}${i + 1}, part ${i + 1} (wave: U${i + 1}a, U${i + 1}b).** Text.`);
  const units = Array.from({ length: phases }, (_, i) => `**U${i + 1}a one.** proposal-worker, opus, high.\n\n**U${i + 1}b two.** proposal-worker, opus, high.`);
  return `# Plan\n\n**Status:** READY\n\n## Implementation plan\n\n### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${units.join("\n\n")}\n`;
}

function queueOf(ids: string[], extra: Partial<Queue["settings"]> = {}): Queue {
  return {
    settings: { standingRequest: { date: "2026-12-04", text: "plan and run every entry" }, planner: { model: "opus", effort: "high" }, reviewer: { model: "opus", effort: "high" }, phaseCost: 1.5, ...extra },
    entries: ids.map((id) => ({ id, brief: `the ${id} stage`, stage: "todo" as const })),
  };
}

describe("run-queue state", () => {
  it("validates a queue file and leaves target optional", () => {
    assert.doesNotThrow(() => validateQueue(queueOf(["a"])));
    assert.throws(() => validateQueue({ ...queueOf(["A b"]) }), /not a plan file name/);
    assert.throws(() => validateQueue(queueOf(["a", "a"])), /appears twice/);
    assert.throws(() => validateQueue(queueOf(["a"], { target: 140 })), /percentage/);
  });

  it("budgets the planner to the room under the target, or a fresh window when not one phase fits", () => {
    assert.deepEqual(plannerBudget(50, { phaseCost: 1.5, target: 98 }), { maxPhases: 32, fresh: false });
    assert.deepEqual(plannerBudget(97, { phaseCost: 1.5, target: 98 }), { maxPhases: 65, fresh: true });
    assert.deepEqual(plannerBudget(40, { phaseCost: 1.5, target: 45 }), { maxPhases: 3, fresh: false });
  });

  it("gates a whole plan on phases times the phase cost", () => {
    assert.deepEqual(wholePlanGate(80, 12, { phaseCost: 1.5, target: 98 }), { fits: true, forecast: 18 });
    assert.deepEqual(wholePlanGate(80, 13, { phaseCost: 1.5, target: 98 }), { fits: false, forecast: 19.5, room: 12 });
  });

  it("forecasts a phase from this run's unit costs first, then earlier entries', else 1 point", () => {
    assert.equal(phaseForecast(4, [], []), 1);
    assert.equal(phaseForecast(4, [], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
    assert.equal(phaseForecast(2, [{ phase: "P1", units: 4, delta: 4 }], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
  });

  it("names phases as phase-exec takes them", () => {
    assert.deepEqual(planPhases(planWith(2)), [
      { name: "P1", units: 2 },
      { name: "P2", units: 2 },
    ]);
    assert.deepEqual(
      planPhases(planWith(1, "Phase ")).map((p) => p.name),
      ["1"],
    );
  });

  it("reads a report's outcome and units in either style", () => {
    assert.equal(reportOutcome("- Outcome: DONE\n- Units: 4 (A, B)"), "DONE");
    assert.equal(reportOutcome("- **Outcome:** `SPLIT` after U2"), "SPLIT");
    assert.equal(reportOutcome("no outcome"), null);
    assert.equal(reportUnits("- Units: 4 (A, B)"), 4);
  });

  it("keeps going past another session's notes only", () => {
    const status = " M docs/meta/notes.md\n?? docs/proposals/ideas/x.md\n M docs/proposals/in-progress/p.md\n M src/a.ts\n M docs/meta/named.md";
    assert.deepEqual(blockingDirtyPaths(status, "p", "edits `docs/meta/named.md`"), ["docs/proposals/in-progress/p.md", "src/a.ts", "docs/meta/named.md"]);
  });

  it("knows which changes reach the build", () => {
    assert.equal(buildReads(["docs/meta/a.md", "README.md", "docs/proposals/x.md"]), false);
    assert.equal(buildReads(["docs/grammar/a.md"]), true);
  });

  it("queues a remainder after its entry, with a fresh id", () => {
    const q = queueOf(["a", "b"]);
    assert.equal(insertAfter(q, "a", { id: "b", brief: "rest" }).id, "b-2");
    assert.deepEqual(
      q.entries.map((e) => e.id),
      ["a", "b-2", "b"],
    );
  });
});

describe("run-queue arguments", () => {
  it("takes a queue, --resume and --target, or --stop / --status", () => {
    assert.deepEqual(parseArgs(["g", "--resume", "--target", "80"]), { queue: "g", mode: "run", resume: true, target: 80 });
    assert.deepEqual(parseArgs(["--stop", "g"]), { queue: "g", mode: "stop", resume: false });
    assert.throws(() => parseArgs(["g", "--target", "0"]), /--target needs a percentage/);
    assert.deepEqual(parseArgs(["g", "--plans", "2"]), { queue: "g", mode: "run", resume: false, plans: 2 });
    assert.throws(() => parseArgs(["g", "--plans", "0"]), /--plans needs a whole number/);
    assert.throws(() => parseArgs(["g", "--plans", "1.5"]), /--plans needs a whole number/);
    assert.throws(() => parseArgs(["g", "--fast"]), /unknown option/);
    assert.throws(() => parseArgs([]), /expected one queue/);
  });
});

type World = {
  deps: Deps;
  root: string;
  usage: number[];
  phases: string[];
  agents: AgentLaunch[];
  commits: string[];
  stopAfterPhase: number | null;
  outcomes: string[];
  queue(): Queue;
};

/** A fake world: a temp main checkout, checkouts under it, agents that write plans, phases that write reports. */
function world(queue: Queue, opts: { planPhases?: number; remainder?: boolean } = {}): World {
  const root = mkdtempSync(join(tmpdir(), "run-queue-"));
  const file = join(root, "docs", "proposals", "queues", "q.json");
  mkdirSync(join(root, "docs", "proposals", "queues"), { recursive: true });
  writeFileSync(file, JSON.stringify(queue));
  const w: World = {
    root,
    usage: [],
    phases: [],
    agents: [],
    commits: [],
    stopAfterPhase: null,
    outcomes: [],
    queue: () => JSON.parse(readFileSync(file, "utf8")) as Queue,
    deps: undefined as unknown as Deps,
  };
  let stop = false;
  const checkout = (id: string) => join(root, "wt", id);
  const plan = (cwd: string, id: string) => join(cwd, "docs", "proposals", "ready", `${id}.md`);
  w.deps = {
    root,
    queueFile: file,
    now: () => new Date("2026-12-05T00:00:00Z"),
    log: () => {},
    usage: (): Reading => ({ used: w.usage.length > 1 ? w.usage.shift()! : (w.usage[0] ?? 0), resetsAt: 1 }),
    checkout,
    makeCheckout: (id) => {
      mkdirSync(checkout(id), { recursive: true });
      return { ok: true, out: "" };
    },
    agent: async (launch): Promise<AgentRun> => {
      w.agents.push(launch);
      let result: unknown = null;
      if (launch.role === "planner") {
        mkdirSync(join(launch.cwd, "docs", "proposals", "ready"), { recursive: true });
        const n = launch.prompt.includes("Split your plan") ? 1 : (opts.planPhases ?? 2);
        writeFileSync(plan(launch.cwd, launch.id), planWith(n));
        // Only the first entry hands back a remainder, so a test queue ends.
        const split = launch.id === "alpha" && (launch.prompt.includes("Split your plan") || opts.remainder);
        result = { outcome: "planned", remainder: split ? { id: `${launch.id}-rest`, brief: "the rest" } : null };
      }
      if (launch.role === "plan-reviewer") result = launch.prompt.includes("Compare two plans") ? { verdict: "pass", winner: "B", reason: "tighter" } : { verdict: "pass" };
      return { session: `s-${w.agents.length}`, exit: 0, result, log: "log" };
    },
    phase: async (cwd, id, phase, rest): Promise<PhaseRun> => {
      w.phases.push(`${id}:${phase}${rest ? ":rest" : ""}`);
      const outcome = w.outcomes.shift() ?? "DONE";
      const names = planPhases(readFileSync(plan(cwd, id), "utf8")).map((p) => p.name);
      if (outcome === "DONE" && phase === names[names.length - 1]) rmSync(plan(cwd, id));
      const report = join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`);
      mkdirSync(join(cwd, "tmp", "state", "full-runs"), { recursive: true });
      writeFileSync(report, `- Outcome: ${outcome}\n- Units: 2\n- Inefficient: none\n`);
      if (w.stopAfterPhase !== null && w.phases.length >= w.stopAfterPhase) stop = true;
      return { ok: true, exit: 0, session: `p-${w.phases.length}`, report: readFileSync(report, "utf8"), line: "phase-exec: ok" };
    },
    git: (_cwd, ...args) => {
      if (args[0] === "commit") w.commits.push(args[2]!);
      if (args[0] === "merge") w.commits.push(args.join(" "));
      return { ok: true, out: "" };
    },
    npm: async () => true,
    stopRequested: () => stop,
  };
  return w;
}

describe("run-queue loop", () => {
  it("plans, gates, runs each phase and merges, then reviews the run", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.queue().entries[0]!.stage, "done");
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "plan-reviewer", "run-reviewer"],
    );
    assert.match(w.agents[0]!.prompt, /at most 58 phases/);
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha [skip-cd] run/alpha"));
  });

  it("queues the planner's remainder as the next entry", async () => {
    const w = world(queueOf(["alpha"]), { remainder: true });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.queue().entries.map((e) => `${e.id}:${e.stage}`),
      ["alpha:done", "alpha-rest:done"],
    );
  });

  it("splits a plan that does not fit once, then runs the part that does", async () => {
    const w = world(queueOf(["alpha"]), { planPhases: 3 });
    // Planning sees 10%; by the gate other work has taken the window to 95%: room for 2 phases, not 3.
    w.usage = [10, 95, 95, 95, 95, 97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const [alpha, rest] = w.queue().entries;
    assert.equal(rest!.id, "alpha-rest");
    assert.match(w.agents.find((a) => a.tag === "split")!.prompt, /at most 2 phases/);
    // The split plan has one phase, which ran; the remainder then plans for a fresh window and stops at the gate.
    assert.equal(alpha!.stage, "done");
    assert.match(rest!.stop!.reason, /^window:/);
  });

  it("stops at the window after planning, keeps the plan, and runs it on --resume", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    let entry = w.queue().entries[0]!;
    assert.equal(entry.stage, "planned");
    assert.match(entry.stop!.reason, /^window: 2 phase\(s\) forecast at 3 points/);
    assert.match(w.agents[0]!.prompt, /plan for a fresh window/);
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a stopped entry waits for --resume");
    w.usage = [5];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    entry = w.queue().entries[0]!;
    assert.equal(entry.stage, "done");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("--target overrides the queue file's target", async () => {
    const w = world(queueOf(["alpha"], { target: 98 }));
    w.usage = [49];
    assert.equal(await new QueueRun(w.deps, { resume: false, target: 50 }).run(), 3);
    assert.match(w.queue().entries[0]!.stop!.reason, /target 50%/);
  });

  it("--plans stops after that many merges without recording a stop", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false, plans: 1 }).run(), 0);
    let [alpha, beta] = w.queue().entries;
    assert.equal(alpha!.stage, "done");
    assert.equal(beta!.stage, "todo");
    assert.equal(beta!.stop, undefined);
    assert.equal(await new QueueRun(w.deps, { resume: false, plans: 1 }).run(), 0, "the next run takes the next plan");
    [, beta] = w.queue().entries;
    assert.equal(beta!.stage, "done");
  });

  it("the usage gate wins over --plans", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false, plans: 2 }).run(), 3);
    assert.match(w.queue().entries[0]!.stop!.reason, /^window:/);
    assert.deepEqual(w.phases, []);
  });

  it("a graceful stop finishes the running phase and starts no new one", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const entry = w.queue().entries[0]!;
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(entry.phase, "P2");
    assert.equal(entry.rest, false);
    assert.match(entry.stop!.reason, /stopped on request, before phase P2/);
    assert.ok(existsSync(join(w.root, "wt", "alpha", "docs", "proposals", "run-state", "alpha", "alpha-phase-P1.md")));
  });

  it("a graceful stop lets a split phase finish its rest", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["SPLIT", "DONE"];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.queue().entries[0]!.phase, "P2");
  });

  it("a STOPPED phase stops the queue, and --resume runs the rest of it", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["STOPPED"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().entries[0]!.stop!.reason, /phase P1 STOPPED/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
  });

  it("a pending planner trial plans twice, keeps the reviewer's pick, and records the winning model", async () => {
    const w = world(queueOf(["alpha"], { trial: { status: "pending", models: ["opus", "fable"] } }));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const planners = w.agents.filter((a) => a.role === "planner");
    assert.deepEqual(
      planners.map((a) => a.model),
      ["opus", "fable"],
    );
    const s = w.queue().settings;
    assert.equal(s.planner.model, "fable");
    assert.equal(s.trial?.status, "done");
  });
});
