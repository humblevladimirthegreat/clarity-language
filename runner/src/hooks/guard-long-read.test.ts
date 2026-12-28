import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { MAX_LISTING, ownerAdvice, refusal, savedOutput } from "./guard-long-read.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

/** A checkout with long and short pages, whose `outline` script prints one heading. */
const root = mkdtempSync(join(tmpdir(), "long-read-"));
after(() => rmSync(root, { recursive: true, force: true }));
const lines = (n: number): string => "line\n".repeat(n);
for (const [path, text] of Object.entries({
  ".git": "gitdir: /nowhere\n",
  "package.json": JSON.stringify({ scripts: { outline: "echo '1-9  ~9t  # Page' for" } }),
  "docs/long.md": lines(200),
  "docs/guide/far.md": lines(505),
  "docs/meta/procedures/short.md": lines(20),
  "docs/meta/procedures/long.md": lines(200),
  "src/long.ts": lines(200),
  ".claude/agents/long.md": lines(200),
})) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}
const hook = join(import.meta.dirname, "guard-long-read.mjs");
const long = join(root, "docs", "long.md");
/** A listing runner that runs nothing and prints nothing, so a refusal names the commands. */
const noListing = (): null => null;
const blocked = (input: object, agentType?: string): boolean => refusal(input, agentType, root, root, noListing, ["editor"]) !== null;

describe("guard-long-read", () => {
  it("blocks a subagent's Read of a long page with no limit", () => {
    assert.ok(blocked({ file_path: long }, "worker"));
    assert.ok(blocked({ file_path: long, offset: 40 }, "builder"));
    assert.ok(blocked({ file_path: "docs/long.md" }, "Explore"));
  });

  it("lets a Read with limit, a short page, or a file outside the guarded paths through", () => {
    assert.ok(!blocked({ file_path: long, limit: 2000 }, "worker"));
    assert.ok(!blocked({ file_path: long, offset: 1, limit: 40 }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "docs", "meta", "procedures", "short.md") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "src", "long.ts") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, ".claude", "agents", "long.md") }, "worker"));
  });

  it("lets the main session and the exempt agent types read a long page whole", () => {
    assert.ok(!blocked({ file_path: long }, undefined));
    assert.ok(!blocked({ file_path: long }, "editor"));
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

  it("carries the summary outline, falls back to the plain one, then to the command", () => {
    const calls: string[] = [];
    /** A listing runner that prints `out` for each script+args key it is given, else nothing. */
    const runner = (out: Record<string, string>) => (_own: string, script: string, args: string[]): string | null => {
      const key = [script, ...args].join(" ");
      calls.push(key);
      return out[key] ?? null;
    };
    const rel = "docs/long.md";
    const text = refusal({ file_path: long }, "worker", root, root, runner({ [`outline --summaries ${rel}`]: "1-9  # Page\n    its summary" }));
    assert.match(text, /Its outline is below \(npm run -s outline -- --summaries docs\/long\.md\)/);
    assert.match(text, /Read it again with limit: \d+\.\n\n1-9  # Page\n    its summary\n$/);
    assert.deepEqual(calls, [`outline --summaries ${rel}`]);
    calls.length = 0;
    const plain = refusal({ file_path: long }, "worker", root, root, runner({ [`outline --summaries ${rel}`]: "x".repeat(MAX_LISTING + 1), [`outline ${rel}`]: "1-9  # Page" }));
    assert.match(plain, /\n\n1-9  # Page\n$/);
    assert.deepEqual(calls, [`outline --summaries ${rel}`, `outline ${rel}`]);
    const none = refusal({ file_path: long }, "worker", root, root, runner({}));
    assert.match(none, /List the headings with line ranges first: npm run -s outline -- docs\/long\.md\n/);
    assert.match(none, /Read it again with limit: \d+\.\n$/);
  });

  it("exits 2 with the page's summary outline and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { file_path: long }, cwd: root, agent_type: "worker", session_id: "s1" });
      const out = spawnSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(out.status, 2);
      assert.match(out.stderr, /npm run -s outline -- --summaries docs\/long\.md/);
      assert.match(out.stderr, /\n1-9 {2}~9t {2}# Page for --summaries docs\/long\.md\n$/);
      const fires = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(fires.map((l) => [l.hook, l.kind, l.session]), [["guard-long-read", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("guard-long-read: a saved tool output", () => {
  // The exact file_path of the decision-records C4 leaf's call 3.
  const c4 = "/home/node/.claude/projects/-workspaces-clarity-language--claude-worktrees-decision-records/0d4c49fc-6d6e-4d39-ab0c-6ca279ec4128/tool-results/baula8ky4.txt";
  /** A temporary home holding C4's saved output path, with `lines` lines, passed to `run`. */
  const withOutput = (lines: number, run: (file: string) => void): void => {
    const home = mkdtempSync(join(tmpdir(), "fake-home-"));
    const file = home + c4.slice("/home/node".length);
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "line\n".repeat(lines - 1));
      run(file);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  };

  it("knows C4's saved researcher answer as a saved output, and a repo file as none", () => {
    assert.ok(savedOutput(c4));
    assert.ok(!savedOutput(join(root, "src", "long.ts")));
    assert.ok(!savedOutput("/home/node/.claude/projects/x/tool-results"));
  });

  it("blocks any subagent's Read of a long saved output with no limit, and names grep -n and the brief's inputs", () => {
    withOutput(196, (file) => {
      for (const agent of ["worker", "phase-owner", "editor"]) assert.ok(blocked({ file_path: file }, agent));
      const text = refusal({ file_path: file }, "worker", root, root);
      assert.match(text, /saved tool output of 196 lines/);
      assert.match(text, /inputs your brief names first/);
      assert.match(text, /grep -n/);
      assert.match(text, /Read it again with limit: 196\.\n$/);
    });
  });

  it("lets a Read with limit, a short saved output, or the main session through", () => {
    withOutput(196, (file) => {
      assert.ok(!blocked({ file_path: file, limit: 40 }, "worker"));
      assert.ok(!blocked({ file_path: file }, undefined));
    });
    withOutput(20, (file) => assert.ok(!blocked({ file_path: file }, "worker")));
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
  const message = (wt: string, path: string): string => refusal({ file_path: join(wt, path) }, "worker", wt, root, noListing);

  it("carries the resolver's task table for the page's bare name, and no outline", () => {
    withCheckout({ "docs/meta/procedures/demo.md": table + body }, (wt) => {
      const asked: string[][] = [];
      const run = (own: string, script: string, args: string[]): string => {
        asked.push([own, script, ...args]);
        return "| Task | Load it when you |\n| `write` | write one |";
      };
      const text = refusal({ file_path: join(wt, "docs/meta/procedures/demo.md") }, "worker", wt, root, run);
      assert.deepEqual(asked, [[wt, "procedure", "demo"]]);
      assert.match(text, /Its task table is below \(npm run -s procedure -- demo\)/);
      assert.match(text, /npm run -s procedure -- demo TASK…/);
      assert.match(text, /\n\n\| Task \| Load it when you \|\n\| `write` \| write one \|\n$/);
      assert.doesNotMatch(text, /outline/);
    });
  });

  it("names the resolver by the page's bare name when no table prints", () => {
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

describe("guard-long-read: a phase owner's long read of a page under docs/", () => {
  // An owner read a page in one 505-line range only to map its first cluster.
  const far = { file_path: join(root, "docs", "guide", "far.md"), offset: 1, limit: 505 };
  const advice = (input: object, agentType?: string): string | null => ownerAdvice(input, agentType, root, root);

  it("advises an owner's whole read or range over the limit of a long page, naming the outline", () => {
    const text = advice(far, "phase-owner");
    assert.match(text ?? "", /npm run -s outline -- docs\/guide\/far\.md/);
    assert.ok(advice({ file_path: "docs/long.md" }, "phase-owner"));
  });

  it("stays silent for a short range, a procedure page, another agent type, or a file outside docs/", () => {
    assert.equal(advice({ ...far, limit: 80 }, "phase-owner"), null);
    assert.equal(advice({ file_path: join(root, "docs", "meta", "procedures", "long.md") }, "phase-owner"), null);
    assert.equal(advice(far, "worker"), null);
    assert.equal(advice(far, undefined), null);
    assert.equal(advice({ file_path: join(root, "src", "long.ts") }, "phase-owner"), null);
  });

  it("lets the Read through with the context once per agent, and logs it as a nudge", () => {
    const dir = mkdtempSync(join(tmpdir(), "long-read-nudge-"));
    const log = join(dir, "fires.jsonl");
    try {
      const run = () => {
        const input = JSON.stringify({ tool_input: far, cwd: root, agent_type: "phase-owner", agent_id: "a1", session_id: "s1" });
        const env = { ...process.env, HOOK_FIRE_LOG: log, LONG_READ_NUDGE_DIR: join(dir, "marks") };
        return spawnSync("node", [hook], { input, encoding: "utf8", env });
      };
      const first = run();
      assert.equal(first.status, 0);
      assert.match(JSON.parse(first.stdout).hookSpecificOutput.additionalContext, /npm run -s outline --/);
      const second = run();
      assert.equal(second.status, 0);
      assert.equal(second.stdout, "");
      const fires = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(fires.map((l) => [l.hook, l.kind]), [["guard-long-read", "nudge"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
