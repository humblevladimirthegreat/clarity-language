import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { LANDING_SETTINGS } from "../run-story.ts";
import { QueueRun } from "../run-queue.ts";
import { storeFor } from "./backlog-store-for.ts";
import { ownSettings } from "./run-queue-deps.ts";
import { putStory, storyOf, world } from "./run-queue-world.ts";
import { pendingReload, storedSettings } from "./runner-settings-store.ts";
import { gitFail, mockGit } from "./git-mock.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-reload.ts";
import { OWN_STORE_VERSION, STORE_VERSION_FILE, changedSinceLaunch, reloadCheck, reloadDecision, runnerCode, skipLine, staleLine, storeRaised, storeVersionOf } from "./run-queue-reload.ts";

// The runner's code, by its imports.
// reads: .runner/ docs/grammar/.vitepress/lib/ scripts/ src/

describe("run-queue reload", () => {
  it("lists the runner's code as the closure of its relative imports, and the project's settings", () => {
    const code = runnerCode(REPO_ROOT);
    for (const file of ["scripts/run-queue.ts", "scripts/lib/runner-lock.ts", "scripts/lib/run-queue-reload.ts", "src/repo-paths.ts", ".runner/project.json"]) assert.ok(code.includes(file), file);
    assert.ok(code.every((f) => !f.startsWith("node:") && !f.includes("node_modules") && existsSync(join(REPO_ROOT, f))), "no node: module or package");
    assert.deepEqual(code, [...code].sort());
  });

  it("reloads only on the story flag, never on a code change alone, naming the runner files the merge changed", () => {
    const code = new Set(["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"]);
    const changed = ["docs/x.md", "b.ts", "a.ts"];
    assert.deepEqual(reloadDecision(false, ["docs/x.md"], code), { reason: null, skipped: [] });
    assert.deepEqual(reloadDecision(true, [], code), { reason: "story flag", skipped: [] });
    assert.deepEqual(reloadDecision(false, changed, code), { reason: null, skipped: ["a.ts", "b.ts"] });
    assert.deepEqual(reloadDecision(true, changed, code), { reason: "story flag; the merge changed a.ts, b.ts", skipped: [] });
    assert.deepEqual(reloadDecision(true, ["g.ts", "f.ts", "e.ts", "d.ts", "c.ts", "b.ts", "a.ts"], code), {
      reason: "story flag; the merge changed a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more",
      skipped: [],
    });
  });

  it("reloads on a store version above the runner's own, with and without the story flag", () => {
    const code = new Set(["a.ts", "b.ts"]);
    const changed = ["docs/x.md", "b.ts", "a.ts"];
    const raised = { own: 1, merged: 2 };
    assert.deepEqual(reloadDecision(false, [], code, raised), { reason: "store version 2 above the runner's 1", skipped: [] });
    assert.deepEqual(reloadDecision(true, changed, code, raised), {
      reason: "story flag; store version 2 above the runner's 1; the merge changed a.ts, b.ts",
      skipped: [],
    });
  });

  it("does not reload on an equal or a lower store version, or on one it could not read", () => {
    const code = new Set(["a.ts", "b.ts"]);
    const changed = ["b.ts", "a.ts"];
    for (const store of [{ own: 2, merged: 2 }, { own: 2, merged: 1 }, null]) {
      assert.deepEqual(reloadDecision(false, changed, code, store), { reason: null, skipped: ["a.ts", "b.ts"] });
    }
  });

  it("reads the store version from the version file's text, and its own at load", () => {
    assert.equal(storeVersionOf('{ "version": 3 }\n'), 3);
    for (const text of ["", "not json", "null", "{}", '{ "version": "3" }', '{ "version": 1.5 }', '{ "version": 0 }']) assert.equal(storeVersionOf(text), null, text);
    assert.ok(existsSync(join(REPO_ROOT, STORE_VERSION_FILE)), STORE_VERSION_FILE);
    assert.ok(OWN_STORE_VERSION !== null && OWN_STORE_VERSION > 0);
  });

  it("hands storeRaised's caller why main's store version did not read: a text that is not JSON, a git show that failed", () => {
    // mockGit: git never answers a committed version file with text that is not JSON, nor fails to show a tracked file
    const read = (answer: string | ReturnType<typeof gitFail>) => {
      const why: string[] = [];
      return { raised: storeRaised("/repo", mockGit({ [`show HEAD:${STORE_VERSION_FILE}`]: answer }), (w) => why.push(w)), why };
    };
    assert.deepEqual(read("not json"), { raised: false, why: [`${STORE_VERSION_FILE} on main holds no version`] });
    assert.deepEqual(read(gitFail("fatal: bad object\n")), { raised: false, why: [`git show HEAD:${STORE_VERSION_FILE} failed: fatal: bad object`] });
  });

  it("words the skip line and the stale-code note with five files named and the rest counted", () => {
    const files = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"];
    assert.equal(
      skipLine("s1", files),
      "run-queue: s1 changed the runner's code (a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)",
    );
    assert.equal(staleLine("s1", files), "runner code changed since launch (by s1: a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); reload to pick it up");
    assert.equal(skipLine("s1", ["a.ts"], true), "run-queue: s1 changed the runner's code (a.ts); autoReload is on, so the runner reloads before its next story, or at a phase with no other story running");
    assert.equal(staleLine("s1", ["a.ts"], true), "runner code changed since launch (by s1: a.ts); autoReload picks it up before its next story, or at a phase with no other story running");
  });

  it("gives the files committed on main since launch, not an uncommitted edit nor a change taken back, with one diff for each HEAD", () => {
    const { result } = replay(SCENES, "sinceLaunch");
    assert.deepEqual(result, { launch: [], uncommitted: [], committed: [["a.ts"], ["a.ts"]], takenBack: [], diffs: 2, logged: [] });
  });

  it("counts an unread HEAD or diff as no change, logged once", () => {
    // mockGit: a scene's repo always has a HEAD, and the diff of two of its commits always reads
    const logged: string[] = [];
    const log = (line: string): void => void logged.push(line);
    const noHead = changedSinceLaunch("/repo", mockGit({ "rev-parse HEAD": gitFail("fatal: no HEAD\n") }), mockGit(), log);
    assert.deepEqual([noHead(), noHead()], [[], []]);
    assert.deepEqual(logged, ["run-queue: the code changed on main since launch is unread (git rev-parse HEAD failed: fatal: no HEAD); no automatic reload for it"]);
    logged.length = 0;
    let head = "aaa";
    const noDiff = changedSinceLaunch("/repo", mockGit({ "rev-parse HEAD": () => head }), mockGit({ diff: gitFail("fatal: bad object\n") }), log);
    head = "bbb";
    assert.deepEqual([noDiff(), noDiff()], [[], []]);
    assert.equal(logged.length, 1);
    assert.match(logged[0]!, /bad object.*; no automatic reload for it$/s);
  });
});

describe("a flagged merge outside the runner", () => {
  it("sets reload as the watcher or the session, with the reason story flag: <id>, logged on the settings; an unflagged merge sets none", () => {
    for (const writer of ["watcher", "session"] as const) {
      const w = world(["alpha"]);
      putStory(w.root, storyOf("landed", { status: "done", epic: null, priority: null, reload: true }));
      putStory(w.root, storyOf("plain", { status: "done", epic: null, priority: null }));
      // The landing's merge runs on settings of its own, which change nothing in the store; the reload goes there all the same.
      const tr = new QueueRun({ ...w.deps, ...ownSettings(LANDING_SETTINGS) }, { resume: false, writer });
      reloadCheck(tr, "plain");
      assert.equal(storedSettings(w.root)!.reload, false, writer);
      reloadCheck(tr, "landed");
      const events = storeFor(w.root).events({ kind: "settings", id: "runner" });
      assert.deepEqual(events.map((e) => [e.by, e.command]), [[writer, { kind: "settings-reload", on: true, reason: "story flag: landed" }]]);
      assert.deepEqual(pendingReload(w.root) && [pendingReload(w.root)!.by, pendingReload(w.root)!.reason], [writer, "story flag: landed"]);
    }
  });

  it("logs the store's refusal when it holds no runner settings, as before the first launch", () => {
    const w = world(["alpha"]);
    w.limits = null;
    putStory(w.root, storyOf("landed", { status: "done", epic: null, priority: null, reload: true }));
    reloadCheck(new QueueRun({ ...w.deps, ...ownSettings(LANDING_SETTINGS) }, { resume: false, writer: "session" }), "landed");
    assert.ok(w.lines.some((l) => /^run-queue: landed's reload flag set no reload: the runner's settings: settings-reload refused: the store holds no runner settings yet/.test(l)), w.lines.join("\n"));
    assert.equal(storedSettings(w.root), null);
  });
});
