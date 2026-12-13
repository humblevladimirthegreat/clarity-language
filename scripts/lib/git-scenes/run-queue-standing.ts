/**
 * The git scenes of the runner's standing epics (`run-queue-standing.test.ts`) (`git-scene.ts`): a world on a clone
 * whose main holds standing epic `opt.md` and its refill story, whose one phase commits the stories it writes on the
 * run branch, so git lists them as added; or a story whose done commit sets its ledger opportunity done.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { loadBacklog, next, type Story } from "../backlog.ts";
import { refillFileFront } from "../backlog-standing.ts";
import { seedPriority } from "../backlog-store-seed.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { epicFile, EPICS_DIR, storyFile, storyId } from "../plan-paths.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { ledgerFile } from "../run-queue-standing.ts";
import { handoffWith, limitsOf, putStory, storyOf, world, type World, type WorldOptions, writeStoryFileOf, writeWorldFiles } from "../run-queue-world.ts";

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section and no Done list. */
export const STANDING_EPIC_BASE = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 1",
  "**Standing:** stories 5",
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

/** `STANDING_EPIC_BASE` with a one-item `### Definition of Done`, which makes its refill story ready. */
const STANDING_EPIC = `${STANDING_EPIC_BASE}\n### Definition of Done\n\n- The stories are written.\n`;

/** The refill story of `opt.md` the writer adds: a lone story with `standing`, kind `refill`, given priority 1. */
export const REFILL_STORY: Story = { ...refillFileFront("opt.md"), status: "todo", id: storyId("opt-refill-2026-12-05"), priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" };

/** A story the refill writes: in `opt.md`, no priority, labelled `audit`. */
export const written = (id: string, audit: "auto" | "review"): Story => storyOf(id, { epic: "opt.md", priority: null, kind: "dead-code", audit });

/** The follow-ups file the pruning scene's epic names as its Source, its item a done story quotes, and the one it leaves. */
export const SOURCE = "docs/backlog/follow-ups.md";
export const [QUOTED, OPEN] = ["- 2026-12-01 (`a.md` P1): fix the dead link", "- 2026-12-02 (`b.md` P1): rename the field"];
/** The follow-ups file holding `lines` as its items. */
export const items = (...lines: string[]): string => ["# Follow-ups", "", "## Items", "", ...lines, ""].join("\n");
const SOURCED_EPIC = STANDING_EPIC.replace("**Standing:** stories 5\n", `**Standing:** stories 5\n**Source:** \`${SOURCE}\`\n`);
const QUOTING = storyOf("old", { status: "done", epic: null, body: `The part.\n\n**Items** (\`${SOURCE}\`):\n\n- 2026-12-01 (\`a.md\` P1): "fix the dead link"\n` });

/** A ledger opportunity `key`, open. */
const opportunity = (key: string) =>
  [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", "- **Status:** open", ""].join("\n");
const LEDGER = ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads"), opportunity("other"), "## Entries", ""].join("\n");
/** Story alpha, whose done commit sets ledger opportunity `slow-reads` done. */
const ALPHA = storyOf("alpha", { opportunity: "slow-reads" });

/**
 * Writes standing epic `opt.md` as `epic` in the checkout at `root`, gives it priority 1 in its store and puts its
 * refill story `REFILL_STORY` in the backlog: a world's standing epic, on the fake git or on a scene's main, which
 * holds the same files.
 */
export function putStanding(root: Checkout, epic: string = STANDING_EPIC): void {
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, "opt.md"), epic);
  seedPriority(root, { kind: "epic", id: epicFile("opt.md") }, 1, "user");
  putStory(root, REFILL_STORY);
}

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at this code's version, which each merge reads. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock and the auditor's log" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Commits on main and pushes it. */
function pushMain(s: SceneSetup): void {
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "the backlog");
  s.git("push", "-q", "origin", "main");
}

/** Main holds standing epic `opt.md` as `epic`, its refill story, and the files `more` writes. */
const standingMain =
  (epic: string = STANDING_EPIC, more: (root: Checkout) => void = () => {}) =>
  (s: SceneSetup): void => {
    const root = mainCheckout(s.root);
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_DIR, "opt.md"), epic);
    writeStoryFileOf(root, REFILL_STORY);
    more(root);
    pushMain(s);
  };

/**
 * As a passing auditor does (`.claude/agents/auditor.md`): gives each `auto` story of `added` a priority, 2 on, so
 * that once the refill's merge brings its file to main it is ready.
 */
export function passAuto(root: Checkout, added: Story[]): void {
  added.filter((s) => s.audit === "auto").forEach((s, i) => seedPriority(root, { kind: "story", id: s.id }, i + 2, "auditor"));
}

export type StandingWorld =World & { refill: string; auditorExit: number };

/**
 * A world on the scene's repo whose backlog holds standing epic `opt.md` (as `epic`) and its written refill story
 * (`REFILL_STORY`), as main does. The refill's first phase writes `added` in its run worktree and commits them there;
 * the auditor writes a log ending in its result line and exits `auditorExit`. The refill runs one phase unless `opts`
 * says otherwise, and the world runs one story.
 */
function standingWorld(c: SceneContext, added: Story[], opts: WorldOptions = {}, epic: string = STANDING_EPIC): StandingWorld {
  const w = world([], { phases: 1, ...opts, repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } }) as StandingWorld;
  putStanding(w.root, epic);
  w.refill = REFILL_STORY.id;
  w.auditorExit = 0;
  w.limits = limitsOf({ ceiling: 98, stories: 1 }, opts.settings);
  w.usage = [10];
  const { phase, agent } = w.deps;
  w.deps.phase = async (cwd, id, name, launch) => {
    for (const s of added) writeStoryFileOf(cwd, s);
    return phase(cwd, id, name, launch);
  };
  w.workHook = (id, phase) => {
    if (phase !== "1") return null;
    const wt = w.deps.worktree(id);
    return Object.fromEntries(added.map((s) => [relative(wt, storyFile(wt, s.id)), readFileSync(storyFile(wt, s.id), "utf8")]));
  };
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role !== "auditor") return run;
    const log = join(w.root, "tmp", "logs", "queue", `auditor-${launch.id}.log`);
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, w.auditorExit === 0 ? "checked opt-a\naudit: passed 1, moved to review 0\n" : "error: the session ended\n");
    if (w.auditorExit === 0) passAuto(w.root, added);
    return { ...run, exit: w.auditorExit, log };
  };
  return w;
}

/** A scene of the refill, main set up by `setup`: `run` gets the scene's context. */
const scene = <T>(run: (c: SceneContext) => Promise<T>, setup: (s: SceneSetup) => void = standingMain()) => ({ repo: BASE, origin: true, ignore: IGNORE, setup, run });

/** One plain run of `w`: its exit code, with the world. */
const ran = async (w: StandingWorld): Promise<{ w: StandingWorld; exit: number }> => ({ w, exit: await new QueueRun(w.deps, { resume: false }).run() });

/**
 * A refill of two phases whose run branch holds `epic` in place of main's: a commit on it as its worktree is made.
 * Every handoff names both of the epic's Done items, D1 and D2, as left.
 */
const handoffScene = (epic: string) =>
  scene(async (c) => {
    const w = standingWorld(c, [], { phases: 2 });
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (id) => {
      const made = makeWorktree(id);
      w.commitFiles(w.deps.worktree(id), { [`${EPICS_DIR}/opt.md`]: epic }, "the run branch's epic");
      return made;
    };
    w.handoffHook = (id, phase) => handoffWith(id, phase).replace("1. D1, the rest", "1. D1 and D2, the rest");
    return ran(w);
  });

export const SCENES = defineScenes("run-queue-standing", {
  /** The refill writes opt-a (auto) and opt-b (review); the checker setting names the auditor's model. Gives the story `next` picks first. */
  audited: scene(async (c) => {
    const w = standingWorld(c, [written("opt-a", "auto"), written("opt-b", "review")], { settings: { checker: { model: "fable", effort: "medium" } } });
    const picked = next(loadBacklog(w.root, new Date())).story?.id;
    return { ...(await ran(w)), picked };
  }),
  /** The epic names a Source file, one of whose two items a done story quotes; the refill writes opt-a. */
  pruned: scene(
    async (c) => {
      const w = standingWorld(c, [written("opt-a", "auto")], {}, SOURCED_EPIC);
      putStory(w.root, QUOTING);
      return ran(w);
    },
    standingMain(SOURCED_EPIC, (root) => {
      writeStoryFileOf(root, QUOTING);
      writeFileSync(join(root, SOURCE), items(QUOTED, OPEN));
    }),
  ),
  /** The refill writes opt-a, and the auditor exits 1. */
  auditFails: scene(async (c) => {
    const w = standingWorld(c, [written("opt-a", "auto")]);
    w.auditorExit = 1;
    return ran(w);
  }),
  /** The refill writes no story. */
  noStory: scene(async (c) => ran(standingWorld(c, []))),
  /** The run branch's epic has a Done list of two items, which the handoffs name. */
  handoffDone: handoffScene(`${STANDING_EPIC_BASE}\n### Definition of Done\n\n- The scout's file for \`{story}\` is written.\n- The stories are written.\n`),
  /** The run branch's epic has no Done list. */
  handoffWithout: handoffScene(STANDING_EPIC_BASE),
  /** Epic story alpha names ledger opportunity `slow-reads`, which main's ledger holds open beside `other`. */
  ledger: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: (s: SceneSetup): void => {
      const root = mainCheckout(s.root);
      writeWorldFiles(root, ["alpha"]);
      writeStoryFileOf(root, ALPHA);
      mkdirSync(dirname(ledgerFile(root)), { recursive: true });
      writeFileSync(ledgerFile(root), LEDGER);
      pushMain(s);
    },
    run: async (c: SceneContext) => {
      const w = world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
      w.usage = [10];
      putStory(w.root, ALPHA);
      return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
    },
  },
});
