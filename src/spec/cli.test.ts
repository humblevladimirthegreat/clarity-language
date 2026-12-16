import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";
import { format } from "node:util";

import { main } from "./cli.js";
import { warmSolver } from "../interpret/solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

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
    await main(args, { env: {}, argv1: "scripts/spec.mjs", err: (text) => void (stderr += text) });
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

/** The file a run names on its `full output:` line. */
function logOf(stdout: string): string {
  const path = /^full output: (.+)$/m.exec(stdout)?.[1] ?? assert.fail(stdout);
  return readFileSync(path, "utf8");
}

describe("spec CLI", () => {
  it("check prints counts by check and level, writes every finding to a named log, and exits 1 on a fail", async () => {
    const { status, stdout } = await run("check", fixture);
    assert.equal(status, 1);
    assert.deepEqual(stdout.split("\n").slice(0, 5), [
      `${fixture}: 12 sentences, not ready to implement`,
      "findings: 4 fail, 0 warn, 4 note",
      "  question: 1 fail",
      "  left: 4 note",
      "  nameBeforeGlossary: 3 fail",
    ]);
    assert.match(logOf(stdout), /^fail question \[q1\] /m);
  });

  it("check --json prints the records and the findings", async () => {
    const { stdout } = await run("check", "--json", fixture);
    const parsed = JSON.parse(stdout) as { ready: boolean; records: { id: string }[]; findings: { check: string }[] };
    assert.deepEqual(
      { ready: parsed.ready, records: parsed.records.map((r) => r.id), findings: parsed.findings.map((f) => f.check) },
      {
        ready: false,
        records: ["q1", "n1", "t1", "nr1", "r1", "d1", "w1", "s1", "f1", "tp1", "L45", "o1"],
        findings: ["question", "nameBeforeGlossary", "nameBeforeGlossary", "nameBeforeGlossary", "left", "left", "left", "left"],
      },
    );
  });

  it("readback of a spec against itself pairs every sentence with no difference", async () => {
    const { status, stdout } = await run("readback", fixture, fixture);
    assert.equal(status, 0);
    assert.deepEqual(stdout.split("\n").slice(1, 7), [
      "pairs: 12 (0 differ)",
      "missing: 0",
      "extra: 0",
      "conflicts: 0",
      "clashes within one side: 0",
      "left by the solver: 9",
    ]);
    assert.match(logOf(stdout), /^pair q1 ~ q1: same$/m);
  });

  it("prompt writes the implementation prompt under tmp/out/ and prints its path", async () => {
    const { status, stdout } = await run("prompt", fixture);
    assert.equal(status, 0);
    const path = /^implementation prompt: (.+[/\\]tmp[/\\]out[/\\]spec-prompt-ir\.md)$/m.exec(stdout)?.[1] ?? assert.fail(stdout);
    const text = readFileSync(path, "utf8");
    assert.match(text, /^# Implementation prompt$/m);
    assert.match(text, /"id": "q1"/);
  });

  it("render writes the glossed HTML under tmp/out/ and prints its path", async () => {
    const { status, stdout } = await run("render", fixture);
    assert.equal(status, 0);
    const path = /^glossed HTML: (.+[/\\]tmp[/\\]out[/\\]spec-render-ir\.html)$/m.exec(stdout)?.[1] ?? assert.fail(stdout);
    const html = readFileSync(path, "utf8");
    assert.match(html, /^<!DOCTYPE html>/i);
    assert.match(html, /ir\.spec\.ab/);
  });
});
