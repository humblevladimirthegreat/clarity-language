import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, beforeEach, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { setupChanges, setupRefusal, writeSetup } from "./runner-setup.ts";

const GENERAL = `---
name: builder
---

You build.

## Working

- One general rule.

## Checks

The general check.

## Repo rules

<!-- generated: agent-rules -->
<!-- /generated -->
`;
const PROJECT = `# Builder: this project

## Here
<!-- when: adds=working -->

- One rule of the project.

## Checks here
<!-- when: replaces=checks -->

The project's check.
`;
const WRITTEN = `---
name: builder
---

<!-- written by \`npm run setup\` from \`runner/agents/builder.md\` and \`.runner/agents/builder.md\`: edit there -->

You build.

## Working

- One general rule.
- One rule of the project.

## Checks

The project's check.

## Repo rules

<!-- generated: agent-rules -->
- A short rule.
- A short rule of the project.
<!-- /generated -->
`;
const hook = (command: string) => ({ type: "command", command });
const OWN_AGENT = "---\nname: own\n---\n\nThe project's own.\n";

const root = mkdtempSync(join(tmpdir(), "runner-setup-"));
after(() => rmSync(root, { recursive: true }));
const put = (file: string, text: string): void => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const at = (file: string): string => readFileSync(join(root, file), "utf8");

describe("setup", () => {
  beforeEach(() => {
    rmSync(root, { recursive: true });
    put("runner/agents/builder.md", GENERAL);
    put(".runner/agents/builder.md", PROJECT);
    put("runner/agent-rules.json", JSON.stringify({ rules: [{ id: "short", text: "A short rule.", agents: ["builder"] }] }));
    put(".runner/agent-rules.json", JSON.stringify({ rules: [{ id: "ours", text: "A short rule of the project.", agents: ["builder"] }] }));
    put("runner/hooks.json", JSON.stringify({ hooks: { PreToolUse: [{ matcher: "Bash", hooks: [hook("guard")] }] } }));
    put(".claude/agents/own.md", OWN_AGENT);
    put(".claude/settings.json", JSON.stringify({ statusLine: "mine", hooks: { Stop: [{ hooks: [hook("own-stop")] }], PreToolUse: [{ hooks: [hook("own")] }] }, last: 1 }));
  });

  it("writes the agent and the hooks with their marks, leaves the project's own, and changes nothing the second time", () => {
    assert.deepEqual(writeSetup(root, setupChanges(root)), [".claude/agents/builder.md", ".claude/settings.json"]);
    assert.equal(at(".claude/agents/builder.md"), WRITTEN);
    assert.equal(at(".claude/agents/own.md"), OWN_AGENT);
    assert.deepEqual(JSON.parse(at(".claude/settings.json")), {
      statusLine: "mine",
      hooks: { PreToolUse: [{ matcher: "Bash", hooks: [hook("guard # story-runner")] }, { hooks: [hook("own")] }], Stop: [{ hooks: [hook("own-stop")] }] },
      last: 1,
    });
    assert.deepEqual(setupChanges(root), []);
    assert.equal(setupRefusal(root), null);
  });

  it("refuses the runner's start while a file differs, and names each: an edited agent, a hook taken out, an agent whose source is gone", () => {
    writeSetup(root, setupChanges(root));
    put(".claude/agents/builder.md", `${WRITTEN}By hand.\n`);
    assert.equal(setupRefusal(root), ".claude/agents/builder.md differs from what `npm run setup` writes: run it and commit the result");
    put(".claude/settings.json", "{}\n");
    rmSync(join(root, "runner/agents/builder.md"));
    rmSync(join(root, ".runner/agents/builder.md"));
    assert.equal(setupRefusal(root), ".claude/agents/builder.md, .claude/settings.json differ from what `npm run setup` writes: run it and commit the result");
  });

  it("refuses to write over an agent of the project's own, and a project's part with no place", () => {
    put(".claude/agents/builder.md", OWN_AGENT);
    assert.match(setupRefusal(root) ?? "", /builder\.md was not written by setup/);
    rmSync(join(root, ".claude/agents/builder.md"));
    put(".runner/agents/builder.md", PROJECT.replace("adds=working", "adds=walking"));
    assert.match(setupRefusal(root) ?? "", /has no section #walking/);
  });

  it("is as this checkout has it", () => {
    assert.deepEqual(setupChanges(REPO_ROOT).map((change) => change.file), []);
  });
});
