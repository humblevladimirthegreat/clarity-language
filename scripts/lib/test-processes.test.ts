// The process count of a test file and the warning on a rise (docs/meta/testing.md#test-cost).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it, mock } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { costWarnings } from "./test-cost.ts";
import { counter, frames, withEnv } from "./test-processes-preload.cjs";
import { spawnOnce } from "./test-processes-fixture.ts";
import { formatProcessRecord, parseProcessRecord, processFindings, summarizeLog, updateProcessRecord } from "./test-processes.ts";

const FIXTURE = "scripts/lib/test-processes-fixture.ts";

describe("counting a test file's processes", () => {
  it("counts the fixture's one spawn against it, with its line, and warns on a count over its row", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-processes-"));
    try {
      const log = join(dir, "log.jsonl");
      writeFileSync(log, "");
      const wrap = counter({ log, isTestFile: (path: string) => path.endsWith(FIXTURE), env: {}, argv: [] });
      spawnOnce(wrap("spawnSync", spawnSync));
      const counts = summarizeLog(readFileSync(log, "utf8"), REPO_ROOT, [FIXTURE, "quiet.test.ts"]);
      const line = readFileSync(join(REPO_ROOT, FIXTURE), "utf8").split("\n").findIndex((l) => l.includes("run(process.execPath")) + 1;
      assert.deepEqual(counts, { files: { [FIXTURE]: 1, "quiet.test.ts": 0 }, sites: { [FIXTURE]: { [`${FIXTURE}:${line} spawnSync node`]: 1 } }, unattributed: {} });
      assert.deepEqual(processFindings(counts.files, new Map([[FIXTURE, 1]])), []);
      assert.deepEqual(costWarnings([], [], "list.txt", [], processFindings(counts.files, new Map())).all, [
        "warning: test cost: 1 test file(s) started more processes than their rows in scripts/lib/test-processes.tsv allow (docs/meta/testing.md#test-cost). " +
          "One your change added: start fewer, or record a rise you mean with npm run test-processes -- --write FILE. Any other is a hygiene finding (npm run hygiene): leave it.",
        `warning: test cost: ${FIXTURE} started 1 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- ${FIXTURE})`,
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("logs no spawn with no frame of the repo's own code (a tool's helper), but passes the test file on to its process", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-processes-"));
    try {
      const log = join(dir, "log.jsonl");
      writeFileSync(log, "");
      const original = mock.fn((..._args: unknown[]) => undefined);
      const wrap = counter({ log, isOwn: () => false, env: { TEST_PROCESSES_FILE: "/r/a.test.ts" }, argv: [] });
      wrap("spawn", original)("esbuild", ["--service"]);
      const options = original.mock.calls[0]!.arguments[2] as { env: Record<string, string> };
      assert.deepEqual([readFileSync(log, "utf8"), options.env["TEST_PROCESSES_FILE"]], ["", "/r/a.test.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads a stack's frames, file URLs and plain paths, innermost first", () => {
    const stack = "Error\n    at counted (/r/scripts/lib/test-processes-preload.cjs:80:3)\n    at file:///r/a.test.ts:12:5\n    at async Promise.all (index 0)\n    at run (node:internal/x:4:1)";
    assert.deepEqual(frames(stack), [
      { path: "/r/scripts/lib/test-processes-preload.cjs", line: 80 },
      { path: "/r/a.test.ts", line: 12 },
      { path: "node:internal/x", line: 4 },
    ]);
  });

  it("puts the test file in the child's env wherever the call's options go", () => {
    const extra = { X: "1" };
    const env = (args: unknown[]) => args.map((a) => (a && typeof a === "object" && "env" in a ? (a as { env: { X?: string } }).env.X : a));
    const cases: [string, unknown[], unknown[]][] = [
      ["spawn", ["git"], ["git", "1"]],
      ["spawn", ["git", ["log"]], ["git", ["log"], "1"]],
      ["spawn", ["git", ["log"], { env: { A: "a" } }], ["git", ["log"], "1"]],
      ["spawn", ["git", { cwd: "/" }], ["git", "1"]],
      ["execFile", ["git", ["log"], "cb"], ["git", ["log"], "1", "cb"]],
      ["execFile", ["git", null, { cwd: "/" }, "cb"], ["git", null, "1", "cb"]],
      ["exec", ["ls -l", "cb"], ["ls -l", "1", "cb"]],
      ["execSync", ["ls -l", { cwd: "/" }], ["ls -l", "1"]],
    ];
    assert.deepEqual(cases.map(([name, args]) => env(withEnv(name, args, extra))), cases.map(([, , want]) => want));
  });
});

describe("the process record", () => {
  it("reads the higher of two rows and writes the files that start a process, by path", () => {
    const rows = parseProcessRecord("# header\nb.test.ts\t2\na.test.ts\t3\nb.test.ts\t4\nz.test.ts\t0\n");
    assert.deepEqual([...rows], [["b.test.ts", 4], ["a.test.ts", 3], ["z.test.ts", 0]]);
    assert.deepEqual(formatProcessRecord(rows).split("\n").filter((l) => !l.startsWith("#")), ["a.test.ts\t3", "b.test.ts\t4", ""]);
  });

  it("lowers a row to its file's count alone but never raises or adds one, unless the file is named or there is no record", () => {
    const recorded = new Map([["fell.test.ts", 5], ["shared.test.ts", 4], ["rose.test.ts", 2], ["idle.test.ts", 3], ["zero.test.ts", 1], ["gone.test.ts", 1]]);
    const counts = { "fell.test.ts": 3, "shared.test.ts": 1, "rose.test.ts": 4, "zero.test.ts": 0, "new.test.ts": 2 };
    // shared.test.ts started 1 in a shard whose other file paid a once-per-process spawn: alone it still starts 4.
    const aloneCounts: Record<string, number> = { "fell.test.ts": 3, "shared.test.ts": 4, "zero.test.ts": 0, "rose.test.ts": 4, "new.test.ts": 2 };
    const alone = (path: string) => aloneCounts[path]!;
    const exists = (path: string) => path !== "gone.test.ts";
    assert.deepEqual([...updateProcessRecord(recorded, counts, exists, { alone })], [["fell.test.ts", 3], ["shared.test.ts", 4], ["rose.test.ts", 2], ["idle.test.ts", 3]]);
    assert.deepEqual([...updateProcessRecord(recorded, counts, exists, { alone, raise: new Set(["rose.test.ts", "new.test.ts"]) })], [
      ["fell.test.ts", 3],
      ["shared.test.ts", 4],
      ["rose.test.ts", 4],
      ["idle.test.ts", 3],
      ["new.test.ts", 2],
    ]);
    assert.deepEqual([...updateProcessRecord(new Map(), counts, exists, { alone, seed: true })], [["fell.test.ts", 3], ["shared.test.ts", 4], ["rose.test.ts", 4], ["new.test.ts", 2]]);
  });
});
