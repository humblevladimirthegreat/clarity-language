import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * Runs `lint:prose` with the given arguments from the repo root (tsx itself, so npx adds no warning to stderr).
 * Each test spawns it: the lint reads its arguments and checks the pages at module top level, and exports no function
 * a test could call in process.
 */
async function lintProse(...args: string[]): Promise<{ code: number | null; stdout: string; stderr: string }> {
  const child = spawn(join(root, "node_modules", ".bin", "tsx"), ["scripts/lint-prose-style.ts", ...args], { cwd: root, env: { ...process.env, INIT_CWD: root }, stdio: ["ignore", "pipe", "pipe"] });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (d) => (stdout += d));
  child.stderr.on("data", (d) => (stderr += d));
  const code = await new Promise<number | null>((done) => child.on("close", done));
  return { code, stdout, stderr };
}

describe("lint:prose path arguments", () => {
  it("refuses a missing page under docs/grammar/ in one line with exit 2, no stack trace", async () => {
    const { code, stdout, stderr } = await lintProse("docs/grammar/no-such-page.md");
    assert.equal(code, 2);
    assert.equal(stdout, "");
    assert.match(stderr, /^lint-prose-style: no such page: docs\/grammar\/no-such-page\.md \(see --help\)\n$/);
  });

  it("refuses a path outside docs/grammar/ with exit 2", async () => {
    const { code, stderr } = await lintProse("docs/meta/doc-style.md");
    assert.equal(code, 2);
    assert.match(stderr, /^lint-prose-style: grammar pages only, not docs\/meta\/doc-style\.md \(see --help\)\n$/);
  });
});
