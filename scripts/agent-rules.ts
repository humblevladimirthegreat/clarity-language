// Generated *Repo rules* blocks in the agent definitions (docs/meta/agents-md.md, "Custom agents").
//
// scripts/agent-rules.json holds each rule once: an id, its one line of Markdown,
// and the agents that get it. A definition under .claude/agents/ marks its block:
//
//   <!-- generated: agent-rules -->
//   - one bullet per rule that names the agent, in file order
//   <!-- /generated -->
//
// Run as a check, it writes nothing; it can also rewrite every stale block in place, touching
// nothing outside the markers. Markers are added by hand.
//
// A changed `AGENTS.md` rule is changed in the rules file; a new agent gets its
// rules by being named there.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";

export type AgentRule = { id: string; text: string; agents: string[] };

/** Where the rules file and the agent definitions live; tests point it at a fixture folder. */
export type AgentRulesPaths = { rulesFile: string; agentsDir: string };

export const REPO_PATHS: AgentRulesPaths = {
  rulesFile: join(REPO_ROOT, "scripts", "agent-rules.json"),
  agentsDir: join(REPO_ROOT, ".claude", "agents"),
};

const OPEN = "<!-- generated: agent-rules -->";
const CLOSE = "<!-- /generated -->";
const BLOCK_RE = /(<!--\s*generated:\s*agent-rules\s*-->\n)([\s\S]*?)(<!--\s*\/generated\s*-->)/g;

/** The rules, in file order; throws when the file is not `{ "rules": [ … ] }`. */
export function readRules(rulesFile: string): AgentRule[] {
  const data = JSON.parse(readFileSync(rulesFile, "utf8")) as { rules?: unknown };
  if (!Array.isArray(data.rules)) throw new Error(`${rulesFile}: expected { "rules": [ … ] }`);
  return data.rules as AgentRule[];
}

/** Problems in the rules themselves: a bad or repeated id, a text that is not one line, an empty or bad agent list. */
export function ruleProblems(rules: readonly AgentRule[], agentsDir: string): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  rules.forEach((rule, i) => {
    const where = `rule ${i + 1}${typeof rule.id === "string" ? ` \`${rule.id}\`` : ""}`;
    if (typeof rule.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rule.id)) problems.push(`${where}: id must be kebab-case`);
    else if (seen.has(rule.id)) problems.push(`${where}: id repeats an earlier rule`);
    else seen.add(rule.id);
    if (typeof rule.text !== "string" || !rule.text.trim() || /\n/.test(rule.text)) problems.push(`${where}: text must be one non-empty line`);
    if (!Array.isArray(rule.agents) || rule.agents.length === 0) problems.push(`${where}: agents must name at least one agent`);
    else {
      for (const agent of rule.agents) {
        if (!existsSync(join(agentsDir, `${agent}.md`))) problems.push(`${where}: agent \`${agent}\` has no definition (${agent}.md)`);
      }
      if (new Set(rule.agents).size !== rule.agents.length) problems.push(`${where}: agents repeats a name`);
    }
  });
  return problems;
}

/** An agent's block body: one `- ` bullet per rule that names it, in file order. */
export function blockFor(rules: readonly AgentRule[], agent: string): string {
  return rules
    .filter((rule) => Array.isArray(rule.agents) && rule.agents.includes(agent))
    .map((rule) => `- ${rule.text}\n`)
    .join("");
}

export type AgentRulesResult = { problems: string[]; written: string[] };

/** Checks (or with `write`, refreshes) every definition's block against the rules file. */
export function agentRules(paths: AgentRulesPaths, write: boolean): AgentRulesResult {
  const rules = readRules(paths.rulesFile);
  const problems = ruleProblems(rules, paths.agentsDir);
  const written: string[] = [];
  const named = new Set(rules.flatMap((rule) => (Array.isArray(rule.agents) ? rule.agents : [])));
  const files = readdirSync(paths.agentsDir)
    .filter((f) => f.endsWith(".md"))
    .sort();

  for (const file of files) {
    const agent = file.replace(/\.md$/, "");
    const path = join(paths.agentsDir, file);
    const markdown = readFileSync(path, "utf8");
    const blocks = [...markdown.matchAll(BLOCK_RE)];
    if (blocks.length === 0) {
      if (named.has(agent)) problems.push(`${file}: the rules file names \`${agent}\`, but its definition has no \`${OPEN}\` … \`${CLOSE}\` markers`);
      continue;
    }
    if (!named.has(agent)) {
      problems.push(`${file}: has agent-rules markers, but no rule in the rules file names \`${agent}\``);
      continue;
    }
    if (blocks.length > 1) {
      problems.push(`${file}: has ${blocks.length} agent-rules blocks; keep one`);
      continue;
    }
    const fresh = blockFor(rules, agent);
    if (blocks[0]![2] === fresh) continue;
    if (!write) {
      problems.push(`${file}: the agent-rules block is stale`);
      continue;
    }
    writeFileSync(path, markdown.replace(BLOCK_RE, (_whole, open: string, _body: string, close: string) => open + fresh + close));
    written.push(file);
  }
  return { problems, written };
}

const cli = defineCli({
  summary:
    "Check or refresh the generated *Repo rules* blocks in the agent definitions under .claude/agents/\n" +
    "(`<!-- generated: agent-rules -->` … `<!-- /generated -->`) against scripts/agent-rules.json.\n" +
    "A check by default: writes nothing. Markers are added by hand.",
  flags: {
    write: {
      type: "boolean",
      help: "rewrite every stale block in place, touching nothing outside the markers;\nstill exits 1 on missing or unnamed markers and malformed rules",
    },
  },
  exits: {
    0: "every block is up to date (or written)",
    1: [
      "a definition's block differs from the rules file (without --write)",
      "an agent the rules file names has no markers (or no definition)",
      "a definition has markers that no rule names, or more than one block",
      "a rule is malformed",
    ],
  },
});

function main(): void {
  const { write } = cli.parse(process.argv.slice(2)).flags;
  const { problems, written } = agentRules(REPO_PATHS, write);
  for (const file of written) console.log(`refreshed ${relative(REPO_ROOT, join(REPO_PATHS.agentsDir, file))}`);
  if (problems.length) {
    console.error(`Agent rules blocks (${problems.length}):`);
    for (const p of problems) console.error(`  ${p}`);
    if (!write) console.error("Run `npm run agent-rules -- --write` to refresh stale blocks; markers are added by hand.");
    process.exitCode = 1;
  } else {
    console.log(`OK: agent-rules blocks ${write ? "written" : "up to date"}.`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
