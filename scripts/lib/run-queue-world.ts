// The fake world for the runner's tests: a temp main checkout, fake agents, phases and git.
import { cpSync, existsSync, mkdtempSync, mkdirSync, renameSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, relative } from "node:path";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { LEDGER_PATH } from "../optimization-ledger.ts";
import type { Deps } from "../run-queue.ts";
import { mainCheckout, runCheckout, type MainCheckout } from "./checkouts.ts";
import { type Story, type StoryState, loadBacklog } from "./backlog.ts";
import { type StoryFile, storyFileText, writeStoryFile } from "./backlog-files.ts";
import { createBranchStore } from "./backlog-store-branch.ts";
import { type BacklogStore, provideStore, storeFor } from "./backlog-store-for.ts";
import { seedPriority, seedRoot, seedState } from "./backlog-store-seed.ts";
import type { PlanCheck } from "./plan-check.ts";
import { BACKLOG_ROOT, DONE_STORIES_DIR, EPICS_READY_DIR, newPlanFile, runRecordFile, STORIES_DIR } from "./plan-paths.ts";
import { type AgentLaunch, type GitResult, type SubagentSpan, type Reading, type AgentRun, type PhaseRun } from "./run-queue-procs.ts";
import { type QueueSettings, type RunLimits, type StandingKeys, formatSettings, NO_RUN_KEYS } from "./run-queue-settings.ts";
import { planPhases } from "./run-queue-state.ts";
import { type Life, saveParts, storyOf as storyOfRun, type StoryRun } from "./run-queue-life.ts";
import { runOf, sendCommand } from "./run-queue-store.ts";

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

/** The fixed time of a test world: what its `deps.now` gives, and what its store stamps a write with. */
const worldNow = (): Date => new Date("2026-12-05T00:00:00Z");

/**
 * Writes `story` as its file in the checkout at `root`, in the done stories' folder when it is done and among the
 * open ones when not, and nowhere else: the file holds none of what the story's record does (its status, its
 * priority, `skipRetro`).
 */
export function writeStoryFileOf(root: string, story: Story): void {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = story;
  // The file's schema checks the values, so a story no file can hold throws.
  const file = { ...front, done: status === "done" } as StoryFile;
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${story.id}.md`), { force: true });
  if (!file.done) writeStoryFile(root, file);
  else {
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, `${story.id}.md`), storyFileText(file));
  }
}

/**
 * A temp checkout holding the given stories: each one's file, and its record (its status, priority and `skipRetro`,
 * with its lifecycle in `states`) in a memory store seeded for the checkout, which runs on the world's clock. The
 * store alone says what state a story is in.
 */
export function backlogRoot(stories: Story[], states: Record<string, StoryState> = {}): MainCheckout {
  const root = mainCheckout(mkdtempSync(join(tmpdir(), "run-queue-")));
  for (const s of stories) writeStoryFileOf(root, s);
  seedRoot(root, stories, states, {}, { now: worldNow });
  return root;
}

/**
 * Adds story `story` to the backlog of a `backlogRoot` checkout, or rewrites it: its file, and its record's priority
 * and `skipRetro`. Its lifecycle becomes `state` under the story's status; with no `state`, a story whose status is
 * its record's keeps the lifecycle it has. Throws for a lifecycle no story can be in.
 */
export function putStory(root: string, story: Story, state?: StoryState): void {
  writeStoryFileOf(root, story);
  const record = storeFor(root).story(story.id);
  if (state !== undefined || !record || record.life.status !== story.status) seedState(root, story.id, state ?? {}, story.status);
  if ((record?.priority?.value ?? null) !== (story.priority ?? null)) seedPriority(root, { kind: "story", id: story.id }, story.priority ?? null, "user");
  if ((record?.skipRetro ?? false) !== (story.skipRetro === true)) sendCommand(root, { kind: "skip-retro-set", id: story.id, on: story.skipRetro === true }, "user");
}

/** Writes epic `name` in `dir`, and gives its record `priority` in the store seeded for `root`. */
function writeEpic(root: string, name: string, priority: number | null, dir = EPICS_READY_DIR): void {
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, dir, name), `# Epic\n\n**Status:** READY\n\n## Open decisions\n\nnone\n`);
  seedPriority(root, { kind: "epic", id: name }, priority, "user");
}

export type World = {
  deps: Deps;
  root: MainCheckout;
  /** The backlog's store of the world's root, on the world's clock: a memory store, or a branch-file store (`WorldOptions.branchStore`). A test reads its `events()`. */
  store: BacklogStore;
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
  /** Every git call the fake git answered, in order: the checkout it ran in, and its arguments. */
  git: { cwd: string; args: string[] }[];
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
  /** Story `id`'s file and its record in the store, as one object: the joined story, with its lifecycle's fields. */
  story(id: string): Story & StoryState;
  /** Every story, by id, as `story` reads it. */
  stories(): (Story & StoryState)[];
  /** Story `id`'s run: its file, with its record in the store. */
  run(id: string): StoryRun;
};

/** A settings file's text: the world's standing settings (`settingsOf(standing)`), and the limits given, unset limits as null. */
export function limitsOf(limits: Partial<RunLimits>, standing: Partial<StandingKeys> = {}): string {
  return formatSettings({ ...settingsOf(), ...standing, ...NO_RUN_KEYS, ...limits });
}

export type WorldOptions = {
  planPhases?: number;
  carryover?: boolean;
  unitCap?: number;
  small?: boolean;
  settings?: Partial<StandingKeys>;
  /**
   * The story whose record file in its run tree (`runRecordFile(deps.worktree(id), id)`) holds the world's store, as a
   * cloud session's does: a branch-file store made there with that story's seeded record alone, no epic's and no
   * event. The seeding helpers (`putStory`, `seedState`) no longer reach the store of such a world.
   */
  branchStore?: string;
};

/**
 * A fake world: a temp main checkout whose backlog holds story `ids[i]` in epic `<id>-epic.md` (in ready/, priority
 * i + 1); worktrees under it, agents that write plans, phases that write reports.
 */
export function world(ids: string[], opts: WorldOptions = {}): World {
  const root = backlogRoot(ids.map((id) => storyOf(id)));
  ids.forEach((id, i) => writeEpic(root, `${id}-epic.md`, i + 1));
  const gates = new Map<string, Promise<void>>();
  const read = (id: string) => {
    const run = runOf(root, id);
    return { ...storyOfRun(run), ...saveParts(run).state };
  };
  const w: World = {
    root,
    store: storeFor(root),
    usage: [],
    costs: new Map(),
    phases: [],
    started: [],
    conductors: [],
    agents: [],
    commits: [],
    git: [],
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
    run: (id) => runOf(root, id),
    deps: undefined as unknown as Deps,
  };
  let stop = false;
  const mergedBranches = new Set<string>();
  const text = (cwd: string, path: string): string | null => (existsSync(join(cwd, path)) ? readFileSync(join(cwd, path), "utf8") : null);
  /**
   * What the fake git keeps of a run worktree's branch: each file a commit of listed paths left (its text, null for a
   * file gone), and each `git mv`. A path no commit listed is as main has it, since the branch forked there.
   */
  const branches = new Map<string, { head: Map<string, string | null>; moves: [string, string][] }>();
  const branchOf = (cwd: string) => branches.get(cwd) ?? branches.set(cwd, { head: new Map(), moves: [] }).get(cwd)!;
  const headText = (cwd: string, path: string): string | null => (branchOf(cwd).head.has(path) ? branchOf(cwd).head.get(path)! : cwd === root ? null : text(root, path));
  const after = (args: string[]): string[] => (args.includes("--") ? args.slice(args.indexOf("--") + 1) : []);
  /** A merge of a run branch brings its commits' files to main: a moved file moves with main's text, as a rebase leaves it. */
  const bringToMain = (cwd: string): void => {
    const { head, moves } = branchOf(cwd);
    const moved = new Set<string>();
    for (const [from, to] of moves) {
      if (!existsSync(join(root, from))) continue;
      mkdirSync(dirname(join(root, to)), { recursive: true });
      renameSync(join(root, from), join(root, to));
      moved.add(from).add(to);
    }
    for (const [path, was] of head) {
      if (moved.has(path)) continue;
      if (was === null) rmSync(join(root, path), { recursive: true, force: true });
      else {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), was);
      }
    }
  };
  const worktree = (id: string) => runCheckout(join(root, "wt", id));
  if (opts.branchStore !== undefined) {
    const id = opts.branchStore;
    const { version, stories } = w.store.dump();
    w.store = createBranchStore(runRecordFile(worktree(id), id), { version, stories: { [id]: stories[id] }, epics: {}, events: [] }, { now: worldNow });
    provideStore(root, w.store);
  }
  const plan = (cwd: string, id: string) => newPlanFile(cwd, id);
  /** The fake git, its stdout as the hook gives it: the deps' `gitRaw`, and `git` once trimmed. */
  const gitRaw = (cwd: string, ...args: string[]): GitResult => {
    const hooked = w.gitHook?.(cwd, args);
    if (hooked) return hooked;
    w.git.push({ cwd, args });
    if (cwd === root) w.mainGit.push(args);
    if (args[0] === "commit") w.commits.push(args[2]!);
    // The staged paths that differ from the branch's last commit, as `commitChanges` asks before it commits them.
    if (args[0] === "diff" && args.includes("--cached") && args.includes("-z")) return { ok: true, out: after(args).filter((p) => text(cwd, p) !== headText(cwd, p)).join("\0") };
    if (args[0] === "commit" && cwd !== root) for (const p of after(args)) branchOf(cwd).head.set(p, text(cwd, p));
    if (args[0] === "mv") {
      const [from, to] = after(args) as [string, string];
      renameSync(join(cwd, from), join(cwd, to));
      branchOf(cwd).moves.push([from, to]);
    }
    if (args[0] === "merge") w.commits.push(args.join(" "));
    // `git rm` removes its paths, so a test sees them gone.
    if (args[0] === "rm") for (const p of args.includes("--") ? args.slice(args.indexOf("--") + 1) : args.slice(1).filter((a) => !a.startsWith("-"))) rmSync(join(cwd, p), { recursive: true, force: true });
    // Main holds a run branch once it is merged; every other ancestry check says yes.
    if (cwd === root && args[0] === "merge" && args[1] === "--no-ff") {
      const branch = args[args.length - 1]!;
      mergedBranches.add(branch);
      bringToMain(worktree(branch.slice("run/".length)));
    }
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
      // The branch forks from main: the run worktree holds main's backlog, and the ledger when main has one.
      for (const path of [BACKLOG_ROOT, relative(REPO_ROOT, LEDGER_PATH)]) if (existsSync(join(root, path))) cpSync(join(root, path), join(worktree(id), path), { recursive: true });
      // Every checkout of a clone has the one store, so a read in the run worktree gets the world's.
      provideStore(worktree(id), w.store);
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
 * Sets story `id`'s life in the store seeded for the checkout at `root`, checked as a story's lifecycle (a state no
 * variant allows throws): a test's run part way through its life. Returns the run as it then reads.
 */
export function putRun(root: MainCheckout, id: string, life: Life): StoryRun {
  seedState(root, id, saveParts({ id, spec: runOf(root, id).spec, life }).state, life.status);
  return runOf(root, id);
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
  putStory(w.root, storyOf(id, { epic: null, priority, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n` }));
}
