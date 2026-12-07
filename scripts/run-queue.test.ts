import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import { loadBacklog, next, readStory, readStoryState, writeStory, writeStoryState, type Story, type StoryState } from "./lib/backlog.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, newPlanFile, runStateDir, STORIES_DIR, storyFile, storyStateFile } from "./lib/plan-paths.ts";
import type { PlanCheck } from "./lib/plan-check.ts";
import { agentArgs, type AgentLaunch, type AgentRun, type Git, type PhaseRun, type Reading, type SubagentSpan } from "./lib/run-queue-procs.ts";
import { plannerPrompt } from "./lib/run-queue-prompts.ts";
import {
  backlogSpentLine,
  blockingDirtyPaths,
  buildReads,
  defaultCeiling,
  phaseForecast,
  planPhases,
  plannerBudget,
  reportOutcome,
  reportUnits,
  planBudgetCheck,
  remainingLine,
  storySpentLine,
  writeCarryover,
} from "./lib/run-queue-state.ts";
import { ledgerFile } from "./lib/run-queue-standing.ts";
import { formatSettings, NO_STANDING, parseSettings, settingsPath, type QueueSettings, type RunLimits, type StandingKeys } from "./lib/run-queue-settings.ts";
import { askReload, askStop, launchRefusal, lockPath, readLock, takeLock, USAGE, writeLock } from "./lib/runner-lock.ts";
import { INDEX_LOCK_PAUSE_MS, QueueRun, RELOAD_EXIT, statusLines, type Deps } from "./run-queue.ts";
import { parseArgs } from "./lib/run-queue-args.ts";

function planWith(phases: number, prefix = "P"): string {
  const bullets = Array.from({ length: phases }, (_, i) => `- **${prefix}${i + 1}, part ${i + 1} (wave: U${i + 1}a, U${i + 1}b).** Text.`);
  const units = Array.from({ length: phases }, (_, i) => `**U${i + 1}a one.** proposal-worker, opus, high.\n\n**U${i + 1}b two.** proposal-worker, opus, high.`);
  return `# Plan\n\n**Status:** READY\n\n## Implementation plan\n\n### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${units.join("\n\n")}\n`;
}

/** The standing settings a test world's settings file holds. */
function settingsOf(extra: Partial<QueueSettings> = {}): QueueSettings {
  return {
    planner: { model: "opus", effort: "high" },
    checker: { model: "opus", effort: "high" },
    phasePrice: 1,
    ...extra,
  };
}

/** A todo story in its own epic `<id>-epic.md`, priority 1, unless `front` says otherwise. */
function storyOf(id: string, front: Partial<Story> = {}): Story {
  return { id, status: "todo", epic: `${id}-epic.md`, priority: 1, after: [], related: [], size: null, defer_until: null, body: `The part ${id} covers.\n`, ...front };
}

/** A temp checkout holding the given stories. */
function backlogRoot(stories: Story[]): string {
  const root = mkdtempSync(join(tmpdir(), "run-queue-"));
  for (const s of stories) writeStory(root, s);
  return root;
}

/** Writes epic `name` in `dir`, with a **Priority:** line when `priority` is a number. */
function writeEpic(root: string, name: string, priority: number | null, dir = EPICS_READY_DIR): void {
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, dir, name), `# Epic\n\n**Status:** READY\n${priority === null ? "" : `**Priority:** ${priority}\n`}\n## Open decisions\n\nnone\n`);
}

describe("run-queue state", () => {
  it("says what is left: the current plan's phases, then the stories the runner would take after it", () => {
    assert.equal(remainingLine([{ phases: ["P1", "P2", "P3"], phase: "P2" }, {}], "b", 1), "left: 1 phase(s) of b; 2 stories after it (1 planned with 2 phase(s), 1 not planned yet)");
    assert.equal(remainingLine([{}], "b", 0, "; x"), "left: 0 phase(s) of b; 1 story after it (1 not planned yet); x");
    assert.equal(remainingLine([], "a", 2), "left: 2 phase(s) of a; no story after it");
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

  it("forecasts a phase from this run's unit costs first, then earlier stories', else 1 point", () => {
    assert.equal(phaseForecast(4, [], []), 1);
    assert.equal(phaseForecast(4, [], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
    assert.equal(phaseForecast(2, [{ phase: "P1", units: 4, delta: 4 }], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
  });

  it("pools whole-point deltas over units, and passes over a pool that reads 0", () => {
    // 1 point over 4 + 4 units, not the median of 0 and 0.25.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }, { phase: "P2", units: 4, delta: 1 }], []), 0.625);
    // This run's phases read 0: the earlier stories' pool stands in.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 1 }, { phase: "P2", units: 2, delta: 0 }]), 1.25);
    // Every pool reads 0: 1 point, as with no history.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 0 }]), 1);
  });

  it("sums a story's and the backlog's usage, counting unmeasured steps apart", () => {
    const alpha = { id: "alpha", spent: [{ step: "planning", points: 2 }, { step: "phase P1", points: 3.25 }] };
    const beta = { id: "beta", spent: [{ step: "planning", points: 1 }, { step: "phase P1", points: null }] };
    assert.equal(storySpentLine(alpha), "alpha used 5.3 points: planning 2.0, phase P1 3.3");
    assert.equal(storySpentLine(beta), "beta used 1.0 points (1 step(s) unmeasured, so at least that): planning 1.0, phase P1 ?");
    assert.equal(storySpentLine({ id: "gamma" }), "gamma has no usage measured");
    assert.equal(backlogSpentLine([alpha, beta, {}]), "6.3 points (1 step(s) unmeasured, so at least that) over 2 stories");
    assert.equal(backlogSpentLine([alpha]), "5.3 points over 1 story");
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
    const status = " M docs/meta/notes.md\n?? docs/backlog/ideas/x.md\n M docs/backlog/epics/ready/p.md\n M src/a.ts\n M docs/meta/named.md";
    assert.deepEqual(blockingDirtyPaths(status, "p", "edits `docs/meta/named.md`"), ["docs/backlog/epics/ready/p.md", "src/a.ts", "docs/meta/named.md"]);
  });

  it("knows which changes reach the build", () => {
    assert.equal(buildReads(["docs/meta/a.md", "README.md", "docs/backlog/x.md"]), false);
    assert.equal(buildReads(["docs/grammar/a.md"]), true);
  });

  it("writes a carryover story after its parent, in the parent's epic and priority, with a fresh id", () => {
    const parent = storyOf("a", { epic: "e.md", priority: 2 });
    const root = backlogRoot([parent, storyOf("b")]);
    const { story, files } = writeCarryover(root, parent, { id: "b", part: "the rest" });
    assert.equal(story.id, "b-2");
    assert.deepEqual(files, [`${STORIES_DIR}/b-2.md`], "a carryover writes its story file alone");
    const written = readStory(root, "b-2");
    assert.deepEqual(
      [written.status, written.epic, written.priority, written.after, written.from, written.body],
      ["todo", "e.md", 2, ["a"], "a", "the rest\n"],
    );
  });

  it("gives a lone parent's carryover no epic, and its Design authority line", () => {
    const parent = storyOf("solo", { epic: null, priority: 1.5, body: "Fix the brief's cite messages.\n\n**Design authority:** `brief.ts`\n" });
    const root = backlogRoot([parent]);
    const { story } = writeCarryover(root, parent, { id: "solo-rest", part: "the second half" });
    assert.deepEqual([story.epic, story.priority], [null, 1.5]);
    assert.equal(readStory(root, "solo-rest").body, "the second half\n\n**Design authority:** `brief.ts`\n");
  });
});

describe("run-queue arguments", () => {
  it("takes --resume and --ceiling, or --stop / --reload / --status, and no queue name", () => {
    assert.deepEqual(parseArgs([]), { mode: "run", resume: false });
    assert.deepEqual(parseArgs(["--resume", "--ceiling", "80"]), { mode: "run", resume: true, ceiling: 80 });
    assert.deepEqual(parseArgs(["--stop"]), { mode: "stop", resume: false });
    assert.deepEqual(parseArgs(["--stop", "after-phase"]), { mode: "stop", resume: false, when: "after-phase" });
    assert.deepEqual(parseArgs(["--reload"]), { mode: "reload", resume: false });
    assert.deepEqual(parseArgs(["--status"]), { mode: "status", resume: false });
    assert.throws(() => parseArgs(["g"]), /the runner takes no queue name \(there is one queue, the product backlog\): g/);
    assert.throws(() => parseArgs(["--target", "80"]), /unknown option --target/);
    assert.throws(() => parseArgs(["--ceiling", "0"]), /--ceiling needs a percentage/);
    assert.deepEqual(parseArgs(["--plans", "2"]), { mode: "run", resume: false, plans: 2 });
    assert.throws(() => parseArgs(["--plans", "0"]), /--plans needs a whole number/);
    assert.throws(() => parseArgs(["--plans", "1.5"]), /--plans needs a whole number/);
    assert.throws(() => parseArgs(["--fast"]), /unknown option/);
  });

  it("takes the standing settings' flags", () => {
    assert.deepEqual(parseArgs(["--phase-price", "2", "--planner", "fable/high", "--checker", "opus/medium"]), {
      mode: "run",
      resume: false,
      phasePrice: 2,
      planner: { model: "fable", effort: "high" },
      checker: { model: "opus", effort: "medium" },
    });
    assert.throws(() => parseArgs(["--phase-price", "0"]), /--phase-price needs a positive number/);
    assert.throws(() => parseArgs(["--planner", "fable"]), /--planner needs MODEL\/EFFORT/);
  });
});

type World = {
  deps: Deps;
  root: string;
  usage: number[];
  phases: string[];
  agents: AgentLaunch[];
  commits: string[];
  /** Every git call in the main checkout, as its arguments. */
  mainGit: string[][];
  stopAfterPhase: number | null;
  outcomes: string[];
  /** Appended to each phase report the fake conductor writes, as its `## Open decisions` section. */
  reportBody: string;
  /** The logged processes run: `cwd log command args…`. */
  detached: string[];
  pauses: number[];
  /** The retro's exit code. */
  retroExit: number;
  /** Answers a git call before the default success, or null to fall through. */
  gitHook: ((cwd: string, args: string[]) => Git | null) | null;
  /** The settings file's text; null when there is none. */
  limits: string | null;
  /** Called after each phase with the count run so far, as the user editing the settings file mid-run. */
  afterPhase: ((count: number) => void) | null;
  /** The story ids the run reported after each merge. */
  merges: string[];
  /** Each story the run said it works on, and null each time it was done with one. */
  storyMarks: (string | null)[];
  /** Answers the scripted plan check, with the count of checks so far, before the default pass; null to fall through. */
  checkHook: ((count: number) => Partial<PlanCheck> | null) | null;
  /** How often the plan check ran. */
  checks: number;
  lines: string[];
  /** Story `id`'s file and its state file, as one object. */
  story(id: string): Story & StoryState;
  /** Every story, by id, as `story` reads it. */
  stories(): (Story & StoryState)[];
};

/** A settings file's text: the world's standing settings (`settingsOf(standing)`), and the limits given, unset limits as null. */
function limitsOf(limits: Partial<RunLimits>, standing: Partial<StandingKeys> = {}): string {
  return formatSettings({ ...settingsOf(), ...standing, ceiling: null, plans: null, stop: false, reload: false, skipRetro: false, ...limits });
}

type WorldOptions = { planPhases?: number; carryover?: boolean; unitCap?: number; small?: boolean; settings?: Partial<StandingKeys> };

/**
 * A fake world: a temp main checkout whose backlog holds story `ids[i]` in epic `<id>-epic.md` (in ready/, priority
 * i + 1); worktrees under it, agents that write plans, phases that write reports.
 */
function world(ids: string[], opts: WorldOptions = {}): World {
  const root = backlogRoot(ids.map((id) => storyOf(id)));
  ids.forEach((id, i) => writeEpic(root, `${id}-epic.md`, i + 1));
  const read = (id: string) => ({ ...readStory(root, id), ...readStoryState(root, id) });
  const w: World = {
    root,
    usage: [],
    phases: [],
    agents: [],
    commits: [],
    mainGit: [],
    stopAfterPhase: null,
    outcomes: [],
    reportBody: "",
    detached: [],
    pauses: [],
    retroExit: 0,
    gitHook: null,
    limits: limitsOf({ ceiling: 98 }, opts.settings),
    afterPhase: null,
    merges: [],
    storyMarks: [],
    checkHook: null,
    checks: 0,
    lines: [],
    story: read,
    stories: () => loadBacklog(root).stories.map((s) => read(s.id)),
    deps: undefined as unknown as Deps,
  };
  let stop = false;
  const worktree = (id: string) => join(root, "wt", id);
  const plan = (cwd: string, id: string) => newPlanFile(cwd, id);
  w.deps = {
    root,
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
        // Only the first story hands back a carryover story, so a test backlog ends.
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
      writeFileSync(report, `- Outcome: ${outcome}\n- Units: 2\n- Inefficient: none\n${w.reportBody}`);
      if (w.stopAfterPhase !== null && w.phases.length >= w.stopAfterPhase) stop = true;
      w.afterPhase?.(w.phases.length);
      return { ok: true, exit: 0, session: `p-${w.phases.length}`, report: readFileSync(report, "utf8"), line: "conduct: ok" };
    },
    git: (cwd, ...args) => {
      const hooked = w.gitHook?.(cwd, args);
      if (hooked) return hooked;
      if (cwd === root) w.mainGit.push(args);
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
    merged: (id) => w.merges.push(id),
    story: (id) => w.storyMarks.push(id),
  };
  return w;
}

/** Adds lone story `id` to the world's backlog, with a Design authority line. */
function addLone(w: World, id: string, priority: number | null): void {
  writeStory(w.root, storyOf(id, { epic: null, priority, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n` }));
}

describe("run-queue loop", () => {
  it("plans, checks the plan budget, runs each phase and merges, then starts the retro", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.match(w.agents[0]!.prompt, /at most 88 phases/);
    assert.match(w.agents[1]!.prompt, /share of the 7-day window: alpha used .*planning/, "the retro sees what planning cost");
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha [skip-cd] run/alpha"));
  });

  it("records each step's usage, logs the story's total after the retro and the backlog's at the end", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // Readings: planning before/after, run, P1 before/after, P2 before/after, retro before/after, optimize before/after.
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.story("alpha");
    assert.deepEqual(alpha.spent, [
      { step: "planning", points: 2 },
      { step: "phase P1", points: 3 },
      { step: "phase P2", points: 5 },
      { step: "retro", points: 1 },
      { step: "optimize", points: 0 },
    ]);
    assert.ok(lines.includes("run-queue: alpha used 11.0 points: planning 2.0, phase P1 3.0, phase P2 5.0, retro 1.0"));
    assert.ok(lines.includes("run-queue: alpha used 11.0 points: planning 2.0, phase P1 3.0, phase P2 5.0, retro 1.0, optimize 0.0"));
    assert.equal(lines.at(-1), "run-queue: the backlog used 11.0 points over 1 story in all");
  });

  it("records the step a stop ends, and logs the backlog's usage so far", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // main moved after the last phase, the rebase conflicts, and the merger (no result) hands it to the user: a stop
    // inside the rebase step.
    w.gitHook = (_cwd, args) => (w.phases.length === 2 && ((args[0] === "merge-base" && args[1] === "--is-ancestor") || args[0] === "rebase") ? { ok: false, out: "" } : null);
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21, 21, 23];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const alpha = w.story("alpha");
    assert.match(alpha.stop!.reason, /rebase onto main needs the user/);
    assert.deepEqual(alpha.spent, [
      { step: "planning", points: 2 },
      { step: "phase P1", points: 3 },
      { step: "phase P2", points: 5 },
      { step: "retro", points: 1 },
      { step: "optimize", points: 0 },
      { step: "rebase", points: 2 },
    ]);
    assert.equal(lines.at(-1), "run-queue: the backlog has used 13.0 points over 1 story so far");
  });

  it("rebases onto main before a phase when main moved, with no verify, and records the step", async () => {
    const w = world(["alpha"]);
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
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "rebase before phase P2"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("a conflict between phases goes to the run merger, which settles it or stops the runner", async () => {
    for (const outcome of ["rebased", "stopped"] as const) {
      const w = world(["alpha"]);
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
        assert.match(w.story("alpha").stop!.reason, /rebase onto main needs the user: both sides changed X/);
      }
    }
  });

  it("never rebases before a partial phase's rest, and waits while the worktree has uncommitted changes", async () => {
    const w = world(["alpha"]);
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

  it("writes the planner's carryover story after its story and runs it next", async () => {
    const w = world(["alpha", "beta"], { carryover: true });
    w.usage = [10];
    w.limits = limitsOf({ plans: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.stories().map((e) => `${e.id}:${e.status}`),
      ["alpha-rest:done", "alpha:done", "beta:todo"],
      "the carryover is in alpha's epic, so it ranks above beta's",
    );
    const rest = w.story("alpha-rest");
    assert.deepEqual([rest.epic, rest.priority, rest.after, rest.from, rest.body], ["alpha-epic.md", 1, ["alpha"], "alpha", "the rest\n"]);
    // The carryover story's file rides in its parent's `planned` commit.
    const planned = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: planned: 2 phase(s), carryover story written as alpha-rest [skip-cd]")!;
    assert.deepEqual(planned.slice(planned.indexOf("--") + 1), [`${STORIES_DIR}/alpha.md`, `${STORIES_DIR}/alpha.state.json`, `${STORIES_DIR}/alpha-rest.md`]);
    const restPrompt = w.agents.find((a) => a.role === "planner" && a.id === "alpha-rest")!.prompt;
    assert.match(restPrompt, /Story `[^`]*stories\/alpha-rest\.md`, of the epic `[^`]*ready\/alpha-epic\.md`/);
  });

  it("trims a plan that does not fit once, then runs the part that does", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    // Planning sees 10%; by the plan budget check other work has taken the window to 96%: room for 2 phases, not 3.
    // Readings: planning before/after, run, trim before/after, run, phase before, then 97.5 after it.
    w.usage = [10, 96, 96, 96, 96, 96, 96, 97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const [alpha, rest] = [w.story("alpha"), w.story("alpha-rest")];
    assert.match(w.agents.find((a) => a.tag === "trim")!.prompt, /at most 2 phases/);
    // The trimmed plan has one phase, which ran; the carryover story then plans for a fresh window and stops at the check.
    assert.equal(alpha.status, "done");
    assert.match(rest.stop!.reason, /^window:/);
  });

  it("stops at the window after planning, keeps the plan, and runs it on --resume", async () => {
    const w = world(["alpha"]);
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    let story = w.story("alpha");
    assert.equal(story.status, "planned");
    assert.match(story.stop!.reason, /^window: 2 phase\(s\) forecast at 2 points/);
    assert.match(w.agents[0]!.prompt, /plan for a fresh window/);
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a stopped story waits for --resume");
    w.usage = [5];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    story = w.story("alpha");
    assert.equal(story.status, "done");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("tells the planner and checker the unit cap, and sends a plan over it back to the planner without a checker", async () => {
    const ok = world(["alpha"]);
    ok.usage = [10];
    assert.equal(await new QueueRun(ok.deps, { resume: false }).run(), 0);
    for (const a of ok.agents.filter((a) => a.role !== "retro")) assert.match(a.prompt, /wave may hold at most 4 units, the machine's `MAX_WORKERS`/);
    const w = world(["alpha"], { unitCap: 1 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "planner"],
    );
    assert.match(w.agents[1]!.prompt, /- phase P1 runs 2 units at once, over this machine's unit cap of 1/);
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: phase P1 runs 2 units/);
  });

  it("the planner revises by going on with the session that wrote the plan, recorded once", async () => {
    const w = world(["alpha"]);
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
    assert.doesNotMatch(revise, /Standing request/, "the resumed session has the story already");
    const sessions = w.story("alpha").sessions ?? [];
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
    const w = world(["alpha"]);
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").status, "planned");
    w.usage = [5];
    assert.equal(await new QueueRun({ ...w.deps, unitCap: 1 }, { resume: true }).run(), 3);
    assert.deepEqual(w.phases, []);
    assert.match(w.story("alpha").stop!.reason, /^phase P1 runs 2 units at once, over this machine's unit cap of 1 .*; run it where MAX_WORKERS is at least 2/);
  });

  it("with no standing keys in the settings file the defaults apply, and no settings file in the backlog is needed", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98 }, NO_STANDING);
    assert.deepEqual(readdirSync(join(w.root, "docs", "backlog")).filter((f) => f.endsWith(".json")), [], "the backlog holds no settings");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    const by = (role: string) => w.agents.find((a) => a.role === role)!;
    assert.deepEqual([by("planner").model, by("planner").effort], ["opus", "high"]);
    assert.deepEqual([by("retro").model, by("retro").effort], ["fable", "high"]);
    assert.match(by("planner").prompt, /each forecast at 1 points/);
  });

  it("a standing setting edited mid-run takes effect at its next use", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98 }, { checker: { model: "opus", effort: "max" } });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const retro = w.agents.find((a) => a.role === "retro")!;
    assert.deepEqual([retro.model, retro.effort], ["opus", "max"]);
    assert.ok(w.lines.includes("run-queue: settings: planner opus/high, checker opus/max, phase price 1"), w.lines.join("\n"));
  });

  it("the settings file's ceiling is the run's ceiling", async () => {
    const w = world(["alpha"]);
    w.usage = [49.5];
    w.limits = limitsOf({ ceiling: 50 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 50%/);
  });

  it("the settings file's plans stops after that many merges without recording a stop", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    let [alpha, beta] = [w.story("alpha"), w.story("beta")];
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal((parseSettings(w.limits!) as RunLimits).plans, 0, "the merge is counted off the file");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "with no plan left the run ends at once");
    assert.equal(w.story("beta").status, "todo");
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "the next run takes the next plan");
    beta = w.story("beta");
    assert.equal(beta!.status, "done");
  });

  it("the plan budget check wins over plans", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [97.5];
    w.limits = limitsOf({ plans: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^window:/);
    assert.deepEqual(w.phases, []);
  });

  it("a graceful stop finishes the running phase and starts no new one", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(story.phase, "P2");
    assert.equal(story.rest, false);
    assert.match(story.stop!.reason, /stopped on request, before phase P2/);
    assert.ok(existsSync(join(runStateDir(join(w.root, "wt", "alpha"), "alpha"), "alpha-phase-P1.md")));
  });

  it("logs what is left of the backlog after each phase, a partial phase counting as left, and the plans limit", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.limits = limitsOf({ plans: 1 });
    w.outcomes = ["PARTIAL", "DONE", "DONE"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      lines.filter((l) => l.startsWith("run-queue: left:")),
      [
        "run-queue: left: 2 phase(s) of alpha; 1 story after it (1 not planned yet); the plans limit ends this run after alpha",
        "run-queue: left: 1 phase(s) of alpha; 1 story after it (1 not planned yet); the plans limit ends this run after alpha",
        "run-queue: left: 0 phase(s) of alpha; 1 story after it (1 not planned yet); the plans limit ends this run after alpha",
      ],
    );
  });

  it("a graceful stop lets a partial phase finish its rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.stopAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.story("alpha").phase, "P2");
  });

  it("a reload ends the run before the next phase with no stop recorded, and the next run starts that phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    let story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(story.status, "running");
    assert.equal(story.phase, "P2");
    assert.equal(story.stop, undefined);
    assert.ok(!w.commits.some((c) => c.includes("stopped")), "a reload commits no stop");
    w.afterPhase = null;
    w.limits = limitsOf({ ceiling: 98 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(story.status, "done");
  });

  it("a reload lets a partial phase finish its rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.story("alpha").phase, "P2");
  });

  it("a reload between stories starts nothing, and a stopped story still waits for --resume", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.agents, []);
    assert.equal(w.story("alpha").status, "todo");
    const s = world(["alpha"]);
    writeStoryState(s.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00Z" } });
    s.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), 3);
  });

  it("each merge counts down the file's plans, keeping the user's other limits, so a reload carries the count", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 95, plans: 2 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 90, plans: 2 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false, merged: 1 }).run(), 0);
    assert.deepEqual(
      w.stories().map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.deepEqual(w.merges, ["alpha", "beta"], "each merge reports its story's id");
    assert.deepEqual(parseSettings(w.limits!), { ...settingsOf(), ceiling: 90, plans: 0, stop: false, reload: false, skipRetro: false }, "the standing settings stand too");
    assert.ok(lines.includes("run-queue: plans limit: 1 more plan(s) may merge in this run"));
    assert.ok(lines.includes("run-queue: 3 plan(s) merged, no plan left in the plans limit; gamma is next"));
  });

  it("a BLOCKED phase lands its run state and open decisions on main and parks its story; --resume takes it up once the story body on main settles each one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    // Like the conductor: the decisions go in the phase report only.
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n   - **Recommendation:** (a).\n2. **Which page.**\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    const alpha = w.story("alpha");
    assert.equal(alpha.stop!.reason, "phase P1 BLOCKED; read its report in docs/plans/run-state/alpha/ and its Open decisions in docs/backlog/stories/alpha.md");
    assert.equal(alpha.stop!.parked, true);
    assert.equal(alpha.status, "running");
    assert.equal(w.story("beta").status, "done");
    const blocker = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: phase P1 BLOCKED, its open decisions and run state [skip-cd]");
    assert.ok(blocker, "one commit on main holds the blocker");
    assert.deepEqual(blocker!.slice(blocker!.indexOf("--") + 1), [`docs/plans/run-state/alpha/alpha-phase-P1.md`, `${STORIES_DIR}/alpha.md`]);
    assert.match(alpha.body, /## Open decisions\n\n1\. \*\*Which spelling\.\*\*\n[^]*\*\*Recommendation:\*\* \(a\)\.\n2\. \*\*Which page\.\*\*/);
    assert.ok(existsSync(join(runStateDir(w.root, "alpha"), "alpha-phase-P1.md")));
    assert.ok(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), "the epic stays in ready/");
    assert.ok(!existsSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md")));
    assert.ok(w.commits.some((c) => /^alpha: parked: phase P1 BLOCKED/.test(c)));
    assert.ok(lines.includes("run-queue: going on with the next story; add a **User decision (date):** line under each decision in docs/backlog/stories/alpha.md on main, then launch with --resume to take it up again"));
    assert.ok(lines.some((l) => /^run-queue: alpha is parked \(running\): phase P1 BLOCKED/.test(l)));
    // With a decision still open in the story's body on main, --resume leaves it parked.
    const decide = (after: RegExp) => {
      const story = readStory(w.root, "alpha");
      assert.match(story.body, after);
      writeStory(w.root, { ...story, body: story.body.replace(after, "$&\n   **User decision (2026-12-05):** settled.") });
    };
    decide(/^2\. \*\*Which page\.\*\*$/m);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    // Each decision has its line on main.
    decide(/^ {3}- \*\*Recommendation:\*\* \(a\)\.$/m);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a parked story waits for --resume");
    const wt = w.deps.worktree("alpha");
    const inRun: string[] = [];
    let status = "";
    w.gitHook = (cwd, args) => {
      if (cwd !== wt) return null;
      inRun.push(args.join(" "));
      if (args[0] === "commit" && args.includes("--")) status = readFileSync(join(wt, args[args.length - 1]!), "utf8");
      return null;
    };
    const start = w.phases.length;
    w.afterPhase = (count) => {
      if (count === start + 1) inRun.push("phase");
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2", "alpha:P1:rest", "alpha:P2"]);
    const rebase = inRun.indexOf("rebase main");
    const restart = inRun.findIndex((c) => c.startsWith("commit -m alpha.md: the user's decisions are recorded, phase P1 restarts [skip-cd] -- docs/plans/"));
    assert.ok(rebase >= 0 && restart > rebase && inRun.indexOf("phase") > restart, inRun.join("\n"));
    assert.match(status, /^\*\*Status:\*\* READY; 2026-12-05: the user's decisions are recorded under Open decisions in `alpha\.md` on main, and phase P1 restarts with --rest/m);
    assert.equal(w.story("alpha").status, "done");
  });

  it("never runs a finished phase again, when consolidation folds it into a Done bullet", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    // Like the feelings-topic conductor after P2: P1 and P2 folded into one bullet, which reads as a phase P1 with no units.
    w.afterPhase = (count) => {
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 2) writeFileSync(file, planWith(3).replace(/^- \*\*P1,.*\n- \*\*P2,.*\n/m, "- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05.\n"));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("a parked phase the plan no longer lists resumes at the next phase, fresh", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    // Like a conductor that folded its parked phase away.
    w.afterPhase = (count) => {
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 1) writeFileSync(file, readFileSync(file, "utf8").replace(/^- \*\*P1,.*\n/m, ""));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const story = readStory(w.root, "alpha");
    writeStory(w.root, { ...story, body: story.body.replace(/\(a\)\.$/m, "$&\n   **User decision (2026-12-05):** settled.") });
    let status = "";
    w.gitHook = (cwd, args) => {
      if (cwd === w.deps.worktree("alpha") && args[0] === "commit" && args.includes("--")) status ||= readFileSync(join(cwd, args[args.length - 1]!), "utf8");
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.ok(w.commits.includes("alpha.md: the user's decisions are recorded, phase P2 starts [skip-cd]"));
    assert.match(status, /and phase P2 starts, since the plan no longer lists P1/);
  });

  it("with one epic in refining/, exits 3 with no stop, saying why its story waits, and plans it once the epic is ready", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    mkdirSync(join(w.root, EPICS_REFINING_DIR), { recursive: true });
    renameSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md"), join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop, undefined);
    assert.deepEqual(w.agents, []);
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
    assert.ok(lines.includes("run-queue:   epic alpha-epic.md (p1): 1 open, passed over"));
    assert.ok(lines.some((l) => /^run-queue: {3} {2}alpha +blocked epic in refining\/$/.test(l)));
    renameSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), join(w.root, EPICS_READY_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
  });

  it("passes over an epic whose stories are blocked, logging each block, runs the next item, then exits 3 on the blocked one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    mkdirSync(join(w.root, EPICS_REFINING_DIR), { recursive: true });
    renameSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md"), join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.stories().map((s) => `${s.id}:${s.status}:${s.stop ? "stopped" : "-"}`),
      ["alpha:todo:-", "beta:done:-"],
    );
    const passed = lines.indexOf("run-queue: epic alpha-epic.md (p1): 1 open, passed over");
    assert.ok(passed >= 0, "logged when beta is chosen");
    assert.match(lines[passed + 1]!, /^run-queue: {3}alpha +blocked epic in refining\/$/);
    assert.ok(passed < lines.findIndex((l) => l.startsWith("run-queue: beta planner starts")));
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
  });

  it("takes the items in priority order across two epics and a lone story, and plans a lone story from its body", async () => {
    const w = world(["alpha", "beta"]);
    addLone(w, "solo", 1.5);
    w.usage = [10];
    const order = next(loadBacklog(w.root));
    assert.equal(order.story?.id, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "planner").map((a) => a.id),
      ["alpha", "solo", "beta"],
    );
    const solo = w.agents.find((a) => a.role === "planner" && a.id === "solo")!.prompt;
    assert.match(solo, /Story `[^`]*stories\/solo\.md`, a lone story: its body is the whole spec\./);
    assert.match(solo, /write it into the story's body under \*\*Open decisions\*\* in `[^`]*stories\/solo\.md`/);
    assert.deepEqual(
      w.stories().map((s) => s.status),
      ["done", "done", "done"],
    );
  });

  it("ranks lone stories with epics, runs an epic's stories together whatever their own priorities, and never takes a story with no priority", async () => {
    const w = world(["alpha"]);
    addLone(w, "solo", 0.5);
    addLone(w, "mid", 1.5);
    addLone(w, "later", null);
    writeStory(w.root, storyOf("alpha-2", { epic: "alpha-epic.md", priority: 5 }));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "planner").map((a) => a.id),
      ["solo", "alpha", "alpha-2", "mid"],
    );
    assert.equal(w.story("later").status, "todo");
  });

  it("commits each status change as the story file and its state file alone", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const own = [`${STORIES_DIR}/alpha.md`, `${STORIES_DIR}/alpha.state.json`];
    const commits = w.mainGit.filter((a) => a[0] === "commit" && /^alpha: (planned|running|merging|merged)\b/.test(a[2]!));
    assert.deepEqual(
      commits.map((a) => a[2]),
      ["alpha: planned: 2 phase(s) [skip-cd]", "alpha: running [skip-cd]", "alpha: merging [skip-cd]", "alpha: merged [skip-cd]"],
    );
    const done = [`${DONE_STORIES_DIR}/alpha.md`, `${DONE_STORIES_DIR}/alpha.state.json`, ...own];
    for (const a of commits) assert.deepEqual(a.slice(a.indexOf("--") + 1), a[2]!.startsWith("alpha: merged") ? done : own, a[2]!);
    for (const a of w.mainGit.filter((g) => g[0] === "add")) assert.ok(a.slice(2).every((p) => done.includes(p)), a.join(" "));
    assert.ok(existsSync(storyStateFile(w.root, "alpha")));
    assert.equal(storyStateFile(w.root, "alpha"), join(w.root, DONE_STORIES_DIR, "alpha.state.json"));
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.md")));
    assert.match(readFileSync(storyFile(w.root, "alpha"), "utf8"), /"status": "done"/);
  });
  it("with no ceiling the run's ceiling is its default: 98 when not given", async () => {
    const w = world(["alpha"]);
    w.usage = [97.5];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 98%/);
  });

  it("the default ceiling fixed at launch binds while the settings file sets none", async () => {
    const w = world(["alpha"]);
    w.usage = [45];
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false, defaultCeiling: 40 }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 40%/);
  });

  it("the default ceiling is the use at launch plus 20, at most 98, and 98 with no reading", () => {
    assert.equal(defaultCeiling(30), 50);
    assert.equal(defaultCeiling(80), 98);
    assert.equal(defaultCeiling(null), 98);
  });

  it("a ceiling lowered mid-plan stops the run at its next phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10, 10, 10, 10, 20, 20];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 20 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.match(w.story("alpha").stop!.reason, /^phase budget check: .*phase P2.*; ceiling 20%$/);
  });

  it("plans 0 ends the run before the next phase, even of a partial one's rest, with no stop; the next launch goes on there", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, plans: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    const story = w.story("alpha");
    assert.equal(story.stop, undefined);
    assert.equal(story.phase, "P2");
    w.afterPhase = null;
    w.limits = limitsOf({ plans: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("stop in the settings file stops before the next step, even one that is not a phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, stop: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /stop in the settings file\), before the retro/);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
  });

  it("plans 1 lets the running plan merge, then exits 0 with no stop recorded", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 98, plans: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const [alpha, beta] = [w.story("alpha"), w.story("beta")];
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
  });

  it("plans raised mid-run takes another plan; a bad settings file is logged and the last good limits stand", async () => {
    const w = world(["alpha", "beta", "gamma"]);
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
      w.stories().map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.ok(lines.includes("run-queue: limits: ceiling 98% (default), plans 2 left"));
    // alpha's merge wrote plans 1; the bad file is left as it is, and beta's merge counts off the last good limits.
    assert.ok(lines.some((l) => /^run-queue: the settings file is not usable \(not JSON .*\); keeping ceiling 98% \(default\), plans 1 left; planner opus\/high, checker opus\/high, phase price 1$/.test(l)));
    assert.equal(w.limits, "{ plans: 3 ");
  });

  it("a planner that meets a user decision moves the epic to refining/ on main and parks the story before the plan check", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      // The planner writes the decision into the epic in its worktree and moves nothing.
      mkdirSync(join(launch.cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(launch.cwd, EPICS_READY_DIR, "alpha-epic.md"), "# Epic\n\n**Priority:** 1\n\n## Open decisions\n\nwhich spelling\n");
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const reason = /blocking decision .*refining\/alpha-epic\.md` on main.*which spelling/;
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.story("alpha").stop!.parked, true);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      [],
    );
    // On main, the epic is in refining/ with the planner's Open decisions, in a commit of those two paths alone.
    assert.equal(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), false);
    assert.match(readFileSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), "utf8"), /Open decisions\n\nwhich spelling/);
    const moved = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: alpha-epic.md waits on a user decision, moved to refining [skip-cd]")!;
    assert.deepEqual(moved.slice(moved.indexOf("--") + 1), [`${EPICS_READY_DIR}/alpha-epic.md`, `${EPICS_REFINING_DIR}/alpha-epic.md`]);
    // A resumed run leaves it parked until the user moves the epic back; then a plain launch plans it.
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.agents.length, 0);
    renameSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), join(w.root, EPICS_READY_DIR, "alpha-epic.md"));
    w.deps.agent = agent;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("alpha").stop, undefined);
  });

  it("a planner that meets a user decision on a lone story writes it into the story's body on main, which keeps it from being ready", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      writeStory(launch.cwd, { ...readStory(w.root, "solo"), body: `${readStory(w.root, "solo").body}\n## Open decisions\n\nwhich spelling\n` });
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const solo = w.story("solo");
    assert.match(solo.stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.match(solo.body, /## Open decisions\n\nwhich spelling/);
    const written = w.mainGit.find((a) => a[0] === "commit" && a[2] === "solo: waits on a user decision, in its body [skip-cd]")!;
    assert.deepEqual(written.slice(written.indexOf("--") + 1), [`${STORIES_DIR}/solo.md`]);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("solo").stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.equal(w.story("solo").stop!.parked, true);
  });

  it("issues that outlast the one revision stop the runner; a note alone holds nothing back", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.checkHook = () => ({ issues: ["unit B1 (phase 1): no May edit line"] });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => `${a.role}:${a.tag ?? ""}`),
      ["planner:", "planner:revise"],
    );
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: unit B1 \(phase 1\): no May edit line/);
    const noted = world(["alpha"]);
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
    const w = world(["alpha"], { planPhases: 3 });
    // 96% of a 98% ceiling leaves room for two phases; the fake planner writes three both times.
    w.usage = [96];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.agents[1]!.prompt, /- the plan has 3 phases, over the budget of 2/);
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: the plan has 3 phases/);
  });

  it("a small story's one phase runs with no plan budget check", async () => {
    const w = world(["alpha"], { planPhases: 1, small: true });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.ok(w.lines.includes("run-queue: planned alpha: 1 phase(s), a small story"));
    assert.ok(w.lines.some((l) => /alpha is a small story: its one phase runs with no plan budget check/.test(l)));
    assert.ok(!w.lines.some((l) => /alpha plan budget ok/.test(l)));
    assert.match(w.agents[0]!.prompt, /"small": true \| false/);
  });

  it("a plan called small that has two phases, or hands work back, gets the plan budget check", async () => {
    const two = world(["alpha"], { planPhases: 2, small: true });
    two.usage = [10];
    assert.equal(await new QueueRun(two.deps, { resume: false }).run(), 0);
    assert.ok(two.lines.some((l) => /alpha plan budget ok: 2 phase\(s\)/.test(l)));
    const carried = world(["alpha"], { planPhases: 1, small: true, carryover: true });
    carried.usage = [10];
    assert.equal(await new QueueRun(carried.deps, { resume: false }).run(), 0);
    assert.ok(carried.lines.some((l) => /alpha plan budget ok: 1 phase\(s\)/.test(l)));
    assert.ok(carried.lines.some((l) => /alpha-rest is a small story/.test(l)), "the carryover story hands nothing back, so it is small");
  });
});

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section. */
const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 1",
  "**Standing:** stories 5, back-off 7",
  "",
  "## Charter",
  "",
  "Make the tools faster.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
  "- **P1, the scout and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "",
].join("\n");

type StandingWorld = World & { refill: string; lines: string[]; auditorExit: number };

/**
 * A world whose backlog holds only standing epic `opt.md`, due a refill. The run worktree is made with the epic in it,
 * as a checkout of main has; the refill's phase writes `added` there, and git answers the run branch's added files with
 * them; the auditor writes a log ending in its result line and exits `auditorExit`. Runs one plan.
 */
function standingWorld(added: Story[], opts: WorldOptions = {}): StandingWorld {
  const w = world([], opts) as StandingWorld;
  mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
  w.refill = next(loadBacklog(w.root)).refill!.id;
  w.lines = [];
  w.auditorExit = 0;
  w.limits = limitsOf({ ceiling: 98, plans: 1 }, opts.settings);
  w.usage = [10];
  w.deps.log = (line) => w.lines.push(line);
  const { makeWorktree, phase, agent } = w.deps;
  w.deps.makeWorktree = (id) => {
    const made = makeWorktree(id);
    mkdirSync(join(w.deps.worktree(id), EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  w.deps.phase = async (cwd, id, name, rest) => {
    for (const s of added) writeStory(cwd, s);
    return phase(cwd, id, name, rest);
  };
  w.gitHook = (cwd, args) => {
    if (cwd === w.root) return null;
    if (args[0] === "merge-base" && args[1] === "main") return { ok: true, out: "base\n" };
    if (args[0] === "diff" && args.includes("--diff-filter=A")) return { ok: true, out: [...added.map((s) => `${STORIES_DIR}/${s.id}.md`), `${STORIES_DIR}/${added[0]?.id ?? "x"}.state.json`, ""].join("\n") };
    return null;
  };
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role !== "auditor") return run;
    const log = join(w.root, "tmp", "logs", "queue", `auditor-${launch.id}.log`);
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, w.auditorExit === 0 ? "checked opt-a\naudit: passed 1, moved to review 0\n" : "error: the session ended\n");
    return { ...run, exit: w.auditorExit, log };
  };
  return w;
}

/** A story the refill writes: in `opt.md`, no priority, labelled `audit`. */
const written = (id: string, audit: "auto" | "review"): Story => storyOf(id, { epic: "opt.md", priority: null, kind: "dead-code", audit });

describe("run-queue standing epics", () => {
  it("writes a refill alone on main, plans it from the epic's Refill section with no planner or check, audits what it added, and records the outcome", async () => {
    const w = standingWorld([written("opt-a", "auto"), written("opt-b", "review")], { settings: { checker: { model: "fable", effort: "medium" } } });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const id = w.refill;
    const file = `${STORIES_DIR}/${id}.md`;
    assert.deepEqual(w.mainGit[0], ["add", "--", file]);
    assert.deepEqual(w.mainGit[1], ["commit", "-m", `refill ${id}: written for opt.md [skip-cd]`, "--", file], "the refill story is committed alone, before its run");
    assert.ok(w.commits.includes(`${id}: plan written from the Refill section of opt.md [skip-cd]`));
    assert.ok(w.commits.includes(`${id}: planned: 1 phase(s), refill plan from the epic [skip-cd]`), w.commits.join("\n"));
    assert.deepEqual(w.phases, [`${id}:P1`]);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
      "no planner and no plan checker; the audit before the retro",
    );
    const auditor = w.agents[0]!;
    assert.deepEqual([auditor.model, auditor.effort, auditor.cwd], ["fable", "medium", w.deps.worktree(id)]);
    assert.match(auditor.prompt, /standing epic `opt\.md`/);
    assert.match(auditor.prompt, /`opt-a`, `opt-b`$/);
    const story = w.story(id);
    assert.deepEqual([story.kind, story.status, story.refill], ["refill", "done", { at: "2026-12-05", written: 2, auto: 1 }]);
    assert.ok(story.spent?.some((e) => e.step === "audit"), "the audit is a measured step");
    assert.ok(w.lines.includes(`run-queue: auditor for ${id}: passed 1, moved to review 0`), w.lines.join("\n"));
    assert.ok(w.lines.includes(`run-queue: refill ${id}: 2 story(ies) written, 1 auto`));
  });

  it("an auditor that fails is logged, leaves the new stories with no priority, and the run goes on", async () => {
    const w = standingWorld([written("opt-a", "auto")]);
    w.auditorExit = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
    );
    assert.equal(readStory(w.deps.worktree(id), "opt-a").priority, null);
    assert.deepEqual([w.story(id).status, w.story(id).refill], ["done", { at: "2026-12-05", written: 1, auto: 1 }]);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: auditor for ${id} FAILED (exit 1`)), w.lines.join("\n"));
  });

  it("a refill that adds no story starts no auditor and records written 0", async () => {
    const w = standingWorld([]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.deepEqual(w.story(id).refill, { at: "2026-12-05", written: 0, auto: 0 });
    assert.ok(w.lines.includes(`run-queue: the refill ${id} added no story; no audit`));
  });

  it("--status shows a standing epic with its refill state", () => {
    const w = standingWorld([]);
    const lines = statusLines(loadBacklog(w.root), join(w.root, "missing.md"));
    assert.equal(lines[0], "epic opt.md (p1, standing): 0 open, 0 ready, 0 awaiting review, refill due");
    for (const id of ["opt-a", "opt-b"]) writeStory(w.root, written(id, "review"));
    assert.equal(statusLines(loadBacklog(w.root), join(w.root, "missing.md"))[0], "epic opt.md (p1, standing): 2 open, 2 open stories (2 awaiting review)");
  });

  it("sets a done story's ledger opportunity to done in the commit that marks it done", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    writeStory(w.root, storyOf("alpha", { opportunity: "slow-reads" }));
    const ledger = ledgerFile(w.root);
    const opportunity = (key: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", "- **Status:** open", ""].join("\n");
    mkdirSync(dirname(ledger), { recursive: true });
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads"), opportunity("other"), "## Entries", ""].join("\n"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const statuses = [...readFileSync(ledger, "utf8").matchAll(/^### (\S+)[\s\S]*?- \*\*Status:\*\* (\S+)/gm)].map((m) => [m[1], m[2]]);
    assert.deepEqual(statuses, [
      ["slow-reads", "done"],
      ["other", "open"],
    ]);
    const done = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: merged, opportunity slow-reads done [skip-cd]");
    assert.ok(done, w.commits.join("\n"));
    assert.ok(done.includes(relative(w.root, ledger)), "the ledger rides in the done commit");
  });

  it("a ledger that refuses the change is logged and the story is still done", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    writeStory(w.root, storyOf("alpha", { opportunity: "slow-reads" }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.ok(lines.some((l) => l.startsWith("run-queue: alpha: could not set ledger opportunity slow-reads to done")));
  });
});

describe("run-queue and the optimize launcher", () => {
  it("runs npm run optimize and waits for it after a retro that exits 0, and none after one that fails", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.detached, [`${join(w.root, "wt", "alpha")} ${join(w.root, "tmp", "logs", "queue", "optimize-alpha.log")} npm run -s optimize -- --in-place alpha`]);
    const failed = world(["alpha"]);
    failed.usage = [10];
    failed.retroExit = 1;
    assert.equal(await new QueueRun(failed.deps, { resume: false }).run(), 0);
    assert.deepEqual(failed.detached, []);
  });

  it("skips the retro and the optimize while the settings file's skipRetro is set, and still merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, skipRetro: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, []);
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro in the settings file)"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("retries a main-checkout git write while another process holds index.lock", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    let locked = 1;
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root || args[0] !== "merge" || locked === 0) return null;
      locked--;
      return { ok: false, out: `fatal: Unable to create '${w.root}/.git/index.lock': File exists.` };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.pauses, [INDEX_LOCK_PAUSE_MS]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("--status lists the backlog by top-level item in priority order, no-priority items last, then the ledger's open opportunities, or none", () => {
    const dir = mkdtempSync(join(tmpdir(), "run-queue-ledger-"));
    const ledger = join(dir, "optimization-ledger.md");
    const opportunity = (key: string, status: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", `- **Status:** ${status}`, ""].join("\n");
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads", "open"), opportunity("old-cause", "done"), "## Entries", ""].join("\n"));
    const w = world(["alpha"]);
    addLone(w, "later", null);
    const lines = statusLines(loadBacklog(w.root), ledger);
    assert.deepEqual(lines.slice(0, 3), ["epic alpha-epic.md (p1): 1 open", "  alpha: todo; ready", "story later (no priority): not ready yet"]);
    assert.ok(!lines.some((l) => /^planner\b/.test(l)), "the settings are main's to print, after these lines");
    assert.match(lines.at(-1)!, /^ {2}slow-reads: 2% per run; fix size: small; notified: none$/);
    assert.deepEqual(statusLines(loadBacklog(w.root), join(dir, "missing.md")).at(-1), "opportunities: none");
  });
});

describe("run-queue prompts", () => {
  const args = {
    previous: null,
    settings: { phasePrice: 1, ceiling: 98 },
    unitCap: 4,
    ask: { mode: "plan" as const, maxPhases: 3, fresh: false },
    cwd: "/wt",
    result: "/wt/r.json",
  };

  it("names the story file and its epic, and how to hand back a user decision", () => {
    const prompt = plannerPrompt({ ...args, story: { id: "pronouns", epic: "grammar-tables.md" } });
    assert.match(prompt, /Story `[^`]*stories\/pronouns\.md`, of the epic `[^`]*ready\/grammar-tables\.md`/);
    assert.match(prompt, /pronouns\.md/);
    assert.match(prompt, /Open decisions\*\* in `[^`]*ready\/`, leave the file uncommitted/);
    assert.match(prompt, /The runner moves the epic to `[^`]*refining\/` on `main`/);
    assert.match(prompt, /"outcome": "blocked"/);
    assert.match(prompt, /"carryover"/);
    const other = plannerPrompt({ ...args, story: { id: "p", epic: "x" } });
    assert.match(other, /of the epic `[^`]*ready\/x\.md`/);
  });

  it("gives a lone story its body as the whole spec, and the decision goes into that body", () => {
    const prompt = plannerPrompt({ ...args, story: { id: "solo", epic: null } });
    assert.match(prompt, /Story `[^`]*stories\/solo\.md`, a lone story: its body is the whole spec\./);
    assert.match(prompt, /write it into the story's body under \*\*Open decisions\*\* in `[^`]*stories\/solo\.md`/);
    assert.doesNotMatch(prompt, /refining/);
  });
});

describe("run-queue lock and launch checks", () => {
  /** A temp root with a lock held by `pid` (none when null) and the settings file's `text` (none when null). */
  function lockRoot(pid: number | null, text: string | null): { root: string; rel: string } {
    const root = mkdtempSync(join(tmpdir(), "run-queue-lock-"));
    if (pid !== null) writeLock(root, { pid, started: null, merged: [], story: null });
    if (text !== null) {
      mkdirSync(dirname(settingsPath(root)), { recursive: true });
      writeFileSync(settingsPath(root), text);
    }
    return { root, rel: relative(root, settingsPath(root)) };
  }

  it("the lock holds the run's start, the story while the runner works on it, and each merged id, through a reload", async () => {
    const w = world(["alpha", "beta"]);
    const held = takeLock(w.root, false, 4242, new Date("2026-12-05T01:00:00Z"));
    w.deps.merged = held.merged;
    w.deps.story = held.story;
    const seen: (string | null)[] = [];
    w.afterPhase = () => seen.push(readLock(w.root)!.story);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(seen, ["alpha", "alpha", "beta", "beta"]);
    assert.equal(readFileSync(lockPath(w.root), "utf8"), "4242\nstarted 2026-12-05T01:00:00.000Z\nmerged alpha beta\n", "the story line is dropped once it finishes");
    held.story("gamma");
    held.handOver(77);
    assert.deepEqual(readLock(w.root), { pid: 77, started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], story: null });
    const reloaded = takeLock(w.root, true, 88, new Date("2026-12-06T00:00:00Z"));
    assert.deepEqual(reloaded.lock, { pid: 88, started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], story: null }, "a reload's child keeps the start and the ids");
    const fresh = takeLock(w.root, false, 99, new Date("2026-12-06T00:00:00Z"));
    assert.deepEqual(fresh.lock, { pid: 99, started: "2026-12-06T00:00:00.000Z", merged: [], story: null });
  });

  it("reads a lock with a merged count and no ids, and none when there is no lock", () => {
    const { root } = lockRoot(null, null);
    assert.equal(readLock(root), null);
    mkdirSync(dirname(lockPath(root)), { recursive: true });
    writeFileSync(lockPath(root), "123\nmerged 2\n");
    assert.deepEqual(readLock(root), { pid: 123, started: null, merged: [], story: null });
  });

  it("launchRefusal gives the runner's launch refusals, and null when it may start", () => {
    assert.equal(launchRefusal(lockRoot(process.pid, null).root, { plans: 1 }, false), `run-queue: the runner is already running, pid ${process.pid}`);
    const none = lockRoot(null, null);
    assert.equal(launchRefusal(none.root, {}, false), `run-queue: set a limit: --plans N or --ceiling PERCENT (no ${none.rel} to take them from)\n${USAGE}`);
    assert.equal(launchRefusal(none.root, { plans: 1 }, false), null);
    const bad = lockRoot(null, "{");
    assert.match(launchRefusal(bad.root, {}, false)!, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); fix it, or pass --plans N or --ceiling PERCENT\\n`));
    const spent = lockRoot(null, limitsOf({ plans: 0 }));
    assert.equal(launchRefusal(spent.root, {}, false), `run-queue: ${spent.rel} has no plan left (plans 0); pass --plans N to run more\n${USAGE}`);
    assert.equal(launchRefusal(spent.root, {}, true), null, "a reload's child still starts");
  });

  it("askStop and askReload write the ask to a running runner's settings file, or say why not", () => {
    for (const ask of [askReload(lockRoot(null, null).root), askStop(lockRoot(null, null).root, "now")]) {
      assert.deepEqual(ask, { ok: true, message: "run-queue: the runner is not running" });
    }
    const running = lockRoot(process.pid, limitsOf({ ceiling: 90 }));
    const stop = askStop(running.root, "after-plan");
    assert.equal(stop.ok, true);
    assert.ok(stop.message.startsWith(`run-queue: asked the runner (pid ${process.pid}) to stop after-plan, in ${running.rel}: `), stop.message);
    assert.equal((parseSettings(readFileSync(settingsPath(running.root), "utf8")) as RunLimits).plans, 1);
    assert.deepEqual(askReload(running.root), { ok: true, message: `run-queue: asked the runner (pid ${process.pid}) to reload at its next phase or story, in ${running.rel}` });
    assert.equal((parseSettings(readFileSync(settingsPath(running.root), "utf8")) as RunLimits).reload, true);
    const bad = lockRoot(process.pid, "{");
    assert.equal(askStop(bad.root, "now").ok, false);
    assert.match(askStop(bad.root, "now").message, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); fix it, then ask the stop again$`));
    assert.match(askReload(bad.root).message, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); the runner reloads only through it`));
    const missing = lockRoot(process.pid, null);
    assert.deepEqual(askReload(missing.root), { ok: false, message: `run-queue: ${missing.rel} is missing; the runner reloads only through it: fix it, or stop the runner and start it again` });
  });

  it("askStop with no settings file sends the runner SIGTERM", async () => {
    const child = spawn("sleep", ["30"]);
    const exited = new Promise<NodeJS.Signals | null>((done) => child.on("exit", (_code, signal) => done(signal)));
    const { root } = lockRoot(child.pid!, null);
    assert.deepEqual(askStop(root, "now"), { ok: true, message: `run-queue: the runner (pid ${child.pid}) has no settings file; sent SIGTERM, so it stops after its running step` });
    assert.equal(await exited, "SIGTERM");
  });
});
