import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { fableDecision, overrideOn } from "./fable-override.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "fable-override.mjs");

describe("fable-override", () => {
  it("rewrites opus to fable and keeps every other input field, when run as the hook", () => {
    const input = { subagent_type: "worker", description: "leaf A1", prompt: "Edit the listed files.", model: "opus" };
    const out = execFileSync("node", [hook], {
      input: JSON.stringify({ tool_input: input, session_id: "s1" }),
      env: { ...process.env, FABLE_OVERRIDE: "1" },
      encoding: "utf8",
    });
    assert.deepEqual(JSON.parse(out).hookSpecificOutput, {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      permissionDecisionReason: "fableOverride: opus → fable",
      updatedInput: { ...input, model: "fable" },
    });
  });

  it("leaves another model, no model and no tool input, and opus when the override is off", () => {
    for (const toolInput of [
      ...["sonnet", "haiku", "fable"].map((model) => ({ subagent_type: "worker", prompt: "p", model })),
      { subagent_type: "worker", prompt: "p" },
      null,
      undefined,
    ]) {
      assert.equal(fableDecision(true, toolInput), null, JSON.stringify(toolInput));
    }
    assert.equal(fableDecision(false, { subagent_type: "worker", prompt: "p", model: "opus" }), null);
  });

  it("is on by the environment, or for a phase-owner subagent by its launch request", () => {
    const root = mkdtempSync(join(tmpdir(), "fable-override-"));
    try {
      const launches = join(root, "tmp", "state", "queues", "launches");
      mkdirSync(launches, { recursive: true });
      mkdirSync(join(root, "driver", "subagents"), { recursive: true });
      /** Phase owner `agent` of the driver session, launched on a request with `fableOverride` `flag`. */
      const owner = (agent: string, flag: boolean) => {
        writeFileSync(join(launches, `${agent}-r.request.json`), JSON.stringify({ id: `${agent}-r`, fableOverride: flag }));
        const prompt = { type: "user", message: { role: "user", content: `Carry out phase 1. Your launch request is \`${agent}-r\`.` } };
        writeFileSync(join(root, "driver", "subagents", `agent-${agent}.jsonl`), `${JSON.stringify(prompt)}\n`);
        return { session_id: "driver", transcript_path: join(root, "driver.jsonl"), agent_id: agent, agent_type: "phase-owner" };
      };
      const env = { CLAUDE_PROJECT_DIR: root };
      const main = { session_id: "s1", transcript_path: join(root, "s1.jsonl") };
      const cases: [object, object, boolean][] = [
        [main, { FABLE_OVERRIDE: "1" }, true],
        [main, { FABLE_OVERRIDE: "0" }, false],
        [main, env, false],
        [owner("a1", true), env, true],
        [owner("a2", false), env, false],
        [{ ...owner("a3", true), agent_type: "worker" }, env, false],
        [{ ...main, agent_type: "phase-owner" }, env, false],
      ];
      assert.deepEqual(cases.map(([input, e]) => overrideOn(input, e)), cases.map(([, , on]) => on));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
