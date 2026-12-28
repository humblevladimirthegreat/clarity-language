import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { rule, widePage } from "./grammar-prose.mjs";

const command = "sed -n '32,264p' docs/grammar/advanced/stand-in-roles.md";
const call = (cmd: string, more: object = {}) => ({ tool_input: { command: cmd }, cwd: REPO_ROOT, agent_type: "phase-owner", agent_id: "a1", session_id: "s1", ...more });
const page = (cmd: string): string | null => widePage(call(cmd));

describe("grammar-prose: a phase owner's wide read of a stage page", () => {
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

  it("advises only a phase owner, and once", () => {
    const dir = mkdtempSync(join(tmpdir(), "grammar-prose-"));
    process.env["GRAMMAR_PROSE_NUDGE_DIR"] = dir;
    try {
      assert.equal(rule(call(command, { agent_type: "worker" })), null);
      assert.match(rule(call(command)).context, /outline -- --prose stand-in-roles\.md#ID/);
      assert.equal(rule(call(command)), null);
    } finally {
      delete process.env["GRAMMAR_PROSE_NUDGE_DIR"];
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
