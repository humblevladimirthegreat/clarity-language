// A store at another version than the runner's code: the run ends where it is, and writes nothing. And a merge that
// raises the store's version: the runner drains, reloads, and upgrades the store before it reads the backlog.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { migrateToStore } from "../backlog.ts";
import { QueueRun } from "../run-queue.ts";
import { RELOAD_EXIT } from "./run-queue-modes.ts";
import { type BacklogStore, forgetStore, provideStore, storeFor } from "./backlog-store-for.ts";
import { type PrepareDeps, prepareStore } from "./backlog-store-startup.ts";
import { RunError } from "./run-queue-life.ts";
import { clearOwedReloads, OWN_STORE_VERSION, owedReload, STORE_VERSION_FILE } from "./run-queue-reload.ts";
import { endOnVersionClash, runOf, sendCommand, STORE_VERSION_EXIT, versionClash } from "./run-queue-store.ts";
import { addLone, putStory, storyOf, world } from "./run-queue-world.ts";
import { tempCheckout } from "./temp-checkout.ts";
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

/** The reload story `id`'s record owes, if any. */
function owedOf(root: string, id: string): { why: string; at: string } | undefined {
  const life = storeFor(root).story(storyId(id))?.life;
  return life?.status === "finishing" || life?.status === "done" ? life.reloadOwed : undefined;
}

/** Yields to the event loop until `done` holds, failing after many turns. */
async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/** Whether `p` is still pending once every queued task has had its turn. */
async function pending(p: Promise<unknown>): Promise<boolean> {
  const mark = Symbol("pending");
  await new Promise((resolve) => setImmediate(resolve));
  return (await Promise.race([p, Promise.resolve(mark)])) === mark;
}

describe("a merge that raises the store's version", () => {
  it("makes the runner drain, reload and upgrade: no new story starts, the run ends with the reload code once the story under way merges, and the store is then upgraded", async () => {
    assert.ok(OWN_STORE_VERSION !== null, "this process loaded a store version");
    const own = OWN_STORE_VERSION;
    const raised = own + 1;

    // The runner's side. Two slots, three one-phase stories: one merges while two's phase still runs.
    const w = world([], { phases: 1, settings: { parallel: 2 } });
    ["one", "two", "three"].forEach((id, i) => addLone(w, id, i + 1));
    w.usage = [10];
    const shows: string[] = [];
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rev-parse" && args[1] === "HEAD") return { ok: true, out: "abc123\n" };
      if (args[0] === "diff" && args[1] === "--name-only" && args[3] === "abc123^1") return { ok: true, out: "docs/x.md\0" };
      if (args[0] !== "show") return null;
      shows.push(args[1]!);
      return { ok: true, out: `{ "version": ${raised} }\n` };
    };
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    const reason = `store version ${raised} above the runner's ${own}`;
    const hold = `run-queue: a slot is free, but no story starts beside two: reload after one (${reason}); the runner reloads once they merge`;
    await until(() => w.lines.includes(hold));
    assert.equal(shows[0], `abc123:${STORE_VERSION_FILE}`, "the version is read from the merge commit");
    assert.equal(owedOf(w.root, "one")?.why, reason, "the merge leaves the reload owed on one's record");
    assert.ok(await pending(run), "the run waits for two, still under way");
    assert.equal(w.story("two").status, "running");
    assert.equal(w.story("three").status, "todo");
    releaseTwo();
    assert.equal(await run, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two"], "two merged before the run ended");
    assert.equal(w.story("two").status, "done");
    assert.equal(w.story("three").status, "todo", "three never started");
    assert.deepEqual(w.started, ["one:1", "two:1"]);
    assert.ok(!w.agents.some((launch) => launch.id === "three"), "and no agent of three ran");
    // The run ends on the reason alone: neither story has the reload flag, and the merges changed none of the runner's code.
    const ends = w.lines.filter((line) => line.startsWith("run-queue: reload after "));
    assert.equal(ends.length, 1, w.lines.join("\n"));
    assert.equal(ends[0]!.replace(/^run-queue: reload after \w+: /, ""), reason);
    assert.equal(owedOf(w.root, "one")?.why, reason, "one's record still owes the reload once it is done");

    // A runner started with the reloads owed clears them, and goes on with three on the version the store now has.
    assert.deepEqual(clearOwedReloads(w.root, "runner"), ["one", "two"]);
    assert.equal(owedReload(w.root), null);
    assert.deepEqual([owedOf(w.root, "one"), owedOf(w.root, "two")], [undefined, undefined]);
    w.gitHook = (_cwd, args) => (args[0] === "show" ? { ok: true, out: `{ "version": ${own} }\n` } : null);
    const again = await new QueueRun(w.deps, { resume: false }).run();
    assert.notEqual(again, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "three:1"]);
    assert.equal(w.story("three").status, "done");
    assert.equal(owedOf(w.root, "three"), undefined, "an equal version owes no reload");

    // The reloaded child's side: its code speaks the raised version, and the clone's store is still at the old one.
    const root = tempCheckout("run-queue-version-");
    try {
      const sh = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" }).trim();
      sh("init", "-q", "-b", "main");
      for (const [key, value] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) sh("config", key, value);
      // A clone with nothing to move gets an empty store at this code's version, the lower one.
      assert.equal(migrateToStore(root).did, "empty");
      storeFor(root).close();
      forgetStore(root);

      const logged: string[] = [];
      let stepped = 0;
      const deps = (more: Partial<PrepareDeps> = {}): PrepareDeps => ({
        log: (line) => logged.push(line),
        migrate: () => assert.fail("a clone with a store is not migrated"),
        ...more,
      });
      const step = { version: raised, steps: { [own]: () => void stepped++ } };
      assert.equal(prepareStore(root, deps()), null, "the store is at the lower version");
      assert.deepEqual(logged, []);
      assert.equal(prepareStore(root, deps(step)), null);
      assert.equal(stepped, 1, "the upgrade step ran once");
      assert.equal(logged.length, 1);
      assert.match(logged[0]!, new RegExp(`^upgraded the backlog store at .* from version ${own} to ${raised}$`));
      // The store is at the raised version: the new code finds nothing to do, and the old code is told it is behind.
      assert.equal(prepareStore(root, deps(step)), null);
      assert.deepEqual([stepped, logged.length], [1, 1]);
      assert.equal(prepareStore(root, deps()), `the backlog store is at version ${raised} and this code is at version ${own}: this checkout is behind the store, rebase it onto main`);
    } finally {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("a raised store version beside a story with phases left", () => {
  it("lets the story under way run its next phase and merge, and reloads only then", async () => {
    assert.ok(OWN_STORE_VERSION !== null, "this process loaded a store version");
    const raised = OWN_STORE_VERSION + 1;
    // Two slots: one merges a raised store version while two, a story of two phases, runs its first; three waits.
    const w = world([], { phases: 1, settings: { parallel: 2 } });
    ["one", "two", "three"].forEach((id, i) => addLone(w, id, i + 1));
    w.outcomesBy["two"] = ["HANDOFF", "DONE"];
    w.usage = [10];
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rev-parse" && args[1] === "HEAD") return { ok: true, out: "abc123\n" };
      if (args[0] === "diff" && args[1] === "--name-only") return { ok: true, out: "docs/x.md\0" };
      return args[0] === "show" ? { ok: true, out: `{ "version": ${raised} }\n` } : null;
    };
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    assert.ok(owedOf(w.root, "one"), "the merge leaves the reload owed on one's record");
    releaseTwo();
    assert.equal(await run, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "two:2"], "two is not ended at its next phase");
    assert.deepEqual(w.merges, ["one", "two"], "two merged before the run ended");
    assert.equal(w.story("two").status, "done", "no story is under way at the reload, so the store can be upgraded");
    assert.equal(w.story("three").status, "todo", "three never started");
    assert.ok(!w.lines.some((line) => line.includes("starting again before two")), w.lines.join("\n"));
  });
});

describe("a reload owed from another process", () => {
  it("makes the loop reload at its next pick, once the story under way merges", async () => {
    const w = world(["alpha", "beta"], { phases: 1 });
    putStory(w.root, storyOf("landed", { status: "done", epic: null, priority: null }));
    const why = "store version 9 above the runner's 2";
    // A landing merges in its own process while alpha's phase runs, and records the reload it owes.
    w.afterPhase = (count) => {
      if (count === 1) sendCommand(w.root, { kind: "reload-owed", id: "landed", why, at: new Date().toISOString() }, "watcher");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
    assert.deepEqual(w.started, ["alpha:1"], "beta never started");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(w.lines.includes(`run-queue: reload after landed: ${why}`), w.lines.join("\n"));
    assert.equal(owedOf(w.root, "landed")?.why, why, "the reload stays owed until a runner starts on the new code");
  });
});
