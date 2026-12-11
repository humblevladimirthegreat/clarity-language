import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { refusal } from "./guard-long-read.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log cases set their own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-long-read.mjs");
const long = join(root, "docs", "meta", "design-decisions.md");
const blocked = (input: object, agentType?: string): boolean => refusal(input, agentType, root, root) !== null;

describe("guard-long-read", () => {
  it("blocks a subagent's Read of a long page with no limit", () => {
    assert.ok(blocked({ file_path: long }, "worker"));
    assert.ok(blocked({ file_path: long, offset: 40 }, "checkpoint-writer"));
    assert.ok(blocked({ file_path: "docs/meta/design-decisions.md" }, "Explore"));
  });

  it("lets a Read with limit, a short page, or a file outside the guarded paths through", () => {
    assert.ok(!blocked({ file_path: long, limit: 2000 }, "worker"));
    assert.ok(!blocked({ file_path: long, offset: 1, limit: 40 }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "docs", "meta", "procedures", "ideas.md") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "scripts", "verify.ts") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, ".claude", "agents", "worker.md") }, "worker"));
  });

  it("lets the main session and the exempt agent types read a long page whole", () => {
    assert.ok(!blocked({ file_path: long }, undefined));
    assert.ok(!blocked({ file_path: long }, "style-editor"));
    assert.ok(!blocked({ file_path: long }, "phase-owner"));
  });

  it("judges a file in a worktree by its own checkout", () => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs", "meta"), { recursive: true });
      writeFileSync(join(wt, "docs", "meta", "long.md"), "line\n".repeat(200));
      writeFileSync(join(wt, "docs", "meta", "short.md"), "line\n".repeat(20));
      assert.ok(blocked({ file_path: join(wt, "docs", "meta", "long.md") }, "worker"));
      assert.ok(!blocked({ file_path: join(wt, "docs", "meta", "short.md") }, "worker"));
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  });

  it("exits 2 with the outline advice when run as the hook, and 0 for the main session", () => {
    const run = (input: object) => execFileSync("node", [hook], { input: JSON.stringify(input), stdio: ["pipe", "pipe", "pipe"] });
    run({ tool_input: { file_path: long }, cwd: root });
    try {
      run({ tool_input: { file_path: long }, cwd: root, agent_type: "worker" });
      assert.fail("the hook let a whole read through");
    } catch (error) {
      const e = error as { status: number; stderr: Buffer };
      assert.equal(e.status, 2);
      assert.match(e.stderr.toString(), /npm run -s outline -- docs\/meta\/design-decisions\.md/);
    }
  });
});

describe("guard-long-read: a page with a task table", () => {
  const table = "# Page\n\n| Task | Load it when you |\n| --- | --- |\n| `write` | write one |\n\n";
  const body = "## Section\n\n" + "line\n".repeat(200);
  /** A temporary checkout holding these pages (path from its root to text), passed to `run`. */
  const withCheckout = (pages: Record<string, string>, run: (wt: string) => void): void => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      for (const [path, text] of Object.entries(pages)) {
        mkdirSync(dirname(join(wt, path)), { recursive: true });
        writeFileSync(join(wt, path), text);
      }
      run(wt);
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  };
  const message = (wt: string, path: string): string => refusal({ file_path: join(wt, path) }, "worker", wt, root);

  it("names the resolver by the page's bare name, and no outline", () => {
    withCheckout({ "docs/meta/procedures/demo.md": table + body }, (wt) => {
      const text = message(wt, "docs/meta/procedures/demo.md");
      assert.match(text, /^Blocked: docs\/meta\/procedures\/demo\.md has \d+ lines/);
      assert.match(text, /npm run -s procedure -- demo\n/);
      assert.match(text, /npm run -s procedure -- demo TASK…/);
      assert.match(text, /npm run -s procedure -- demo#ID/);
      assert.match(text, /Read it again with limit: \d+\.\n$/);
      assert.doesNotMatch(text, /outline/);
    });
  });

  it("names a meta page by its bare name unless a procedure shadows it, and any other page by its path", () => {
    const page = table + body;
    withCheckout({ "docs/meta/alone.md": page, "docs/meta/both.md": page, "docs/meta/procedures/both.md": page, "docs/reference/far.md": page }, (wt) => {
      assert.match(message(wt, "docs/meta/alone.md"), /npm run -s procedure -- alone\n/);
      assert.match(message(wt, "docs/meta/both.md"), /npm run -s procedure -- docs\/meta\/both\.md\n/);
      assert.match(message(wt, "docs/meta/procedures/both.md"), /npm run -s procedure -- both\n/);
      assert.match(message(wt, "docs/reference/far.md"), /npm run -s procedure -- docs\/reference\/far\.md\n/);
    });
  });

  it("keeps the outline for a table after the first section, in a fence, or with another first cell", () => {
    const fenced = "# Page\n\n```\n| Task | Load it when you |\n| --- | --- |\n```\n\n";
    const other = "# Page\n\n| Job | Load it when you |\n| --- | --- |\n\n";
    withCheckout({ "docs/meta/procedures/late.md": "# Page\n\n" + body + table, "docs/meta/procedures/fenced.md": fenced + body, "docs/meta/procedures/other.md": other + body }, (wt) => {
      for (const name of ["late", "fenced", "other"]) {
        const text = message(wt, `docs/meta/procedures/${name}.md`);
        assert.match(text, new RegExp(`npm run -s outline -- docs/meta/procedures/${name}\\.md\\n`));
        assert.doesNotMatch(text, /procedure --/);
      }
    });
  });
});

describe("guard-long-read: fire log", () => {
  it("logs one line for a block and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run({ tool_input: { file_path: long }, cwd: root, session_id: "s1" });
      assert.ok(!existsSync(log));
      run({ tool_input: { file_path: long }, cwd: root, agent_type: "worker", session_id: "s1" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["guard-long-read", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
