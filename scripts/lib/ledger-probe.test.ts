import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseProbe, type Probe } from "./ledger-probe.ts";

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
