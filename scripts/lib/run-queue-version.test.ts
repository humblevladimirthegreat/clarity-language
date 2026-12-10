// A store at another version than the runner's code: the run ends where it is, and writes nothing.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { type BacklogStore, provideStore, storeFor } from "./backlog-store-for.ts";
import { RunError } from "./run-queue-life.ts";
import { endOnVersionClash, runOf, STORE_VERSION_EXIT, versionClash } from "./run-queue-store.ts";
import { world } from "./run-queue-world.ts";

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
    assert.equal(lines.length, 0);
    assert.equal(await endOnVersionClash(async () => Promise.reject(versionError(3, 2)), (line) => lines.push(line)), STORE_VERSION_EXIT);
    assert.deepEqual(lines, ["run-queue: the backlog's store is at version 3 and this runner's code is at version 2: the run ends here, with no stop recorded"]);
    assert.notEqual(STORE_VERSION_EXIT, 0);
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
      before = { writes: writes.count, commits: w.commits.length, alpha: JSON.stringify(inner.story("alpha")) };
      return run;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), STORE_VERSION_EXIT);
    assert.deepEqual(w.phases, ["alpha:P1"], "no phase runs after the clash, and no other story starts");
    assert.deepEqual(
      w.lines.filter((line) => line.includes("version")),
      ["run-queue: the backlog's store is at version 3 and this runner's code is at version 2: the run ends here, with no stop recorded"],
    );
    assert.equal(writes.count, before.writes, "no command reaches the store after the clash");
    assert.equal(JSON.stringify(inner.story("alpha")), before.alpha, "alpha's record is as the phase left it: no stop, no cost");
    assert.equal(inner.story("alpha")?.life.status, "running");
    assert.equal(w.commits.length, before.commits, "and nothing is committed for it");
  });
});
