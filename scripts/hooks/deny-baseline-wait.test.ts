import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { denial, idleWork, reason } from "./deny-baseline-wait.mjs";

const WAIT = "npm run -s verify -- --wait";

describe("deny-baseline-wait", () => {
  it("finds the work a wait holds back, and none where the next command reads the baseline or only prints", () => {
    for (const [command, work] of [
      [`${WAIT} && npm run round-trip -- --check`, "npm run round-trip -- --check"],
      [`cd /w && ${WAIT} | tail -1; npm test -- a.test.ts && npm run verify -- --changed`, "npm test -- a.test.ts"],
      [`${WAIT} && npm run engine-diff -- --save`, "npm run engine-diff -- --save"],
      [`${WAIT} && npm run verify -- --changed && git commit -m x`, null],
      [`${WAIT} && npm run engine-diff -- --diff`, null],
      [`${WAIT} 2>&1 | tail -3; echo done`, null],
      [WAIT, null],
      ["npm run round-trip -- --check", null],
      ["npm run engine-diff -- --wait && npm run round-trip", null],
    ] as const) assert.equal(idleWork(command), work, command);
  });

  it("refuses a phase owner once while a build runs, and no other agent, nor when none runs", async () => {
    const dir = mkdtempSync(join(tmpdir(), "baseline-wait-"));
    try {
      const command = `${WAIT} && npm run round-trip`;
      const ask = (agent_type: string | undefined, runs: boolean) => denial({ tool_input: { command }, agent_type, agent_id: "a1", cwd: "/w" }, async () => runs, dir);
      assert.deepEqual(
        [await ask("worker", true), await ask(undefined, true), await ask("phase-owner", false), await ask("phase-owner", true), await ask("phase-owner", true)],
        [null, null, null, reason("npm run round-trip"), null],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
