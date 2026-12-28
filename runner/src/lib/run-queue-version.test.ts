// A store at another version than the runner's code: the run ends where it is, and writes nothing. And a merge that
// raises the store's version: the runner drains, reloads, and upgrades the store before it reads the backlog.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { RELOAD_EXIT } from "./run-queue-modes.ts";
import { type BacklogStore, provideStore, storeFor } from "./backlog-store-for.ts";
import { RunError } from "./run-queue-life.ts";
import { OWN_STORE_VERSION, STORE_VERSION_FILE } from "./run-queue-reload.ts";
import { storyFlagReason } from "./runner-settings-commands.ts";
import { sendSettings, storedSettings } from "./runner-settings-store.ts";
import { endOnVersionClash, runOf, STORE_VERSION_EXIT, versionClash } from "./run-queue-store.ts";
import { world } from "./run-queue-world.ts";
import { replay, replayAsync } from "./git-replay.ts";
import { MERGED_RAISE, RAISED, SCENES } from "./git-scenes/run-queue-version.ts";
import { storyId } from "./plan-paths.ts";

/** The store's version error as its module throws it: its name, its message and the two versions. */
function versionError(stored: number, expected: number): Error {
  const e = new Error(`the store is at version ${stored} and this code is at version ${expected}`);
  e.name = "StoreVersionError";
  return Object.assign(e, { stored, expected });
}

/**
 * `inner`, until `broken` says the store moved to another version: from then on each read and each write throws the
 * version error, and `writes` counts the writes that reached `inner`.
 */
function clashing(inner: BacklogStore, broken: () => boolean, writes: { count: number }): BacklogStore {
  const guard = (): void => {
    if (broken()) throw versionError(3, 2);
  };
  return {
    story: (id) => (guard(), inner.story(id)),
    epic: (file) => (guard(), inner.epic(file)),
    all: () => (guard(), inner.all()),
    settings: () => (guard(), inner.settings()),
    apply: (command, by) => {
      guard();
      writes.count++;
      return inner.apply(command, by);
    },
    events: (of) => inner.events(of),
    dump: () => inner.dump(),
    close: () => inner.close(),
  };
}

describe("a store at another version", () => {
  it("versionClash reads the versions from the error or from its cause, and null from any other error", () => {
    assert.deepEqual(versionClash(versionError(3, 2)), { stored: 3, expected: 2 });
    assert.deepEqual(versionClash(new Error("the clone's store cannot be opened", { cause: versionError(1, 2) })), { stored: 1, expected: 2 });
    assert.equal(versionClash(new Error("the store is at version 3 and this code is at version 2")), null);
    assert.equal(versionClash(Object.assign(new Error("no numbers"), { name: "StoreVersionError" })), null);
    assert.equal(versionClash("StoreVersionError"), null);
  });

  it("endOnVersionClash logs both versions and gives the exit code, and throws any other error on", async () => {
    const lines: string[] = [];
    assert.equal(await endOnVersionClash(async () => 3, (line) => lines.push(line)), 3);
    assert.equal(await endOnVersionClash(async () => Promise.reject(versionError(3, 2)), (line) => lines.push(line)), STORE_VERSION_EXIT);
    assert.deepEqual(lines, ["run-queue: the backlog's store is at version 3 and this runner's code is at version 2: the run ends here, with no stop recorded"]);
    await assert.rejects(endOnVersionClash(async () => Promise.reject(new Error("other")), (line) => lines.push(line)), /^Error: other$/);
    assert.equal(lines.length, 1);
  });

  it("runOf throws the version error as it is, not as a problem with the story's file", () => {
    const w = world(["alpha"]);
    provideStore(w.root, clashing(storeFor(w.root), () => true, { count: 0 }));
    assert.throws(
      () => runOf(w.root, "alpha"),
      (e: unknown) => !(e instanceof RunError) && versionClash(e)?.stored === 3,
    );
  });

  it("ends the run at the first store call that meets it: both versions logged, a non-zero exit, nothing written", async () => {
    const w = world(["alpha", "beta"]);
    let broken = false;
    const writes = { count: 0 };
    const inner = storeFor(w.root);
    provideStore(w.root, clashing(inner, () => broken, writes));
    // The store moves to another version while alpha's first phase runs.
    w.afterPhase = (count) => {
      if (count === 1) broken = true;
    };
    let before = { writes: -1, commits: -1, alpha: "" };
    const { phase } = w.deps;
    w.deps.phase = async (...args) => {
      const run = await phase(...args);
      before = { writes: writes.count, commits: w.commits.length, alpha: JSON.stringify(inner.story(storyId("alpha"))) };
      return run;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), STORE_VERSION_EXIT);
    assert.deepEqual(w.phases, ["alpha:1"], "no phase runs after the clash, and no other story starts");
    assert.deepEqual(
      w.lines.filter((line) => line.includes("version")),
      ["run-queue: the backlog's store is at version 3 and this runner's code is at version 2: the run ends here, with no stop recorded"],
    );
    assert.equal(writes.count, before.writes, "no command reaches the store after the clash");
    assert.equal(JSON.stringify(inner.story(storyId("alpha"))), before.alpha, "alpha's record is as the phase left it: no stop, no cost");
    assert.equal(inner.story(storyId("alpha"))?.life.status, "running");
    assert.equal(w.commits.length, before.commits, "and nothing is committed for it");
  });
});

describe("a merge that raises the store's version", () => {
  it("makes the runner drain, reload and upgrade: no new story starts, the run ends with the reload code once the story under way merges, and the store is then upgraded", async () => {
    assert.ok(OWN_STORE_VERSION !== null, "this process loaded a store version");
    const own = OWN_STORE_VERSION;
    const raised = own + 1;
    assert.equal(RAISED, raised);

    // The runner's side. Two slots, three one-phase stories: one merges a raised version while two's phase still runs.
    const { result: r } = await replayAsync(SCENES, "raise");
    const { w } = r;
    const reason = `store version ${MERGED_RAISE} above the runner's ${own}`;
    assert.ok(w.lines.includes("run-queue: a slot is free, but no story starts beside two: main holds a store version above this runner's; the runner reloads once they merge"), w.lines.join("\n"));
    assert.ok(w.mainGit.some((args) => args.join(" ") === `show ${r.oneMerge}:${STORE_VERSION_FILE}`), "the merge's log line reads the version from the merge commit");
    assert.ok(w.lines.some((l) => l.endsWith(` one asks the runner to reload: ${reason}`)), w.lines.join("\n"));
    assert.deepEqual(r.held, { pending: true, two: "running", three: "todo", reload: false }, "the run waits for two, still under way; no setting says so: main does");
    assert.equal(r.code, RELOAD_EXIT, w.lines.join("\n"));
    // The run ends on main's version alone: neither story has the reload flag; three and its agents never started.
    assert.deepEqual(r.ended, { merges: ["one", "two"], two: "done", three: "todo", started: ["one:1", "two:1"], threeAgent: false, reload: false });

    // A runner whose code speaks main's version goes on with three.
    assert.notEqual(r.again, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "three:1"]);
    assert.equal(r.three, "done");

    // The reloaded child's side: its code speaks the raised version, and the clone's store is still at the old one.
    // A clone with nothing to move gets an empty store at this code's version, the lower one; the upgrade step runs
    // once; then the new code finds nothing to do, and the old code is told it is behind.
    const { result, root } = replay(SCENES, "upgrade");
    const upgraded = `upgraded the backlog store at ${root}/.git/backlog/store.db from version ${own} to ${raised}`;
    assert.deepEqual(result, {
      did: "empty",
      lines: [null, null, null, `the backlog store is at version ${raised} and this code is at version ${own}: this checkout is behind the store, rebase it onto main`],
      upgraded: { stepped: 1, logged: [upgraded] },
      stepped: 1,
      logged: [upgraded],
    });
  });
});

describe("a raised store version beside a story with phases left", () => {
  it("lets the story under way run its next phase and merge, and reloads only then", async () => {
    // Two slots: one merges a raised store version while two, a story of two phases, runs its first; three waits.
    const { result: r } = await replayAsync(SCENES, "beside");
    const { w } = r;
    assert.equal(r.code, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "two:2"], "two is not ended at its next phase");
    assert.deepEqual(w.merges, ["one", "two"], "two merged before the run ended");
    assert.equal(r.two, "done", "no story is under way at the reload, so the store can be upgraded");
    assert.equal(r.three, "todo", "three never started");
    assert.ok(!w.lines.some((line) => line.includes("starting again before two")), w.lines.join("\n"));
  });
});

describe("a reload set from another process", () => {
  it("makes the loop reload at its next phase boundary, and the reload's writer and reason show in the log", async () => {
    const w = world(["alpha", "beta"], { phases: 1 });
    // A landing merges a flagged story in its own process while alpha's phase runs, and sets the reload.
    w.afterPhase = (count) => {
      if (count === 1) assert.ok(sendSettings(w.root, { kind: "settings-reload", on: true, reason: storyFlagReason("landed") }, "session").ok);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
    assert.deepEqual(w.started, ["alpha:1"], "beta never started");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(w.lines.some((line) => /^run-queue: reload asked by session \(story flag: landed\) at .*; starting again before beta$/.test(line)), w.lines.join("\n"));
    assert.equal(storedSettings(w.root)?.reload, true, "reload stays set until the new child clears it at launch");
  });
});
