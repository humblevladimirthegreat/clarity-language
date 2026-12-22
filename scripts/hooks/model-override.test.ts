import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { overrideDecision, overridesOf, parseOverrides } from "./model-override.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "model-override.mjs");

/** The hook's printed output for tool input `toolInput` in an environment with `MODEL_OVERRIDES` `overrides` (unset when undefined). */
function runHook(toolInput: object, overrides: string | undefined): string {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env["MODEL_OVERRIDES"];
  if (overrides !== undefined) env["MODEL_OVERRIDES"] = overrides;
  return execFileSync("node", [hook], { input: JSON.stringify({ tool_input: toolInput, session_id: "s1" }), env, encoding: "utf8" });
}

describe("model-override", () => {
  it("rewrites a matching model and keeps every other input field, when run as the hook", () => {
    const input = { subagent_type: "worker", description: "leaf A1", prompt: "Edit the listed files.", model: "opus" };
    assert.deepEqual(JSON.parse(runHook(input, "opus=fable")).hookSpecificOutput, {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      permissionDecisionReason: "modelOverrides: opus → fable",
      updatedInput: { ...input, model: "fable" },
    });
  });

  it("prints nothing for a model no pair names, and with no map, when run as the hook", () => {
    const input = { subagent_type: "worker", prompt: "p", model: "sonnet" };
    assert.equal(runHook(input, "opus=fable"), "");
    assert.equal(runHook(input, undefined), "");
  });

  it("applies each pair of a map with more than one", () => {
    const overrides = { opus: "fable", sonnet: "haiku" };
    const decide = (model: string) => overrideDecision(overrides, { subagent_type: "worker", prompt: "p", model });
    assert.equal(decide("opus")?.updatedInput.model, "fable");
    assert.equal(decide("sonnet")?.updatedInput.model, "haiku");
    assert.equal(decide("sonnet")?.permissionDecisionReason, "modelOverrides: sonnet → haiku");
    assert.equal(decide("haiku"), null);
    assert.equal(decide("fable"), null, "an override's target is not rewritten again");
  });

  it("leaves a non-matching model, no model and no tool input, and every call under an empty or no map", () => {
    const opus = { subagent_type: "worker", prompt: "p", model: "opus" };
    for (const toolInput of [
      ...["sonnet", "haiku", "fable", "constructor"].map((model) => ({ subagent_type: "worker", prompt: "p", model })),
      { subagent_type: "worker", prompt: "p" },
      null,
      undefined,
    ]) {
      assert.equal(overrideDecision({ opus: "fable" }, toolInput), null, JSON.stringify(toolInput));
    }
    assert.equal(overrideDecision({}, opus), null);
    assert.equal(overrideDecision(undefined, opus), null);
    assert.equal(overrideDecision({ opus: "opus" }, opus), null);
  });

  it("parses the environment's pairs and skips a malformed one", () => {
    assert.deepEqual(parseOverrides("opus=fable,sonnet=haiku"), { opus: "fable", sonnet: "haiku" });
    assert.deepEqual(parseOverrides(" opus = fable ,, =haiku,sonnet=,haiku,a=b=c"), { opus: "fable" });
    assert.deepEqual(parseOverrides(""), {});
    assert.deepEqual(parseOverrides(undefined), {});
  });

  it("takes the map from the environment, or for a phase-owner subagent from its launch request", () => {
    const root = mkdtempSync(join(tmpdir(), "model-override-"));
    try {
      const launches = join(root, "tmp", "state", "queues", "launches");
      mkdirSync(launches, { recursive: true });
      mkdirSync(join(root, "driver", "subagents"), { recursive: true });
      /** Phase owner `agent` of the driver session, launched on a request whose fields are `request`. */
      const owner = (agent: string, request: object) => {
        writeFileSync(join(launches, `${agent}-r.request.json`), JSON.stringify({ id: `${agent}-r`, ...request }));
        const prompt = { type: "user", message: { role: "user", content: `Carry out phase 1. Your launch request is \`${agent}-r\`.` } };
        writeFileSync(join(root, "driver", "subagents", `agent-${agent}.jsonl`), `${JSON.stringify(prompt)}\n`);
        return { session_id: "driver", transcript_path: join(root, "driver.jsonl"), agent_id: agent, agent_type: "phase-owner" };
      };
      const env = { CLAUDE_PROJECT_DIR: root };
      const main = { session_id: "s1", transcript_path: join(root, "s1.jsonl") };
      const cases: [object, object, object][] = [
        [main, { MODEL_OVERRIDES: "opus=fable,sonnet=haiku" }, { opus: "fable", sonnet: "haiku" }],
        [main, { MODEL_OVERRIDES: "" }, {}],
        [main, env, {}],
        [owner("a1", { modelOverrides: { opus: "fable" } }), env, { opus: "fable" }],
        [owner("a2", { modelOverrides: {} }), env, {}],
        [owner("a3", {}), env, {}],
        [owner("a4", { fableOverride: true }), env, {}],
        [{ ...owner("a5", { modelOverrides: { opus: "fable" } }), agent_type: "worker" }, env, {}],
        [{ ...main, agent_type: "phase-owner" }, env, {}],
      ];
      assert.deepEqual(
        cases.map(([input, e]) => overridesOf(input, e)),
        cases.map(([, , map]) => map),
      );
      assert.throws(() => overridesOf(owner("a6", { modelOverrides: { opus: 1 } }), env), /no map of aliases/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
