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
  it("parses each clause kind, an agent limit, and keeps the field's trimmed text", () => {
    const text = "`agent style-editor` or `hook deny-prettier` or `bash /engine-diff/` or `worker: read docs/grammar/**/*.md` or `edit scripts/*.ts` or `report /continuation/i`";
    assert.deepEqual(parsed(` ${text} `), {
      text,
      clauses: [
        { kind: "agent", text: "agent style-editor", agentType: null, type: "style-editor" },
        { kind: "hook", text: "hook deny-prettier", agentType: null, name: "deny-prettier" },
        { kind: "bash", text: "bash /engine-diff/", agentType: null, regex: /engine-diff/ },
        { kind: "read", text: "worker: read docs/grammar/**/*.md", agentType: "worker", glob: "docs/grammar/**/*.md" },
        { kind: "edit", text: "edit scripts/*.ts", agentType: null, glob: "scripts/*.ts" },
        { kind: "report", text: "report /continuation/i", agentType: null, regex: /continuation/i },
      ],
    });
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
    { path: "runner/src/token-report.mjs", agentType: "conductor" },
  ],
  edits: [{ path: "src/parse/lexer.ts", agentType: "worker" }],
  reportLines: ["- **Outcome:** done", "*Inefficient:* a continuation re-read the brief"],
};

const matches = (text: string) => matchProbe(parsed(text), EVIDENCE);

describe("matchProbe", () => {
  it("matches each clause kind against its evidence, any clause of several, and an agent limit only on that agent's evidence", () => {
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
      ["`agent planner` or `edit src/**/*.ts` or `agent worker`", ["edit (worker): src/parse/lexer.ts", "agent worker"]],
      ["`agent planner` or `hook deny-edit`", []],
      ["`worker: bash /engine-diff/`", ["bash (worker): cd /wt && npm run engine-diff -- --diff"]],
      ["`conductor: bash /engine-diff/`", []],
      ["`worker: bash /verify/`", []],
      ["`conductor: read **/*.mjs`", ["read (conductor): runner/src/token-report.mjs"]],
      ["`worker: read **/*.mjs`", []],
      ["`conductor: edit src/**`", []],
      ["`conductor: hook deny-prettier`", []],
      // A fire with no agent type passes no limit; phase reports are the phase owner's.
      ["`worker: hook read-cap`", []],
      ["`phase-owner: report /Outcome/`", ["report: - **Outcome:** done"]],
      ["`worker: report /Outcome/`", []],
    ];
    assert.deepEqual(
      cases.map(([probe]) => matches(probe)),
      cases.map(([, lines]) => lines),
    );
  });
});

describe("bashReadPaths and repoPath", () => {
  it("finds the paths of cat and sed -n, not of other commands, redirects or a heredoc's body, each line of a command on its own", () => {
    assert.deepEqual(bashReadPaths("cd /wt && cat scripts/a.ts docs/b.md | head -5"), ["scripts/a.ts", "docs/b.md"]);
    assert.deepEqual(bashReadPaths("sed -n '1,40p' 'docs/meta/x.md' 2>&1; sed -n -e 5p src/y.ts"), ["docs/meta/x.md", "src/y.ts"]);
    assert.deepEqual(bashReadPaths("sed -i 's/a/b/' src/z.ts && cat > tmp/scratch/s.mjs <<'EOF'"), []);
    assert.deepEqual(bashReadPaths("grep -n foo scripts/a.ts && head scripts/b.ts"), []);
    assert.deepEqual(bashReadPaths("cat > tmp/scratch/s.sh <<'EOF'\ncat x.md\nsed -n 1p y.md\nEOF\nbash tmp/scratch/s.sh"), []);
    assert.deepEqual(bashReadPaths("cat docs/meta/a.md\ncat docs/meta/b.md"), ["docs/meta/a.md", "docs/meta/b.md"]);
  });

  it("splits a command into its simple commands, without their redirects", () => {
    assert.deepEqual(bashSimpleCommands("cd /wt && cat 'docs/b.md' 2>&1 | head -5; git show HEAD:a.md > tmp/x"), [["cd", "/wt"], ["cat", "docs/b.md"], ["head", "-5"], ["git", "show", "HEAD:a.md"]]);
    assert.deepEqual(sedPrintPaths(["sed", "-n", "1,40p", "docs/a.md"]), ["docs/a.md"]);
    assert.deepEqual(sedPrintPaths(["sed", "-n", "-e", "5p", "-e", "9p", "docs/a.md"]), ["docs/a.md"]);
    assert.deepEqual(sedPrintPaths(["sed", "-nE", "/^## (A|B)/p", "docs/a.md"]), ["docs/a.md"]);
    assert.deepEqual(sedPrintPaths(["sed", "-i", "-n", "5p", "docs/a.md"]), []);
    assert.deepEqual(sedPrintPaths(["cat", "-n", "docs/a.md"]), []);
  });

  it("reads a command as the shell does: quotes, blocks, substitutions and texts handed to a shell, and nothing of a command it cannot read", () => {
    assert.deepEqual(bashSimpleCommands("A=1 echo 'x; cat a.md' \"$(tr '\"' ' ' < b.md)\" &> tmp/x"), [["echo", "x; cat a.md", "$(tr '\"' ' ' < b.md)"], ["tr", "\"", " "]]);
    assert.deepEqual(bashReadPaths("(cat a.md); if true; then cat b.md; fi; echo \"$(cat c.md)\"; bash -c 'cat d.md'"), ["a.md", "b.md", "c.md", "d.md"]);
    assert.deepEqual(bashReadPaths("cat a.md; echo 'open"), []);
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
      // A run worktree's log beside main's: its own fire is read, and a fire both logs hold is kept once.
      const worktree = join(root, "wt");
      mkdirSync(join(worktree, "tmp", "state"), { recursive: true });
      writeFileSync(
        join(worktree, "tmp", "state", "hook-fires.jsonl"),
        [
          { t: "x", hook: "read-cap", kind: "nudge", session: "s1" },
          { t: "y", hook: "lookup-chain", kind: "nudge", session: "s1" },
        ]
          .map((r) => JSON.stringify(r))
          .join("\n"),
      );
      const logs = [join(root, "tmp", "state", "hook-fires.jsonl"), join(worktree, "tmp", "state", "hook-fires.jsonl")];
      assert.deepEqual(storyEvidence(run, analyses, root, logs).hooks, [
        { hook: "deny-prettier", agentType: "worker" },
        { hook: "read-cap", agentType: "phase-owner" },
        { hook: "lookup-chain", agentType: "phase-owner" },
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
