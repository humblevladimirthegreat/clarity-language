import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { agentRules, readAllRules, REPO_PATHS, type AgentRule, type AgentRulesPaths } from "./agent-rules.ts";

// The agent files the rules files names.
// reads: .claude/agents/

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
    return { rulesFiles: [rulesFile], agentsDir };
  }

  const fresh = () => ({
    alpha: definition(block("- First rule, with `code`.\n- Third rule.\n")),
    beta: definition(block("- First rule, with `code`.\n- Second rule.\n")),
    gamma: definition(""),
  });

  it("fails a stale block, a named agent with no definition, and a malformed rule", () => {
    const { alpha: _alpha, ...noAlpha } = fresh();
    const badRules = [...RULES, { id: "first", text: "Again.", agents: ["alpha"] }, { id: "empty", text: "No one.", agents: [] }, { id: "two", text: "One\ntwo", agents: ["beta"] }];
    const cases: [Record<string, string>, AgentRule[], string[]][] = [
      [{ ...fresh(), beta: definition(block("- Second rule.\n- First rule, with `code`.\n")) }, RULES, ["beta.md: the agent-rules block is stale"]],
      [noAlpha, RULES, ["rule 1 `first`: agent `alpha` has no definition (alpha.md)", "rule 3 `third`: agent `alpha` has no definition (alpha.md)"]],
      [
        fresh(),
        badRules,
        [
          "rule 4 `first`: id repeats an earlier rule",
          "rule 5 `empty`: agents must name at least one agent",
          "rule 6 `two`: text must be one non-empty line",
          "alpha.md: the agent-rules block is stale",
          "beta.md: the agent-rules block is stale",
        ],
      ],
    ];
    assert.deepEqual(
      cases.map(([agents, rules]) => agentRules(fixture(agents, rules), false).problems),
      cases.map(([, , problems]) => problems),
    );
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

  it("leaves missing and unnamed markers to the author under --write, and reports them", () => {
    const agents = { ...fresh(), alpha: definition(""), gamma: definition(block("- x\n")) };
    const paths = fixture(agents);
    const { problems, written } = agentRules(paths, true);
    assert.deepEqual(written, []);
    assert.deepEqual(problems, [
      "alpha.md: the rules file names `alpha`, but its definition has no `<!-- generated: agent-rules -->` … `<!-- /generated -->` markers",
      "gamma.md: has agent-rules markers, but no rule in the rules file names `gamma`",
    ]);
    assert.equal(readFileSync(join(paths.agentsDir, "gamma.md"), "utf8"), agents.gamma);
  });

  it("every agent the rules files names has a definition under .claude/agents/", () => {
    const rules = readAllRules(REPO_PATHS.rulesFiles);
    for (const rule of rules) {
      assert.ok(rule.agents.length > 0, `${rule.id} names no agent`);
      for (const agent of rule.agents) assert.ok(existsSync(join(REPO_PATHS.agentsDir, `${agent}.md`)), `${rule.id}: no .claude/agents/${agent}.md`);
    }
  });
});
