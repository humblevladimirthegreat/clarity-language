import assert from "node:assert/strict";
import { globSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, matchesGlob, resolve, sep } from "node:path";
import { describe, it } from "node:test";

import { expandTestArgs, TEST_PATTERNS } from "./test-files.ts";

describe("TEST_PATTERNS", () => {
  it("matches every test file in the repo, so none is left out of npm test", () => {
    const root = resolve(import.meta.dirname, "../..");
    // A sample project's tests are its own: the runner's tests copy the project and run them there, one failing on purpose.
    const files = globSync("**/*.test.ts", { cwd: root, exclude: ["**/node_modules", "tmp", "dist", ".claude", ".git", "runner/samples"] }).map((f) => f.split(sep).join("/"));
    assert.ok(files.length > 100, `found only ${files.length} test files under ${root}`);
    const missed = files.filter((f) => !TEST_PATTERNS.some((p) => matchesGlob(f, p)));
    assert.deepEqual(missed, [], "add a pattern to TEST_PATTERNS in scripts/lib/test-files.ts for each");
  });
});

describe("expandTestArgs", () => {
  // A temp root whose folder src/x holds two test files and one plain file, whose src/empty holds none, and whose
  // .runner/node_modules/story-runner/src/runner-ui holds one.
  function withRoot(body: (root: string) => void): void {
    const root = mkdtempSync(join(tmpdir(), "test-files-"));
    try {
      mkdirSync(join(root, "src", "x"), { recursive: true });
      mkdirSync(join(root, "src", "empty"), { recursive: true });
      for (const name of ["b.test.ts", "a.test.ts", "c.ts"]) writeFileSync(join(root, "src", "x", name), "");
      writeFileSync(join(root, "src", "empty", "d.ts"), "");
      mkdirSync(join(root, "runner", "src", "runner-ui"), { recursive: true });
      writeFileSync(join(root, "runner", "src", "runner-ui", "e.test.ts"), "");
      body(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }

  it("expands a named directory, with or without a trailing slash, to its test files in order", () => {
    withRoot((root) => {
      assert.deepEqual(expandTestArgs(root, ["src/x/"]), ["src/x/a.test.ts", "src/x/b.test.ts"]);
      assert.deepEqual(expandTestArgs(root, ["src/x"]), ["src/x/a.test.ts", "src/x/b.test.ts"]);
      assert.deepEqual(expandTestArgs(root, [".runner/node_modules/story-runner/src/runner-ui"]), [".runner/node_modules/story-runner/src/runner-ui/e.test.ts"]);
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
