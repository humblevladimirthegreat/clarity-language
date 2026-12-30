import assert from "node:assert/strict";
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, matchesGlob, resolve, sep } from "node:path";
import { describe, it } from "node:test";

import { expandTestArgs, TEST_PATTERNS, testEnv } from "./test-files.ts";

describe("TEST_PATTERNS", () => {
  it("matches every test file in the repo, so none is left out of npm test", () => {
    const root = resolve(import.meta.dirname, "../..");
    const files = globSync("**/*.test.ts", { cwd: root, exclude: ["**/node_modules", "tmp", "dist", ".claude", ".git", ".runner"] }).map((f) => f.split(sep).join("/"));
    assert.ok(files.length > 100, `found only ${files.length} test files under ${root}`);
    const missed = files.filter((f) => !TEST_PATTERNS.some((p) => matchesGlob(f, p)));
    assert.deepEqual(missed, [], "add a pattern to TEST_PATTERNS in scripts/lib/test-files.ts for each");
  });
});

describe("testEnv", () => {
  it("names a machine folder under the temp folder, whatever the session names, and drops what a test must not see", () => {
    const env = testEnv({ KEPT: "1", STORY_RUNNER_MACHINE: "/real", CLAUDE_CODE_REMOTE: "true", RUN_QUEUE_RELOADED: "1", VERIFY_RESULT: "/result" });
    assert.deepEqual(Object.entries(env).filter(([, value]) => value !== undefined), [["KEPT", "1"], ["STORY_RUNNER_MACHINE", join(tmpdir(), "machine")]]);
  });

  it("is the environment that npm test and the read recorder both start a test with", () => {
    for (const script of ["scripts/test.mjs", "scripts/test-doc-reads.ts"]) assert.match(readFileSync(resolve(import.meta.dirname, "../..", script), "utf8"), /env: \{ \.\.\.testEnv\(\)/, script);
  });
});

describe("expandTestArgs", () => {
  // A temp root whose folder src/x holds two test files and one plain file, whose src/empty holds none.
  function withRoot(body: (root: string) => void): void {
    const root = mkdtempSync(join(tmpdir(), "test-files-"));
    try {
      mkdirSync(join(root, "src", "x"), { recursive: true });
      mkdirSync(join(root, "src", "empty"), { recursive: true });
      for (const name of ["b.test.ts", "a.test.ts", "c.ts"]) writeFileSync(join(root, "src", "x", name), "");
      writeFileSync(join(root, "src", "empty", "d.ts"), "");
      body(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }

  it("expands a named directory, with or without a trailing slash, to its test files in order", () => {
    withRoot((root) => {
      assert.deepEqual(expandTestArgs(root, ["src/x/"]), ["src/x/a.test.ts", "src/x/b.test.ts"]);
      assert.deepEqual(expandTestArgs(root, ["src/x"]), ["src/x/a.test.ts", "src/x/b.test.ts"]);
    });
  });

  it("passes a named file through as given", () => {
    withRoot((root) => {
      assert.deepEqual(expandTestArgs(root, ["src/x/b.test.ts", "src/x/"]), ["src/x/b.test.ts", "src/x/a.test.ts", "src/x/b.test.ts"]);
    });
  });

  it("throws one error listing every path not on disk, each with the test files of a like name", () => {
    withRoot((root) => {
      writeFileSync(join(root, "src", "x", "word-shape.test.ts"), "");
      assert.throws(() => expandTestArgs(root, ["src/word-shape.test.ts", "src/x/a.test.ts", "src/zz.test.ts"]), (error: Error) => {
        assert.deepEqual(error.message.split("\n"), ["npm test: not on disk, so nothing ran:", "  src/word-shape.test.ts; like it: src/x/word-shape.test.ts", "  src/zz.test.ts"]);
        return true;
      });
    });
  });

  it("throws an error naming a directory with no test files", () => {
    withRoot((root) => {
      assert.throws(() => expandTestArgs(root, ["src/empty"]), /no test files under src\/empty\b/);
    });
  });
});
