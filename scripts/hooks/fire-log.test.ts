import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { tmpPath } from "../../src/tmp-paths.ts";
// @ts-expect-error: a plain .mjs module with no type declarations
import { fireLogPath, logFire } from "./fire-log.mjs";

describe("fire-log", () => {
  let dir = "";
  // Test files may share a process: restore what was set when each test began, not at load.
  let saved: string | undefined;
  beforeEach(() => {
    saved = process.env["HOOK_FIRE_LOG"];
    dir = mkdtempSync(join(tmpdir(), "fire-log-"));
  });
  afterEach(() => {
    if (saved === undefined) delete process.env["HOOK_FIRE_LOG"];
    else process.env["HOOK_FIRE_LOG"] = saved;
    rmSync(dir, { recursive: true, force: true });
  });

  it("writes to tmp/state/hook-fires.jsonl, or to HOOK_FIRE_LOG when set", () => {
    delete process.env["HOOK_FIRE_LOG"];
    assert.equal(fireLogPath(), tmpPath("state", "hook-fires.jsonl"));
    process.env["HOOK_FIRE_LOG"] = join(dir, "x.jsonl");
    assert.equal(fireLogPath(), join(dir, "x.jsonl"));
  });

  it("appends one line per fire, with the fields in order", () => {
    const log = join(dir, "sub", "fires.jsonl");
    process.env["HOOK_FIRE_LOG"] = log;
    logFire("deny-prettier", "deny", { session_id: "s1", agent_id: "a1", agent_type: "worker" });
    logFire("count-calls", "nudge", { session_id: "s2" });
    const lines = readFileSync(log, "utf8").trimEnd().split("\n");
    assert.equal(lines.length, 2);
    const first = JSON.parse(lines[0]!);
    assert.deepEqual(Object.keys(first), ["t", "hook", "kind", "session", "agent", "agentType"]);
    assert.ok(!Number.isNaN(Date.parse(first.t)) && first.t === new Date(first.t).toISOString());
    assert.deepEqual({ ...first, t: 0 }, { t: 0, hook: "deny-prettier", kind: "deny", session: "s1", agent: "a1", agentType: "worker" });
    const second = JSON.parse(lines[1]!);
    assert.deepEqual({ ...second, t: 0 }, { t: 0, hook: "count-calls", kind: "nudge", session: "s2", agent: null, agentType: null });
  });

  it("fails silently when the log cannot be written", () => {
    const file = join(dir, "a-file");
    writeFileSync(file, "");
    process.env["HOOK_FIRE_LOG"] = join(file, "under-a-file.jsonl");
    const write = process.stdout.write;
    const writeErr = process.stderr.write;
    let printed = "";
    process.stdout.write = ((chunk: string) => ((printed += chunk), true)) as typeof process.stdout.write;
    process.stderr.write = ((chunk: string) => ((printed += chunk), true)) as typeof process.stderr.write;
    try {
      assert.doesNotThrow(() => logFire("guard-long-read", "deny", { session_id: "s" }));
      assert.doesNotThrow(() => logFire("guard-long-read", "deny", undefined));
    } finally {
      process.stdout.write = write;
      process.stderr.write = writeErr;
    }
    assert.equal(printed, "");
  });
});
