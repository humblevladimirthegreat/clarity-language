import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { exploreMissing, genericType } from "./deny-generic-agent.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "deny-generic-agent.mjs");

describe("deny-generic-agent", () => {
  it("denies a catch-all subagent and lets a named one through", () => {
    assert.deepEqual(
      [undefined, "", "general-purpose", " claude ", "worker", "fork"].map(genericType),
      ["general-purpose", "general-purpose", "general-purpose", "claude", null, null],
    );
  });

  it("names the model and effort an Explore launch lacks", () => {
    assert.deepEqual(
      [
        { subagent_type: "Explore", prompt: "Find the callers of rowOf." },
        { subagent_type: "Explore", prompt: "…", model: "haiku" },
        { subagent_type: "Explore", prompt: "…", model: "haiku", effort: " " },
        { subagent_type: "Explore", prompt: "…", model: "haiku", effort: "low" },
        { subagent_type: "worker", prompt: "…" },
        undefined,
      ].map(exploreMissing),
      [["model", "effort"], ["effort"], ["effort"], [], [], []],
    );
  });

  it("denies an Explore launch with no model or effort when run as the hook", () => {
    const run = (toolInput: object) =>
      execFileSync("node", [hook], {
        input: JSON.stringify({ tool_input: toolInput, session_id: "s1" }),
        encoding: "utf8",
        env: { ...process.env, HOOK_FIRE_LOG: "/dev/null" },
      });
    const out = JSON.parse(run({ subagent_type: "Explore", prompt: "Find the callers of rowOf." }));
    assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
    assert.match(out.hookSpecificOutput.permissionDecisionReason, /no model and effort.*effort: low/);
    assert.equal(run({ subagent_type: "Explore", prompt: "…", model: "haiku", effort: "low" }), "");
  });

  it("prints a deny decision and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { subagent_type: "general-purpose" }, session_id: "s1" });
      const out = execFileSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["deny-generic-agent", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
