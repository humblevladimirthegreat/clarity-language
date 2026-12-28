import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { seedCloud, seedSessionBuild } from "./lib/backlog-store-seed.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { OWN_STORE_VERSION, STORE_VERSION_FILE } from "./lib/run-queue-reload.ts";
import { limitsOf, pending, putStory, storyOf, until, world, type World } from "./lib/run-queue-world.ts";
import { setPause } from "./lib/story-cut.ts";
import { QueueRun } from "./run-queue.ts";

/** A world whose one story, alpha, has no priority, so none is ready and the runner idles; `endIdle` off. */
function idleWorld(): World {
  const w = world(["alpha"]);
  w.usage = [10];
  putStory(w.root, storyOf("alpha", { priority: null }));
  w.endIdle = false;
  return w;
}

/** Ends the idle run's poll under way, once the next one has begun. */
async function poll(w: World): Promise<void> {
  const ticks = w.ticks.length;
  w.tickNow();
  await until(() => w.ticks.length > ticks);
}

describe("run-queue: idling (queues.md#starting-stopping-resuming)", () => {
  it("goes on idling when the runner's code changes on main with autoReload off, or another file with it on", async () => {
    for (const [autoReload, file] of [[false, "runner/src/run-queue.ts"], [true, "docs/x.md"]] as const) {
      const w = idleWorld();
      w.limits = limitsOf({ ceiling: 98 }, { autoReload });
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.idleMarks.length > 0);
      w.mainChanges = [file];
      await poll(w);
      assert.ok(await pending(run), `${file}, autoReload ${autoReload}`);
      w.limits = limitsOf({ ceiling: 98, stories: 0 });
      w.tickNow();
      assert.equal(await run, 0);
    }
  });

  it("idles, saying why, on each row of the idle table, where the runner once exited", async () => {
    const cases: { name: string; make(): World; reason: string; line?: string }[] = [
      { name: "no open story", make: () => world([]), reason: "no open story", line: "run-queue: the backlog is done, no open story" },
      {
        name: "every story left paused",
        make: () => {
          const w = world(["alpha"]);
          setPause(w.root, "alpha", true, "user");
          return w;
        },
        reason: "every story left is paused",
        line: "run-queue: a paused story goes on once npm run backlog -- unpause <id> takes its pause off; the runner takes it up then",
      },
      { name: "everything waits on the user", make: () => idleWorld(), reason: "no ready story", line: "run-queue: open stories, but none ready; the runner starts one once their blocks are settled:" },
      {
        name: "ready only once a story in the cloud lands",
        make: () => {
          const w = world(["alpha"]);
          seedCloud(w.root, "alpha");
          return w;
        },
        reason: "no ready story",
        line: "run-queue: open stories, but each is in the cloud or waits on one; the runner starts one once it lands:",
      },
      {
        name: "session builds hold the room",
        make: () => {
          const w = world(["alpha", "beta"]);
          putStory(w.root, storyOf("alpha", { status: "running" }), { phases: ["1"], phase: "1" });
          seedSessionBuild(w.root, "alpha");
          return w;
        },
        reason: "session builds hold parallel 1 (alpha)",
      },
    ];
    for (const c of cases) {
      const w = c.make();
      w.usage = [10];
      w.endIdle = true;
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, `${c.name}:\n${w.lines.join("\n")}`);
      assert.deepEqual([w.started, w.idleMarks], [[], [c.reason, "-"]], c.name);
      assert.ok(w.lines.includes(`run-queue: idle: ${c.reason}`), `${c.name}:\n${w.lines.join("\n")}`);
      if (c.line) assert.ok(w.lines.includes(c.line), `${c.name}:\n${w.lines.join("\n")}`);
      // The world ends an idle run as a signal does: at once, with no slot busy.
      assert.ok(w.lines.includes("run-queue: the run was stopped on request (a signal), 0 stories merged"), c.name);
    }
  });

  it("logs why it idles once each time the reason changes, and starts a story that becomes ready within a poll", async () => {
    const w = idleWorld();
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.idleMarks.length > 0);
    await poll(w);
    await poll(w);
    assert.ok(await pending(run), "the runner stays alive");
    assert.equal(w.lines.filter((l) => l === "run-queue: idle: no ready story").length, 1, w.lines.join("\n"));
    setPause(w.root, "alpha", true, "user");
    await poll(w);
    await poll(w);
    assert.equal(w.lines.filter((l) => l === "run-queue: idle: every story left is paused").length, 1, w.lines.join("\n"));
    setPause(w.root, "alpha", false, "user");
    putStory(w.root, storyOf("alpha", { priority: 1 }));
    w.endIdle = true;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.started, ["alpha:1", "alpha:2"]);
    assert.deepEqual(w.idleMarks, ["no ready story", "every story left is paused", "-", "no open story", "-"]);
  });

  it("ends the idle run at its next poll on each exits row: stories 0, a passed stopAt, a pending reload, an automatic one and a raised store version", async () => {
    const cases: { name: string; act(w: World): void; exit: number; line: string }[] = [
      { name: "stories 0", act: (w) => (w.limits = limitsOf({ ceiling: 98, stories: 0 })), exit: 0, line: "run-queue: the run was stopped on request (stories 0 in the settings), 0 stories merged" },
      { name: "a passed stopAt", act: (w) => (w.limits = limitsOf({ ceiling: 98, stopAt: "2026-12-04T00:00:00.000Z" })), exit: 0, line: "run-queue: stop at 2026-12-04T00:00:00.000Z passed" },
      { name: "a pending reload", act: (w) => (w.limits = limitsOf({ ceiling: 98, reload: true })), exit: RELOAD_EXIT, line: "run-queue: reload asked by unknown (no reason recorded); starting again" },
      {
        name: "the runner's code changed on main with autoReload on",
        act: (w) => {
          w.mainChanges = ["docs/x.md", "runner/src/run-queue.ts"];
          w.limits = limitsOf({ ceiling: 98 }, { autoReload: true });
        },
        exit: RELOAD_EXIT,
        line: "run-queue: autoReload is on and the runner's code changed on main since launch (runner/src/run-queue.ts); starting again",
      },
      {
        name: "a raised store version",
        act: (w) => (w.gitHook = (_cwd, args) => (args[0] === "show" && args[1] === `HEAD:${STORE_VERSION_FILE}` ? { ok: true, out: `{ "version": ${OWN_STORE_VERSION! + 1} }\n` } : null)),
        exit: RELOAD_EXIT,
        line: "run-queue: main holds a store version above this runner's; starting again",
      },
    ];
    for (const c of cases) {
      const w = idleWorld();
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.idleMarks.length > 0);
      c.act(w);
      w.tickNow();
      assert.equal(await run, c.exit, `${c.name}:\n${w.lines.join("\n")}`);
      assert.ok(w.lines.includes(c.line), `${c.name}:\n${w.lines.join("\n")}`);
      assert.deepEqual([w.started, w.idleMarks], [[], ["no ready story", "-"]], c.name);
    }
  });
});
