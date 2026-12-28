import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { outlineLines } from "./outline.ts";
import { INSTALLED_DIR } from "./lib/checkout-root.ts";
import { installRunner } from "./lib/installed-project.ts";
import { COMMANDS, inProjectForm, PROGRAM } from "./lib/runner-commands.ts";
import { PAGE_SCRIPTS } from "./lib/runner-scripts.ts";

describe("the runner's commands", () => {
  it("has a program for each command that a page may name", () => {
    assert.deepEqual(Object.keys(COMMANDS).sort(), [...PAGE_SCRIPTS].sort());
    for (const file of Object.values(COMMANDS)) assert.ok(existsSync(join(import.meta.dirname, file)), file);
  });

  it("writes a text in the project's form", () => {
    const text = "Run `npm run -s procedure -- NAME` and `npm run backlog -- next`, never `npm run verify`; see runner/docs/queues.md and .runner/rules/runs.md";
    assert.equal(inProjectForm("/nowhere", text, false), text);
    assert.equal(
      inProjectForm("/nowhere", text, true),
      `Run \`${PROGRAM} procedure NAME\` and \`${PROGRAM} backlog next\`, never \`npm run verify\`; see ${INSTALLED_DIR}/docs/queues.md and .runner/rules/runs.md`,
    );
  });
});

describe("outline", () => {
  it("gives a Markdown file's headings, and any other file's size", () => {
    assert.deepEqual(outlineLines("a.md", "# A\n\ntext\n\n## B\n"), ["a.md: 6 lines, ~4 tokens", "  1-6  ~4t  # A", "  5-6  ~1t  ## B"]);
    assert.deepEqual(outlineLines("a.py", "x = 1\n"), ["a.py: 2 lines, ~2 tokens"]);
  });
});

// test-git: real: an installed runner finds its project by the folder it is started in, which no recording shows
describe("a project that installs the runner and has no package.json", () => {
  let root = "";
  const write = (file: string, text: string): void => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  const run = (cwd: string, ...args: string[]) => spawnSync(join(root, PROGRAM), args, { cwd, encoding: "utf8" });
  const hook = (cwd: string, command: string) =>
    spawnSync(process.execPath, [join(root, INSTALLED_DIR, "src/hooks/launch.mjs"), "bash"], {
      cwd: tmpdir(),
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
      input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command }, cwd, session_id: "s" }),
      encoding: "utf8",
    });

  before(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "installed-")));
    write(".runner/project.json", JSON.stringify({ version: 1, name: "no-node", checks: { full: { command: ["true"] } } }));
    write("docs/plan.md", "# Plan\n");
    installRunner(root);
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it("sets up, prints a procedure and outlines a file, each in the project's own form", () => {
    assert.ok(!existsSync(join(root, "package.json")));
    const setup = run(root, "setup");
    assert.equal(setup.status, 0, setup.stderr);
    assert.match(setup.stdout, new RegExp(`${PROGRAM} procedure NAME`));
    const owner = readFileSync(join(root, ".claude/agents/phase-owner.md"), "utf8");
    assert.doesNotMatch(owner, /npm run (?:-s )?(?:procedure|backlog|outline)/);
    assert.match(readFileSync(join(root, ".claude/settings.json"), "utf8"), /\$CLAUDE_PROJECT_DIR\/\.runner\/node_modules\/story-runner\/src\/hooks\/launch\.mjs/);
    assert.equal(run(join(root, "docs"), "setup", "--check").status, 0, "from a folder inside it");
    const page = run(root, "procedure", "queues");
    assert.equal(page.status, 0, page.stderr);
    assert.match(page.stdout, /^\.runner\/node_modules\/story-runner\/docs\/queues\.md: ~/);
    assert.match(run(root, "outline", "docs/plan.md").stdout, /^docs\/plan\.md: 2 lines/);
    assert.equal(run(root, "no-such").status, 2);
  });

  it("runs its hooks, which know the installed program", () => {
    const plain = hook(root, "ls");
    assert.deepEqual([plain.status, plain.stderr], [0, ""]);
    for (const call of [`${PROGRAM} run-queue --resume`, `node ${INSTALLED_DIR}/src/story-runner.mjs run-queue`]) {
      assert.match(hook(root, call).stdout, /"permissionDecision":"deny"/, call);
    }
    assert.doesNotMatch(hook(root, `${PROGRAM} run-queue --status`).stdout, /"deny"/);
  });
});
