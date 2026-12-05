import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { PROPOSALS_DRAFT_DIR, PROPOSALS_ACCEPTED_DIR, newPlanFile, queueFile, runStateDir } from "./lib/plan-paths.ts";
import { agentArgs, subagentSpans, type AgentLaunch, type AgentRun, type Git, type PhaseRun, type Reading, type SubagentSpan } from "./lib/run-queue-procs.ts";
import type { PlanCheck } from "./lib/plan-check.ts";
import { plannerPrompt } from "./lib/run-queue-prompts.ts";
import {
  blockingDirtyPaths,
  buildReads,
  defaultCeiling,
  insertCarryover,
  phaseForecast,
  planPhases,
  plannerBudget,
  reportOutcome,
  reportUnits,
  validateQueue,
  planBudgetCheck,
  queueSpentLine,
  remainingLine,
  ticketSpentLine,
  type Queue,
} from "./lib/run-queue-state.ts";
import { formatLimits, launchLimits, limitsLine, parseLimits, stopLimits, type RunLimits } from "./lib/run-queue-limits.ts";
import { INDEX_LOCK_PAUSE_MS, parseArgs, QueueRun, RELOAD_EXIT, statusLines, type Deps } from "./run-queue.ts";

function planWith(phases: number, prefix = "P"): string {
  const bullets = Array.from({ length: phases }, (_, i) => `- **${prefix}${i + 1}, part ${i + 1} (wave: U${i + 1}a, U${i + 1}b).** Text.`);
  const units = Array.from({ length: phases }, (_, i) => `**U${i + 1}a one.** proposal-worker, opus, high.\n\n**U${i + 1}b two.** proposal-worker, opus, high.`);
  return `# Plan\n\n**Status:** READY\n\n## Implementation plan\n\n### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${units.join("\n\n")}\n`;
}

function queueOf(ids: string[], extra: Partial<Queue["settings"]> = {}): Queue {
  return {
    settings: { standingRequest: { date: "2026-12-04", text: "plan and run every ticket" }, planner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "high" }, phasePrice: 1, ...extra },
    tickets: ids.map((id) => ({ id, proposal: `${id}-proposal.md`, status: "todo" as const })),
  };
}

describe("run-queue state", () => {
  it("validates a queue file and refuses a ceiling in it", () => {
    assert.doesNotThrow(() => validateQueue(queueOf(["a"])));
    assert.throws(() => validateQueue({ ...queueOf(["A b"]) }), /not a plan file name/);
    assert.throws(() => validateQueue(queueOf(["a", "a"])), /appears twice/);
    assert.throws(() => validateQueue(queueOf(["a"], { ceiling: 90 } as Partial<Queue["settings"]>)), /settings\.ceiling is not read/);
    assert.throws(() => validateQueue({ ...queueOf([]), tickets: [{ id: "a", status: "todo" }] }), /needs `proposal`/);
    assert.throws(() => validateQueue({ settings: queueOf([]).settings, entries: [] }), /needs `settings` and `tickets`/);
    const part = queueOf(["a"]);
    part.tickets[0]!.part = "the pronoun family";
    assert.doesNotThrow(() => validateQueue(part));
    part.tickets[0]!.part = " ";
    assert.throws(() => validateQueue(part), /empty `part`/);
  });

  it("gives a queue file with no planner or checker Opus to plan and Fable to check, and drops a trial setting", () => {
    const bare = queueOf(["a"]);
    const raw: Partial<Queue["settings"]> = bare.settings;
    delete raw.planner;
    delete raw.checker;
    const s = validateQueue(bare).settings;
    assert.deepEqual([s.planner, s.checker], [{ model: "opus", effort: "high" }, { model: "fable", effort: "high" }]);
    const old = queueOf(["a"], { trial: { status: "pending", models: ["opus", "fable"], every: true } } as Partial<Queue["settings"]>);
    assert.equal("trial" in validateQueue(old).settings, false);
    assert.throws(() => validateQueue(queueOf(["a"], { checker: { model: "fable" } as Queue["settings"]["checker"] })), /settings\.checker needs/);
  });

  it("says what is left of the queue: the current plan's phases, then the plans after it", () => {
    const q = queueOf(["a", "b", "c", "d"]);
    const [a, b, c] = q.tickets;
    a!.status = "done";
    b!.status = "running";
    c!.status = "planned";
    c!.phases = ["P1", "P2", "P3"];
    c!.phase = "P2";
    assert.equal(remainingLine(q, b!, 1), "left: 1 phase(s) of b; 2 plan(s) after it (1 planned with 2 phase(s), 1 not planned yet)");
    assert.equal(remainingLine(q, b!, 0, "; x"), "left: 0 phase(s) of b; 2 plan(s) after it (1 planned with 2 phase(s), 1 not planned yet); x");
    const one = queueOf(["a"]);
    assert.equal(remainingLine(one, one.tickets[0]!, 2), "left: 2 phase(s) of a; no plan after it");
  });

  it("budgets the planner to the room under the ceiling, or a fresh window when not one phase fits", () => {
    assert.deepEqual(plannerBudget(50, { phasePrice: 1, ceiling: 98 }), { maxPhases: 48, fresh: false });
    assert.deepEqual(plannerBudget(97.5, { phasePrice: 1, ceiling: 98 }), { maxPhases: 98, fresh: true });
    assert.deepEqual(plannerBudget(40, { phasePrice: 1, ceiling: 45 }), { maxPhases: 5, fresh: false });
  });

  it("checks a whole plan's budget as phases times the phase price", () => {
    assert.deepEqual(planBudgetCheck(80, 18, { phasePrice: 1, ceiling: 98 }), { fits: true, forecast: 18 });
    assert.deepEqual(planBudgetCheck(80, 19, { phasePrice: 1, ceiling: 98 }), { fits: false, forecast: 19, room: 18 });
  });

  it("forecasts a phase from this run's unit costs first, then earlier tickets', else 1 point", () => {
    assert.equal(phaseForecast(4, [], []), 1);
    assert.equal(phaseForecast(4, [], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
    assert.equal(phaseForecast(2, [{ phase: "P1", units: 4, delta: 4 }], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
  });

  it("pools whole-point deltas over units, and passes over a pool that reads 0", () => {
    // 1 point over 4 + 4 units, not the median of 0 and 0.25.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }, { phase: "P2", units: 4, delta: 1 }], []), 0.625);
    // This run's phases read 0: the earlier tickets' pool stands in.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 1 }, { phase: "P2", units: 2, delta: 0 }]), 1.25);
    // Every pool reads 0: 1 point, as with no history.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 0 }]), 1);
  });

  it("sums a ticket's and a queue's usage, counting unmeasured steps apart", () => {
    const q = queueOf(["alpha", "beta", "gamma"]);
    q.tickets[0]!.spent = [{ step: "planning", points: 2 }, { step: "phase P1", points: 3.25 }];
    q.tickets[1]!.spent = [{ step: "planning", points: 1 }, { step: "phase P1", points: null }];
    assert.equal(ticketSpentLine(q.tickets[0]!), "alpha used 5.3 points: planning 2.0, phase P1 3.3");
    assert.equal(ticketSpentLine(q.tickets[1]!), "beta used 1.0 points (1 step(s) unmeasured, so at least that): planning 1.0, phase P1 ?");
    assert.equal(ticketSpentLine(q.tickets[2]!), "gamma has no usage measured");
    assert.equal(queueSpentLine(q), "6.3 points (1 step(s) unmeasured, so at least that) over 2 ticket(s)");
  });

  it("names phases as conduct takes them", () => {
    assert.deepEqual(planPhases(planWith(2)), [
      { name: "P1", units: 2, wave: 2 },
      { name: "P2", units: 2, wave: 2 },
    ]);
    assert.deepEqual(
      planPhases(planWith(1, "Phase ")).map((p) => p.name),
      ["1"],
    );
  });

  it("reads a report's outcome and units in either style", () => {
    assert.equal(reportOutcome("- Outcome: DONE\n- Units: 4 (A, B)"), "DONE");
    assert.equal(reportOutcome("- **Outcome:** `PARTIAL` after U2"), "PARTIAL");
    assert.equal(reportOutcome("- Outcome: BLOCKED on U3"), "BLOCKED");
    assert.equal(reportOutcome("no outcome"), null);
    assert.equal(reportUnits("- Units: 4 (A, B)"), 4);
  });

  it("reads no outcome but DONE, PARTIAL and BLOCKED", () => {
    assert.equal(reportOutcome("- **Outcome:** `SPLIT` after U2"), null);
    assert.equal(reportOutcome("- Outcome: STOPPED"), null);
  });

  it("keeps going past another session's notes only", () => {
    const status = " M docs/meta/notes.md\n?? docs/proposals/ideas/x.md\n M docs/proposals/in-progress/p.md\n M src/a.ts\n M docs/meta/named.md";
    assert.deepEqual(blockingDirtyPaths(status, "p", "edits `docs/meta/named.md`"), ["docs/proposals/in-progress/p.md", "src/a.ts", "docs/meta/named.md"]);
  });

  it("knows which changes reach the build", () => {
    assert.equal(buildReads(["docs/meta/a.md", "README.md", "docs/proposals/x.md"]), false);
    assert.equal(buildReads(["docs/grammar/a.md"]), true);
  });

  it("queues a carryover ticket after its ticket, for the same proposal, with a fresh id", () => {
    const q = queueOf(["a", "b"]);
    assert.deepEqual(insertCarryover(q, "a", { id: "b", part: "the rest" }), { id: "b-2", proposal: "a-proposal.md", part: "the rest", status: "todo" });
    assert.deepEqual(
      q.tickets.map((e) => e.id),
      ["a", "b-2", "b"],
    );
  });
});

describe("run-queue limits file", () => {
  it("reads every limit, a missing key as null, and names what is wrong with a bad file", () => {
    assert.deepEqual(parseLimits('{"ceiling": 90, "plans": 3, "stop": true, "reload": true}'), { ceiling: 90, plans: 3, stop: true, reload: true, skipRetro: false });
    assert.deepEqual(parseLimits('{"plans": 1}'), { ceiling: null, plans: 1, stop: false, reload: false, skipRetro: false });
    assert.deepEqual(parseLimits('{"plans": 1, "stop": null}'), { ceiling: null, plans: 1, stop: false, reload: false, skipRetro: false }, "an older file's null stop");
    assert.match(parseLimits('{"plans": 1, "reload": "yes"}') as string, /reload must be true or false/);
    assert.match(parseLimits("{") as string, /^not JSON/);
    assert.deepEqual(parseLimits('{"plans": 1, "later": true}'), { ceiling: null, plans: 1, stop: false, reload: false, skipRetro: false }, "an unknown key is ignored");
    assert.match(parseLimits('{"ceiling": 0}') as string, /ceiling must be/);
    assert.match(parseLimits('{"plans": 1.5}') as string, /plans must be/);
    assert.deepEqual(parseLimits('{"plans": 0}'), { ceiling: null, plans: 0, stop: false, reload: false, skipRetro: false }, "0: no plan left in this run");
    assert.match(parseLimits('{"plans": -1}') as string, /plans must be/);
    assert.match(parseLimits('{"ceiling": 90, "stop": "after-phase"}') as string, /stop must be true or false .*set plans to 0 or 1/);
    assert.match(parseLimits('{"ceiling": null, "plans": null}') as string, /needs a limit/);
    const all: RunLimits = { ceiling: 90, plans: null, stop: false, reload: true, skipRetro: false };
    assert.deepEqual(parseLimits(formatLimits(all)), all);
  });

  it("a launch's flags replace the file, no flags keep it, and either clears the stop and the reload", () => {
    const file: RunLimits = { ceiling: 90, plans: 3, stop: true, reload: true, skipRetro: false };
    assert.deepEqual(launchLimits(file, { plans: 1 }), { ceiling: null, plans: 1, stop: false, reload: false, skipRetro: false });
    assert.deepEqual(launchLimits(file, {}), { ceiling: 90, plans: 3, stop: false, reload: false, skipRetro: false });
    assert.deepEqual(launchLimits(file, {}, true), { ceiling: 90, plans: 3, stop: true, reload: false, skipRetro: false }, "a reload keeps the stop");
    assert.equal(launchLimits(null, {}), null);
    const skipping: RunLimits = { ceiling: 90, plans: 3, stop: false, reload: false, skipRetro: true };
    assert.equal(launchLimits(skipping, {})!.skipRetro, false, "a fresh start clears skipRetro");
    assert.equal(launchLimits(skipping, { plans: 1 }, false, true)!.skipRetro, true, "--resume keeps it, flags or not");
    assert.equal(launchLimits(skipping, {}, true)!.skipRetro, true, "a reload keeps it");
    assert.equal(launchLimits({ ...skipping, skipRetro: false }, { skipRetro: true })!.skipRetro, true, "--skip-retro sets it");
    assert.equal(launchLimits(null, { plans: 1, skipRetro: true })!.skipRetro, true);
    assert.deepEqual(parseLimits('{"plans": 1, "skipRetro": true}'), { ceiling: null, plans: 1, stop: false, reload: false, skipRetro: true });
    assert.match(parseLimits('{"plans": 1, "skipRetro": "yes"}') as string, /skipRetro must be true or false/);
    assert.equal(limitsLine({ ...skipping, plans: null }), "ceiling 90%, plans no cap, retro skipped");
    assert.equal(limitsLine({ ceiling: null, plans: 2, stop: true, reload: false, skipRetro: false }, 70), "ceiling 70% (default), plans 2 left, stop asked");
    assert.equal(limitsLine({ ceiling: null, plans: 2, stop: false, reload: false, skipRetro: false }), "ceiling default (use at launch + 20, at most 98%), plans 2 left");
    assert.equal(limitsLine({ ceiling: 90, plans: null, stop: false, reload: true, skipRetro: false }), "ceiling 90%, plans no cap, reload asked");
  });

  it("--stop now sets the stop; after-phase and after-plan lower plans to 0 or 1, never raise it", () => {
    const file: RunLimits = { ceiling: 90, plans: null, stop: false, reload: false, skipRetro: false };
    assert.deepEqual(stopLimits(file, "now"), { ...file, stop: true });
    assert.deepEqual(stopLimits(file, "after-phase"), { ...file, plans: 0 });
    assert.deepEqual(stopLimits(file, "after-plan"), { ...file, plans: 1 });
    assert.deepEqual(stopLimits({ ...file, plans: 3 }, "after-plan"), { ...file, plans: 1 });
    assert.deepEqual(stopLimits({ ...file, plans: 0 }, "after-plan"), { ...file, plans: 0 });
  });
});

describe("run-queue arguments", () => {
  it("takes a queue, --resume and --ceiling, or --stop / --status", () => {
    assert.deepEqual(parseArgs(["g", "--resume", "--ceiling", "80"]), { queue: "g", mode: "run", resume: true, ceiling: 80 });
    assert.deepEqual(parseArgs(["--stop", "g"]), { queue: "g", mode: "stop", resume: false });
    assert.deepEqual(parseArgs(["g", "--stop", "after-phase"]), { queue: "g", mode: "stop", resume: false, when: "after-phase" });
    assert.deepEqual(parseArgs(["g", "--reload"]), { queue: "g", mode: "reload", resume: false });
    assert.throws(() => parseArgs(["g", "--target", "80"]), /unknown option --target/);
    assert.throws(() => parseArgs(["g", "--ceiling", "0"]), /--ceiling needs a percentage/);
    assert.deepEqual(parseArgs(["g", "--plans", "2"]), { queue: "g", mode: "run", resume: false, plans: 2 });
    assert.throws(() => parseArgs(["g", "--plans", "0"]), /--plans needs a whole number/);
    assert.throws(() => parseArgs(["g", "--plans", "1.5"]), /--plans needs a whole number/);
    assert.deepEqual(parseArgs(["g", "--skip-retro", "--resume"]), { queue: "g", mode: "run", resume: true, skipRetro: true });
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
  /** The logged processes run: `cwd log command args…`. */
  detached: string[];
  pauses: number[];
  /** The retro's exit code. */
  retroExit: number;
  /** Answers a git call before the default success, or null to fall through. */
  gitHook: ((cwd: string, args: string[]) => Git | null) | null;
  /** The limits file's text; null when there is none. */
  limits: string | null;
  /** Called after each phase with the count run so far, as the user editing the limits file mid-run. */
  afterPhase: ((count: number) => void) | null;
  /** The counts the run reported after each merge. */
  merges: number[];
  /** Answers the scripted plan check, with the count of checks so far, before the default pass; null to fall through. */
  checkHook: ((count: number) => Partial<PlanCheck> | null) | null;
  /** How often the plan check ran. */
  checks: number;
  lines: string[];
  queue(): Queue;
};

/** A limits file's text, unset limits as null. */
function limitsOf(limits: Partial<RunLimits>): string {
  return formatLimits({ ceiling: null, plans: null, stop: false, reload: false, skipRetro: false, ...limits });
}

/** A fake world: a temp main checkout, worktrees under it, agents that write plans, phases that write reports. */
function world(queue: Queue, opts: { planPhases?: number; carryover?: boolean; unitCap?: number; small?: boolean } = {}): World {
  const root = mkdtempSync(join(tmpdir(), "run-queue-"));
  const file = queueFile(root, "q");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(queue));
  // Every ticket's proposal is ready, as the queue requires before planning.
  mkdirSync(join(root, PROPOSALS_ACCEPTED_DIR), { recursive: true });
  for (const t of queue.tickets) writeFileSync(join(root, PROPOSALS_ACCEPTED_DIR, t.proposal), "# Proposal\n");
  const w: World = {
    root,
    usage: [],
    phases: [],
    agents: [],
    commits: [],
    stopAfterPhase: null,
    outcomes: [],
    detached: [],
    pauses: [],
    retroExit: 0,
    gitHook: null,
    limits: limitsOf({ ceiling: 98 }),
    afterPhase: null,
    merges: [],
    checkHook: null,
    checks: 0,
    lines: [],
    queue: () => JSON.parse(readFileSync(file, "utf8")) as Queue,
    deps: undefined as unknown as Deps,
  };
  let stop = false;
  const worktree = (id: string) => join(root, "wt", id);
  const plan = (cwd: string, id: string) => newPlanFile(cwd, id);
  w.deps = {
    root,
    queueFile: file,
    unitCap: opts.unitCap ?? 4,
    planCheck: () => ({ issues: [], notes: [], ...w.checkHook?.(w.checks++) }),
    subagents: (): SubagentSpan[] => [],
    now: () => new Date("2026-12-05T00:00:00Z"),
    log: (line) => w.lines.push(line),
    usage: (): Reading => ({ used: w.usage.length > 1 ? w.usage.shift()! : (w.usage[0] ?? 0), resetsAt: 1 }),
    worktree,
    makeWorktree: (id) => {
      mkdirSync(worktree(id), { recursive: true });
      return { ok: true, out: "" };
    },
    agent: async (launch): Promise<AgentRun> => {
      w.agents.push(launch);
      let result: unknown = null;
      if (launch.role === "planner") {
        mkdirSync(dirname(plan(launch.cwd, launch.id)), { recursive: true });
        const n = launch.prompt.includes("Trim your plan") ? 1 : (opts.planPhases ?? 2);
        writeFileSync(plan(launch.cwd, launch.id), planWith(n));
        // Only the first ticket hands back a carryover ticket, so a test queue ends.
        const carry = launch.id === "alpha" && (launch.prompt.includes("Trim your plan") || opts.carryover);
        result = { outcome: "planned", carryover: carry ? { id: `${launch.id}-rest`, part: "the rest" } : null, ...(opts.small ? { small: true } : {}) };
      }
      // A resumed launch keeps its session's id, as runAgent does.
      return { session: launch.resume ?? `s-${w.agents.length}`, exit: launch.role === "retro" ? w.retroExit : 0, result, log: "log" };
    },
    phase: async (cwd, id, phase, rest): Promise<PhaseRun> => {
      w.phases.push(`${id}:${phase}${rest ? ":rest" : ""}`);
      const outcome = w.outcomes.shift() ?? "DONE";
      const names = planPhases(readFileSync(plan(cwd, id), "utf8")).map((p) => p.name);
      // Like a conductor's consolidation: the last phase deletes the plan, any other drops its own bullet.
      if (outcome === "DONE" && phase === names[names.length - 1]) rmSync(plan(cwd, id));
      else if (outcome === "DONE") writeFileSync(plan(cwd, id), readFileSync(plan(cwd, id), "utf8").replace(new RegExp(`^- \\*\\*${phase},.*\\n`, "m"), ""));
      const report = join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`);
      mkdirSync(join(cwd, "tmp", "state", "full-runs"), { recursive: true });
      writeFileSync(report, `- Outcome: ${outcome}\n- Units: 2\n- Inefficient: none\n`);
      if (w.stopAfterPhase !== null && w.phases.length >= w.stopAfterPhase) stop = true;
      w.afterPhase?.(w.phases.length);
      return { ok: true, exit: 0, session: `p-${w.phases.length}`, report: readFileSync(report, "utf8"), line: "conduct: ok" };
    },
    git: (cwd, ...args) => {
      const hooked = w.gitHook?.(cwd, args);
      if (hooked) return hooked;
      if (args[0] === "commit") w.commits.push(args[2]!);
      if (args[0] === "merge") w.commits.push(args.join(" "));
      return { ok: true, out: "" };
    },
    npm: async () => true,
    runLogged: async (cwd, log, command, args) => {
      w.detached.push([cwd, log, command, ...args].join(" "));
      return 0;
    },
    pause: (ms) => w.pauses.push(ms),
    stopRequested: () => stop,
    limits: () => w.limits,
    writeLimits: (text) => {
      w.limits = text;
    },
    merged: (count) => w.merges.push(count),
  };
  return w;
}

describe("run-queue loop", () => {
  it("plans, checks the plan budget, runs each phase and merges, then starts the retro", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.queue().tickets[0]!.status, "done");
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.match(w.agents[0]!.prompt, /at most 88 phases/);
    assert.match(w.agents[1]!.prompt, /share of the 7-day window: alpha used .*planning/, "the retro sees what planning cost");
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha [skip-cd] run/alpha"));
  });

  it("records each step's usage, logs the ticket's total after the retro and the queue's at the end", async () => {
    const w = world(queueOf(["alpha"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // Readings: planning before/after, run, P1 before/after, P2 before/after, retro before/after, optimize before/after.
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.queue().tickets[0]!;
    assert.deepEqual(alpha.spent, [
      { step: "planning", points: 2 },
      { step: "phase P1", points: 3 },
      { step: "phase P2", points: 5 },
      { step: "retro", points: 1 },
      { step: "optimize", points: 0 },
    ]);
    assert.ok(lines.includes("run-queue: alpha used 11.0 points: planning 2.0, phase P1 3.0, phase P2 5.0, retro 1.0"));
    assert.ok(lines.includes("run-queue: alpha used 11.0 points: planning 2.0, phase P1 3.0, phase P2 5.0, retro 1.0, optimize 0.0"));
    assert.equal(lines.at(-1), "run-queue: q used 11.0 points over 1 ticket(s) in all");
  });

  it("logs each step's wall-clock time and the planner's research units", async () => {
    const w = world(queueOf(["alpha"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // The clock moves a minute at each look, so planning (from its start to its usage line) spans several.
    let minute = 0;
    w.deps.now = () => new Date(Date.UTC(2026, 11, 5, 0, minute++));
    // Spans counted from the planner's launch, which the queue passes as `since`.
    w.deps.subagents = (_cwd, session, since) => {
      if (session !== "s-1") return [];
      const at = (m: number, s = 0) => new Date(since.getTime() + (m * 60 + s) * 1000);
      return [
        { type: "Explore", description: "rule shapes", start: at(2), end: at(9, 30) },
        { type: "Explore", description: "", start: at(2, 5), end: at(7) },
      ];
    };
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(lines.some((l) => /^run-queue: alpha planning used 2\.0 points in [1-9]\d*m00s; 7d 12%$/.test(l)), "planning's line gives its time");
    const planner = lines.findIndex((l) => l.startsWith("run-queue: alpha planner finished"));
    assert.deepEqual(lines.slice(planner + 1, planner + 4), [
      "run-queue: alpha planner ran 2 subagent(s): 7m30s from the first start to the last end, the first started after 2m00s",
      'run-queue: alpha planner subagent Explore "rule shapes": started at +2m00s, ran 7m30s',
      "run-queue: alpha planner subagent Explore: started at +2m05s, ran 4m55s",
    ]);
    assert.ok(!lines.some((l) => l.startsWith("run-queue: alpha retro ran")), "an agent with no subagents adds no line");
  });

  it("reads a session's own subagents from its transcripts, leaving out earlier and nested ones", () => {
    const config = mkdtempSync(join(tmpdir(), "run-queue-config-"));
    const cwd = "/work/x/.claude/worktrees/t";
    const dir = join(config, "projects", "-work-x--claude-worktrees-t", "sess", "subagents");
    mkdirSync(dir, { recursive: true });
    const write = (id: string, meta: object, stamps: string[]) => {
      writeFileSync(join(dir, `agent-${id}.meta.json`), JSON.stringify(meta));
      writeFileSync(join(dir, `agent-${id}.jsonl`), stamps.map((t) => JSON.stringify({ type: "user", timestamp: t })).join("\n") + "\n{\"type\":\"permission\"}\n");
    };
    write("b", { agentType: "Explore", description: "second" }, ["2026-12-05T10:02:00Z", "2026-12-05T10:09:00Z"]);
    write("a", { agentType: "Explore", description: "first", spawnDepth: 1 }, ["2026-12-05T10:01:00Z", "2026-12-05T10:05:00Z"]);
    write("old", { agentType: "Explore", description: "before the launch" }, ["2026-12-05T09:00:00Z", "2026-12-05T09:30:00Z"]);
    write("deep", { agentType: "worker", description: "nested", spawnDepth: 2 }, ["2026-12-05T10:03:00Z", "2026-12-05T10:04:00Z"]);
    const was = process.env.CLAUDE_CONFIG_DIR;
    process.env.CLAUDE_CONFIG_DIR = config;
    try {
      const spans = subagentSpans(cwd, "sess", new Date("2026-12-05T10:00:00Z"));
      assert.deepEqual(
        spans.map((s) => [s.description, s.start.toISOString(), s.end.toISOString()]),
        [
          ["first", "2026-12-05T10:01:00.000Z", "2026-12-05T10:05:00.000Z"],
          ["second", "2026-12-05T10:02:00.000Z", "2026-12-05T10:09:00.000Z"],
        ],
      );
      assert.deepEqual(subagentSpans(cwd, "missing", new Date(0)), []);
    } finally {
      if (was === undefined) delete process.env.CLAUDE_CONFIG_DIR;
      else process.env.CLAUDE_CONFIG_DIR = was;
      rmSync(config, { recursive: true, force: true });
    }
  });

  it("records the step a stop ends, and logs the queue's usage so far", async () => {
    const w = world(queueOf(["alpha"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // main moved after the last phase, the rebase conflicts, and the merger (no result) hands it to the user: a stop
    // inside the rebase step.
    w.gitHook = (_cwd, args) => (w.phases.length === 2 && ((args[0] === "merge-base" && args[1] === "--is-ancestor") || args[0] === "rebase") ? { ok: false, out: "" } : null);
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21, 21, 23];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const alpha = w.queue().tickets[0]!;
    assert.match(alpha.stop!.reason, /rebase onto main needs the user/);
    assert.deepEqual(alpha.spent, [
      { step: "planning", points: 2 },
      { step: "phase P1", points: 3 },
      { step: "phase P2", points: 5 },
      { step: "retro", points: 1 },
      { step: "optimize", points: 0 },
      { step: "rebase", points: 2 },
    ]);
    assert.equal(lines.at(-1), "run-queue: q has used 13.0 points over 1 ticket(s) so far");
  });

  it("rebases onto main before a phase when main moved, with no verify, and records the step", async () => {
    const w = world(queueOf(["alpha"]));
    const calls: string[] = [];
    let verifies = 0;
    w.deps.npm = async (_cwd, script) => {
      if (script === "verify") verifies++;
      return true;
    };
    // main moves while P1 runs; the rebase before P2 catches the branch up.
    let moved = false;
    w.afterPhase = (n) => {
      if (n === 1) moved = true;
    };
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rebase") {
        calls.push(`rebase after ${w.phases.length}`);
        moved = false;
      }
      return args[0] === "merge-base" && args[1] === "--is-ancestor" && moved ? { ok: false, out: "" } : null;
    };
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(calls, ["rebase after 1"]);
    assert.equal(verifies, 0, "the next conductor's baseline takes main in");
    assert.ok(w.queue().tickets[0]!.spent!.some((e) => e.step === "rebase before phase P2"));
    assert.equal(w.queue().tickets[0]!.status, "done");
  });

  it("a conflict between phases goes to the run merger, which settles it or stops the queue", async () => {
    for (const outcome of ["rebased", "stopped"] as const) {
      const w = world(queueOf(["alpha"]));
      // main moved during P1, and the plain rebase before P2 conflicts.
      w.gitHook = (_cwd, args) =>
        w.phases.length === 1 && ((args[0] === "merge-base" && args[1] === "--is-ancestor") || (args[0] === "rebase" && args[1] === "main")) ? { ok: false, out: "" } : null;
      const agent = w.deps.agent;
      w.deps.agent = async (launch) => (launch.role === "run-merger" ? { session: "m", exit: 0, result: { outcome, note: "both sides changed X" }, log: "log" } : agent(launch));
      w.usage = [10];
      const code = await new QueueRun(w.deps, { resume: false }).run();
      if (outcome === "rebased") {
        assert.equal(code, 0);
        assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
      } else {
        assert.equal(code, 3);
        assert.deepEqual(w.phases, ["alpha:P1"]);
        assert.match(w.queue().tickets[0]!.stop!.reason, /rebase onto main needs the user: both sides changed X/);
      }
    }
  });

  it("never rebases before a partial phase's rest, and waits while the worktree has uncommitted changes", async () => {
    const w = world(queueOf(["alpha"]));
    const rebases: number[] = [];
    // main moved from the start; P1 is partial, so its rest runs on the old base; a dirty tree defers the next one.
    w.outcomes = ["PARTIAL"];
    let dirtyOnce = true;
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rebase") rebases.push(w.phases.length);
      if (args[0] === "status" && args[1] === "--porcelain" && w.phases.length === 0 && dirtyOnce) {
        dirtyOnce = false;
        return { ok: true, out: " M docs/meta/doc-style.md" };
      }
      return args[0] === "merge-base" && args[1] === "--is-ancestor" ? { ok: false, out: "" } : null;
    };
    w.usage = [10];
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases.slice(0, 3), ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    // Deferred before P1, none before P1's rest, then before P2, and the end-of-run rebase.
    assert.deepEqual(rebases, [2, 3]);
  });

  it("queues the planner's carryover ticket as the next ticket", async () => {
    const w = world(queueOf(["alpha"]), { carryover: true });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.queue().tickets.map((e) => `${e.id}:${e.status}`),
      ["alpha:done", "alpha-rest:done"],
    );
    const rest = w.queue().tickets[1]!;
    assert.equal(rest.proposal, "alpha-proposal.md");
    assert.equal(rest.part, "the rest");
    const restPrompt = w.agents.find((a) => a.role === "planner" && a.id === "alpha-rest")!.prompt;
    assert.match(restPrompt, /alpha-proposal\.md`, the part to plan: the rest/);
  });

  it("trims a plan that does not fit once, then runs the part that does", async () => {
    const w = world(queueOf(["alpha"]), { planPhases: 3 });
    // Planning sees 10%; by the plan budget check other work has taken the window to 96%: room for 2 phases, not 3.
    // Readings: planning before/after, run, trim before/after, run, phase before, then 97.5 after it.
    w.usage = [10, 96, 96, 96, 96, 96, 96, 97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const [alpha, rest] = w.queue().tickets;
    assert.equal(rest!.id, "alpha-rest");
    assert.match(w.agents.find((a) => a.tag === "trim")!.prompt, /at most 2 phases/);
    // The trimmed plan has one phase, which ran; the carryover ticket then plans for a fresh window and stops at the check.
    assert.equal(alpha!.status, "done");
    assert.match(rest!.stop!.reason, /^window:/);
  });

  it("stops at the window after planning, keeps the plan, and runs it on --resume", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    let ticket = w.queue().tickets[0]!;
    assert.equal(ticket.status, "planned");
    assert.match(ticket.stop!.reason, /^window: 2 phase\(s\) forecast at 2 points/);
    assert.match(w.agents[0]!.prompt, /plan for a fresh window/);
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a stopped ticket waits for --resume");
    w.usage = [5];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    ticket = w.queue().tickets[0]!;
    assert.equal(ticket.status, "done");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("tells the planner the unit cap, and sends a plan over it back to the planner", async () => {
    const ok = world(queueOf(["alpha"]));
    ok.usage = [10];
    assert.equal(await new QueueRun(ok.deps, { resume: false }).run(), 0);
    for (const a of ok.agents.filter((a) => a.role !== "retro")) assert.match(a.prompt, /wave may hold at most 4 units, the machine's `MAX_WORKERS`/);
    const w = world(queueOf(["alpha"]), { unitCap: 1 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "planner"],
    );
    assert.match(w.agents[1]!.prompt, /- phase P1 runs 2 units at once, over this machine's unit cap of 1/);
    assert.match(w.queue().tickets[0]!.stop!.reason, /still fails the plan check after one revision: phase P1 runs 2 units/);
  });

  it("the planner revises by going on with the session that wrote the plan, recorded once", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.checkHook = (count) => (count === 0 ? { issues: ["unit B1 (phase 1): cite x.md#gone: no such section"], notes: ["`src/gone.ts` is not in the worktree"] } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.agents.filter((a) => a.id === "alpha" && a.role !== "retro");
    assert.deepEqual(
      alpha.map((a) => `${a.role}:${a.tag ?? ""}:${a.resume ?? ""}`),
      ["planner::", "planner:revise:s-1"],
    );
    assert.equal(w.checks, 2, "the revised plan is checked again");
    const revise = alpha[1]!.prompt;
    assert.match(revise, /The queue's plan check, a script .*found issues in your plan/);
    assert.match(revise, /- unit B1 \(phase 1\): cite x\.md#gone/);
    assert.match(revise, /- `src\/gone\.ts` is not in the worktree/, "a note goes to the planner beside an issue");
    assert.match(revise, /alpha-planner-revise\.json/);
    assert.doesNotMatch(revise, /Standing request/, "the resumed session has the ticket already");
    const sessions = w.queue().tickets[0]!.sessions ?? [];
    assert.equal(sessions.filter((s) => s === "s-1").length, 1);
  });

  it("a resumed agent launch passes --resume in place of a new session id", () => {
    const launch: AgentLaunch = { role: "planner", id: "p", model: "opus", effort: "high", prompt: "go", cwd: "/wt" };
    const fresh = agentArgs(launch, "new-id");
    assert.deepEqual(fresh.slice(-2), ["--session-id", "new-id"]);
    const resumed = agentArgs({ ...launch, resume: "old-id" }, "old-id");
    assert.deepEqual(resumed.slice(-2), ["--resume", "old-id"]);
    assert.ok(!resumed.includes("--session-id"));
  });

  it("refuses to run a planned phase over this machine's unit cap", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.queue().tickets[0]!.status, "planned");
    w.usage = [5];
    assert.equal(await new QueueRun({ ...w.deps, unitCap: 1 }, { resume: true }).run(), 3);
    assert.deepEqual(w.phases, []);
    assert.match(w.queue().tickets[0]!.stop!.reason, /^phase P1 runs 2 units at once, over this machine's unit cap of 1 .*; run it where MAX_WORKERS is at least 2/);
  });

  it("the limits file's ceiling is the run's ceiling", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [49.5];
    w.limits = limitsOf({ ceiling: 50 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /ceiling 50%/);
  });

  it("the limits file's plans stops after that many merges without recording a stop", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    w.usage = [10];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    let [alpha, beta] = w.queue().tickets;
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
    assert.deepEqual(w.merges, [1]);
    assert.equal((parseLimits(w.limits!) as RunLimits).plans, 0, "the merge is counted off the file");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "with no plan left the run ends at once");
    assert.equal(w.queue().tickets[1]!.status, "todo");
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "the next run takes the next plan");
    [, beta] = w.queue().tickets;
    assert.equal(beta!.status, "done");
  });

  it("the plan budget check wins over plans", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    w.usage = [97.5];
    w.limits = limitsOf({ plans: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /^window:/);
    assert.deepEqual(w.phases, []);
  });

  it("a graceful stop finishes the running phase and starts no new one", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const ticket = w.queue().tickets[0]!;
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(ticket.phase, "P2");
    assert.equal(ticket.rest, false);
    assert.match(ticket.stop!.reason, /stopped on request, before phase P2/);
    assert.ok(existsSync(join(runStateDir(join(w.root, "wt", "alpha"), "alpha"), "alpha-phase-P1.md")));
  });

  it("logs what is left of the queue after each phase, a partial phase counting as left, and the plans limit", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.limits = limitsOf({ plans: 1 });
    w.outcomes = ["PARTIAL", "DONE", "DONE"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      lines.filter((l) => l.startsWith("run-queue: left:")),
      [
        "run-queue: left: 2 phase(s) of alpha; 1 plan(s) after it (1 not planned yet); the plans limit ends this run after alpha",
        "run-queue: left: 1 phase(s) of alpha; 1 plan(s) after it (1 not planned yet); the plans limit ends this run after alpha",
        "run-queue: left: 0 phase(s) of alpha; 1 plan(s) after it (1 not planned yet); the plans limit ends this run after alpha",
      ],
    );
  });

  it("a graceful stop lets a partial phase finish its rest", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.queue().tickets[0]!.phase, "P2");
  });

  it("a reload ends the run before the next phase with no stop recorded, and the next run starts that phase", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    let ticket = w.queue().tickets[0]!;
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(ticket.status, "running");
    assert.equal(ticket.phase, "P2");
    assert.equal(ticket.stop, undefined);
    assert.ok(!w.commits.some((c) => c.includes("stopped")), "a reload commits no stop");
    w.afterPhase = null;
    w.limits = limitsOf({ ceiling: 98 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    ticket = w.queue().tickets[0]!;
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(ticket.status, "done");
  });

  it("a reload lets a partial phase finish its rest", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.queue().tickets[0]!.phase, "P2");
  });

  it("a reload between tickets starts nothing, and a stopped ticket still waits for --resume", async () => {
    const w = world(queueOf(["alpha"]));
    w.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.agents, []);
    assert.equal(w.queue().tickets[0]!.status, "todo");
    const stopped = queueOf(["alpha"]);
    stopped.tickets[0]!.stop = { reason: "window", at: "2026-12-05T00:00:00Z" };
    const s = world(stopped);
    s.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), 3);
  });

  it("each merge counts down the file's plans, keeping the user's other limits, so a reload carries the count", async () => {
    const w = world(queueOf(["alpha", "beta", "gamma"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 95, plans: 2 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 90, plans: 2 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false, merged: 1 }).run(), 0);
    assert.deepEqual(
      w.queue().tickets.map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.deepEqual(w.merges, [2, 3], "the merged count still runs on from before the reload");
    assert.deepEqual(parseLimits(w.limits!), { ceiling: 90, plans: 0, stop: false, reload: false, skipRetro: false });
    assert.ok(lines.includes("run-queue: plans limit: 1 more plan(s) may merge in this run"));
    assert.ok(lines.includes("run-queue: 3 plan(s) merged, no plan left in the plans limit; gamma is next"));
  });

  it("a BLOCKED phase stops the queue, and --resume runs the rest of it", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /phase P1 BLOCKED/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
  });

  it("refuses a ticket whose proposal is not ready, before planning, and plans it once it is", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    mkdirSync(join(w.root, PROPOSALS_DRAFT_DIR), { recursive: true });
    renameSync(join(w.root, PROPOSALS_ACCEPTED_DIR, "alpha-proposal.md"), join(w.root, PROPOSALS_DRAFT_DIR, "alpha-proposal.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /the proposal `alpha-proposal\.md` is not in docs\/proposals\/accepted\/ \(it is in docs\/proposals\/draft\/\)/);
    rmSync(join(w.root, PROPOSALS_DRAFT_DIR, "alpha-proposal.md"));
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /alpha-proposal\.md` is not in .*no proposal folder has it/);
    assert.deepEqual(w.agents, []);
    writeFileSync(join(w.root, PROPOSALS_ACCEPTED_DIR, "alpha-proposal.md"), "# Proposal\n");
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(w.queue().tickets[0]!.status, "done");
  });

  it("with no ceiling the run's ceiling is its default: 98 when not given", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [97.5];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /ceiling 98%/);
  });

  it("the default ceiling fixed at launch binds while the limits file sets none", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [45];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false, defaultCeiling: 40 }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /ceiling 40%/);
  });

  it("the default ceiling is the use at launch plus 20, at most 98, and 98 with no reading", () => {
    assert.equal(defaultCeiling(30), 50);
    assert.equal(defaultCeiling(80), 98);
    assert.equal(defaultCeiling(null), 98);
  });

  it("a ceiling lowered mid-plan stops the run at its next phase", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10, 10, 10, 10, 20, 20];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 20 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.match(w.queue().tickets[0]!.stop!.reason, /^phase budget check: .*phase P2.*; ceiling 20%$/);
  });

  it("plans 0 ends the run before the next phase, even of a partial one's rest, with no stop; the next launch goes on there", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, plans: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    const ticket = w.queue().tickets[0]!;
    assert.equal(ticket.stop, undefined);
    assert.equal(ticket.phase, "P2");
    w.afterPhase = null;
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    assert.equal(w.queue().tickets[0]!.status, "done");
  });

  it("stop in the limits file stops before the next step, even one that is not a phase", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, stop: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /stop in the limits file\), before the retro/);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
  });

  it("plans 1 lets the running plan merge, then exits 0 with no stop recorded", async () => {
    const w = world(queueOf(["alpha", "beta"]));
    w.usage = [10];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 98, plans: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const [alpha, beta] = w.queue().tickets;
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
  });

  it("plans raised mid-run takes another plan; a bad limits file is logged and the last good limits stand", async () => {
    const w = world(queueOf(["alpha", "beta", "gamma"]));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ plans: 1 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ plans: 2 });
      if (n === 3) w.limits = "{ plans: 3 ";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.queue().tickets.map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.ok(lines.includes("run-queue: limits: ceiling 98% (default), plans 2 left"));
    // alpha's merge wrote plans 1; the bad file is left as it is, and beta's merge counts off the last good limits.
    assert.ok(lines.some((l) => /^run-queue: the limits file is not usable \(not JSON .*\); keeping ceiling 98% \(default\), plans 1 left$/.test(l)));
    assert.equal(w.limits, "{ plans: 3 ");
  });

  it("a planner that meets a user decision stops the queue before the plan check", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      // The planner writes the decision into the proposal in its worktree and moves nothing.
      mkdirSync(join(launch.cwd, PROPOSALS_ACCEPTED_DIR), { recursive: true });
      writeFileSync(join(launch.cwd, PROPOSALS_ACCEPTED_DIR, "alpha-proposal.md"), "# Proposal\n\n## Open decisions\n\nwhich spelling\n");
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /blocking decision .*draft\/alpha-proposal\.md` on main.*which spelling/);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      [],
    );
    // On main, the proposal is in draft/ with the planner's Open decisions, in a commit of its own.
    assert.equal(existsSync(join(w.root, PROPOSALS_ACCEPTED_DIR, "alpha-proposal.md")), false);
    assert.match(readFileSync(join(w.root, PROPOSALS_DRAFT_DIR, "alpha-proposal.md"), "utf8"), /Open decisions\n\nwhich spelling/);
    assert.ok(w.commits.some((c) => /alpha-proposal\.md waits on a user decision, moved to draft/.test(c)));
    // The resumed queue refuses to plan it again until the user moves it back.
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.queue().tickets[0]!.stop!.reason, /is not in .*accepted\/ \(it is in .*draft\/\)/);
  });

  it("issues that outlast the one revision stop the queue; a note alone holds nothing back", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.checkHook = () => ({ issues: ["unit B1 (phase 1): no May edit line"] });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => `${a.role}:${a.tag ?? ""}`),
      ["planner:", "planner:revise"],
    );
    assert.match(w.queue().tickets[0]!.stop!.reason, /still fails the plan check after one revision: unit B1 \(phase 1\): no May edit line/);
    const noted = world(queueOf(["alpha"]));
    noted.usage = [10];
    noted.checkHook = () => ({ notes: ["`src/new.ts` is not in the worktree"] });
    assert.equal(await new QueueRun(noted.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      noted.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.ok(noted.lines.includes("run-queue: alpha plan check note: `src/new.ts` is not in the worktree"));
  });

  it("a plan with more phases than its budget goes back to the planner", async () => {
    const w = world(queueOf(["alpha"]), { planPhases: 3 });
    // 96% of a 98% ceiling leaves room for two phases; the fake planner writes three both times.
    w.usage = [96];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.agents[1]!.prompt, /- the plan has 3 phases, over the budget of 2/);
    assert.match(w.queue().tickets[0]!.stop!.reason, /still fails the plan check after one revision: the plan has 3 phases/);
  });

  it("a small ticket's one phase runs with no plan budget check", async () => {
    const w = world(queueOf(["alpha"]), { planPhases: 1, small: true });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.ok(w.commits.some((c) => /planned alpha: 1 phase\(s\), a small ticket/.test(c)));
    assert.ok(w.lines.some((l) => /alpha is a small ticket: its one phase runs with no plan budget check/.test(l)));
    assert.ok(!w.lines.some((l) => /alpha plan budget ok/.test(l)));
    assert.match(w.agents[0]!.prompt, /"small": true \| false/);
  });

  it("a plan called small that has two phases, or hands work back, gets the plan budget check", async () => {
    const two = world(queueOf(["alpha"]), { planPhases: 2, small: true });
    two.usage = [10];
    assert.equal(await new QueueRun(two.deps, { resume: false }).run(), 0);
    assert.ok(two.lines.some((l) => /alpha plan budget ok: 2 phase\(s\)/.test(l)));
    const carried = world(queueOf(["alpha"]), { planPhases: 1, small: true, carryover: true });
    carried.usage = [10];
    assert.equal(await new QueueRun(carried.deps, { resume: false }).run(), 0);
    assert.ok(carried.lines.some((l) => /alpha plan budget ok: 1 phase\(s\)/.test(l)));
    assert.ok(carried.lines.some((l) => /alpha-rest is a small ticket/.test(l)), "the carryover ticket hands nothing back, so it is small");
  });
});

describe("run-queue and the optimize launcher", () => {
  it("runs npm run optimize and waits for it after a retro that exits 0, and none after one that fails", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.detached, [`${join(w.root, "wt", "alpha")} ${join(w.root, "tmp", "logs", "queue", "optimize-alpha.log")} npm run -s optimize -- --in-place alpha`]);
    const failed = world(queueOf(["alpha"]));
    failed.usage = [10];
    failed.retroExit = 1;
    assert.equal(await new QueueRun(failed.deps, { resume: false }).run(), 0);
    assert.deepEqual(failed.detached, []);
  });

  it("skips the retro and the optimize while the limits file's skipRetro is set, and still merges", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, skipRetro: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, []);
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro in the limits file)"));
    assert.equal(w.queue().tickets[0]!.status, "done");
  });

  it("retries a main-checkout git write while another process holds index.lock", async () => {
    const w = world(queueOf(["alpha"]));
    w.usage = [10];
    let locked = 1;
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root || args[0] !== "merge" || locked === 0) return null;
      locked--;
      return { ok: false, out: `fatal: Unable to create '${w.root}/.git/index.lock': File exists.` };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.pauses, [INDEX_LOCK_PAUSE_MS]);
    assert.equal(w.queue().tickets[0]!.status, "done");
  });

  it("--status lists the ledger's open opportunities, or none", () => {
    const dir = mkdtempSync(join(tmpdir(), "run-queue-ledger-"));
    const ledger = join(dir, "optimization-ledger.md");
    const opportunity = (key: string, status: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", `- **Status:** ${status}`, ""].join("\n");
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads", "open"), opportunity("old-cause", "done"), "## Entries", ""].join("\n"));
    const lines = statusLines(queueOf(["alpha"]), ledger);
    assert.deepEqual(lines.slice(0, 2), ["alpha: todo", "planner opus/high"]);
    assert.equal(lines[2], "opportunities:");
    assert.equal(lines.length, 4);
    assert.match(lines[3]!, /^ {2}slow-reads: 2% per run; fix size: small; notified: none$/);
    assert.deepEqual(statusLines(queueOf(["alpha"]), join(dir, "missing.md")).slice(2), ["opportunities: none"]);
  });
});

describe("run-queue prompts", () => {
  const args = {
    queueFile: "q.json",
    previous: null,
    settings: { standingRequest: { date: "2026-12-04", text: "plan and run every ticket" }, phasePrice: 1, ceiling: 98 },
    unitCap: 4,
    ask: { mode: "plan" as const, maxPhases: 3, fresh: false },
    cwd: "/wt",
    result: "/wt/r.json",
  };

  it("names the proposal file and the part, and how to hand back a user decision", () => {
    const prompt = plannerPrompt({ ...args, ticket: { id: "pronouns", proposal: "grammar-tables", part: "the pronoun family" } });
    assert.match(prompt, /grammar-tables\.md`, the part to plan: the pronoun family/);
    assert.match(prompt, /pronouns\.md/);
    assert.match(prompt, /Open decisions\*\* in `[^`]*accepted\/`, leave the file uncommitted/);
    assert.match(prompt, /The queue moves the proposal to `[^`]*draft\/` on `main`/);
    assert.match(prompt, /"outcome": "blocked"/);
    assert.match(prompt, /"carryover"/);
    assert.match(plannerPrompt({ ...args, ticket: { id: "p", proposal: "x.md" } }), /x\.md`, the whole of it/);
  });
});
