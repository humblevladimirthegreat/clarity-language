// `stories` 0 at each step boundary `checkStop` guards, one slot: the run ends with exit 0 and no stop recorded, and a
// plain launch carries the story on from that step with no cap.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Story } from "./backlog.ts";
import { refillFileFront } from "./backlog-standing.ts";
import { EPICS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { replayAsync } from "./git-replay.ts";
import { onAgent, plainLaunch, roles, SCENES, settings, type Snap, stopNow } from "./git-scenes/run-queue-stops.ts";
import { QueueRun } from "../run-queue.ts";
import { world, limitsOf, storyOf, type World, putStory, writeStoryFileOf } from "./run-queue-world.ts";

/** The runner's first run, ended by `stories` 0 at `next`: exit 0, no stop recorded, the end line naming the settings. */
async function stoppedAt(w: World, id: string, next: string): Promise<void> {
  assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
  assert.equal(w.story(id).stop, undefined, "no stop in the state file");
  assert.ok(w.lines.includes(`run-queue: ${FILE_END}, 0 stories merged; ${id} goes on at ${next}`), `the end line names ${next}: ${w.lines.filter((l) => l.includes("goes on at")).join(" | ")}`);
}

/** The plain launch after the stop: no cap in the settings, the story merged. */
async function carriedOn(w: World, id: string): Promise<void> {
  w.afterPhase = null;
  assert.equal(await plainLaunch(w), 0);
  assert.equal(w.story(id).status, "done");
  assert.equal(w.story(id).stop, undefined);
}

const FILE_END = "the run was stopped on request (stories 0 in the settings)";
const COUNT_END = "no story left in the stories limit";

/** A replayed first run ended by `stories` 0 at `next`: exit 0, no stop recorded, the end line naming the settings. */
function replayedStop(first: Snap, id: string, next: string): void {
  assert.deepEqual([first.code, first.stop], [0, undefined]);
  assert.ok(first.lines.includes(`run-queue: ${FILE_END}, 0 stories merged; ${id} goes on at ${next}`), first.lines.filter((l) => l.includes("goes on at")).join(" | "));
}

/** The replayed plain launch after the stop: the story merged, no stop. */
function replayedCarry(second: Snap): void {
  assert.deepEqual([second.code, second.status, second.stop], [0, "done", undefined]);
}

/** How many times the store recorded story `id` taken up (`planned`). */
const planned = (w: World, id: string) => w.store.events().filter((e) => e.command.kind === "planned" && e.command.id === id).length;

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
  "- **1, the scout and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "",
  "### Definition of Done",
  "",
  "- The stories are written.",
  "",
].join("\n");

/**
 * A world whose backlog holds standing epic `opt.md` and its written refill story, priority 1, whose one phase writes story `opt-a`, so the
 * refill's audit runs; the auditor writes a log ending in its result line. The refill's merge writes `stories` 0, so a
 * run with no cap ends there rather than taking the next refill. Returns the world and the refill's id.
 */
function refillWorld(): { w: World; refill: string } {
  const w = world([], { phases: 1 });
  const { merged } = w.deps;
  w.deps.merged = (id) => {
    merged(id);
    stopNow(w);
  };
  const added: Story = storyOf("opt-a", { epic: "opt.md", priority: null, kind: "dead-code", audit: "auto" });
  mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
  const refill = "opt-refill-2026-12-05";
  putStory(w.root, { ...refillFileFront("opt.md"), status: "todo", id: storyId(refill), priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" });
  w.usage = [10];
  const { makeWorktree, phase, agent } = w.deps;
  w.deps.makeWorktree = (id) => {
    const made = makeWorktree(id);
    mkdirSync(join(w.deps.worktree(id), EPICS_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  w.deps.phase = async (cwd, id, name, launch) => {
    // The refill writes the story's file on its run branch: a story main does not hold yet has no record.
    writeStoryFileOf(cwd, added);
    return phase(cwd, id, name, launch);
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

describe("run-queue stories 0 at each step boundary", () => {
  it("before the take-up: the story is not taken up, and the plain launch takes it up", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const { stories } = w.deps;
    let first = true;
    w.deps.stories = (ids) => {
      if (ids.includes("alpha") && first) [first] = [false, stopNow(w)];
      stories(ids);
    };
    await stoppedAt(w, "alpha", "the take-up");
    assert.equal(planned(w, "alpha"), 0);
    assert.equal(w.story("alpha").status, "todo");
    await carriedOn(w, "alpha");
    assert.equal(planned(w, "alpha"), 1);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
  });

  it("stories 0 written during the take-up: the story is taken up and stops at the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (id) => (stopNow(w), makeWorktree(id));
    const labels: string[] = [];
    w.usageAt = (label) => (labels.push(label), null);
    await stoppedAt(w, "alpha", "the run");
    assert.equal(w.story("alpha").status, "planned");
    assert.ok(!labels.includes("before alpha.md phase 1"), "phase 1's ceiling check did not run");
    assert.deepEqual(w.phases, []);
    await carriedOn(w, "alpha");
    assert.equal(planned(w, "alpha"), 1, "the take-up does not run again");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
  });

  it("before a later phase: stories 0 written during the phase before it, which does not run again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 1 && stopNow(w);
    await stoppedAt(w, "alpha", "phase 2");
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.equal(w.story("alpha").phase, "2");
    await carriedOn(w, "alpha");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
  });

  it("before the audit: stories 0 written during the refill's phase, which does not run again", async () => {
    const { w, refill } = refillWorld();
    w.afterPhase = () => stopNow(w);
    await stoppedAt(w, refill, "the audit");
    assert.equal(roles(w, "auditor"), 0);
    await carriedOn(w, refill);
    assert.deepEqual(w.phases, [`${refill}:1`]);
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
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(roles(w, "retro"), 1);
  });

  it("before the rebase: stories 0 written during the retro, which does not run again", async () => {
    const { result: r } = await replayAsync(SCENES, "retro");
    replayedStop(r.first, "alpha", "the rebase onto main");
    assert.deepEqual([r.first.rebases, r.first.merges], [0, []]);
    replayedCarry(r.second);
    assert.equal(r.second.retro, 1, "the retro does not run again");
    assert.deepEqual([r.second.rebases, r.second.verified, r.second.merges], [1, 1, ["alpha"]]);
  });

  it("before the rebase again: stories 0 written during the verify while main moved, which does not run again", async () => {
    const { result: r } = await replayAsync(SCENES, "verifyMoved");
    replayedStop(r.first, "alpha", "the rebase onto main");
    assert.deepEqual([r.first.rebases, r.first.verified], [1, 1]);
    replayedCarry(r.second);
    assert.equal(r.second.rebases, 2, "the second rebase runs; the first does not run again");
    assert.equal(r.second.verified, 2, "the second rebase's verify");
    assert.deepEqual(r.second.merges, ["alpha"]);
  });

  it("before the verify after the rebase: stories 0 written during the rebase, which does not run again", async () => {
    const { result: r } = await replayAsync(SCENES, "rebase");
    replayedStop(r.first, "alpha", "the verify after the rebase");
    assert.deepEqual([r.first.rebases, r.first.verified], [1, 0]);
    replayedCarry(r.second);
    assert.equal(r.second.rebases, 1, "the rebase does not run again");
    assert.equal(r.second.verified, 1, "the verify the rebase needs runs before the merge");
    assert.deepEqual(r.second.merges, ["alpha"]);
  });

  it("a verify that fails after the rebase stops; --resume runs it again, with no second rebase, and merges", async () => {
    const { result: r } = await replayAsync(SCENES, "verifyFails");
    assert.equal(r.first.code, 3);
    assert.match(r.first.stop!, /the full verify failed after the rebase onto main/);
    assert.deepEqual([r.first.rebases, r.first.verified, r.first.merges], [1, 1, []]);
    assert.deepEqual([r.second.code, r.second.status], [0, "done"]);
    assert.equal(r.second.rebases, 1, "the rebase does not run again");
    assert.equal(r.second.verified, 2, "the owed verify runs once before the merge");
    assert.deepEqual(r.second.merges, ["alpha"]);
  });

  it("a verify that fails after the rebase gets one run-merger fix, and merges when the verify then passes", async () => {
    const { result: r } = await replayAsync(SCENES, "fixHeals");
    assert.equal(r.run.code, 0, r.run.lines.join("\n"));
    assert.equal(r.run.verified, 2);
    assert.deepEqual(r.w.agents.filter((a) => a.role === "run-merger").map((a) => a.tag), ["verify"]);
    assert.deepEqual(r.run.merges, ["alpha"]);
    assert.equal(r.run.stop, undefined);
  });

  it("a verify still failing after the run merger's fix stops the story, and so does a fix that stops", async () => {
    const { run: still } = (await replayAsync(SCENES, "fixStill")).result;
    assert.deepEqual([still.code, still.verified, still.merges], [3, 2, []]);
    assert.match(still.stop!, /^the full verify failed after the rebase onto main, and failed again after the run merger's fix/);
    const { run: choice } = (await replayAsync(SCENES, "fixStops")).result;
    assert.equal(choice.code, 3);
    assert.equal(choice.verified, 1, "no second verify after a fix that stopped");
    assert.equal(choice.stop, "the full verify failed after the rebase onto main, and the run merger's fix needs the user: a.ts: both rules hold");
  });
});

describe("run-queue stories 1, one slot", () => {
  it("the running story runs through its retro and merge, and the run exits 0 before taking up the next", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98, stories: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(roles(w, "retro"), 1);
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal(planned(w, "beta"), 0, "beta is not taken up");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(settings(w).stories, 0, "the merge counts the settings down to 0");
    assert.ok(w.lines.includes(`run-queue: 1 story merged, ${COUNT_END}; beta is next`), w.lines.filter((l) => l.includes("is next")).join(" | "));
    assert.ok(!w.lines.some((l) => l.includes("stopped on request")));
  });
});
