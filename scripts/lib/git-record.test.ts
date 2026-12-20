import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { checkSummary, compareRecordings, recordModules, recordScene } from "./git-record.ts";
import { defineScenes, filesHash, type Recording, type SceneContext, sceneHash } from "./git-scene.ts";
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
  /** A clone whose bare origin holds its commit: the remote's URL, and origin's own `main`. */
  remote: {
    repo: { files: { "a.md": "a\n" } },
    origin: true,
    run: async ({ root, origin, git }) => {
      const url = git(root, "remote", "get-url", "origin");
      await new Promise((resolve) => setImmediate(resolve));
      return [url, git(origin!, "rev-parse", "--is-bare-repository")];
    },
  },
});

describe("recordScene", () => {
  it("records each call and the tree after the setup, with the root as a placeholder, and the commit dates fixed", async () => {
    const recorded = await recordScene(SCENES.scenes.read);
    assert.deepEqual(recorded.tree, { dotGit: "folder", files: { "a.md": "a\n", "b.md": "b\n", "dir/c.md": "c\n" } });
    // The commit's id is fixed by the recorder's dates, so a recording repeats.
    const head = "27106d9ba16d0513880d1f584b5bfd8b602e15c9";
    const tree = filesHash(recorded.tree.files);
    assert.deepEqual(recorded.calls, [
      { runner: "git", cwd: "<root>", args: ["rev-parse", "--show-toplevel"], ok: true, out: "<root>", tree },
      { runner: "git", cwd: "<root>", args: ["status", "--porcelain"], ok: true, out: "?? dir/", tree },
      { runner: "git", cwd: "<root>", args: ["rev-parse", "HEAD"], ok: true, out: head, tree },
      { runner: "git", cwd: "<root>", args: ["rev-parse", "nope"], ok: false, out: recorded.calls[3]!.out, reason: "no-such-ref", tree },
    ]);
  });

  it("records a scene's origin as a placeholder of its own, in a folder and in an output, and a call after the run awaits", async () => {
    const { calls } = await recordScene(SCENES.scenes.remote);
    assert.deepEqual(calls.map((c) => [c.cwd, c.out]), [["<root>", "<origin>"], ["<origin>", "true"]]);
  });

  it("refuses a vary rule that hides a whole output", async () => {
    const hides = { run: ({ root, git }: SceneContext) => git(root, "rev-parse", "--show-toplevel"), vary: [{ pattern: /<root>/, as: "<top>", why: "test" }] };
    await assert.rejects(recordScene(hides), /the vary rule \/<root>\/ \(test\) hides the whole output of git rev-parse --show-toplevel/);
  });
});

describe("compareRecordings", () => {
  const recorded: Recording = {
    git: "git version 2.0.0",
    sceneHash: sceneHash("scene text"),
    scenes: { read: { tree: { dotGit: "folder", files: {} }, calls: [{ runner: "git", cwd: "<root>", args: ["status", "--porcelain"], ok: true, out: "?? dir/", tree: "t" }] } },
  };

  it("finds no difference in the same recording", () => {
    assert.deepEqual(compareRecordings("demo", recorded, structuredClone(recorded)), []);
  });

  it("names a call made on other files", () => {
    const changed = structuredClone(recorded);
    changed.scenes["read"]!.calls[0]!.tree = "u";
    assert.deepEqual(compareRecordings("demo", recorded, changed), ['demo, scene "read", call 1: git status --porcelain (in <root>): the files on disk before it differ']);
  });

  it("names a scene file changed since its recording, though its scenes are equal", () => {
    const changed = structuredClone(recorded);
    changed.sceneHash = sceneHash("other scene text");
    assert.deepEqual(compareRecordings("demo", recorded, changed), ["demo: its scene file changed since it was recorded"]);
  });

  it("names a changed output with the call and both answers, and another git version with both", () => {
    const changed = structuredClone(recorded);
    changed.scenes["read"]!.calls[0]!.out = "?? other/";
    changed.git = "git version 3.0.0";
    assert.deepEqual(compareRecordings("demo", recorded, changed), [
      "demo: recorded with git version 2.0.0, and this is git version 3.0.0",
      'demo, scene "read", call 1: git status --porcelain (in <root>)\n  recorded ok: "?? dir/"\n  now      ok: "?? other/"',
    ]);
  });
});

describe("recordModules", () => {
  it("keeps what a scene prints out of its lines, and ends a check with the modules that differ", async () => {
    const root = mkdtempSync(join(tmpdir(), "git-record-"));
    try {
      const dirs = { scenes: join(root, "scenes"), answers: join(root, "answers") };
      mkdirSync(dirs.scenes);
      const scene = pathToFileURL(join(import.meta.dirname, "git-scene.ts")).href;
      writeFileSync(
        join(dirs.scenes, "noisy.ts"),
        [
          `import { defineScenes } from ${JSON.stringify(scene)};`,
          "export const SCENES = defineScenes(\"noisy\", {",
          "  top: {",
          "    repo: { files: { \"a.md\": \"a\\n\" } },",
          "    run: ({ root, git }) => {",
          "      console.log(\"scene noise on console\");",
          "      process.stderr.write(\"scene noise on stderr\\n\");",
          "      return [git(root, \"rev-parse\", \"--is-inside-work-tree\")];",
          "    },",
          "  },",
          "});",
        ].join("\n"),
      );
      const before = await recordModules(["noisy"], true, dirs);
      assert.deepEqual(before, { lines: ["noisy: not recorded", "1 module differs: noisy"], failed: true });
      const recorded = await recordModules(["noisy"], false, dirs);
      assert.deepEqual(recorded.lines, ["noisy: recorded 1 scenes, 1 calls"]);
      const after = await recordModules(["noisy"], true, dirs);
      assert.deepEqual(after, { lines: ["noisy: matches its recording", "every module matches its recording"], failed: false });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("names every module that differs on its last line", () => {
    assert.equal(checkSummary(["a", "b"]), "2 modules differ: a, b");
    assert.equal(checkSummary([]), "every module matches its recording");
  });
});
