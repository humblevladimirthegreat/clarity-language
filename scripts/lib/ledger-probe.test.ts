import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { bashReadPaths, bashSimpleCommands, matchProbe, parseProbe, repoPath, sedPrintPaths, storyEvidence, type Probe, type ProbeEvidence } from "./ledger-probe.ts";
import type { Analysis } from "./token-report-parse.ts";
import type { StoryRun } from "./token-report-story.ts";

const parsed = (text: string): Probe => {
  const probe = parseProbe(text);
  if (typeof probe === "string") assert.fail(`${text}: ${probe}`);
  return probe;
};

describe("parseProbe", () => {
  it("parses each clause kind", () => {
    const probe = parsed("`agent style-editor` or `hook deny-prettier` or `bash /engine-diff/` or `read docs/grammar/**/*.md` or `edit scripts/*.ts` or `report /continuation/i`");
    assert.deepEqual(
      probe.clauses.map((c) => [c.kind, c.agentType]),
      [
        ["agent", null],
        ["hook", null],
        ["bash", null],
        ["read", null],
        ["edit", null],
        ["report", null],
      ],
    );
    const [agent, hook, bash, read, edit, report] = probe.clauses;
    assert.equal(agent?.kind === "agent" && agent.type, "style-editor");
    assert.equal(hook?.kind === "hook" && hook.name, "deny-prettier");
    assert.ok(bash?.kind === "bash" && bash.regex.test("npm run engine-diff -- --diff") && !bash.regex.flags.includes("i"));
    assert.equal(read?.kind === "read" && read.glob, "docs/grammar/**/*.md");
    assert.equal(edit?.kind === "edit" && edit.glob, "scripts/*.ts");
    assert.ok(report?.kind === "report" && report.regex.test("a CONTINUATION ran"));
    assert.equal(bash?.text, "bash /engine-diff/");
  });

  it("parses a single clause and keeps the field's text", () => {
    const probe = parsed(" `bash /npm run verify(?! -- --changed)/` ");
    assert.equal(probe.text, "`bash /npm run verify(?! -- --changed)/`");
    assert.equal(probe.clauses.length, 1);
  });

  it("parses an agent limit on every kind but agent", () => {
    const probe = parsed("`worker: bash /engine-diff/` or `conductor: hook deny-prettier` or `planner: read docs/plans/**` or `worker: edit src/*.ts` or `retro: report /gap/`");
    assert.deepEqual(
      probe.clauses.map((c) => c.agentType),
      ["worker", "conductor", "planner", "worker", "retro"],
    );
  });

  it("refuses each malformed shape with its message", () => {
    const cases: [string, RegExp][] = [
      ["", /the probe is empty/],
      ["bash /x/", /text outside backticks/],
      ["`bash /x/`, `hook y`", /text outside backticks.*join clauses with/],
      ["`bash /x/` and `hook y`", /text outside backticks/],
      ["`bash /x/` or", /text outside backticks/],
      ["`bash /x/", /an unclosed backtick/],
      ["`  `", /an empty clause/],
      ["`grep /x/`", /unknown kind `grep`/],
      ["`worker: agent planner`", /an `agent` clause takes no agent limit/],
      ["`agent`", /`agent` needs one agent type/],
      ["`hook two words`", /`hook` needs one hook name/],
      ["`bash engine-diff`", /`bash` needs `\/<regex>\/`/],
      ["`report /x/g`", /`report` needs `\/<regex>\/`/],
      ["`bash /(unclosed/`", /the regex does not compile/],
      ["`read`", /`read` needs a glob/],
      ["`worker: edit`", /`edit` needs a glob/],
      ["`Worker bash /x/`", /is not `\[<agent type>: \]<kind> <argument>`/],
    ];
    for (const [text, message] of cases) {
      const result = parseProbe(text);
      assert.equal(typeof result, "string", `${text} parsed`);
      assert.match(result as string, message, text);
    }
  });
});

const EVIDENCE: ProbeEvidence = {
  agentTypes: ["conductor", "worker"],
  hooks: [
    { hook: "deny-prettier", agentType: "worker" },
    { hook: "deny-prettier", agentType: "worker" },
    { hook: "read-cap", agentType: null },
  ],
  bash: [
    { command: "cd /wt && npm run engine-diff -- --diff", agentType: "worker" },
    { command: "npm run verify -- --changed", agentType: "conductor" },
  ],
  reads: [
    { path: "docs/grammar/verbs.md", agentType: "worker" },
    { path: "scripts/token-report.mjs", agentType: "conductor" },
  ],
  edits: [{ path: "src/parse/lexer.ts", agentType: "worker" }],
  reportLines: ["- **Outcome:** done", "*Inefficient:* a continuation re-read the brief"],
};

const matches = (text: string) => matchProbe(parsed(text), EVIDENCE);

describe("matchProbe", () => {
  it("matches each clause kind against its evidence, and not against other evidence", () => {
    const cases: [string, string[]][] = [
      ["`agent worker`", ["agent worker"]],
      ["`agent planner`", []],
      ["`hook deny-prettier`", ["hook deny-prettier (worker) (×2)"]],
      ["`hook deny-edit`", []],
      ["`bash /engine-diff/`", ["bash (worker): cd /wt && npm run engine-diff -- --diff"]],
      ["`bash /round-trip/`", []],
      ["`bash /VERIFY/i`", ["bash (conductor): npm run verify -- --changed"]],
      ["`read docs/grammar/**/*.md`", ["read (worker): docs/grammar/verbs.md"]],
      ["`read docs/meta/*.md`", []],
      ["`edit src/**/*.ts`", ["edit (worker): src/parse/lexer.ts"]],
      ["`edit docs/grammar/**`", []],
      ["`report /continuation/`", ["report: *Inefficient:* a continuation re-read the brief"]],
      ["`report /heavy lock/`", []],
    ];
    for (const [probe, lines] of cases) assert.deepEqual(matches(probe), lines, probe);
  });

  it("matches when any clause does, listing each clause's lines", () => {
    assert.deepEqual(matches("`agent planner` or `edit src/**/*.ts` or `agent worker`"), ["edit (worker): src/parse/lexer.ts", "agent worker"]);
    assert.deepEqual(matches("`agent planner` or `hook deny-edit`"), []);
  });

  it("lets an agent-limited clause match only evidence of that agent type", () => {
    assert.deepEqual(matches("`worker: bash /engine-diff/`"), ["bash (worker): cd /wt && npm run engine-diff -- --diff"]);
    assert.deepEqual(matches("`conductor: bash /engine-diff/`"), []);
    assert.deepEqual(matches("`worker: bash /verify/`"), []);
    assert.deepEqual(matches("`conductor: read **/*.mjs`"), ["read (conductor): scripts/token-report.mjs"]);
    assert.deepEqual(matches("`worker: read **/*.mjs`"), []);
    assert.deepEqual(matches("`conductor: edit src/**`"), []);
    assert.deepEqual(matches("`conductor: hook deny-prettier`"), []);
    assert.deepEqual(matches("`worker: hook read-cap`"), [], "a fire with no agent type passes no limit");
    assert.deepEqual(matches("`phase-owner: report /Outcome/`"), ["report: - **Outcome:** done"]);
    assert.deepEqual(matches("`worker: report /Outcome/`"), [], "phase reports are the phase owner's");
  });
});

describe("bashReadPaths and repoPath", () => {
  it("finds the paths of cat and sed -n, not of other commands or of redirects", () => {
    assert.deepEqual(bashReadPaths("cd /wt && cat scripts/a.ts docs/b.md | head -5"), ["scripts/a.ts", "docs/b.md"]);
    assert.deepEqual(bashReadPaths("sed -n '1,40p' 'docs/meta/x.md' 2>&1; sed -n -e 5p src/y.ts"), ["docs/meta/x.md", "src/y.ts"]);
    assert.deepEqual(bashReadPaths("sed -i 's/a/b/' src/z.ts && cat > tmp/scratch/s.mjs <<'EOF'"), []);
    assert.deepEqual(bashReadPaths("grep -n foo scripts/a.ts && head scripts/b.ts"), []);
  });

  it("reads nothing in a heredoc's body, and reads each line of a command on its own", () => {
    assert.deepEqual(bashReadPaths("cat > tmp/scratch/s.sh <<'EOF'\ncat x.md\nsed -n 1p y.md\nEOF\nbash tmp/scratch/s.sh"), []);
    assert.deepEqual(bashReadPaths("cat docs/meta/a.md\ncat docs/meta/b.md"), ["docs/meta/a.md", "docs/meta/b.md"]);
  });

  it("splits a command into its simple commands, without their redirects", () => {
    assert.deepEqual(bashSimpleCommands("cd /wt && cat 'docs/b.md' 2>&1 | head -5; git show HEAD:a.md > tmp/x"), [["cd", "/wt"], ["cat", "docs/b.md"], ["head", "-5"], ["git", "show", "HEAD:a.md"]]);
    assert.deepEqual(sedPrintPaths(["sed", "-n", "1,40p", "docs/a.md"]), ["docs/a.md"]);
    assert.deepEqual(sedPrintPaths(["sed", "-n", "-e", "5p", "-e", "9p", "docs/a.md"]), ["docs/a.md"]);
    assert.deepEqual(sedPrintPaths(["sed", "-i", "-n", "5p", "docs/a.md"]), []);
    assert.deepEqual(sedPrintPaths(["cat", "-n", "docs/a.md"]), []);
  });

  it("makes a path relative to the checkout it was in", () => {
    assert.equal(repoPath("/repo/scripts/a.ts", "/repo"), "scripts/a.ts");
    assert.equal(repoPath("/repo/.claude/worktrees/run/docs/b.md", "/repo"), "docs/b.md");
    assert.equal(repoPath("/repo/tmp/worktrees/run.X1/src/c.ts", "/repo"), "src/c.ts");
    assert.equal(repoPath("./src/c.ts", "/repo"), "src/c.ts");
    assert.equal(repoPath("/home/node/notes.md", "/repo"), "/home/node/notes.md");
  });
});

describe("storyEvidence", () => {
  it("reads agent types, tool calls, the story's hook fires and its phase reports", () => {
    const root = mkdtempSync(join(tmpdir(), "ledger-probe-"));
    try {
      mkdirSync(join(root, "tmp", "state"), { recursive: true });
      writeFileSync(
        join(root, "tmp", "state", "hook-fires.jsonl"),
        [
          { t: "x", hook: "deny-prettier", kind: "deny", session: "s1", agent: "a1", agentType: "worker" },
          { t: "x", hook: "read-cap", kind: "nudge", session: "s1" },
          { t: "x", hook: "deny-edit", kind: "deny", session: "other" },
        ]
          .map((r) => JSON.stringify(r))
          .join("\n"),
      );
      const report = join(root, "s-phase-1.md");
      writeFileSync(report, "# Phase 1\n\n- **Outcome:** done\n");
      const run = { sessions: [{ id: "s1", role: "phase-owner" }], reports: [report] } as unknown as StoryRun;
      const call = (name: string, input: Record<string, string>) => ({ name, input });
      const analyses = [
        { session: "s1", sub: false, type: "", toolCalls: [call("Bash", { command: `cd ${root} && cat docs/a.md` }), call("Read", { file_path: join(root, "src", "b.ts") })] },
        { session: "s1", sub: true, type: "worker", toolCalls: [call("Edit", { file_path: join(root, "tmp/worktrees/run.X1/src/c.ts") }), call("Grep", { pattern: "x" })] },
      ] as unknown as Analysis[];
      assert.deepEqual(storyEvidence(run, analyses, root), {
        agentTypes: ["phase-owner", "worker"],
        hooks: [
          { hook: "deny-prettier", agentType: "worker" },
          { hook: "read-cap", agentType: "phase-owner" },
        ],
        bash: [{ command: `cd ${root} && cat docs/a.md`, agentType: "phase-owner" }],
        reads: [
          { path: "docs/a.md", agentType: "phase-owner" },
          { path: "src/b.ts", agentType: "phase-owner" },
        ],
        edits: [{ path: "src/c.ts", agentType: "worker" }],
        reportLines: ["# Phase 1", "- **Outcome:** done"],
      });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
