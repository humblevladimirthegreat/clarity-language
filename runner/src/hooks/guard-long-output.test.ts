import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { checkoutRoot } from "../lib/checkout-root.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { chainBlocked, check, denial, longChecks, lostCheck, markdownRefusal, procedureArg, rawTestRun, savedAdvice, SAVED_CHARS } from "./guard-long-output.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = checkoutRoot();
const hook = join(root, "runner", "src", "hooks", "guard-long-output.mjs");
/** The scripts a project names as long. */
const SCRIPTS = ["verify", "build", "lint-all", "deps-all"];
const long = (command: string): string[] => longChecks(command, SCRIPTS);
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

  it("blocks one whose output reaches the transcript, even through 2>&1, and lets a filtered or redirected run through", () => {
    assert.ok(raw("npx --no-install tsx --test src/a.test.ts"));
    assert.ok(raw("cd src && tsx --test a.test.ts 2>&1"));
    assert.ok(!raw("npx --no-install tsx --test src/a.test.ts 2>&1 | grep -E '^# (pass|fail)'"));
    assert.ok(!raw("tsx --test src/a.test.ts > tmp/scratch/out.log 2>&1"));
    assert.ok(!raw("npm test -- src/a.test.ts"));
    assert.ok(raw("timeout 60 npx tsx --test src/a.test.ts"));
    assert.ok(raw("bash -c 'tsx --test src/a.test.ts'"));
    assert.ok(!raw("for f in a b; do tsx --test $f.test.ts; done | tail -5"));
    assert.ok(!raw("{ tsx --test src/a.test.ts; } > tmp/scratch/out.log"));
    assert.ok(!raw("tsx --test 'src/a.test.ts"), "cannot be read");
  });

  it("exits 2 with the npm test advice and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const command = "npx --no-install tsx --test src/a.test.ts";
      const input = JSON.stringify({ tool_input: { command }, cwd: root, session_id: "s1" });
      const out = spawnSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(out.status, 2);
      assert.match(out.stderr, /npm test -- FILE/);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["guard-long-output", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("guard-long-output: long Markdown", () => {
  it("lets the exempt agent types print a long page whole, but not other agents", () => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs"));
      writeFileSync(join(wt, "docs", "long.md"), "line\n".repeat(200));
      const offenders = (agentType: string): number => check("cat docs/long.md", wt, wt, agentType, ["editor"]).markdown.length;
      assert.deepEqual(["editor", "phase-owner", "worker"].map(offenders), [0, 0, 1]);
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  });
});

describe("guard-long-output: the long-Markdown message", () => {
  /** The refusal for `cat` of a long procedure page named `demo` with this lead, in a temporary checkout. */
  const page = ["runner", "docs", "demo.md"].join("/");
  const refusalFor = (lead: string): string => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "runner", "docs"), { recursive: true });
      writeFileSync(join(wt, "runner", "docs", "demo.md"), lead + "## Section\n\n" + "line\n".repeat(200));
      const offenders = check(`cat ${page}`, wt, root).markdown;
      assert.equal(offenders.length, 1);
      return markdownRefusal(offenders, procedureArg(offenders[0][2], offenders[0][3]));
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  };

  it("names the resolver for a first file that has a task table", () => {
    const text = refusalFor("# Page\n\n| Task | Load it when you |\n| --- | --- |\n| `write` | write one |\n\n");
    assert.match(text, /^Blocked: this prints runner\/docs\/demo\.md \(\d+ lines\) whole/);
    assert.match(text, /npm run -s procedure -- demo\n/);
    assert.match(text, /npm run -s procedure -- demo TASK…/);
    assert.match(text, /npm run -s procedure -- demo#ID/);
    assert.doesNotMatch(text, /outline|read in full/);
  });

  it("names the outline for any other file, with no read-in-full sentence", () => {
    const text = refusalFor("# Page\n\n");
    assert.match(text, /npm run -s outline -- runner\/docs\/demo\.md\n/);
    assert.match(text, /sed -n 'A,Bp' runner\/docs\/demo\.md \(or the Read tool with offset and limit\)\.\n$/);
    assert.doesNotMatch(text, /procedure --|read in full/);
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
    assert.deepEqual(long("npm run -s lint-all && npm run verify -- --changed 2>&1 | tail -5"), ["lint-all", "verify"]);
    assert.deepEqual(long("cd /w && npm test -- src/a.test.ts; npm run deps-all -- --diff"), ["test", "deps-all"]);
    assert.deepEqual(long("npm run verify -- --changed 2>&1 | tail -30"), ["verify"]);
    assert.deepEqual(long("npm run outline -- x.md && npm run deps -- --over 1500"), []);
    assert.deepEqual(long("timeout 90 npm test -- src/a.test.ts 2>&1 | tail -3; (npm run -s verify -- --changed)"), ["test", "verify"]);
    assert.deepEqual(long("for i in 1 2; do npm test -- src/a.test.ts; done"), ["test"]);
    assert.deepEqual(long("grep 'x; npm test' a.md; cat > a.sh <<'EOF'\nnpm run build\nEOF"), []);
    assert.deepEqual(long("npm test && npm run build 'open"), [], "cannot be read");
  });

  it("blocks two in one subagent call, but not in the main session or a phase owner", () => {
    const chained = "npm run verify -- --allow-generate && npm run lint-all";
    assert.ok(chainBlocked(chained, "worker", SCRIPTS));
    assert.ok(!chainBlocked(chained, undefined, SCRIPTS));
    assert.ok(!chainBlocked(chained, "phase-owner", SCRIPTS));
    assert.ok(!chainBlocked("npm run verify -- --changed", "worker", SCRIPTS));
  });
});

describe("guard-long-output: a failure lost before a commit or a check", () => {
  const lost = (command: string) => lostCheck(command, ["verify"]) !== null;

  it("refuses a lint or a test whose exit code a pipe or a `;` drops before a commit or the project's check", () => {
    for (const command of [
      "npm run -s lint:sides | tail -5; git commit -m x",
      "npm run -s lint:sides; npm run -s verify",
      "npm run lint 2>&1 | tail -3 && git add a && git -C /w commit -m x",
      "npm test -- a.test.ts 2>&1 | tail -4 | cut -c1-90 && npm run verify -- --changed",
      "npm test -- a.test.ts > log 2>&1; tail -3 log; git commit -m x",
      "npm test && git add a\ngit commit -m x",
      "( cd /w && npm run lint:a ); git commit -m x",
      "set -e; npm test | tail -3; git commit -m x",
      "npm test || echo bad; git commit -m x",
    ]) assert.ok(lost(command), command);
  });

  it("lets a joined check, one whose code is read, and one with no commit or check after it through", () => {
    for (const command of [
      "npm run -s lint:sides && git add a && git commit -m x",
      "npm test -- a.test.ts > log 2>&1 && npm run verify -- --changed | tail -8 || tail -20 log",
      "npm test -- a.test.ts | tail -4; npm run -s typecheck; git status",
      "npm test | tail -4; npm run verify -- --last",
      "npm run lint:tables -- --record; git commit -m x",
      "npm test; code=$?; tail -3 log; [ $code -eq 0 ] && git commit -m x",
      "npm test || exit 1; git commit -m x",
      "if npm test; then git commit -m x; fi",
      "set -eo pipefail; npm test | tail -3; git commit -m x",
      "git commit -m x; npm test | tail -3",
      "git commit -m 'npm test | tail; npm run lint:a; git commit'",
      "npm test; git commit -m 'open",
    ]) assert.ok(!lost(command), command);
  });

  it("names the check, what would run past it and the form that works", () => {
    const text = denial({ tool_input: { command: "npm run -s lint:sides | tail -5; git commit -m x" }, cwd: tmpdir() });
    assert.match(text, /^Blocked: `git commit -m x` would run though `npm run -s lint:sides` failed, .* with `&&`/);
  });
});

describe("guard-long-output: a phase owner's cat that Bash would save", () => {
  /** Runs `use` in a temporary folder holding two files, each just over half of SAVED_CHARS. */
  const withFiles = (use: (dir: string) => void): void => {
    const dir = mkdtempSync(join(tmpdir(), "long-output-nudge-"));
    try {
      for (const name of ["a.ts", "b.ts"]) writeFileSync(join(dir, name), "x".repeat(SAVED_CHARS / 2 + 1));
      use(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("adds up the files each cat prints, and leaves out a piped or redirected one", () => {
    withFiles((dir) => {
      const chars = (command: string): number => check(command, dir, root).catChars;
      assert.equal(chars("cat a.ts b.ts"), SAVED_CHARS + 2);
      assert.equal(chars("cat a.ts; echo ==; cat b.ts"), SAVED_CHARS + 2);
      assert.equal(chars("cat a.ts missing.ts"), SAVED_CHARS / 2 + 1);
      assert.equal(chars("cat a.ts b.ts | grep x"), 0);
      assert.equal(chars("cat a.ts b.ts > c.ts"), 0);
    });
  });

  it("advises only a phase owner, and only over the limit", () => {
    assert.match(savedAdvice(SAVED_CHARS + 1, "phase-owner") ?? "", /parallel calls/);
    assert.equal(savedAdvice(SAVED_CHARS, "phase-owner"), null);
    assert.equal(savedAdvice(SAVED_CHARS + 1, "worker"), null);
    assert.equal(savedAdvice(SAVED_CHARS + 1, undefined), null);
  });

  it("lets the call through with the context once per agent, and logs it as a nudge", () => {
    withFiles((dir) => {
      const log = join(dir, "fires.jsonl");
      const run = () => {
        const input = JSON.stringify({ tool_input: { command: "cat a.ts b.ts" }, cwd: dir, agent_type: "phase-owner", agent_id: "a1", session_id: "s1" });
        const env = { ...process.env, HOOK_FIRE_LOG: log, LONG_OUTPUT_NUDGE_DIR: join(dir, "marks") };
        return spawnSync("node", [hook], { input, encoding: "utf8", env });
      };
      const first = run();
      assert.equal(first.status, 0);
      assert.match(JSON.parse(first.stdout).hookSpecificOutput.additionalContext, /parallel calls/);
      const second = run();
      assert.equal(second.status, 0);
      assert.equal(second.stdout, "");
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind]), [["guard-long-output", "nudge"]]);
    });
  });
});
