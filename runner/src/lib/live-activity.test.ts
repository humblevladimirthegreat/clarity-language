import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ACTIVITIES, activityOf, callLabel, checkVerdict, firstCommand, isCheck } from "./live-activity.ts";

const bash = (command: string) => activityOf({ name: "Bash", input: { command } });

describe("live activity", () => {
  it("names a tool's activity", () => {
    assert.equal(activityOf(null), "thinking");
    for (const name of ["Read", "Grep", "Glob"]) assert.equal(activityOf({ name }), "reading");
    for (const name of ["Edit", "Write", "MultiEdit", "NotebookEdit"]) assert.equal(activityOf({ name }), "editing");
    for (const name of ["Agent", "Task"]) assert.equal(activityOf({ name }), "subagent");
    assert.equal(activityOf({ name: "WebFetch" }), "shell");
    assert.equal(activityOf({ name: "Bash", input: {} }), "shell");
    assert.equal(activityOf({ name: "Bash" }), "shell");
  });

  it("names each Bash row", () => {
    assert.equal(bash("npm run verify -- --changed"), "scoped verify");
    assert.equal(bash("npm run -s verify -- --since main"), "scoped verify");
    assert.equal(bash("npm run verify -- --last"), "reading");
    assert.equal(bash("npm run verify"), "full verify");
    assert.equal(bash("npm run -s verify -- --allow-generate"), "full verify");
    assert.equal(bash("npm test -- a.test.ts"), "tests");
    assert.equal(bash("npm run test"), "tests");
    assert.equal(bash("npm run -s build"), "build");
    assert.equal(bash("node tools/lookup.mjs x"), "shell");
    assert.equal(activityOf({ name: "Bash", input: { command: "cd /w && node tools/lookup.mjs x" } }, /^node tools\/lookup\.mjs/), "reading", "a command the project names as one that only looks something up");
    assert.equal(bash("git commit -m x"), "committing");
    assert.equal(bash("git -C /wt commit -m x"), "committing");
    assert.equal(bash("git rebase main"), "rebasing");
    for (const c of ["cat a", "head a", "tail a", "sed -n 1,2p a", "grep x a", "rg x", "ls", "wc -l a", "npm run -s outline -- f", "npm run procedure -- a#b", "git log", "git show x", "git diff", "git status", "git -C /wt status"]) assert.equal(bash(c), "reading", c);
    assert.equal(bash("echo hi"), "shell");
  });

  it("looks past a prefix, and skips look-alikes", () => {
    assert.equal(bash("cd /some/wt && npm run verify -- --changed"), "scoped verify");
    assert.equal(bash("cd x && FOO=1 npm test"), "tests");
    assert.equal(bash("git add a b && git commit -m x"), "committing");
    assert.equal(bash("git -C /wt rebase main"), "rebasing");
    assert.equal(bash("npm run test-doc-reads -- --write x"), "shell");
    assert.equal(bash("npm run build-something"), "shell");
  });

  it("finds the first command", () => {
    assert.equal(firstCommand("cd /a && npm test | tail -3"), "npm test");
    assert.equal(firstCommand("FOO=1 BAR=x npm test"), "npm test");
    assert.equal(firstCommand("cd /wt && timeout 90 npm test -- x.ts 2>&1 | tail -5"), "npm test -- x.ts 2>&1");
    assert.equal(firstCommand("UPDATE_GOLDEN=1 timeout -k 5 120s npm test"), "npm test");
    assert.equal(bash("(timeout 600 npm run -s verify -- --since main 2>&1 | tail -20)"), "scoped verify");
    assert.equal(firstCommand("(cd a; ls)"), "ls)");
    assert.equal(firstCommand("cd a && git add x; git commit -m y"), "git commit -m y");
    assert.equal(firstCommand("cd a || ls"), "ls");
    assert.equal(firstCommand("cd a"), "");
    assert.equal(firstCommand(""), "");
  });

  it("labels a call by what it works on", () => {
    const label = (name: string, input?: unknown) => callLabel({ name, input });
    assert.equal(label("Bash", { command: "cd /wt && npm test -- a.test.ts", description: "shape tests of C1" }), "shape tests of C1");
    assert.equal(label("Bash", { command: "cd /wt && timeout 90 npm test -- a.test.ts | tail -3" }), "npm test -- a.test.ts");
    assert.equal(label("Bash", { command: "cd /wt && python3 - <<'EOF'\nprint(1)\nEOF" }), "python3 - <<'EOF'");
    assert.equal(label("Bash", { command: "cd /wt", description: " " }), null);
    assert.equal(label("Read", { file_path: "/wt/runner/src/lib/live-stats.ts" }), "live-stats.ts");
    for (const name of ["Edit", "Write", "MultiEdit"]) assert.equal(label(name, { file_path: "/wt/a/b.md" }), "b.md");
    assert.equal(label("NotebookEdit", { notebook_path: "/wt/n.ipynb" }), "n.ipynb");
    assert.equal(label("Grep", { pattern: "nowRow", path: "/wt" }), "nowRow");
    assert.equal(label("Glob", { pattern: "scripts/**/*.ts" }), "scripts/**/*.ts");
    assert.equal(label("Agent", { subagent_type: "worker", description: "C1", prompt: "…" }), "worker: C1");
    assert.equal(label("Agent", { description: "C1" }), "C1");
    assert.equal(label("Read"), null);
    assert.equal(label("WebFetch", { url: "x" }), null);
  });

  it("marks the checks", () => {
    assert.deepEqual(ACTIVITIES.filter(isCheck), ["scoped verify", "full verify", "tests", "build"]);
  });
});

describe("the checks of a project", () => {
  const checks = [
    { activity: "scoped verify" as const, command: ["python3", "-m", "unittest", "-f"] },
    { activity: "full verify" as const, command: ["python3", "-m", "unittest"] },
    { activity: "full verify" as const, command: ["npm", "run", "-s", "all", "--", "{main}"] },
  ];
  const word = (command: string) => activityOf({ name: "Bash", input: { command } }, undefined, checks);

  it("knows a check by its command line, the longest one first", () => {
    assert.equal(word("cd /w && python3 -m unittest -f tests.a"), "scoped verify");
    assert.equal(word("python3 -m unittest"), "full verify");
    assert.equal(word("npm run all -- main"), "full verify");
    assert.equal(word("python3 -m unittests"), "shell");
  });

  it("takes the exit of a call that runs the check and nothing after it, where no line says how it went", () => {
    assert.equal(checkVerdict("OK", false, "cd /w && python3 -m unittest"), true);
    assert.equal(checkVerdict("OK", true, "python3 -m unittest"), false);
    assert.equal(checkVerdict("OK", false, "python3 -m unittest | tail -3"), null);
    assert.equal(checkVerdict("Command running in background with ID: x", false, "python3 -m unittest"), null);
  });
});
