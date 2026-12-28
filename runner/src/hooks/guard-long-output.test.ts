import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { chainBlocked, check, longChecks, markdownRefusal, procedureArg, proseAdvice, rawTestRun, savedAdvice, SAVED_CHARS } from "./guard-long-output.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "guard-long-output.mjs");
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
  it("lets style-editor and phase-owner print a long page whole, but not other agents", () => {
    assert.equal(check("cat docs/meta/design-decisions.md", root, root, "style-editor").markdown.length, 0);
    assert.equal(check("cat docs/meta/design-decisions.md", root, root, "phase-owner").markdown.length, 0);
    assert.ok(check("cat docs/meta/design-decisions.md", root, root, "worker").markdown.length > 0);
  });
});

describe("guard-long-output: the long-Markdown message", () => {
  /** The refusal for `cat` of a long procedure page named `demo` with this lead, in a temporary checkout. */
  const page = ["docs", "meta", "procedures", "demo.md"].join("/");
  const refusalFor = (lead: string): string => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs", "meta", "procedures"), { recursive: true });
      writeFileSync(join(wt, "docs", "meta", "procedures", "demo.md"), lead + "## Section\n\n" + "line\n".repeat(200));
      const offenders = check(`cat ${page}`, wt, root).markdown;
      assert.equal(offenders.length, 1);
      return markdownRefusal(offenders, procedureArg(offenders[0][2], offenders[0][3]));
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  };

  it("names the resolver for a first file that has a task table", () => {
    const text = refusalFor("# Page\n\n| Task | Load it when you |\n| --- | --- |\n| `write` | write one |\n\n");
    assert.match(text, /^Blocked: this prints docs\/meta\/procedures\/demo\.md \(\d+ lines\) whole/);
    assert.match(text, /npm run -s procedure -- demo\n/);
    assert.match(text, /npm run -s procedure -- demo TASK…/);
    assert.match(text, /npm run -s procedure -- demo#ID/);
    assert.doesNotMatch(text, /outline|read in full/);
  });

  it("names the outline for any other file, with no read-in-full sentence", () => {
    const text = refusalFor("# Page\n\n");
    assert.match(text, /npm run -s outline -- docs\/meta\/procedures\/demo\.md\n/);
    assert.match(text, /sed -n 'A,Bp' docs\/meta\/procedures\/demo\.md \(or the Read tool with offset and limit\)\.\n$/);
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
    assert.deepEqual(longChecks("npm run -s grammar-check && npm run verify -- --changed 2>&1 | tail -5"), ["grammar-check", "verify"]);
    assert.deepEqual(longChecks("cd /w && npm test -- src/a.test.ts; npm run round-trip -- --diff"), ["test", "round-trip"]);
    assert.deepEqual(longChecks("npm run verify -- --changed 2>&1 | tail -30"), ["verify"]);
    assert.deepEqual(longChecks("npm run outline -- x.md && npm run deps -- --over 1500"), []);
    assert.deepEqual(longChecks("timeout 90 npm test -- src/a.test.ts 2>&1 | tail -3; (npm run -s verify -- --changed)"), ["test", "verify"]);
    assert.deepEqual(longChecks("for i in 1 2; do npm test -- src/a.test.ts; done"), ["test"]);
    assert.deepEqual(longChecks("grep 'x; npm test' a.md; cat > a.sh <<'EOF'\nnpm run build\nEOF"), []);
    assert.deepEqual(longChecks("npm test && npm run build 'open"), [], "cannot be read");
  });

  it("blocks two in one subagent call, but not in the main session or a phase owner", () => {
    const chained = "npm run verify -- --allow-generate && npm run grammar-check";
    assert.ok(chainBlocked(chained, "worker"));
    assert.ok(!chainBlocked(chained, undefined));
    assert.ok(!chainBlocked(chained, "phase-owner"));
    assert.ok(!chainBlocked("npm run verify -- --changed", "worker"));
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

describe("guard-long-output: a phase owner's wide read of a stage page", () => {
  const command = "sed -n '32,264p' docs/grammar/advanced/stand-in-roles.md";
  const page = (cmd: string): string | null => check(cmd, root, root).stagePage;

  it("finds 80 lines or more of a stage page, unfiltered", () => {
    assert.equal(page(command), "stand-in-roles.md");
    assert.equal(page("cat docs/grammar/advanced/stand-in-roles.md"), "stand-in-roles.md");
    assert.equal(page("sed -n '32,111p' docs/grammar/advanced/stand-in-roles.md"), "stand-in-roles.md");
    assert.equal(page("sed -n '32,110p' docs/grammar/advanced/stand-in-roles.md"), null);
    assert.equal(page(`${command} | grep -v '^|'`), null);
    assert.equal(page(`${command} > tmp/scratch/page.md`), null);
  });

  it("leaves out pages that outline --prose can't find", () => {
    assert.equal(page("cat docs/grammar/cheat-sheets/word-shape-clause.md"), null);
    assert.equal(page("sed -n '1,200p' docs/meta/design-decisions.md"), null);
  });

  it("advises only a phase owner, once, logs it as grammar-prose, and never denies", () => {
    assert.equal(proseAdvice("a.md", "worker"), null);
    const dir = mkdtempSync(join(tmpdir(), "grammar-prose-"));
    try {
      const log = join(dir, "fires.jsonl");
      const run = () => {
        const input = JSON.stringify({ tool_input: { command }, cwd: root, agent_type: "phase-owner", agent_id: "a1", session_id: "s1" });
        const env = { ...process.env, HOOK_FIRE_LOG: log, LONG_OUTPUT_NUDGE_DIR: join(dir, "marks") };
        return spawnSync("node", [hook], { input, encoding: "utf8", env });
      };
      const first = run();
      assert.equal(first.status, 0);
      assert.match(JSON.parse(first.stdout).hookSpecificOutput.additionalContext, /outline -- --prose stand-in-roles\.md#ID/);
      const second = run();
      assert.deepEqual([second.status, second.stdout], [0, ""]);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind]), [["grammar-prose", "nudge"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
