import assert from "node:assert/strict";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replay, replayAsync } from "./git-replay.ts";
import { defineScenes, filesHash, markFolders, type RecordedCall, type Recording } from "./git-scene.ts";

/** A scene that reads the top level, then hashes its input, and gives both outputs. */
const SCENES = defineScenes("demo", {
  two: {
    run: ({ root, git, gitInput }) => [git(root, "rev-parse", "--show-toplevel"), gitInput(root, "a\n", "hash-object", "--stdin")],
  },
  input: { run: ({ root, gitInput }) => gitInput(root, "b\n", "hash-object", "--stdin") },
  folder: { run: ({ root, git }) => git(join(root, "sub"), "rev-parse", "--show-toplevel") },
  raw: { run: ({ root, gitRaw }) => gitRaw(root, "rev-parse", "--show-toplevel") },
  once: { run: ({ root, git }) => git(root, "rev-parse", "--show-toplevel") },
  /** Reads the top level, waits, and reads it again. */
  later: {
    run: async ({ root, git }) => {
      const before = git(root, "rev-parse", "--show-toplevel");
      await new Promise((resolve) => setImmediate(resolve));
      return [before, git(root, "rev-parse", "--show-toplevel")];
    },
  },
  /** Reads a folder whose name differs from run to run, which a vary rule names. */
  varied: {
    vary: [{ pattern: /run-\d+/g, as: "run-<n>", why: "a folder named by the time" }],
    run: ({ root, git }) => git(join(root, `run-${Date.now()}`), "rev-parse", "--show-toplevel"),
  },
  remote: { repo: { files: { "a.md": "a\n" } }, origin: true, run: ({ origin, git }) => git(origin!, "rev-parse", "--git-dir") },
  /** Reads the top level, edits `a.md`, and reads it again. */
  writes: {
    run: ({ root, git }) => {
      const before = git(root, "rev-parse", "--show-toplevel");
      writeFileSync(join(root, "a.md"), "changed\n");
      return [before, git(root, "rev-parse", "--show-toplevel")];
    },
  },
  /** The same, writing only under the ignored `tmp/`. */
  writesIgnored: {
    ignore: [{ path: "tmp", why: "a store that differs from run to run" }],
    run: ({ root, git }) => {
      const before = git(root, "rev-parse", "--show-toplevel");
      mkdirSync(join(root, "tmp"));
      writeFileSync(join(root, "tmp/store"), "x");
      return [before, git(root, "rev-parse", "--show-toplevel")];
    },
  },
  swallows: {
    run: ({ root, git }) => {
      try {
        return git(root, "rev-parse", "--show-toplevel");
      } catch {
        return "swallowed";
      }
    },
  },
});

const tree = { dotGit: "folder" as const, files: { "a.md": "in <root>\n" } };
const TREE = filesHash(tree.files);
const TOP: RecordedCall = { runner: "git", cwd: "<root>", args: ["rev-parse", "--show-toplevel"], ok: true, out: "<root>", tree: TREE };
const HASH: RecordedCall = { runner: "gitInput", cwd: "<root>", args: ["hash-object", "--stdin"], input: "a\n", ok: false, out: "fatal: bad", reason: "other", tree: TREE };
const recording = (calls: RecordedCall[]): Recording => ({
  git: "git version 2.0.0",
  sceneHash: "x",
  scenes: Object.fromEntries(Object.keys(SCENES.scenes).map((name) => [name, { tree, calls }])),
});
const FIX = /if the module's git commands or the files it writes changed, run npm run record-git -- demo$/;

describe("replay", () => {
  it("answers each call in order from the recording, with the root put back, in a folder holding the recorded tree", () => {
    const { result, root } = replay(SCENES, "two", recording([TOP, HASH]));
    assert.deepEqual(result, [{ ok: true, out: root }, { ok: false, out: "fatal: bad", reason: "other" }]);
    assert.equal(readFileSync(join(root, "a.md"), "utf8"), `in ${root}\n`);
    assert.ok(statSync(join(root, ".git")).isDirectory());
  });

  it("puts a scene's origin folder back for its placeholder, in a folder and an output", () => {
    const { result, origin } = replay(SCENES, "remote", recording([{ ...TOP, cwd: "<origin>", args: ["rev-parse", "--git-dir"], out: "<origin>" }]));
    assert.ok(origin && statSync(origin).isDirectory());
    assert.deepEqual(result, { ok: true, out: origin });
  });

  it("replays a scene whose run awaits between its calls, and refuses it to the synchronous replay", async () => {
    const { result, root } = await replayAsync(SCENES, "later", recording([TOP, TOP]));
    assert.deepEqual(result, [{ ok: true, out: root }, { ok: true, out: root }]);
    assert.throws(() => replay(SCENES, "later", recording([TOP, TOP])), /^Error: scene "later" of demo returns a promise: replay it with replayAsync$/);
    await assert.rejects(replayAsync(SCENES, "later", recording([TOP])), /call 2: git rev-parse --show-toplevel \(in <root>\), past the end of the recording/);
  });

  it("marks a scene's folders only where a path starts with one, never inside a longer name", () => {
    const mark = (text: string) => markFolders(text, "/tmp/r", "/tmp/o", "/tmp");
    assert.deepEqual(
      ["/tmp/r/a.md", "/tmp/r2/a", "/workspaces/x/tmp/a", "push /tmp/o.", "file:///tmp/r"].map(mark),
      ["<root>/a.md", "<tmp>/r2/a", "/workspaces/x/tmp/a", "push <origin>.", "file://<root>"],
    );
  });

  it("matches a call after the scene's vary rules, as the recorder kept it", () => {
    const { result, root } = replay(SCENES, "varied", recording([{ ...TOP, cwd: "<root>/run-<n>" }]));
    assert.deepEqual(result, { ok: true, out: root });
  });

  it("fails on a call that differs from the recorded one, in its arguments, input, folder or runner, naming both and the fix", () => {
    assert.throws(() => replay(SCENES, "once", recording([{ ...TOP, args: ["rev-parse", "HEAD"] }])), (e: Error) => {
      assert.match(e.message, /^git replay of demo, scene "once", call 1: git rev-parse --show-toplevel \(in <root>\), where the recording has git rev-parse HEAD \(in <root>\);/);
      return FIX.test(e.message);
    });
    assert.throws(() => replay(SCENES, "input", recording([HASH])), /\[gitInput\] git hash-object --stdin \(in <root>\) with input "b\\n", where the recording has \[gitInput\] git hash-object --stdin \(in <root>\) with input "a\\n"/);
    assert.throws(() => replay(SCENES, "folder", recording([TOP])), /git rev-parse --show-toplevel \(in <root>\/sub\), where the recording has git rev-parse --show-toplevel \(in <root>\)/);
    assert.throws(() => replay(SCENES, "raw", recording([TOP])), /\[gitRaw\] git rev-parse --show-toplevel \(in <root>\), where the recording has git rev-parse/);
    // A module that catches git's errors still fails on the mismatch, not on what it made of it.
    assert.throws(() => replay(SCENES, "swallows", recording([{ ...TOP, args: ["rev-parse", "HEAD"] }])), /call 1: git rev-parse --show-toplevel \(in <root>\), where the recording has git rev-parse HEAD/);
  });

  it("fails on a call made on other files than git answered it on, but not on a change to an ignored path", () => {
    assert.throws(() => replay(SCENES, "writes", recording([TOP, TOP])), (e: Error) => {
      assert.match(e.message, /^git replay of demo, scene "writes", call 2: git rev-parse --show-toplevel \(in <root>\): the files on disk differ from those git answered it on;/);
      return FIX.test(e.message);
    });
    const { result, root } = replay(SCENES, "writesIgnored", recording([TOP, TOP]));
    assert.deepEqual(result, [{ ok: true, out: root }, { ok: true, out: root }]);
  });

  it("fails on a call past the end of the recording, and on a recorded call never made", () => {
    assert.throws(() => replay(SCENES, "two", recording([TOP])), /call 2: \[gitInput\] git hash-object --stdin \(in <root>\) with input "a\\n", past the end of the recording \(1 calls\); if the module/);
    assert.throws(() => replay(SCENES, "once", recording([TOP, TOP])), /scene "once": 1 recorded calls never made, the first git rev-parse --show-toplevel \(in <root>\); if the module/);
  });

  it("fails on a scene with no recording, naming the command that records it", () => {
    const r = recording([]);
    delete r.scenes["once"];
    assert.throws(() => replay(SCENES, "once", r), /^Error: no recording of scene "once" of demo: run npm run record-git -- demo$/);
  });
});
