// `stories` 0 at each step boundary `checkStop` guards, one slot: the run ends with exit 0 and no stop recorded, and a
// plain launch carries the story on from that step with no cap.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Story } from "./backlog.ts";
import { refillFront } from "./backlog-standing.ts";
import { EPICS_READY_DIR, STORIES_DIR } from "./plan-paths.ts";
import { formatSettings, launchSettings, parseSettings, type RunnerSettings } from "./run-queue-settings.ts";
import { QueueRun } from "../run-queue.ts";
import { world, limitsOf, storyOf, type World, putStory, writeStoryFileOf } from "./run-queue-world.ts";

const STOP_LIMITS = limitsOf({ ceiling: 98, stories: 0 });
const FILE_END = "the run was stopped on request (stories 0 in the settings file)";
const COUNT_END = "no story left in the stories limit";

/** The settings file read back. */
function settings(w: World): RunnerSettings {
  const parsed = parseSettings(w.limits!);
  assert.notEqual(typeof parsed, "string", "the settings file parses");
  return parsed as RunnerSettings;
}

/** Writes `stories` 0 to the settings file, as the user's `--stop now` does mid-step. */
function stopNow(w: World): void {
  w.limits = STOP_LIMITS;
}

/** A run with no flags: the launch writes its settings (`launchSettings`), with no cap, then the runner runs. */
function plainLaunch(w: World): Promise<number> {
  w.limits = formatSettings(launchSettings(settings(w), {})!);
  assert.equal(settings(w).stories, null, "a plain launch sets the file's stories 0 to null");
  return new QueueRun(w.deps, { resume: false }).run();
}

/** The runner's first run, ended by `stories` 0 at `next`: exit 0, no stop recorded, the end line naming the file. */
async function stoppedAt(w: World, id: string, next: string): Promise<void> {
  assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
  assert.equal(w.story(id).stop, undefined, "no stop in the state file");
  assert.ok(w.lines.includes(`run-queue: ${FILE_END}, 0 stories merged; ${id} goes on at ${next}`), `the end line names ${next}: ${w.lines.filter((l) => l.includes("goes on at")).join(" | ")}`);
}

/** The plain launch after the stop: no cap in the file, the story merged. */
async function carriedOn(w: World, id: string): Promise<void> {
  w.afterPhase = null;
  assert.equal(await plainLaunch(w), 0);
  assert.equal(w.story(id).status, "done");
  assert.equal(w.story(id).stop, undefined);
}

const roles = (w: World, role: string) => w.agents.filter((a) => a.role === role).length;

/** The first agent launch with `role` first runs `before`, as the user writing the file while that agent runs. */
function onAgent(w: World, role: string, before: () => void): void {
  const { agent } = w.deps;
  let first = true;
  w.deps.agent = async (launch) => {
    if (launch.role === role && first) [first] = [false, before()];
    return agent(launch);
  };
}

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section. */
const STANDING_EPIC = [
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

/**
 * A world whose backlog holds standing epic `opt.md` and its written refill story, priority 1, whose phase writes story `opt-a`, so the
 * refill's audit runs; the auditor writes a log ending in its result line. The refill's merge writes `stories` 0, so a
 * run with no cap ends there rather than taking the next refill. Returns the world and the refill's id.
 */
function refillWorld(): { w: World; refill: string } {
  const w = world([]);
  const { merged } = w.deps;
  w.deps.merged = (id) => {
    merged(id);
    stopNow(w);
  };
  const added: Story = storyOf("opt-a", { epic: "opt.md", priority: null, kind: "dead-code", audit: "auto" });
  mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
  const refill = "opt-refill-2026-12-05";
  putStory(w.root, { ...refillFront("opt.md"), id: refill, priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" });
  w.usage = [10];
  const { makeWorktree, phase, agent } = w.deps;
  w.deps.makeWorktree = (id) => {
    const made = makeWorktree(id);
    mkdirSync(join(w.deps.worktree(id), EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  w.deps.phase = async (cwd, id, name, rest, model, fableOverride) => {
    // The refill writes the story's file on its run branch: a story main does not hold yet has no record.
    writeStoryFileOf(cwd, added);
    return phase(cwd, id, name, rest, model, fableOverride);
  };
  w.gitHook = (cwd, args) => {
    if (cwd === w.root) return null;
    if (args[0] === "merge-base" && args[1] === "main") return { ok: true, out: "base\n" };
    if (args[0] === "diff" && args.includes("--diff-filter=A")) return { ok: true, out: [`${STORIES_DIR}/opt-a.md`, ""].join("\0") };
    return null;
  };
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role !== "auditor") return run;
    const log = join(w.root, "tmp", "logs", "queue", `auditor-${launch.id}.log`);
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, "checked opt-a\naudit: passed 1, moved to review 0\n");
    return { ...run, log };
  };
  return { w, refill };
}

/**
 * Makes main move past story `id`'s branch once its last phase (of `phases`) has run, until its rebase, so only the
 * merge rebases: `moved()` says main moved again, as a commit landing during the verify does. The rebase reads
 * `scripts/x.ts` as changed on main, so a verify follows it. Returns the count of rebases run and the setters.
 */
function mainMoves(w: World, id: string, phases = 2): { rebases: () => number; moved: () => void; onRebase: (f: () => void) => void } {
  const wt = w.deps.worktree(id);
  let based = true;
  const { phase } = w.deps;
  w.deps.phase = async (cwd, story, name, rest, model, fableOverride) => {
    const run = await phase(cwd, story, name, rest, model, fableOverride);
    if (w.phases.length === phases) based = false;
    return run;
  };
  let rebases = 0;
  let hook: () => void = () => {};
  w.gitHook = (cwd, args) => {
    const line = args.join(" ");
    if (line === `merge-base --is-ancestor main run/${id}`) return based ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    if (cwd === w.root && line.startsWith("diff --name-only -z")) return { ok: true, out: "scripts/x.ts\0" };
    if (cwd === wt && line === "merge-base main HEAD") return { ok: true, out: "base" };
    if (cwd === wt && line === "rebase main") {
      based = true;
      rebases++;
      hook();
    }
    return null;
  };
  return { rebases: () => rebases, moved: () => (based = false), onRebase: (f) => (hook = f) };
}

/** Counts the verify runs in the run worktree, running `during` inside each. */
function verifies(w: World, during: (n: number) => void = () => {}): () => number {
  let n = 0;
  w.npmHook = (_cwd, script) => {
    if (script !== "verify") return null;
    during(++n);
    return true;
  };
  return () => n;
}

describe("run-queue stories 0 at each step boundary", () => {
  it("before planning: the story is not planned, and the plain launch plans it", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const { stories } = w.deps;
    let first = true;
    w.deps.stories = (ids) => {
      if (ids.includes("alpha") && first) [first] = [false, stopNow(w)];
      stories(ids);
    };
    await stoppedAt(w, "alpha", "planning");
    assert.equal(roles(w, "planner"), 0);
    assert.equal(w.story("alpha").status, "todo");
    await carriedOn(w, "alpha");
    assert.equal(roles(w, "planner"), 1);
  });

  it("stories 0 written while the planner runs is not checked before the plan is accepted: the story stops at the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.planHook = () => (stopNow(w), null);
    // Set so the world counts the plan checks.
    w.checkHook = () => null;
    const labels: string[] = [];
    w.usageAt = (label) => (labels.push(label), null);
    await stoppedAt(w, "alpha", "the run");
    assert.equal(w.checks, 1, "the plan check ran");
    assert.equal(w.story("alpha").status, "planned");
    assert.ok(!labels.includes("before alpha.md run"), "the run's budget check did not run");
    assert.deepEqual(w.phases, []);
    await carriedOn(w, "alpha");
    assert.equal(roles(w, "planner"), 1, "the planner does not run again");
    assert.equal(w.checks, 1, "the plan check does not run again");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("stories 0 written during the plan check: the story is planned and stops at the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.checkHook = () => (stopNow(w), null);
    await stoppedAt(w, "alpha", "the run");
    assert.equal(w.story("alpha").status, "planned");
    await carriedOn(w, "alpha");
    assert.equal(roles(w, "planner"), 1);
    assert.equal(w.checks, 1);
  });

  it("before the first phase: stories 0 written during the run's budget check, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const labels: string[] = [];
    w.usageAt = (label) => {
      labels.push(label);
      if (label === "before alpha.md run") stopNow(w);
      return null;
    };
    await stoppedAt(w, "alpha", "phase P1");
    assert.deepEqual(w.phases, []);
    await carriedOn(w, "alpha");
    assert.equal(labels.filter((l) => l === "before alpha.md run").length, 1, "the run's budget check does not run again");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("before a later phase: stories 0 written during the phase before it, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 1 && stopNow(w);
    await stoppedAt(w, "alpha", "phase P2");
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(w.story("alpha").phase, "P2");
    await carriedOn(w, "alpha");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("before the audit: stories 0 written during the refill's phase, which does not run again", async () => {
    const { w, refill } = refillWorld();
    w.afterPhase = () => stopNow(w);
    await stoppedAt(w, refill, "the audit");
    assert.equal(roles(w, "auditor"), 0);
    await carriedOn(w, refill);
    assert.deepEqual(w.phases, [`${refill}:P1`]);
    assert.equal(roles(w, "auditor"), 1);
    assert.equal(roles(w, "retro"), 1);
  });

  it("before the retro: stories 0 written during the audit, which does not run again", async () => {
    const { w, refill } = refillWorld();
    onAgent(w, "auditor", () => stopNow(w));
    await stoppedAt(w, refill, "the retro");
    assert.equal(roles(w, "retro"), 0);
    await carriedOn(w, refill);
    assert.equal(roles(w, "auditor"), 1, "the audit does not run again");
    assert.equal(roles(w, "retro"), 1);
  });

  it("before the retro: stories 0 written during the last phase, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 2 && stopNow(w);
    await stoppedAt(w, "alpha", "the retro");
    assert.equal(roles(w, "retro"), 0);
    await carriedOn(w, "alpha");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(roles(w, "retro"), 1);
  });

  it("before the rebase: stories 0 written during the retro, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const main = mainMoves(w, "alpha");
    const verified = verifies(w);
    onAgent(w, "retro", () => stopNow(w));
    await stoppedAt(w, "alpha", "the rebase onto main");
    assert.equal(main.rebases(), 0);
    assert.deepEqual(w.merges, []);
    await carriedOn(w, "alpha");
    assert.equal(roles(w, "retro"), 1, "the retro does not run again");
    assert.equal(main.rebases(), 1);
    assert.equal(verified(), 1);
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("before the rebase again: stories 0 written during the verify while main moved, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const main = mainMoves(w, "alpha");
    const verified = verifies(w, (n) => {
      if (n > 1) return;
      main.moved();
      stopNow(w);
    });
    await stoppedAt(w, "alpha", "the rebase onto main");
    assert.equal(main.rebases(), 1);
    assert.equal(verified(), 1);
    await carriedOn(w, "alpha");
    assert.equal(main.rebases(), 2, "the second rebase runs; the first does not run again");
    assert.equal(verified(), 2, "the second rebase's verify");
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("before the verify after the rebase: stories 0 written during the rebase, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const main = mainMoves(w, "alpha");
    const verified = verifies(w);
    main.onRebase(() => stopNow(w));
    await stoppedAt(w, "alpha", "the verify after the rebase");
    assert.equal(main.rebases(), 1);
    assert.equal(verified(), 0);
    main.onRebase(() => {});
    await carriedOn(w, "alpha");
    assert.equal(main.rebases(), 1, "the rebase does not run again");
    assert.equal(verified(), 1, "the verify the rebase needs runs before the merge");
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("a verify that fails after the rebase stops; --resume runs it again, with no second rebase, and merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const main = mainMoves(w, "alpha");
    let passes = false;
    let verified = 0;
    w.npmHook = (_cwd, script) => {
      if (script !== "verify") return null;
      verified++;
      return passes;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /the full verify failed after the rebase onto main/);
    assert.equal(main.rebases(), 1);
    assert.equal(verified, 1);
    assert.deepEqual(w.merges, []);
    passes = true;
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(main.rebases(), 1, "the rebase does not run again");
    assert.equal(verified, 2, "the owed verify runs once before the merge");
    assert.deepEqual(w.merges, ["alpha"]);
  });
});

describe("run-queue stories 1, one slot", () => {
  it("the running story runs through its retro and merge, and the run exits 0 before planning the next", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98, stories: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(roles(w, "retro"), 1);
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("beta").status, "todo");
    assert.equal(w.story("beta").stop, undefined);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "planner").map((a) => a.id),
      ["alpha"],
      "beta is not planned",
    );
    assert.equal(settings(w).stories, 0, "the merge counts the file down to 0");
    assert.ok(w.lines.includes(`run-queue: 1 story merged, ${COUNT_END}; beta is next`), w.lines.filter((l) => l.includes("is next")).join(" | "));
    assert.ok(!w.lines.some((l) => l.includes("stopped on request")));
  });

  it("a file's stories 0 between stories ends the run with the stopped-on-request line", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, stories: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(w.lines.includes(`run-queue: ${FILE_END}, 0 stories merged; alpha goes on at the retro`));
    assert.ok(!w.lines.some((l) => l.includes(COUNT_END)));
  });
});
