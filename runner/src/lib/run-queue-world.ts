/**
 * The fake world for the runner's tests: a temp main checkout, fake agents, phases and git. What it does not model:
 * - Landable marks: `handoffWith` writes `**Landable cut:** none` and names no cluster; a `handoffHook` returns a
 *   handoff whose cut names a cluster its *Work map* marks `landable`.
 * - A moved story file: the fake merge (`bringToMain`) carries only what a `git mv` or a `commit -- <paths>` in the
 *   run worktree named; for the merge git makes, run the world on a scene's repo (`WorldOptions.repo`).
 * - A retro that `checkStop` ends: the fake agent returns at once; hold it with `gate(id, "retro")`, then set the mark.
 * - `commitFiles(cwd, files, message)`: the checkout first, the message last; only on a scene's repo, the fake git throws.
 */
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, renameSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { basename, join, dirname, relative } from "node:path";
import { mock } from "node:test";
import type { z } from "zod";
import { REPO_ROOT } from "./repo-paths.js";
import { LEDGER_PATH } from "../optimization-ledger.ts";
import type { Deps } from "../run-queue.ts";
import { type Checkout, mainCheckout, type MainCheckout, runCheckout } from "./checkouts.ts";
import { type Story, type StoryState, loadBacklog } from "./backlog.ts";
import { type StoryFile, storyFileText, writeStoryFile } from "./backlog-files.ts";
import { createBranchStore } from "./backlog-store-branch.ts";
import { type BacklogStore, provideStore, storeFor } from "./backlog-store-for.ts";
import { SEED_VERSION, seedPriority, seedRoot, seedSettings, seedState } from "./backlog-store-seed.ts";
import { BACKLOG_ROOT, DONE_STORIES_DIR, epicFile, epicPath, PLANS_ACTIVE_DIR, runRecordFile, STORIES_DIR, storyId } from "./plan-paths.ts";
import { HANDOFF_SECTIONS } from "./handoff-check.ts";
import type { PhaseLaunch } from "./run-queue-phases.ts";
import { type checkResultSchema, type CheckRun, type CommandValues, fillCommand } from "./project-checks.ts";
import { parseProjectSettings, PROJECT_SETTINGS_FILE, type ProjectSettings, type settingsSchema } from "./project-settings.ts";
import { npmScript } from "./run-recording-world.ts";
import { type AgentLaunch, type SubagentSpan, type Reading, type AgentRun, type PhaseRun } from "./run-queue-procs.ts";
import { endTrimmed, type GitResult, type GitRun } from "./git-run.ts";
import { DRIVER_EXIT } from "./launch-requests.ts";
import { OWN_STORE_VERSION, STORE_VERSION_FILE } from "./run-queue-reload.ts";
import { type QueueSettings, type RunLimits, type RunnerSettings, type StandingKeys, NO_RUN_KEYS } from "./run-queue-settings.ts";
import { sendSettings, storedSettings } from "./runner-settings-store.ts";
import { LAST_HEADING } from "./retro-view-end.ts";
import { type Life, saveParts, storyOf as storyOfRun, type StoryRun } from "./run-queue-life.ts";
import { runOf, sendCommand } from "./run-queue-store.ts";
import type { RunnerOutcome } from "./run-story-launch.ts";
import { tempCheckout } from "./temp-checkout.ts";

/**
 * A handoff that passes the handoff check against a world story (one Definition of Done item, D1): every section, no
 * path, D1 left, no cluster named and so no landable cut.
 */
export function handoffWith(id: string, phase: string): string {
  const body = (title: string): string => (title === "Clusters left" ? "1. D1, the rest" : "- none");
  return `# ${id}: handoff\n\nPhase ${phase} handed off.\n\n**Landable cut:** none (no cluster's commits are on the branch yet)\n\n${HANDOFF_SECTIONS.map((title) => `## ${title}\n\n${body(title)}\n`).join("\n")}`;
}

/** The store version file's text at `version`. */
export const versionText = (version: number): string => `{ "version": ${version} }\n`;

/**
 * The store version file a scene's first commit holds, at the fixed version of a seeded store: below any runner's own,
 * so it reads as not raised, and the same after a raise of `STORE_VERSION`, so the raise changes no recording.
 */
export const SEEDED_VERSION_FILE = { [STORE_VERSION_FILE]: versionText(SEED_VERSION) };

/** The standing settings a test world's store holds. */
export function settingsOf(extra: Partial<QueueSettings> = {}): QueueSettings {
  return {
    parallel: 1,
    modelOverrides: {},
    haltOnPark: false,
    autoReload: false,
    phaseCap: 6,
    contextThreshold: 300,
    prioritize: null,
    focusEpic: null,
    cloudCap: 0,
    ...extra,
  };
}

/** A todo story in its own epic `<id>-epic.md`, priority 1, unless `front` says otherwise. */
export function storyOf(id: string, front: Partial<Story> = {}): Story {
  return { id: storyId(id), status: "todo", epic: `${id}-epic.md`, priority: 1, after: [], related: [], effort: "high", size: null, defer_until: null, body: `The part ${id} covers.\n\n## Definition of Done\n\n- The part is done.\n`, ...front };
}

/** The fixed time of a test world: what its `deps.now` gives, and what its store stamps a write with. */
const worldNow = (): Date => new Date("2026-12-05T00:00:00Z");

/**
 * Writes `story` as its file in the checkout at `root`, in the done stories' folder when it is done and among the
 * open ones when not, and nowhere else: the file holds none of what the story's record does (its status, its
 * priority, `skipRetro`, `last`).
 */
export function writeStoryFileOf(root: Checkout, story: Story): void {
  const { status, priority: _priority, skipRetro: _skipRetro, last: _last, created: _created, ...front } = story;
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
export function backlogRoot(stories: Story[], states: Record<string, StoryState> = {}, root: MainCheckout = tempCheckout("run-queue-")): MainCheckout {
  for (const s of stories) writeStoryFileOf(root, s);
  seedRoot(root, stories, states, {}, { now: worldNow });
  return root;
}

/**
 * Adds story `story` to the backlog of a `backlogRoot` checkout, or rewrites it: its file, and its record's priority
 * `skipRetro` and `last`. Its lifecycle becomes `state` under the story's status; with no `state`, a story whose status is
 * its record's keeps the lifecycle it has. Throws for a lifecycle no story can be in.
 */
export function putStory(root: Checkout, story: Story, state?: StoryState): void {
  writeStoryFileOf(root, story);
  const record = storeFor(root).story(story.id);
  if (state !== undefined || !record || record.life.status !== story.status) seedState(root, story.id, state ?? {}, story.status);
  if ((record?.priority?.value ?? null) !== (story.priority ?? null)) seedPriority(root, { kind: "story", id: story.id }, story.priority ?? null, "user");
  if ((record?.skipRetro ?? false) !== (story.skipRetro === true)) sendCommand(root, { kind: "skip-retro-set", id: story.id, on: story.skipRetro === true }, "user");
  if ((record?.last ?? false) !== (story.last === true)) sendCommand(root, { kind: "last-set", id: story.id, on: story.last === true }, "user");
}

/** Writes the ready epic `name`'s file in the checkout at `root`. */
function writeEpicFile(root: Checkout, name: string): void {
  const file = epicPath(root, epicFile(name));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `# Epic\n\n**Status:** READY\n\n## Open decisions\n\nnone\n`);
}

/** Writes the ready epic `name`, and gives its record `priority` in the store seeded for `root`. */
function writeEpic(root: Checkout, name: string, priority: number | null): void {
  writeEpicFile(root, name);
  seedPriority(root, { kind: "epic", id: epicFile(name) }, priority, "user");
}

/**
 * Writes the files `world(ids)` puts in its main checkout, each story's and its epic's, and no store: what a scene's
 * setup commits on main before a world runs on its repo (`WorldOptions.repo`), so that a run branch holds them.
 */
export function writeWorldFiles(root: Checkout, ids: string[]): void {
  for (const id of ids) {
    writeStoryFileOf(root, storyOf(id));
    writeEpicFile(root, `${id}-epic.md`);
  }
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
  /** Each phase call as it ends, `id:phase`, with `:rest` for a rest and `:fix` for a handoff fix. */
  /** Each phase call as it begins, `id:phase`, and each call of a gated step (`gate`), `id:step`; `phases` records each phase as it ends. */
  started: string[];
  /** Each phase call's launch as it begins: `id:phase`, and what `deps.phase` was given. */
  owners: ({ phase: string } & PhaseLaunch)[];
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
  /**
   * Phase outcomes, shared by every story, read after `outcomesBy`; with neither, a phase before the world's last
   * (`WorldOptions.phases`, default 2) reports `HANDOFF` and the last `DONE`.
   */
  outcomes: string[];
  /** Per-story phase outcomes, read before the shared `outcomes` queue. */
  outcomesBy: Record<string, string[]>;
  /** Answers a usage reading by its label (`before <id>.md phase X`) before the shared `usage` queue; null to fall through. */
  usageAt: ((label: string) => Reading | null) | null;
  /**
   * Makes story `id`'s `phase` call await until the returned release runs; or with `phase` a step's name, its call in
   * story `id`'s run worktree: the gate's npm `verify` or `test`, the `retro` or `auditor` agent, the `optimize`.
   * A step the runner ends meanwhile (`deps.endPhase`) fails as an ended process does.
   */
  gate(id: string, phase: string): () => void;
  /** Answers the handoff a phase that does not end the story writes, by story, phase and whether it is a fix; null for the default (`handoffWith`). */
  handoffHook: ((id: string, phase: string, fix: boolean) => string | null) | null;
  /** Called by each fake phase before it writes its report: may write files into the run worktree `cwd`; a string it returns is appended to that phase's report. */
  onPhase?: ((cwd: string, id: string, phase: string, outcome: string) => string | undefined) | null;
  /** Appended to each phase report the fake owner writes, as its `## Open decisions` section. */
  reportBody: string;
  /** The `Incidents:` field each phase report the fake owner writes holds (`none` for a quiet run); null for no such line. */
  incidents: string | null;
  /** The logged processes run: `cwd log command args…`. */
  detached: string[];
  /** The captured processes run (`deps.capture`): `cwd command args…`. */
  captured: string[];
  /**
   * Answers a captured process before the default, which exits 0 with the stdout `output of <command args…>` and a
   * newline, a token report's with the heading of its last section after it; null to fall through.
   */
  captureHook: ((cwd: string, command: string, args: string[]) => { code: number | null; stdout: string; stderr: string } | null) | null;
  pauses: number[];
  /** Each wait the loop began for a raised `parallel`, an idle poll or a story's wait in its slot, its `ms`. */
  ticks: number[];
  /**
   * True (the default) to end the run once it idles, as a signal would, so a test whose stories are all done or
   * blocked ends: its first idle reason sets the world's signal, and the idle poll ends at once. A launch (a new
   * `QueueRun`) clears that signal. False to keep the run idling, its polls ended by `tickNow`.
   */
  endIdle: boolean;
  /** Each idle reason the run reported (the lock's `idle` line), `-` for a cleared one. */
  idleMarks: string[];
  /** Each wait in a slot the run reported (the lock's `wait` lines), `<id> <reason>`, `<id> -` for a cleared one. */
  waitMarks: string[];
  /** Ends the waits begun so far: the loop then reads `parallel` again. A wait never ends otherwise. */
  tickNow(): void;
  /** Ends the waits between reads of a running phase's marks begun so far (`deps.stopPoll`); a wait never ends otherwise. */
  pollNow(): void;
  /** Each step the run ended at once (`deps.endPhase`), `<id> <transport>`: its gate, if any, is released, and the step fails as an ended `conduct`, `npm` or agent does. */
  ended: string[];
  /** The retro's exit code. */
  retroExit: number;
  /** What `deps.driver()` answers: why no driver session is there, or null while one is. */
  driverQuiet: string | null;
  /**
   * Why the driver session's side gives up each launch from now on, or null: each phase then fails as `conduct` does
   * on `DRIVER_EXIT`, and each agent as `runAgent` does under the session transport with no driver.
   */
  driverGone: string | null;
  /** Answers a git call before the default success, its stdout untrimmed, or null to fall through. */
  gitHook: ((cwd: string, args: string[]) => GitResult | null) | null;
  /** Answers a check before the default success, by its npm script (or its program) and arguments, with whether it passes or its exit code, or null to fall through. */
  npmHook: ((cwd: string, script: string, args: string[], values: CommandValues) => boolean | number | null) | null;
  /** The project's settings, as its settings file holds them; `WORLD_PROJECT` until a test sets others. */
  project: z.input<typeof settingsSchema>;
  /** What `checks.failures` prints of the log at `log` in `cwd`; null for nothing listed. */
  failuresHook: ((cwd: string, log: string) => string) | null;
  /** Answers a setup of the settings before the default success, or null to fall through. */
  setupHook: ((checkout: string, log: string) => boolean | null) | null;
  /** Each setup the run started, in order. */
  setups: { checkout: string; log: string }[];
  /**
   * On a scene's repo (`WorldOptions.repo`), the files story `id`'s `phase` commits on its run branch besides
   * `work/<id>-<phase>.md`, as a phase owner commits its work, by path from the checkout; null for none.
   */
  workHook: ((id: string, phase: string) => Record<string, string> | null) | null;
  /**
   * On a scene's repo (`WorldOptions.repo`), writes `files` in checkout `cwd` (null deletes one) and commits them,
   * with no hook and empty when nothing changed, as a phase owner or the user does: kept as the branch's, so that a
   * replay's merge brings them to main as git's did. Throws on the fake git, which keeps no commit.
   */
  commitFiles(cwd: string, files: Record<string, string | null>, message: string): void;
  /**
   * The runner's settings in the world's store, every key; null when it holds none. Setting it writes the store's
   * rows with no event, as a test's runner finds them; a world on a branch store keeps them in memory, as a cloud
   * run keeps its own.
   */
  limits: RunnerSettings | null;
  /** Called after each phase with the count run so far, as the user changing the settings mid-run. */
  afterPhase: ((count: number) => void) | null;
  /** The story ids the run reported after each merge. */
  merges: string[];
  /** Each list of stories under way the run reported, empty each time it was done with them. */
  storiesMarks: string[][];
  /** Each end-of-story step the run reported, `<id> <step>`, `-` for a cleared one. */
  stepMarks: string[];
  /** Each stale-code note the run reported, `<id> <files joined by ,>`. */
  staleMarks: string[];
  /** The files changed on `main` since launch, as `changedSinceLaunch` gives them; a test sets them. */
  mainChanges: string[];
  /** Each phase start the run reported, `<id> new`, or `<id> keep` for a rest phase. */
  phaseMarks: string[];
  /** Each merge-lock wait the run reported, `<id> wait`, `-` for a cleared one. */
  mergeWaitMarks: string[];
  /** Each fired `stopAfter` mark the run recorded in the lock, `-` for a cleared one. */
  firedMarks: string[];
  lines: string[];
  /**
   * What the fake cloud launch (`deps.cloud.launch`) comes to for story `id` (`passed`, `refused`, `stopped`), with
   * nothing written; null to fall through to the default, which fires it: the story is marked in the store's cloud as
   * the real launch marks it (`cloud-launched`, then `cloud-fired`, as the runner), before the launch yields.
   */
  cloudHook: ((id: string) => RunnerOutcome | null) | null;
  /** Each cloud launch the run began, `<id> <ceiling>`. */
  cloudLaunches: string[];
  /** Each story the run told the lock it fired into the cloud (the lock's `cloud-launched`). */
  cloudMarks: string[];
  /** Each stop of the run's cloud launches it told the lock, `<seq> <why>`, `-` for a cleared one (the lock's `cloud-stop`). */
  cloudStopMarks: string[];
  /** Story `id`'s file and its record in the store, as one object: the joined story, with its lifecycle's fields. */
  story(id: string): Story & StoryState;
  /** Every story, by id, as `story` reads it. */
  stories(): (Story & StoryState)[];
  /** Story `id`'s run: its file, with its record in the store. */
  run(id: string): StoryRun;
};

/**
 * Settings with the world's standing settings (`settingsOf(standing)`) and the limits given, unset limits as null and
 * `transport` `process`, so a world needs no driver session unless a test sets `session`.
 */
export function limitsOf(limits: Partial<RunLimits>, standing: Partial<StandingKeys> = {}): RunnerSettings {
  return { ...settingsOf(), ...standing, ...NO_RUN_KEYS, transport: "process", ...limits };
}

export type WorldOptions = {
  /** How many phases a story runs when no outcome is queued: `HANDOFF` before the last, `DONE` at it (default 2). */
  phases?: number;
  unitCap?: number;
  settings?: Partial<StandingKeys>;
  /**
   * The story whose record file in its run tree (`runRecordFile(deps.worktree(id), id)`) holds the world's store, as a
   * cloud session's does: a branch-file store made there with that story's seeded record alone, no epic's and no
   * event. The seeding helpers (`putStory`, `seedState`) no longer reach the store of such a world.
   */
  branchStore?: string;
  /**
   * A scene's repo (`git-scene.ts`) for the world to run on, in place of a temp checkout and the fake git: its main
   * checkout `root`, which the world seeds with its backlog's files and store as `backlogRoot` does, and the scene's
   * runners, which answer every git call (after `gitHook`). `makeWorktree` adds the run worktree `<root>/wt/<id>` for
   * real, from main. Under replay git writes no file, so the world does what git's write did when git has not: it
   * makes the added worktree's folder, and moves, removes and merges files as the fake does; a test's own writes it
   * makes itself. The repo's main holds the world's files (`writeWorldFiles`), and ignores `wt/` and `tmp/`.
   */
  repo?: { root: string; git: GitRun; gitRaw: GitRun };
};

/** The settings of a world's project: the checks of a repo such as this one, and each other setting's default. */
export const WORLD_PROJECT: World["project"] = {
  version: 1,
  name: "world",
  checks: {
    setup: { command: ["npm", "ci"], inputs: ["package-lock.json"], installs: "node_modules" },
    full: {
      command: ["npm", "run", "-s", "verify"],
      gate: [
        ["npm", "run", "-s", "verify", "--", "--since", "{main}", "--reuse"],
        ["npm", "run", "-s", "test"],
      ],
      since: ["npm", "run", "-s", "verify", "--", "--since", "{since}"],
      ignores: ["docs/notes/", "docs/backlog/", "docs/plans/", "*.md"],
    },
    failures: { command: ["npm", "run", "-s", "failed-tests", "--", "{log}"] },
    rerun: { command: ["npm", "run", "-s", "test", "--", "{files}"] },
  },
};

/** The settings of a project whose landings record what the changed tests read after a rebase, as this repo's do. */
export const LANDING_PROJECT: ProjectSettings = parseProjectSettings(
  JSON.stringify({
    ...WORLD_PROJECT,
    generators: { afterRebase: [{ command: ["npm", "run", "-s", "test-doc-reads", "--", "--write", "--since", "{main}"], writes: ["scripts/lib/doc-reads.json"] }] },
  }),
);

/** The settings file of a scene's checkout, whose new worktrees get what this repo's do. */
export const WORKTREE_SETTINGS_FILE: Record<string, string> = {
  [PROJECT_SETTINGS_FILE]: JSON.stringify({ version: 1, name: "scene", worktrees: { link: ["node_modules", ".venv"], copy: ["tmp/cache", "tmp/state"], make: ["tmp/scratch"], unitLeaves: ["tmp/state/verify-baseline.json", "tmp/state/compare.json", "tmp/state/*/", "tmp/state/*.jsonl"] }, checks: { full: { command: ["make"] } } }),
};

/** Writes `result` where a check of the scene was asked to leave its own (`{result}`), as a project's check does. */
export function writeCheckResult(file: string | undefined, result: z.input<typeof checkResultSchema>): void {
  if (file === undefined) throw new Error("the check was given no {result}");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
}

/** The npm script and its arguments that a landing's `check` was asked to run, its placeholders filled in. */
export function askedScript(command: readonly string[], run: CheckRun): string[] {
  const asked = npmScript(fillCommand(command, { worktree: run.cwd, ...run.values }));
  if (asked === null) throw new Error(`no npm script: ${command.join(" ")}`);
  return [asked.script, ...asked.args];
}

/** Leaves the packages of `checkout` as `npm ci` does: a folder for each its lockfile names, and npm's record of them. */
export function installPackages(checkout: string): void {
  const lock = join(checkout, "package-lock.json");
  if (!existsSync(lock)) return;
  const text = readFileSync(lock, "utf8");
  for (const key of Object.keys((JSON.parse(text) as { packages: Record<string, unknown> }).packages)) mkdirSync(join(checkout, key), { recursive: true });
  writeFileSync(join(checkout, "node_modules", ".package-lock.json"), text);
}

/**
 * A fake world: a temp main checkout whose backlog holds story `ids[i]` in epic `<id>-epic.md` (in ready/, priority
 * i + 1); worktrees under it, phase owners that write handoffs and reports.
 */
export function world(ids: string[], opts: WorldOptions = {}): World {
  const repo = opts.repo;
  const root = backlogRoot(ids.map((id) => storyOf(id)), {}, repo ? mainCheckout(repo.root) : undefined);
  ids.forEach((id, i) => writeEpic(root, `${id}-epic.md`, i + 1));
  const gates = new Map<string, Promise<void>>();
  /** The ends of the loop's waits for a raised `parallel` still pending (`tickNow`). */
  const waiting: (() => void)[] = [];
  /** The ends of the waits between reads of a phase's marks still pending (`pollNow`). */
  const polls: (() => void)[] = [];
  /** Each gated phase's release, by `id:phase`, so an ended phase lets its call go on. */
  const releases = new Map<string, () => void>();
  /** The stories whose step under way was ended (`deps.endPhase`): the phase or step call fails once its gate opens. */
  const killed = new Set<string>();
  /**
   * Waits at story `id`'s gate for `step` (`gate`), when one is set, noting the call in `started` as `id:step`; true
   * when the runner ended the step meanwhile, so the fake fails as an ended process does. With no gate there is
   * nothing to end.
   */
  const held = async (id: string, step: string): Promise<boolean> => {
    const gate = gates.get(`${id}:${step}`);
    if (gate === undefined) return false;
    w.started.push(`${id}:${step}`);
    await gate;
    return killed.delete(id);
  };
  const read =(id: string) => {
    const run = runOf(root, id);
    return { ...storyOfRun(run), ...saveParts(run).state };
  };
  let ownLimits: RunnerSettings | null = null;
  const w: World = {
    root,
    store: storeFor(root),
    usage: [],
    costs: new Map(),
    phases: [],
    started: [],
    owners: [],
    handoffHook: null,
    onPhase: null,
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
      releases.set(`${id}:${phase}`, release);
      return release;
    },
    reportBody: "",
    incidents: null,
    detached: [],
    captured: [],
    captureHook: null,
    pauses: [],
    ticks: [],
    endIdle: true,
    idleMarks: [],
    waitMarks: [],
    tickNow: () => {
      for (const end of waiting.splice(0)) end();
    },
    pollNow: () => {
      for (const end of polls.splice(0)) end();
    },
    ended: [],
    retroExit: 0,
    driverQuiet: null,
    driverGone: null,
    gitHook: null,
    npmHook: null,
    project: WORLD_PROJECT,
    failuresHook: null,
    setupHook: null,
    setups: [],
    workHook: null,
    commitFiles: (cwd, files, message) => {
      assert.ok(repo, "commitFiles: only a world on a scene's repo commits files");
      for (const [path, body] of Object.entries(files)) {
        if (body === null) rmSync(join(cwd, path), { force: true });
        else {
          mkdirSync(dirname(join(cwd, path)), { recursive: true });
          writeFileSync(join(cwd, path), body);
        }
      }
      const kept = Object.keys(files).filter((p) => files[p] !== null);
      const gone = Object.keys(files).filter((p) => files[p] === null);
      const steps = kept.length ? [repo.git(cwd, "add", "--", ...kept)] : [];
      if (gone.length) steps.push(repo.git(cwd, "rm", "-q", "--cached", "--ignore-unmatch", "--", ...gone));
      steps.push(repo.git(cwd, "commit", "-q", "--no-verify", "--allow-empty", "-m", message));
      for (const r of steps) assert.ok(r.ok, r.out);
      if (cwd !== root) for (const [path, body] of Object.entries(files)) branchOf(cwd).head.set(path, body);
    },
    get limits(): RunnerSettings | null {
      return opts.branchStore === undefined ? storedSettings(root) : ownLimits;
    },
    set limits(settings: RunnerSettings | null) {
      if (opts.branchStore === undefined) seedSettings(root, settings);
      else ownLimits = settings;
    },
    afterPhase: null,
    merges: [],
    storiesMarks: [],
    stepMarks: [],
    staleMarks: [],
    mainChanges: [],
    phaseMarks: [],
    mergeWaitMarks: [],
    firedMarks: [],
    lines: [],
    cloudHook: null,
    cloudLaunches: [],
    cloudMarks: [],
    cloudStopMarks: [],
    story: read,
    stories: () => loadBacklog(root, worldNow()).stories.map((s) => read(s.id)),
    run: (id) => runOf(root, id),
    deps: undefined as unknown as Deps,
  };
  w.limits = limitsOf({ ceiling: 98 }, opts.settings);
  let stop = false;
  /** Set by the run's first idle reason while `endIdle` holds: a signal, which the next launch clears. */
  let idleStop = false;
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
  // A run worktree's `.git` is a file, as `runCheckout` checks; one a test made by hand gets one, pointing nowhere,
  // since the world's git is a fake.
  const worktree = (id: string) => {
    const path = join(root, "wt", id);
    if (existsSync(path) && !existsSync(join(path, ".git"))) writeFileSync(join(path, ".git"), "gitdir: /nonexistent\n");
    return runCheckout(path);
  };
  if (opts.branchStore !== undefined) {
    const id = opts.branchStore;
    const { version, stories } = w.store.dump();
    w.store = createBranchStore(runRecordFile(worktree(id), id), { version, stories: { [id]: stories[id] }, epics: {}, events: [] }, { now: worldNow, version });
    provideStore(root, w.store);
  }
  const handoff = (cwd: string, id: string) => join(cwd, PLANS_ACTIVE_DIR, `${id}.md`);
  /**
   * A git call's writes, as git makes them: a commit of listed paths kept as its branch's, a move, a removal, and a
   * merge of a run branch bringing its files to main. On a scene's repo (`real`) git made them already, except under
   * replay, so each is done only when git has not: a move whose source is gone, a removal already made, and a merge's
   * files already as the branch left them change nothing.
   */
  const writes = (cwd: string, args: string[], real: boolean): void => {
    if (args[0] === "commit" && cwd !== root) for (const p of after(args)) branchOf(cwd).head.set(p, text(cwd, p));
    if (args[0] === "mv") {
      const [from, to] = after(args) as [string, string];
      if (!real || existsSync(join(cwd, from))) {
        if (real) mkdirSync(dirname(join(cwd, to)), { recursive: true });
        renameSync(join(cwd, from), join(cwd, to));
      }
      branchOf(cwd).moves.push([from, to]);
    }
    // `git rm` removes its paths, so a test sees them gone (git's `--cached` keeps them).
    if (args[0] === "rm" && !(real && args.includes("--cached"))) for (const p of args.includes("--") ? args.slice(args.indexOf("--") + 1) : args.slice(1).filter((a) => !a.startsWith("-"))) rmSync(join(cwd, p), { recursive: true, force: true });
    // Main holds a run branch once it is merged; every other ancestry check says yes.
    if (cwd === root && args[0] === "merge" && args[1] === "--no-ff") {
      const branch = args[args.length - 1]!;
      mergedBranches.add(branch);
      bringToMain(worktree(branch.slice("run/".length)));
    }
    if (real && cwd === root && args[0] === "worktree" && args[1] === "remove") rmSync(args.at(-1)!, { recursive: true, force: true });
  };
  /**
   * The world's git, a mocked `GitRun`: `gitHook`'s answer, else the scene's runner `real` (`WorldOptions.repo`)
   * and the writes git made, else the fake's, with its stdout as the hook gives it. The clone's common git directory
   * is the world's to answer, on a scene too, and is not logged: the retro pack asks it to find the main checkout and
   * the memory guard's log (`guardPackSection`), and a scene's recording would otherwise hold an answer that depends
   * on the machine's heavy-lock settings.
   */
  const answer = (real: GitRun | null, cwd: string, args: string[]): GitResult => {
    const hooked = w.gitHook?.(cwd, args);
    if (hooked) return hooked;
    if (args.length === 3 && args[0] === "rev-parse" && args[1] === "--path-format=absolute" && args[2] === "--git-common-dir") return { ok: true, out: join(root, ".git") };
    w.git.push({ cwd, args });
    if (cwd === root) w.mainGit.push(args);
    if (args[0] === "commit") w.commits.push(args[2]!);
    if (args[0] === "merge") w.commits.push(args.join(" "));
    if (real) {
      const r = real(cwd, ...args);
      if (r.ok) writes(cwd, args, true);
      return r;
    }
    // The staged paths that differ from the branch's last commit, as `commitChanges` asks before it commits them.
    if (args[0] === "diff" && args.includes("--cached") && args.includes("-z")) return { ok: true, out: after(args).filter((p) => text(cwd, p) !== headText(cwd, p)).join("\0") };
    writes(cwd, args, false);
    if (args[0] === "merge-base" && args[1] === "--is-ancestor" && args[2]?.startsWith("run/") && args[3] === "main") return mergedBranches.has(args[2]) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    // Every path asked about is tracked, as a local story's files are; the fake keeps no index entry of them (`-s`).
    if (args[0] === "ls-files") return { ok: true, out: args.includes("-s") ? "" : after(args).map((p) => `${p}\0`).join("") };
    // Main holds the store version this runner loaded.
    if (args[0] === "show" && args[1] === `HEAD:${STORE_VERSION_FILE}`) return { ok: true, out: `{ "version": ${OWN_STORE_VERSION} }\n` };
    return { ok: true, out: "" };
  };
  /** The world's `gitRaw`: the scene's when the world runs on one, else the fake git. */
  const gitRaw = mock.fn<GitRun>((cwd: string, ...args: string[]): GitResult => answer(repo?.gitRaw ?? null, cwd, args));
  w.deps = {
    root,
    unitCap: opts.unitCap ?? 4,
    subagents: (): SubagentSpan[] => [],
    now: worldNow,
    log: (line) => w.lines.push(line),
    usage: (_cwd, label): Reading | null => w.usageAt?.(label) ?? { used: w.usage.length > 1 ? w.usage.shift()! : (w.usage[0] ?? 0), resetsAt: 1 },
    costs: (_cwd, id) => new Map([...(w.costs.get(id) ?? [])].map(([session, usd]) => [session, { usd, cells: {} }])),
    worktree,
    makeWorktree: (id) => {
      const dir = join(root, "wt", id);
      if (repo) {
        const added = repo.git(root, "worktree", "add", "--no-track", "-b", `run/${id}`, dir, "main");
        if (!added.ok) return added;
      }
      // Under replay git made no folder: the world makes it, with the `.git` file git writes.
      if (repo && !existsSync(join(dir, ".git"))) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, ".git"), `gitdir: ${join(root, ".git", "worktrees", id)}\n`);
      }
      mkdirSync(dir, { recursive: true });
      const wt = worktree(id);
      // The branch forks from main: the run worktree holds main's backlog, and the ledger when main has one.
      for (const path of [BACKLOG_ROOT, relative(REPO_ROOT, LEDGER_PATH)]) if (existsSync(join(root, path))) cpSync(join(root, path), join(wt, path), { recursive: true });
      // Every checkout of a clone has the one store, so a read in the run worktree gets the world's.
      provideStore(wt, w.store);
      return { ok: true, out: "" };
    },
    agent: async (launch): Promise<AgentRun> => {
      w.agents.push(launch);
      if (w.driverGone !== null) return { session: `s-${w.agents.length}`, exit: 1, result: null, log: "log", driver: w.driverGone };
      if (await held(launch.id, launch.role)) return { session: `s-${w.agents.length}`, exit: 143, result: null, log: "log" };
      const result: unknown = null;
      // A resumed launch keeps its session's id, as runAgent does.
      return { session: launch.resume ?? `s-${w.agents.length}`, exit: launch.role === "retro" ? w.retroExit : 0, result, log: "log" };
    },
    phase: async (cwd, id, phase, launch): Promise<PhaseRun> => {
      w.started.push(`${id}:${phase}`);
      if (w.driverGone !== null) return { ok: false, exit: DRIVER_EXIT, session: null, report: null, line: `conduct: FAIL report missing tmp/state/full-runs/${id}-phase-${phase}.md exit ${DRIVER_EXIT} session x`, driver: true };
      w.owners.push({ phase: `${id}:${phase}`, ...launch });
      await gates.get(`${id}:${phase}`);
      // A phase the runner ended fails as an ended `conduct` does: no report, a signal's exit.
      if (killed.delete(id)) {
        w.phases.push(`${id}:${phase}:ended`);
        return { ok: false, exit: 143, session: `p-${w.phases.length}`, report: null, line: `conduct: FAIL report missing tmp/state/full-runs/${id}-phase-${phase}.md exit 143 session x` };
      }
      const fix = !!(launch.fix?.length || launch.gate?.length);
      w.phases.push(`${id}:${phase}${launch.rest ? ":rest" : ""}${fix ? ":fix" : ""}`);
      const last = Number(phase) >= (opts.phases ?? 2);
      const outcome = w.outcomesBy[id]?.shift() ?? w.outcomes.shift() ?? (last ? "DONE" : "HANDOFF");
      // Like a phase owner: `DONE` deletes the handoff; any other outcome leaves one written.
      const file = handoff(cwd, id);
      if (outcome === "DONE") rmSync(file, { force: true });
      else {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, w.handoffHook?.(id, phase, fix) ?? handoffWith(id, phase));
      }
      const extra = w.onPhase?.(cwd, id, phase, outcome);
      const report = join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`);
      mkdirSync(join(cwd, "tmp", "state", "full-runs"), { recursive: true });
      const incidents = w.incidents === null ? "" : `- Incidents: ${w.incidents}\n`;
      writeFileSync(report, `${outcome}\n\n${incidents}- Inefficient: none\n${w.reportBody}${typeof extra === "string" ? extra : ""}`);
      // On a scene's repo the phase commits its work and its handoff (or the handoff's deletion), so its branch is
      // ahead of main and its worktree clean, as a phase owner's are.
      if (repo) {
        const work = { [`work/${id}-${phase}.md`]: `${id} phase ${phase}\n`, ...w.workHook?.(id, phase) };
        w.commitFiles(cwd, { ...work, [relative(cwd, file)]: existsSync(file) ? readFileSync(file, "utf8") : null }, `${id}: phase ${phase}`);
      }
      if (w.signalAfterPhase !== null && w.phases.length >= w.signalAfterPhase) stop = true;
      w.afterPhase?.(w.phases.length);
      return { ok: true, exit: 0, session: `p-${w.phases.length}`, report: readFileSync(report, "utf8"), line: "conduct: ok" };
    },
    git: mock.fn<GitRun>((cwd, ...args) => {
      if (repo) return answer(repo.git, cwd, args);
      return endTrimmed(gitRaw)(cwd, ...args);
    }),
    gitRaw,
    project: () => parseProjectSettings(JSON.stringify(w.project)),
    check: async (command, _spec, run) => {
      const { cwd, values = {} } = run;
      const argv = fillCommand(command, { worktree: cwd, ...values });
      const { script, args } = npmScript(argv) ?? { script: argv[0]!, args: argv.slice(1) };
      if (values.result !== undefined) rmSync(values.result, { force: true });
      if (await held(basename(cwd), script)) return 143;
      const answer = w.npmHook?.(cwd, script, args, values) ?? true;
      return typeof answer === "number" ? answer : answer ? 0 : 1;
    },
    failures: async (_command, _spec, run) => w.failuresHook?.(run.cwd, run.values.log) ?? "",
    setup: async (_setup, checkout, log) => {
      w.setups.push({ checkout, log });
      const ok = w.setupHook?.(checkout, log) ?? true;
      if (ok) installPackages(checkout);
      return ok;
    },
    runLogged: async (cwd, log, command, args) => {
      w.detached.push([cwd, log, command, ...args].join(" "));
      // The optimize runs in the main checkout, after the merge: its story is the command's last argument.
      if (args.includes("optimize") && (await held(args.at(-1) ?? "", "optimize"))) return 143;
      return 0;
    },
    capture: async (cwd, command, args) => {
      w.captured.push([cwd, command, ...args].join(" "));
      const report = args.includes("token-report") ? `\n${LAST_HEADING}\n` : "";
      return w.captureHook?.(cwd, command, args) ?? { code: 0, stdout: `output of ${[command, ...args].join(" ")}\n${report}`, stderr: "" };
    },
    pause: (ms) => w.pauses.push(ms),
    tick: (ms) => {
      w.ticks.push(ms);
      // An idle run that `endIdle` ends reads its signal at once.
      if (idleStop) return Promise.resolve();
      return new Promise((resolve) => waiting.push(resolve));
    },
    // A fresh launch has had no signal: setting `signalAfterPhase` back to null clears it.
    stopRequested: () => (stop && w.signalAfterPhase !== null) || idleStop,
    endPhase: async (id, transport) => {
      w.ended.push(`${id} ${transport}`);
      killed.add(id);
      for (const [key, release] of releases) if (key.startsWith(`${id}:`)) release();
      return { ended: true, line: `story ${id}'s phase ended` };
    },
    stopPoll: () => new Promise((resolve) => polls.push(resolve)),
    settings: () => w.limits,
    // A cloud run's settings are its own: the store keeps none of them (`ownSettings`).
    setSettings: (command) => (opts.branchStore === undefined ? sendSettings(root, command, "runner") : { ok: false, refusal: "this run's settings are its own, and the store keeps none of them" }),
    merged: (id) => w.merges.push(id),
    stories: (ids) => w.storiesMarks.push([...ids]),
    step: (id, step) => w.stepMarks.push(`${id} ${step ?? "-"}`),
    staleCode: (id, files) => w.staleMarks.push(`${id} ${files.join(",")}`),
    phaseStart: (id, keep) => w.phaseMarks.push(`${id} ${keep ? "keep" : "new"}`),
    mergeWait: (id, since) => w.mergeWaitMarks.push(`${id} ${since ? "wait" : "-"}`),
    hold: () => {},
    idle: (reason) => {
      w.idleMarks.push(reason ?? "-");
      if (reason !== null && w.endIdle) idleStop = true;
    },
    wait: (id, reason) => w.waitMarks.push(`${id} ${reason ?? "-"}`),
    stopAfter: (id) => w.firedMarks.push(id ?? "-"),
    // Read once at each launch (`QueueRun`'s constructor), which has had no signal from an idle before it.
    runnerCode: () => {
      idleStop = false;
      return ["runner/src/run-queue.ts", "runner/src/lib/runner-lock.ts"];
    },
    changedSinceLaunch: () => w.mainChanges,
    driver: () => w.driverQuiet,
    cloud: {
      launch: async (id, ceiling) => {
        w.cloudLaunches.push(`${id} ${ceiling}`);
        const hooked = w.cloudHook?.(id);
        if (hooked) return hooked;
        const url = `https://claude.ai/code/session_${id}`;
        sendCommand(root, { kind: "cloud-launched", id }, "runner");
        sendCommand(root, { kind: "cloud-fired", id, session: `session_${id}`, url, fired: worldNow().toISOString() }, "runner");
        return { kind: "fired", url };
      },
      launched: (id) => w.cloudMarks.push(id),
      stop: (stop) => w.cloudStopMarks.push(stop === null ? "-" : `${stop.seq} ${stop.why}`),
      carried: null,
    },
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
 * phase records its cost as it ends, $0.80 each, so a story of two phases costs $1.60 before its retro. A story done in
 * one phase is the world's `phases: 1`.
 */
export function quietRun(w: World): void {
  w.incidents = "none";
  const record = (id: string, session: string, usd: number) => w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [session, usd]]));
  const { phase } = w.deps;
  w.deps.phase = async (cwd, id, name, launch) => {
    const run = await phase(cwd, id, name, launch);
    record(id, `phase ${name}${launch.rest ? " rest" : ""} ${run.session ?? ""}`, 0.8);
    return run;
  };
}

/** Adds lone story `id` to the world's backlog, with a Design authority line and a Definition of Done. */
export function addLone(w: World, id: string, priority: number | null): void {
  putStory(w.root, loneOf(id, priority));
}

/** Lone story `id` as `addLone` adds it: a scene's setup writes its file (`writeStoryFileOf`) and commits it on main. */
export function loneOf(id: string, priority: number | null): Story {
  return storyOf(id, { epic: null, priority, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n\n## Definition of Done\n\n- ${id} is done.\n` });
}

/** Yields to the event loop until `done` holds, failing after many turns. */
export async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/** Whether `p` is still pending once every queued task has had its turn. */
export async function pending(p: Promise<unknown>): Promise<boolean> {
  const mark = Symbol("pending");
  await new Promise((resolve) => setImmediate(resolve));
  return (await Promise.race([p, Promise.resolve(mark)])) === mark;
}

export const TWO_ITEMS = "The part alpha covers.\n\n## Definition of Done\n\n- The first part is done.\n- The second part is done,\n  with a second line.\n";

/** A handoff whose **Landable cut:** names C1 and whose *Done items that hold* names D1. */
export function landableHandoff(id: string): string {
  const body = (title: string): string => (title === "Done items that hold" ? "- D1: phase 1" : title === "Clusters left" ? "1. C2 (D2): the second part" : title === "Facts" ? "- The second part reads `x`." : title === "Work map" ? "- D1: C1, done. D2: C2, open.\n\n- C1 (D1): landable.\n- C2 (D2): landable." : "- none");
  return `# ${id}: handoff\n\n**Status:** IN PROGRESS\n\n**Landable cut:** C1: D1 holds through it\n\n${HANDOFF_SECTIONS.map((title) => `## ${title}\n\n${body(title)}\n`).join("\n")}`;
}
