import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { agentTree } from "./agent-tree.ts";

describe("agentTree", () => {
  const dir = mkdtempSync(join(tmpdir(), "agent-tree-"));
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("starts each agent at its first own line, not at the attachment stamped with the driver's start", () => {
    const subs = join(dir, "drv", "subagents");
    mkdirSync(subs, { recursive: true });
    const attachment = JSON.stringify({ type: "attachment", timestamp: "2026-12-19T12:56:11.090Z" });
    const write = (agent: string, meta: Record<string, unknown>, own: string) => {
      writeFileSync(join(subs, `agent-${agent}.meta.json`), JSON.stringify(meta));
      writeFileSync(join(subs, `agent-${agent}.jsonl`), `${attachment}\n${JSON.stringify({ type: "user", timestamp: own })}\n`);
    };
    write("owner", { agentType: "phase-owner", spawnDepth: 1 }, "2026-12-19T15:00:00.000Z");
    write("leaf", { agentType: "worker", parentAgentId: "owner", spawnDepth: 2 }, "2026-12-19T15:10:00.000Z");
    const tree = agentTree({ dir, session: "drv" }, "owner");
    assert.deepEqual(
      tree.map((t) => [t.id, t.start]),
      [
        ["owner", "2026-12-19T15:00:00.000Z"],
        ["leaf", "2026-12-19T15:10:00.000Z"],
      ],
    );
  });
});
