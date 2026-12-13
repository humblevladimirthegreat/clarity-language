import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { compareRecordings, recordScene, recordScenes } from "./git-record.ts";
import { defineScenes, type Recording, sceneHash } from "./git-scene.ts";
// test-git: real: the recorder's subject is real git's answers.
// test-process: own

/** A repo with one commit, a file written by hand after it, and a run that reads the top level, the status and the commit. */
const SCENES = defineScenes("demo", {
  read: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ write, commit }) => {
      commit({ "b.md": "b\n" }, "second");
      write({ "dir/c.md": "c\n" });
    },
    run: ({ root, git }) => [git(root, "rev-parse", "--show-toplevel"), git(root, "status", "--porcelain"), git(root, "rev-parse", "HEAD"), git(root, "rev-parse", "nope")],
  },
});

describe("recordScene", () => {
  it("records each call and the tree after the setup, with the root as a placeholder, the same on every run", () => {
    const recorded = recordScene(SCENES.scenes.read);
    assert.deepEqual(recorded.tree, { dotGit: "folder", files: { "a.md": "a\n", "b.md": "b\n", "dir/c.md": "c\n" } });
    const head = recorded.calls[2]!.out;
    assert.match(head, /^[0-9a-f]{40}$/);
    assert.deepEqual(recorded.calls, [
      { runner: "git", cwd: "<root>", args: ["rev-parse", "--show-toplevel"], ok: true, out: "<root>" },
      { runner: "git", cwd: "<root>", args: ["status", "--porcelain"], ok: true, out: "?? dir/" },
      { runner: "git", cwd: "<root>", args: ["rev-parse", "HEAD"], ok: true, out: head },
      { runner: "git", cwd: "<root>", args: ["rev-parse", "nope"], ok: false, out: recorded.calls[3]!.out, reason: "no-such-ref" },
    ]);
    assert.deepEqual(recordScene(SCENES.scenes.read), recorded);
  });

  it("refuses a vary rule that hides a whole output", () => {
    const hides = { ...SCENES.scenes.read, vary: [{ pattern: /[0-9a-f]{40}/, as: "<commit>", why: "test" }] };
    assert.throws(() => recordScene(hides), /the vary rule \/\[0-9a-f\]\{40\}\/ \(test\) hides the whole output of git rev-parse HEAD/);
  });
});

describe("compareRecordings", () => {
  const recorded: Recording = recordScenes(SCENES, "scene text", "git version 2.0.0");

  it("finds no difference in a recording made again", () => {
    assert.equal(recorded.sceneHash, sceneHash("scene text"));
    assert.deepEqual(compareRecordings("demo", recorded, recordScenes(SCENES, "scene text", "git version 2.0.0")), []);
  });

  it("names a changed output with the call and both answers, and another git version with both", () => {
    const changed = structuredClone(recorded);
    changed.scenes["read"]!.calls[1]!.out = "?? other/";
    changed.git = "git version 3.0.0";
    assert.deepEqual(compareRecordings("demo", recorded, changed), [
      "demo: recorded with git version 2.0.0, and this is git version 3.0.0",
      'demo, scene "read", call 2: git status --porcelain (in <root>)\n  recorded ok: "?? dir/"\n  now      ok: "?? other/"',
    ]);
  });
});
