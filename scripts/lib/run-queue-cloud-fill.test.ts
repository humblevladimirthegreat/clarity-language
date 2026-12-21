// The runner's cloud fill (`CloudFill`, queues.md#slots) in the test world: its fill to `cloudCap`, a story passed
// over and asked again, a raised and a lowered `cloudCap`, a refusal until the story file changes, and a stop until
// `cloudCap` is set again.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { seedCloud } from "./backlog-store-seed.ts";
import { limitsOf, loneOf, putStory, storyOf, until, world, type World } from "./run-queue-world.ts";
import { sendCommand } from "./run-queue-store.ts";
import { cloudOf } from "./run-story-cloud.ts";
import { askCloudCap, cloudCapSetSeq } from "./runner-settings-store.ts";

/** Lone story `id` at `priority`, marked cloud-safe. */
const cloudy = (id: string, priority: number | null) => ({ ...loneOf(id, priority), cloud: true });

/** A world of cloud-safe lone stories `ids`, priority i + 1, with `cloudCap` `cap` and `parallel` 0, so no local slot takes one; its run idles on. */
function cloudWorld(ids: string[], cap: number): World {
  const w = world([], { settings: { parallel: 0, cloudCap: cap } });
  ids.forEach((id, i) => putStory(w.root, cloudy(id, i + 1)));
  w.usage = [10];
  w.endIdle = false;
  return w;
}

/** Waits for the run's first poll to begin, once its first fill is done. */
const firstPoll = (w: World): Promise<void> => until(() => w.ticks.length > 0);

/** Ends the run's poll under way once the next one has begun: an idle run's fill, or with a slot busy `raised`'s read. */
async function poll(w: World): Promise<void> {
  const ticks = w.ticks.length;
  w.tickNow();
  await until(() => w.ticks.length > ticks);
}

/** Ends the idling run at its next poll (`stories` 0), the other settings as the store holds them, and gives its exit code. */
function end(w: World, run: Promise<number>): Promise<number> {
  w.limits = { ...w.limits!, stories: 0 };
  w.tickNow();
  return run;
}

/** Story `id` lands: done, and out of the cloud, as its watcher's landing leaves it. */
function land(w: World, id: string): void {
  sendCommand(w.root, { kind: "cloud-ended", id }, "watcher");
  putStory(w.root, { ...cloudy(id, null), status: "done" });
}

describe("run-queue: the cloud fill (queues.md#slots)", () => {
  it("D3: fills the cloud up to cloudCap, a launch by hand counted, with parallel 0 and the run's ceiling as --ceiling; a landing frees its room", async () => {
    const w = cloudWorld(["hand", "c1", "c2", "c3"], 2);
    seedCloud(w.root, "hand");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await firstPoll(w);
    assert.deepEqual(w.cloudLaunches, ["c1 98"], w.lines.join("\n"));
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["c1 98"], "full: nothing more at the next poll");
    land(w, "hand");
    await poll(w);
    assert.deepEqual([w.cloudLaunches, w.cloudMarks], [["c1 98", "c2 98"], ["c1", "c2"]]);
    assert.equal(cloudOf(w.root, "c2")?.url, "https://claude.ai/code/session_c2");
    assert.ok(w.lines.includes("run-queue: cloud: launched c2 into the cloud, 2 of cloudCap 2"), w.lines.join("\n"));
    assert.equal(await end(w, run), 0);
    assert.deepEqual(w.started, [], "no local slot took one");
  });

  it("D3: passes over a story the slot checks keep back, holding nothing, and launches it at a later poll", async () => {
    const w = world(["a1"], { settings: { parallel: 0, cloudCap: 3 } });
    putStory(w.root, storyOf("a1", { cloud: true }));
    putStory(w.root, storyOf("a2", { epic: "a1-epic.md", priority: 2, cloud: true }));
    putStory(w.root, cloudy("b", 3));
    w.usage = [10];
    w.endIdle = false;
    // The launch's own slot checks keep b back at first.
    let keep = true;
    w.cloudHook = (id) => (id === "b" && keep ? { kind: "passed", why: "same area as a1", by: ["a1"] } : null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await firstPoll(w);
    assert.deepEqual(w.cloudLaunches, ["a1 98", "b 98"], "a2 is passed over beside a1 in the cloud, and b's launch keeps it back");
    assert.deepEqual([cloudOf(w.root, "a2"), cloudOf(w.root, "b")], [null, null], "nothing held");
    await poll(w);
    keep = false;
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["a1 98", "b 98", "b 98", "b 98"], "b asked again at each poll, and launched");
    assert.equal(w.lines.filter((l) => l.startsWith("run-queue: cloud: b passed over for now")).length, 1, "logged once");
    land(w, "a1");
    await poll(w);
    assert.deepEqual([w.cloudLaunches.at(-1), w.cloudMarks], ["a2 98", ["a1", "b", "a2"]]);
    assert.equal(await end(w, run), 0);
  });

  it("D2: a raised cloudCap fills within a poll while a slot runs; a lowered one launches nothing and ends no session", async () => {
    const w = world([], { settings: { parallel: 1, cloudCap: 0 } });
    putStory(w.root, loneOf("local", 1));
    ["c1", "c2", "c3"].forEach((id, i) => putStory(w.root, cloudy(id, i + 2)));
    w.usage = [10];
    w.endIdle = false;
    const release = w.gate("local", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("local:1") && w.ticks.length > 0);
    assert.deepEqual(w.cloudLaunches, [], "cloudCap 0 launches nothing");
    askCloudCap(w.root, 2, "user");
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["c1 98", "c2 98"], "within a poll, the slot's phase still running");
    assert.deepEqual(w.phases, [], "local's gated phase has not ended");
    askCloudCap(w.root, 1, "user");
    await poll(w);
    land(w, "c1");
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["c1 98", "c2 98"], "c2 alone holds cloudCap 1");
    assert.ok(cloudOf(w.root, "c2") !== null, "c2 stays in the cloud");
    assert.deepEqual(w.store.events().filter((e) => e.by === "runner" && (e.command as { kind: string }).kind === "cloud-ended"), [], "the runner ends no cloud story");
    land(w, "c2");
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["c1 98", "c2 98", "c3 98"]);
    release();
    await until(() => w.merges.includes("local") && w.idleMarks.length > 0);
    assert.equal(await end(w, run), 0, w.lines.join("\n"));
  });

  it("D4: a refused launch is logged once and passed over until its story file changes", async () => {
    const w = cloudWorld(["r", "ok"], 2);
    let refuse = true;
    w.cloudHook = (id) => (id === "r" && refuse ? { kind: "refused", why: "stories/r.md has uncommitted changes" } : null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await firstPoll(w);
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["r 98", "ok 98"], "r passed over at the next poll");
    const refusal = "run-queue: cloud: r not launched: stories/r.md has uncommitted changes; passed over until its story file changes or is committed";
    assert.equal(w.lines.filter((l) => l === refusal).length, 1, w.lines.join("\n"));
    refuse = false;
    putStory(w.root, { ...cloudy("r", 1), body: `${cloudy("r", 1).body}\nAn edit.\n` });
    await poll(w);
    assert.deepEqual([w.cloudLaunches, w.cloudMarks], [["r 98", "ok 98", "r 98"], ["ok", "r"]]);
    assert.equal(await end(w, run), 0);
  });

  it("D4: a story refused for uncommitted changes is launched once its file is committed, its text unchanged", async () => {
    const w = cloudWorld(["c"], 1);
    let dirty = true;
    w.gitHook = (_cwd, args) => (args[0] === "status" && args.at(-1)?.endsWith("/c.md") ? { ok: true, out: dirty ? " M docs/backlog/stories/c.md" : "" } : null);
    w.cloudHook = (id) => (id === "c" && dirty ? { kind: "refused", why: "c.md has uncommitted changes" } : null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await firstPoll(w);
    await poll(w);
    assert.deepEqual(w.cloudLaunches, ["c 98"], "c passed over while its file stays uncommitted");
    dirty = false;
    await poll(w);
    assert.deepEqual([w.cloudLaunches, w.cloudMarks], [["c 98", "c 98"], ["c"]]);
    assert.equal(await end(w, run), 0);
  });

  it("D4: a missing .env key or a failed fire stops the cloud launches, logged once, until cloudCap is set again", async () => {
    for (const why of ["no CLOUD_ROUTINE_TOKEN in .env", "the routine refused the fire: routine_paused"]) {
      const w = cloudWorld(["s1", "s2"], 2);
      w.cloudHook = () => ({ kind: "stopped", why, code: why.startsWith("no ") ? 2 : 1 });
      const run = new QueueRun(w.deps, { resume: false }).run();
      await firstPoll(w);
      w.cloudHook = null;
      await poll(w);
      assert.deepEqual(w.cloudLaunches, ["s1 98"], `${why}: no launch once stopped, and no retry`);
      assert.deepEqual(w.cloudStopMarks, [`0 ${why}`]);
      assert.equal(w.lines.filter((l) => l.startsWith("run-queue: cloud: the runner's cloud launches stop:")).length, 1, why);
      askCloudCap(w.root, 2, "user");
      await poll(w);
      assert.deepEqual([w.cloudLaunches, w.cloudStopMarks], [["s1 98", "s1 98", "s2 98"], [`0 ${why}`, "-"]], `${why}: set again, the launches start again`);
      assert.equal(await end(w, run), 0);
    }
  });

  it("D4: a reload's child keeps the stop its lock carried until cloudCap is set again", async () => {
    const w = cloudWorld(["s1"], 1);
    askCloudCap(w.root, 1, "user");
    w.deps.cloud!.carried = { seq: cloudCapSetSeq(w.root), why: "the routine refused the fire" };
    const run = new QueueRun(w.deps, { resume: false }).run();
    await firstPoll(w);
    await poll(w);
    assert.deepEqual(w.cloudLaunches, [], "stopped from the start");
    askCloudCap(w.root, 1, "user");
    await poll(w);
    assert.deepEqual([w.cloudLaunches, w.cloudStopMarks], [["s1 98"], ["-"]]);
    assert.equal(await end(w, run), 0);
  });

  it("D3: launches nothing while the run holds new starts: a passed stopAt", async () => {
    const w = cloudWorld(["c1"], 1);
    w.endIdle = true;
    w.limits = limitsOf({ ceiling: 98, stopAt: "2026-12-04T00:00:00.000Z" }, { parallel: 0, cloudCap: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.cloudLaunches, []);
  });

  it("D5: while cloudCap is above 0, a local slot takes a cloud-safe story only once no other story would start", async () => {
    const w = world([], { settings: { parallel: 1, cloudCap: 1 } });
    putStory(w.root, cloudy("c", 1));
    putStory(w.root, loneOf("l", 2));
    w.usage = [10];
    // The cloud's launches stopped, so c reaches a local slot, after l.
    w.cloudHook = () => ({ kind: "stopped", why: "no CLOUD_ROUTINE_TOKEN in .env", code: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.cloudLaunches, w.merges], [["c 98"], ["l", "c"]]);
  });
});
