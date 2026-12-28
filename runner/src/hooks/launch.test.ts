import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { REPO_ROOT } from "../lib/repo-paths.ts";

type Settings = { hooks: Record<string, { matcher?: string; hooks: { command: string }[] }[]> };

const settings = JSON.parse(readFileSync(join(REPO_ROOT, ".claude/settings.json"), "utf8")) as Settings;
/** A wired command: the launcher, then the runner's hook by its name or the project's by its path. */
const LAUNCHED = /^node "\$CLAUDE_PROJECT_DIR\/runner\/src\/hooks\/launch\.mjs" (?:([\w-]+)(?: # story-runner)?|"\$CLAUDE_PROJECT_DIR\/([\w/-]+\.mjs)")$/;

describe("the hooks' wiring", () => {
  it("starts every hook, on every event, through the launcher", () => {
    const commands = Object.values(settings.hooks).flat().flatMap((group) => group.hooks.map((hook) => hook.command));
    assert.ok(commands.length > 5);
    for (const command of commands) {
      const wired = LAUNCHED.exec(command);
      assert.ok(wired, `not wired through launch.mjs: ${command}`);
      assert.ok(existsSync(join(REPO_ROOT, wired[2] ?? `runner/src/hooks/${wired[1]}.mjs`)), command);
    }
  });

  it("runs one command before a Bash call", () => {
    const before = settings.hooks["PreToolUse"]!.filter((group) => new RegExp(`^(?:${group.matcher})$`).test("Bash")).flatMap((group) => group.hooks);
    assert.deepEqual(before.map((hook) => LAUNCHED.exec(hook.command)?.[1]), ["bash"]);
  });
});

describe("launch.mjs", () => {
  let root = "";
  let hooks = "";
  before(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "launch-")));
    hooks = join(root, "scripts", "hooks");
    mkdirSync(hooks, { recursive: true });
    copyFileSync(join(REPO_ROOT, "runner/src/hooks/launch.mjs"), join(hooks, "launch.mjs"));
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  /** Runs hook `name` through the launcher on a call of `tool`. */
  function launch(name: string, tool: string, toolInput: object) {
    const run = spawnSync("node", [join(hooks, "launch.mjs"), name], { input: JSON.stringify({ tool_name: tool, tool_input: toolInput, cwd: root }), encoding: "utf8" });
    return { status: run.status, stdout: run.stdout, stderr: run.stderr };
  }
  const PASSED = { status: 0, stdout: "", stderr: "" };

  /** Hook `name`, holding `text`, blocks a Bash call and an edit elsewhere with `fault` named, and lets it be read, edited and written. */
  function breaks(name: string, text: string, fault: string, error: RegExp) {
    writeFileSync(join(hooks, `${name}.mjs`), text);
    const blocked = launch(name, "Bash", { command: "ls" });
    assert.deepEqual([blocked.status, blocked.stdout], [2, ""]);
    assert.ok(blocked.stderr.startsWith(`Blocked: the hook ${join(hooks, `${name}.mjs`)} cannot be loaded`), blocked.stderr);
    assert.ok(blocked.stderr.slice(blocked.stderr.indexOf("The error:")).includes(fault), blocked.stderr);
    assert.match(blocked.stderr, error);
    assert.deepEqual(launch(name, "Edit", { file_path: fault, old_string: "a", new_string: "b" }), PASSED);
    return launch(name, "Edit", { file_path: join(root, "scripts", "other.ts"), old_string: "a", new_string: "b" }).status;
  }

  it("blocks a call when the hook holds a merge marker, and lets the file be edited", () => {
    assert.equal(breaks("marker", "export const a = 1;\n<<<<<<< HEAD\nexport const b = 2;\n=======\n", join(hooks, "marker.mjs"), /marker\.mjs:2\n<<<<<<< HEAD/), 2);
  });

  it("blocks a call when the hook holds a syntax error, and lets the file be edited", () => {
    assert.equal(breaks("syntax", "export const a = (1;\n", join(hooks, "syntax.mjs"), /SyntaxError/), 2);
  });

  it("blocks a call when an import of the hook is missing, and lets the file be edited", () => {
    assert.equal(breaks("missing", 'import { x } from "./nowhere.mjs";\nexport const y = x;\n', join(hooks, "missing.mjs"), /Cannot find module '.*nowhere\.mjs'/), 2);
  });

  it("names a broken file the hook imports from another folder, which may then be read, edited and written", () => {
    const lib = join(root, "lib.mjs");
    writeFileSync(lib, "export const a = 1;\n>>>>>>> topic\n");
    assert.equal(breaks("outside", 'export { a } from "../../lib.mjs";\n', lib, /lib\.mjs:2/), 2);
    for (const tool of ["Read", "Write"]) assert.deepEqual(launch("outside", tool, { file_path: "lib.mjs" }), PASSED);
  });

  it("blocks a call when the hook's file is empty or gone", () => {
    assert.equal(breaks("empty", "", join(hooks, "empty.mjs"), /exports nothing/), 2);
    assert.equal(launch("gone", "Bash", { command: "ls" }).status, 2);
  });

  it("runs a hook that loads as the process's script, with its input and its own exit", () => {
    writeFileSync(join(hooks, "fine.mjs"), 'import { readFileSync } from "node:fs";\nimport { fileURLToPath } from "node:url";\nexport const a = 1;\nif (process.argv[1] === fileURLToPath(import.meta.url)) {\n  process.stdout.write(JSON.parse(readFileSync(0, "utf8")).tool_name);\n  process.exit(3);\n}\n');
    assert.deepEqual(launch("fine", "Bash", { command: "ls" }), { status: 3, stdout: "Bash", stderr: "" });
  });
});
