// The fake world for the runner's tests: a temp main checkout, fake agents, phases and git.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import type { Deps } from "../run-queue.ts";
import { mainCheckout, runCheckout, type MainCheckout } from "./checkouts.ts";
import { type Story, writeStory, type StoryState, readStory, readStoryState, loadBacklog } from "./backlog.ts";
import { provideStore } from "./backlog-store-for.ts";
import { legacyStore } from "./backlog-store-legacy.ts";
import type { PlanCheck } from "./plan-check.ts";
import { EPICS_READY_DIR, newPlanFile } from "./plan-paths.ts";
import { type AgentLaunch, type GitResult, type SubagentSpan, type Reading, type AgentRun, type PhaseRun } from "./run-queue-procs.ts";
import { type QueueSettings, type RunLimits, type StandingKeys, formatSettings, NO_RUN_KEYS } from "./run-queue-settings.ts";
import { planPhases } from "./run-queue-state.ts";
import type { Life, StoryRun } from "./run-queue-life.ts";
import { RunStore } from "./run-queue-store.ts";

export function planWith(phases: number, prefix = "P"): string {
  const bullets = Array.from({ length: phases }, (_, i) => `- **${prefix}${i + 1}, part ${i + 1} (wave: U${i + 1}a, U${i + 1}b).** Text.`);
  const units = Array.from({ length: phases }, (_, i) => `**U${i + 1}a one.** proposal-worker, opus, high.\n\n**U${i + 1}b two.** proposal-worker, opus, high.`);
  return `# Plan\n\n**Status:** READY\n\n## Implementation plan\n\n### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${units.join("\n\n")}\n`;
}

/** The standing settings a test world's settings file holds. */
export function settingsOf(extra: Partial<QueueSettings> = {}): QueueSettings {
  return {
    planner: { model: "opus", effort: "high" },
    checker: { model: "opus", effort: "high" },
    phasePrice: 1,
    parallel: 1,
    fableOverride: false,
    haltOnPark: false,
    ...extra,
  };
}

/** A todo story in its own epic `<id>-epic.md`, priority 1, unless `front` says otherwise. */
export function storyOf(id: string, front: Partial<Story> = {}): Story {
  return { id, status: "todo", epic: `${id}-epic.md`, priority: 1, after: [], related: [], size: null, defer_until: null, body: `The part ${id} covers.\n`, ...front };
}

/** A temp checkout holding the given stories. */
export function backlogRoot(stories: Story[]): MainCheckout {
  const root = mainCheckout(mkdtempSync(join(tmpdir(), "run-queue-")));
  for (const s of stories) writeStory(root, s);
  return root;
}

/** Writes epic `name` in `dir`, with a **Priority:** line when `priority` is a number. */
function writeEpic(root: string, name: string, priority: number | null, dir = EPICS_READY_DIR): void {
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, dir, name), `# Epic\n\n**Status:** READY\n${priority === null ? "" : `**Priority:** ${priority}\n`}\n## Open decisions\n\nnone\n`);
}

export type World = {
  deps: Deps;
  root: MainCheckout;
  usage: number[];
  /** Each story's session costs in dollars, by session, as `deps.costs` reads them; a test sets them as a step runs. */
  costs: Map<string, Map<string, number>>;
  phases: string[];
  /** Each phase call as it begins, `id:phase`; `phases` records each as it ends. */
  started: string[];
  /** Each phase call's conductor arguments as it begins: `id:phase`, the model, and the fable override. */
  conductors: { phase: string; model: string; fableOverride: boolean }[];
  agents: AgentLaunch[];
  commits: string[];
  /** Every git call in the main checkout, as its arguments. */
  mainGit: string[][];
  /**
   * After this many phases have run, the world's `stopRequested` turns true, as the runner's first signal sets it; null
   * for never. Setting it back to null clears the signal, as a fresh launch has had none.
   */
  signalAfterPhase: number | null;
  outcomes: string[];
  /** Per-story phase outcomes, read before the shared `outcomes` queue. */
  outcomesBy: Record<string, string[]>;
  /** Answers a usage reading by its label (`before <id>.md phase X`) before the shared `usage` queue; null to fall through. */
  usageAt: ((label: string) => Reading | null) | null;
  /** Makes story `id`'s `phase` call await until the returned release runs. */
  gate(id: string, phase: string): () => void;
  /** Appended to each phase report the fake conductor writes, as its `## Open decisions` section. */
  reportBody: string;
  /** The `Incidents:` field each phase report the fake conductor writes holds (`none` for a quiet run); null for no such line. */
  incidents: string | null;
  /** The logged processes run: `cwd log command args…`. */
  detached: string[];
  /** The captured processes run (`deps.capture`): `cwd command args…`. */
  captured: string[];
  /**
   * Answers a captured process before the default, which exits 0 with the stdout `output of <command args…>` and a
   * newline; null to fall through.
   */
  captureHook: ((cwd: string, command: string, args: string[]) => { code: number | null; stdout: string; stderr: string } | null) | null;
  pauses: number[];
  /** The retro's exit code. */
  retroExit: number;
  /** Answers a git call before the default success, its stdout untrimmed, or null to fall through. */
  gitHook: ((cwd: string, args: string[]) => GitResult | null) | null;
  /** Answers an npm script before the default success, or null to fall through. */
  npmHook: ((cwd: string, script: string, args: string[]) => boolean | null) | null;
  /** Answers an `npm ci` before the default success, or null to fall through. */
  npmCiHook: ((checkout: string, log: string) => boolean | null) | null;
  /** Each `npm ci` the run started, in order. */
  npmCis: { checkout: string; log: string }[];
  /** The settings file's text; null when there is none. */
  limits: string | null;
  /** Called after each phase with the count run so far, as the user editing the settings file mid-run. */
  afterPhase: ((count: number) => void) | null;
  /** The story ids the run reported after each merge. */
  merges: string[];
  /** Each list of stories under way the run reported, empty each time it was done with them. */
  storiesMarks: string[][];
  /** Each end-of-story step the run reported, `<id> <step>`, `-` for a cleared one. */
  stepMarks: string[];
  /** Each stale-code note the run reported, `<id> <files joined by ,>`. */
  staleMarks: string[];
  /** Each fired `stopAfter` mark the run recorded in the lock, `-` for a cleared one. */
  firedMarks: string[];
  /** Answers the scripted plan check, with the count of checks so far, before the default pass; null to fall through. */
  checkHook: ((count: number) => Partial<PlanCheck> | null) | null;
  /** How often the plan check ran. */
  checks: number;
  /** Answers a planner launch with its own plan text and fields added to its result, before the default plan; null to fall through. */
  planHook: ((launch: AgentLaunch) => { plan?: string; result?: Record<string, unknown> } | null) | null;
  lines: string[];
  /** Story `id`'s file and its state file, as one object. */
  story(id: string): Story & StoryState;
  /** Every story, by id, as `story` reads it. */
  stories(): (Story & StoryState)[];
  /** Story `id`'s run, read through the store and its schema. */
  run(id: string): StoryRun;
};

/** A settings file's text: the world's standing settings (`settingsOf(standing)`), and the limits given, unset limits as null. */
export function limitsOf(limits: Partial<RunLimits>, standing: Partial<StandingKeys> = {}): string {
  return formatSettings({ ...settingsOf(), ...standing, ...NO_RUN_KEYS, ...limits });
}

/** The fixed time of a test world: what its `deps.now` gives, and what its store stamps a write with. */
const worldNow = (): Date => new Date("2026-12-05T00:00:00Z");

export type WorldOptions = { planPhases?: number; carryover?: boolean; unitCap?: number; small?: boolean; settings?: Partial<StandingKeys> };

/**
 * A fake world: a temp main checkout whose backlog holds story `ids[i]` in epic `<id>-epic.md` (in ready/, priority
 * i + 1); worktrees under it, agents that write plans, phases that write reports.
 */
export function world(ids: string[], opts: WorldOptions = {}): World {
  const root = backlogRoot(ids.map((id) => storyOf(id)));
  // The world's store reads the root's files as the default one does, on the world's clock.
  provideStore(root, legacyStore(root, { now: worldNow }));
  ids.forEach((id, i) => writeEpic(root, `${id}-epic.md`, i + 1));
  const gates = new Map<string, Promise<void>>();
  const read = (id: string) => ({ ...readStory(root, id), ...readStoryState(root, id) });
  const w: World = {
    root,
    usage: [],
    costs: new Map(),
    phases: [],
    started: [],
    conductors: [],
    agents: [],
    commits: [],
    mainGit: [],
    signalAfterPhase: null,
    outcomes: [],
    outcomesBy: {},
    usageAt: null,
    gate: (id, phase) => {
      let release!: () => void;
      gates.set(`${id}:${phase}`, new Promise<void>((resolve) => (release = resolve)));
      return release;
    },
    reportBody: "",
    incidents: null,
    detached: [],
    captured: [],
    captureHook: null,
    pauses: [],
    retroExit: 0,
    gitHook: null,
    npmHook: null,
    npmCiHook: null,
    npmCis: [],
    limits: limitsOf({ ceiling: 98 }, opts.settings),
    afterPhase: null,
    merges: [],
    storiesMarks: [],
    stepMarks: [],
    staleMarks: [],
    firedMarks: [],
    checkHook: null,
    checks: 0,
    planHook: null,
    lines: [],
    story: read,
    stories: () => loadBacklog(root).stories.map((s) => read(s.id)),
    run: (id) => new RunStore(root).get(id),
    deps: undefined as unknown as Deps,
  };
  let stop = false;
  const mergedBranches = new Set<string>();
  const worktree = (id: string) => runCheckout(join(root, "wt", id));
  const plan = (cwd: string, id: string) => newPlanFile(cwd, id);
  /** The fake git, its stdout as the hook gives it: the deps' `gitRaw`, and `git` once trimmed. */
  const gitRaw = (cwd: string, ...args: string[]): GitResult => {
    const hooked = w.gitHook?.(cwd, args);
    if (hooked) return hooked;
    if (cwd === root) w.mainGit.push(args);
    if (args[0] === "commit") w.commits.push(args[2]!);
    if (args[0] === "merge") w.commits.push(args.join(" "));
    // `git rm` removes its paths, so a test sees them gone.
    if (args[0] === "rm") for (const p of args.includes("--") ? args.slice(args.indexOf("--") + 1) : args.slice(1).filter((a) => !a.startsWith("-"))) rmSync(join(cwd, p), { recursive: true, force: true });
    // Main holds a run branch once it is merged; every other ancestry check says yes.
    if (cwd === root && args[0] === "merge" && args[1] === "--no-ff") mergedBranches.add(args[args.length - 1]!);
    if (args[0] === "merge-base" && args[1] === "--is-ancestor" && args[2]?.startsWith("run/") && args[3] === "main") return mergedBranches.has(args[2]) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    // Every path asked about is tracked, as a local story's files are.
    if (args[0] === "ls-files") return { ok: true, out: args.slice(args.indexOf("--") + 1).join("\n") };
    return { ok: true, out: "" };
  };
  w.deps = {
    root,
    unitCap: opts.unitCap ?? 4,
    planCheck: () => {
      const count = w.checks++;
      return { issues: [], notes: [], ...w.checkHook?.(count) };
    },
    subagents: (): SubagentSpan[] => [],
    now: worldNow,
    log: (line) => w.lines.push(line),
    usage: (_cwd, label): Reading | null => w.usageAt?.(label) ?? { used: w.usage.length > 1 ? w.usage.shift()! : (w.usage[0] ?? 0), resetsAt: 1 },
    costs: (_cwd, id) => new Map(w.costs.get(id) ?? []),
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
        const hooked = w.planHook?.(launch);
        writeFileSync(plan(launch.cwd, launch.id), hooked?.plan ?? planWith(n));
        // Only the first story hands back a carryover story, so a test backlog ends.
        const carry = launch.id === "alpha" && (launch.prompt.includes("Trim your plan") || opts.carryover);
        result = { outcome: "planned", carryover: carry ? { id: `${launch.id}-rest`, part: "the rest" } : null, ...(opts.small ? { small: true } : {}), ...hooked?.result };
      }
      // A resumed launch keeps its session's id, as runAgent does.
      return { session: launch.resume ?? `s-${w.agents.length}`, exit: launch.role === "retro" ? w.retroExit : 0, result, log: "log" };
    },
    phase: async (cwd, id, phase, rest, model, fableOverride): Promise<PhaseRun> => {
      w.started.push(`${id}:${phase}`);
      w.conductors.push({ phase: `${id}:${phase}`, model, fableOverride });
      await gates.get(`${id}:${phase}`);
      w.phases.push(`${id}:${phase}${rest ? ":rest" : ""}`);
      const outcome = w.outcomesBy[id]?.shift() ?? w.outcomes.shift() ?? "DONE";
      const names = planPhases(readFileSync(plan(cwd, id), "utf8")).map((p) => p.name);
      // Like a conductor's consolidation: the last phase deletes the plan, any other drops its own bullet.
      if (outcome === "DONE" && phase === names[names.length - 1]) rmSync(plan(cwd, id));
      else if (outcome === "DONE") writeFileSync(plan(cwd, id), readFileSync(plan(cwd, id), "utf8").replace(new RegExp(`^- \\*\\*${phase},.*\\n`, "m"), ""));
      const report = join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`);
      mkdirSync(join(cwd, "tmp", "state", "full-runs"), { recursive: true });
      writeFileSync(report, `- Outcome: ${outcome}\n- Units: 2\n${w.incidents === null ? "" : `- Incidents: ${w.incidents}\n`}- Inefficient: none\n${w.reportBody}`);
      if (w.signalAfterPhase !== null && w.phases.length >= w.signalAfterPhase) stop = true;
      w.afterPhase?.(w.phases.length);
      return { ok: true, exit: 0, session: `p-${w.phases.length}`, report: readFileSync(report, "utf8"), line: "conduct: ok" };
    },
    // Trimmed when it succeeds, as the real `git` is: a reader handed it in place of `gitRaw` loses a first field's space.
    git: (cwd, ...args) => {
      const r = gitRaw(cwd, ...args);
      return r.ok ? { ok: true, out: r.out.trim() } : r;
    },
    gitRaw,
    npm: async (cwd, script, ...args) => w.npmHook?.(cwd, script, args) ?? true,
    npmCi: async (checkout, log) => {
      w.npmCis.push({ checkout, log });
      return w.npmCiHook?.(checkout, log) ?? true;
    },
    runLogged: async (cwd, log, command, args) => {
      w.detached.push([cwd, log, command, ...args].join(" "));
      return 0;
    },
    capture: async (cwd, command, args) => {
      w.captured.push([cwd, command, ...args].join(" "));
      return w.captureHook?.(cwd, command, args) ?? { code: 0, stdout: `output of ${[command, ...args].join(" ")}\n`, stderr: "" };
    },
    pause: (ms) => w.pauses.push(ms),
    // A fresh launch has had no signal: setting `signalAfterPhase` back to null clears it.
    stopRequested: () => stop && w.signalAfterPhase !== null,
    limits: () => w.limits,
    writeLimits: (text) => {
      w.limits = text;
    },
    merged: (id) => w.merges.push(id),
    stories: (ids) => w.storiesMarks.push([...ids]),
    step: (id, step) => w.stepMarks.push(`${id} ${step ?? "-"}`),
    staleCode: (id, files) => w.staleMarks.push(`${id} ${files.join(",")}`),
    stopAfter: (id) => w.firedMarks.push(id ?? "-"),
    runnerCode: () => ["scripts/run-queue.ts", "scripts/lib/runner-lock.ts"],
  };
  return w;
}

/**
 * Sets story `id`'s life in the checkout at `root` through the store, so its schema and the backlog's checks see it
 * (a state no variant allows throws): a test's run part way through its life. Returns the run written.
 */
export function putRun(root: MainCheckout, id: string, life: Life): StoryRun {
  return new RunStore(root).update(id, (run) => ({ ...run, life })).run;
}

/**
 * Makes the world's runs quiet, as the retro gate reads them: each phase report says `Incidents: none`, and each
 * session records its cost as it ends, the planner $1.50 and each phase's conductor $0.80, so a story of two phases
 * costs $3.10 before its retro. Whether a story is small is the world's `small` option (with `planPhases: 1`).
 */
export function smallRun(w: World): void {
  w.incidents = "none";
  const record = (id: string, session: string, usd: number) => w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [session, usd]]));
  const { agent, phase } = w.deps;
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role === "planner") record(launch.id, `planner ${run.session}`, 1.5);
    return run;
  };
  w.deps.phase = async (cwd, id, name, rest, model, fableOverride) => {
    const run = await phase(cwd, id, name, rest, model, fableOverride);
    record(id, `phase ${name}${rest ? " rest" : ""} ${run.session ?? ""}`, 0.8);
    return run;
  };
}

/** Adds lone story `id` to the world's backlog, with a Design authority line. */
export function addLone(w: World, id: string, priority: number | null): void {
  writeStory(w.root, storyOf(id, { epic: null, priority, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n` }));
}
