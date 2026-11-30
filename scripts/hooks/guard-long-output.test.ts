import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { chainBlocked, check, longChecks, rawTestRun } from "./guard-long-output.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-long-output.mjs");
const words = (s: string) => s.split(/\s+/);
const raw = (command: string): boolean => check(command, root, root).rawTest;

describe("guard-long-output: raw test runs", () => {
  it("knows a direct node:test run", () => {
    assert.ok(rawTestRun(words("npx --no-install tsx --test src/a.test.ts")));
    assert.ok(rawTestRun(words("UPDATE_GOLDEN=1 tsx --test src/a.test.ts")));
    assert.ok(rawTestRun(words("node --test x.test.mjs")));
    assert.ok(rawTestRun(words("node_modules/.bin/tsx --test x.test.ts")));
    assert.ok(!rawTestRun(words("npx --no-install tsx scripts/test-helper.ts")));
    assert.ok(!rawTestRun(words("npm test -- src/a.test.ts")));
  });

  it("blocks one whose output reaches the transcript, even through 2>&1", () => {
    assert.ok(raw("npx --no-install tsx --test src/a.test.ts"));
    assert.ok(raw("cd src && tsx --test a.test.ts 2>&1"));
  });

  it("lets a filtered or redirected run through", () => {
    assert.ok(!raw("npx --no-install tsx --test src/a.test.ts 2>&1 | grep -E '^# (pass|fail)'"));
    assert.ok(!raw("tsx --test src/a.test.ts > tmp/scratch/out.log 2>&1"));
    assert.ok(!raw("npm test -- src/a.test.ts"));
  });

  it("exits 2 with the npm test advice when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "npx --no-install tsx --test src/a.test.ts" }, cwd: root });
    try {
      execFileSync("node", [hook], { input, stdio: ["pipe", "pipe", "pipe"] });
      assert.fail("the hook let a raw test run through");
    } catch (error) {
      const e = error as { status: number; stderr: Buffer };
      assert.equal(e.status, 2);
      assert.match(e.stderr.toString(), /npm test -- FILE/);
    }
  });
});

describe("guard-long-output: long Markdown", () => {
  it("still blocks a long page printed whole and allows a slice", () => {
    assert.ok(check("cat docs/meta/solver.md", root, root).markdown.length > 0);
    assert.equal(check("sed -n '1,40p' docs/meta/solver.md", root, root).markdown.length, 0);
  });

  it("lets style-editor print a long page whole, but not other agents", () => {
    assert.equal(check("cat docs/meta/solver.md", root, root, "style-editor").markdown.length, 0);
    assert.ok(check("cat docs/meta/solver.md", root, root, "proposal-worker").markdown.length > 0);
  });
});

describe("guard-long-output: a worktree is judged by its own checkout", () => {
  it("catches cat, cd && cat and ( cd && cat ) in a fake worktree, and lets sed -n through", () => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs", "meta"), { recursive: true });
      writeFileSync(join(wt, "docs", "meta", "long.md"), "line\n".repeat(200));
      const long = join(wt, "docs", "meta", "long.md");
      assert.ok(check(`cat ${long}`, root, root).markdown.length > 0);
      assert.ok(check(`cd ${wt} && cat docs/meta/long.md`, root, root).markdown.length > 0);
      assert.ok(check(`( cd ${wt} && cat docs/meta/long.md )`, root, root).markdown.length > 0);
      assert.ok(check(`(cd ${wt} && cat docs/meta/long.md)`, root, root).markdown.length > 0);
      assert.equal(check(`sed -n '1,40p' ${long}`, root, root).markdown.length, 0);
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  });
});

describe("guard-long-output: chained checks", () => {
  it("finds each long check in a command", () => {
    assert.deepEqual(longChecks("npm run -s grammar-check && npm run verify -- --changed 2>&1 | tail -5"), ["grammar-check", "verify"]);
    assert.deepEqual(longChecks("cd /w && npm test -- src/a.test.ts; npm run round-trip -- --diff"), ["test", "round-trip"]);
    assert.deepEqual(longChecks("npm run verify -- --changed 2>&1 | tail -30"), ["verify"]);
    assert.deepEqual(longChecks("npm run outline -- x.md && npm run deps -- --over 1500"), []);
  });

  it("blocks two in one subagent call, but not in the main session or a phase executor", () => {
    const chained = "npm run verify -- --allow-generate && npm run grammar-check";
    assert.ok(chainBlocked(chained, "proposal-worker"));
    assert.ok(!chainBlocked(chained, undefined));
    assert.ok(!chainBlocked(chained, "phase-executor"));
    assert.ok(!chainBlocked("npm run verify -- --changed", "proposal-worker"));
  });
});
