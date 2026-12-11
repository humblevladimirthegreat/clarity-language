import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { agentRules, blockFor, readRules, REPO_PATHS, type AgentRule, type AgentRulesPaths } from "./agent-rules.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const RULES: AgentRule[] = [
  { id: "first", text: "First rule, with `code`.", agents: ["alpha", "beta"] },
  { id: "second", text: "Second rule.", agents: ["beta"] },
  { id: "third", text: "Third rule.", agents: ["alpha"] },
];

const definition = (body: string) => `---\nname: x\n---\n\nIntro.\n\n## Repo rules\n\nYou start without it.\n\n${body}\n## Stop\n\nStop here.\n`;
const block = (lines: string) => `<!-- generated: agent-rules -->\n${lines}<!-- /generated -->\n`;

describe("agent-rules", () => {
  const made: string[] = [];
  after(() => {
    for (const dir of made) rmSync(dir, { recursive: true, force: true });
  });

  /** A fixture folder: the rules file and one definition per entry of `agents`. */
  function fixture(agents: Record<string, string>, rules: AgentRule[] = RULES): AgentRulesPaths {
    const root = mkdtempSync(join(tmpdir(), "agent-rules-"));
    made.push(root);
    const agentsDir = join(root, "agents");
    mkdirSync(agentsDir);
    const rulesFile = join(root, "agent-rules.json");
    writeFileSync(rulesFile, JSON.stringify({ rules }, null, 2) + "\n");
    for (const [name, text] of Object.entries(agents)) writeFileSync(join(agentsDir, `${name}.md`), text);
    return { rulesFile, agentsDir };
  }

  const fresh = () => ({
    alpha: definition(block("- First rule, with `code`.\n- Third rule.\n")),
    beta: definition(block("- First rule, with `code`.\n- Second rule.\n")),
    gamma: definition(""),
  });

  it("prints one bullet per rule that names the agent, in file order", () => {
    assert.equal(blockFor(RULES, "alpha"), "- First rule, with `code`.\n- Third rule.\n");
    assert.equal(blockFor(RULES, "gamma"), "");
  });

  it("passes fresh blocks", () => {
    assert.deepEqual(agentRules(fixture(fresh()), false), { problems: [], written: [] });
  });

  it("fails a stale block and names its file", () => {
    const agents = { ...fresh(), beta: definition(block("- Second rule.\n- First rule, with `code`.\n")) };
    const { problems } = agentRules(fixture(agents), false);
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /^beta\.md: .*stale/);
  });

  it("fails an agent the rules file names whose definition has no markers", () => {
    const { problems } = agentRules(fixture({ ...fresh(), alpha: definition("- First rule, with `code`.\n- Third rule.\n") }), false);
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /^alpha\.md: .*no .*markers/);
  });

  it("fails an agent the rules file names that has no definition", () => {
    const { alpha: _alpha, ...rest } = fresh();
    const { problems } = agentRules(fixture(rest), false);
    assert.ok(problems.some((p) => /`alpha` has no definition/.test(p)), problems.join("\n"));
  });

  it("fails markers in a definition no rule names", () => {
    const { problems } = agentRules(fixture({ ...fresh(), gamma: definition(block("- Third rule.\n")) }), false);
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /^gamma\.md: .*no rule .*names `gamma`/);
  });

  it("rejects a rule with no agents, a repeated id, or a text of two lines", () => {
    const rules = [...RULES, { id: "first", text: "Again.", agents: ["alpha"] }, { id: "empty", text: "No one.", agents: [] }, { id: "two", text: "One\ntwo", agents: ["beta"] }];
    const { problems } = agentRules(fixture(fresh(), rules), false);
    assert.ok(problems.some((p) => /`first`: id repeats/.test(p)), problems.join("\n"));
    assert.ok(problems.some((p) => /`empty`: agents must name/.test(p)), problems.join("\n"));
    assert.ok(problems.some((p) => /`two`: text must be one/.test(p)), problems.join("\n"));
  });

  it("--write refreshes stale blocks only inside the markers, idempotently, and the check then passes", () => {
    const stale = { ...fresh(), alpha: definition(block("- Old rule.\n")), beta: definition(block("")) };
    const paths = fixture(stale);
    const first = agentRules(paths, true);
    assert.deepEqual(first, { problems: [], written: ["alpha.md", "beta.md"] });
    const expected = fresh();
    for (const name of ["alpha", "beta", "gamma"] as const) {
      assert.equal(readFileSync(join(paths.agentsDir, `${name}.md`), "utf8"), expected[name]);
    }
    assert.deepEqual(agentRules(paths, true), { problems: [], written: [] });
    assert.deepEqual(agentRules(paths, false), { problems: [], written: [] });
  });

  it("--write leaves missing and unnamed markers to the author and still reports them", () => {
    const agents = { ...fresh(), alpha: definition(""), gamma: definition(block("- x\n")) };
    const paths = fixture(agents);
    const { problems, written } = agentRules(paths, true);
    assert.deepEqual(written, []);
    assert.equal(problems.length, 2);
    assert.equal(readFileSync(join(paths.agentsDir, "gamma.md"), "utf8"), agents.gamma);
  });

  it("every agent scripts/agent-rules.json names has a definition under .claude/agents/", () => {
    const rules = readRules(REPO_PATHS.rulesFile);
    assert.ok(rules.length > 0);
    for (const rule of rules) {
      assert.ok(rule.agents.length > 0, `${rule.id} names no agent`);
      for (const agent of rule.agents) assert.ok(existsSync(join(REPO_PATHS.agentsDir, `${agent}.md`)), `${rule.id}: no .claude/agents/${agent}.md`);
    }
  });

  it("--help prints both modes", () => {
    const run = spawnSync(process.execPath, ["--import", "tsx", join(repo, "scripts", "agent-rules.ts"), "--help"], { cwd: repo, encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /A check by default: writes nothing/);
    assert.match(run.stdout, /--write +rewrite every stale block/);
  });
});
