import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { format } from "node:util";

import { main } from "./cli.js";

const fixture = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "ir.spec.ab");

class Exit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

/** The CLI run on ARGS in this process: what it printed and its exit status. */
async function run(...args: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
  const saved = { log: console.log, error: console.error, exit: process.exit, exitCode: process.exitCode };
  let stdout = "";
  let stderr = "";
  console.log = (...parts: unknown[]) => void (stdout += `${format(...parts)}\n`);
  console.error = (...parts: unknown[]) => void (stderr += `${format(...parts)}\n`);
  process.exit = ((code?: number) => {
    throw new Exit(code ?? 0);
  }) as typeof process.exit;
  process.exitCode = undefined;
  let status: number;
  try {
    await main(args);
    status = Number(process.exitCode ?? 0);
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    status = error.code;
  } finally {
    console.log = saved.log;
    console.error = saved.error;
    process.exit = saved.exit;
    process.exitCode = saved.exitCode;
  }
  return { status, stdout, stderr };
}

/** The file a run names on its `full output:` line, after checking it exists. */
function logOf(stdout: string): string {
  const path = /^full output: (.+)$/m.exec(stdout)?.[1];
  assert.ok(path && existsSync(path), stdout);
  return readFileSync(path, "utf8");
}

describe("spec CLI", () => {
  it("check prints counts by check and level, writes every finding to a named log, and exits 1 on a fail", async () => {
    const { status, stdout } = await run("check", fixture);
    assert.match(stdout, /12 sentences, not ready to implement/);
    assert.match(stdout, /^findings: \d+ fail, \d+ warn, \d+ note$/m);
    assert.match(stdout, /^ {2}question: 1 fail$/m);
    assert.equal(status, 1);
    assert.match(logOf(stdout), /^fail question \[q1\] /m);
  });

  it("check --json prints the records and the findings", async () => {
    const { stdout } = await run("check", "--json", fixture);
    const parsed = JSON.parse(stdout) as { ready: boolean; records: { id: string }[]; findings: { check: string; ids: string[] }[] };
    assert.equal(parsed.ready, false);
    assert.equal(parsed.records.length, 12);
    assert.equal(parsed.records[0]!.id, "q1");
    assert.ok(parsed.findings.some((f) => f.check === "question" && f.ids.includes("q1")));
  });

  it("readback of a spec against itself pairs every sentence with no difference", async () => {
    const { status, stdout } = await run("readback", fixture, fixture);
    assert.equal(status, 0);
    assert.match(stdout, /^pairs: 12 \(0 differ\)$/m);
    assert.match(stdout, /^missing: 0$/m);
    assert.match(stdout, /^extra: 0$/m);
    assert.match(logOf(stdout), /^pair q1 ~ q1: same$/m);
  });

  it("names prompt and render as coming, and exits 1 on them or a bad call", async () => {
    const usage = await run();
    assert.equal(usage.status, 1);
    assert.match(usage.stderr, /Coming: `prompt FILE`.*`render FILE`/);
    for (const args of [["prompt", fixture], ["check"], ["check", "--bogus", fixture]]) assert.equal((await run(...args)).status, 1, args.join(" "));
  });
});
